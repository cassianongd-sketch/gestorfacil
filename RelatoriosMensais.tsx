import React, { useState, useEffect } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import { formatCurrency } from "@/src/lib/utils";
import Modal from "@/src/components/Modal";
import { db, auth, handleFirestoreError, OperationType } from "../firebase";
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  deleteDoc, 
  doc,
  increment,
  updateDoc
} from "firebase/firestore";

interface Venda {
  id: string;
  data: string;
  produto: string;
  qtd: number;
  unitario: number;
  total: number;
  pagamento: string;
  userId: string;
}

export default function Vendas() {
  const [vendas, setVendas] = useState<Venda[]>([]);
  const [produtos, setProdutos] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    // Fetch Vendas
    const qVendas = query(
      collection(db, "vendas"),
      where("userId", "==", auth.currentUser.uid)
    );

    const unsubscribeVendas = onSnapshot(qVendas, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Venda[];
      setVendas(docs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "vendas");
    });

    // Fetch Produtos for auto-fill
    const qProdutos = query(
      collection(db, "produtos"),
      where("userId", "==", auth.currentUser.uid)
    );

    const unsubscribeProdutos = onSnapshot(qProdutos, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setProdutos(docs);
    });

    return () => {
      unsubscribeVendas();
      unsubscribeProdutos();
    };
  }, []);

  const [formData, setFormData] = useState({
    produto: "",
    qtd: 1,
    unitario: 0,
    pagamento: "Pix",
    cliente: ""
  });

  const handleProductChange = (name: string) => {
    const product = produtos.find(p => p.nome === name);
    if (product) {
      setFormData({
        ...formData,
        produto: name,
        unitario: product.precoVenda
      });
    } else {
      setFormData({
        ...formData,
        produto: name
      });
    }
  };

  const handleAddVenda = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    try {
      const total = formData.qtd * formData.unitario;
      const novaVenda = {
        data: new Date().toLocaleDateString("pt-BR"),
        produto: formData.produto,
        qtd: formData.qtd,
        unitario: formData.unitario,
        total: total,
        pagamento: formData.pagamento,
        cliente: formData.pagamento === "Fiado" ? formData.cliente : "",
        userId: auth.currentUser.uid
      };

      await addDoc(collection(db, "vendas"), novaVenda);

      // Atualiza o faturado no documento do usuário se não for fiado
      if (formData.pagamento !== "Fiado") {
        await updateDoc(doc(db, "users", auth.currentUser.uid), {
          faturado: increment(total)
        });
      }

      // Se for fiado, adiciona também na coleção de fiados
      if (formData.pagamento === "Fiado" && formData.cliente) {
        await addDoc(collection(db, "fiados"), {
          cliente: formData.cliente,
          produto: formData.produto,
          valor: total,
          data: new Date().toLocaleDateString("pt-BR"),
          pago: false,
          userId: auth.currentUser.uid
        });
      }

      setIsModalOpen(false);
      setFormData({ produto: "", qtd: 1, unitario: 0, pagamento: "Pix", cliente: "" });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "vendas");
    }
  };

  const removeVenda = async (id: string) => {
    if (!auth.currentUser) return;
    const venda = vendas.find(v => v.id === id);
    if (!venda) return;

    try {
      await deleteDoc(doc(db, "vendas", id));
      
      // Se não era fiado, subtrai do faturado
      if (venda.pagamento !== "Fiado") {
        await updateDoc(doc(db, "users", auth.currentUser.uid), {
          faturado: increment(-venda.total)
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `vendas/${id}`);
    }
  };

  const filteredVendas = vendas.filter(v => 
    v.produto.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Controle de Vendas</h1>
          <p className="text-brand-text-secondary">Registre e acompanhe suas vendas diárias.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-brand-green hover:bg-brand-green-hover text-brand-dark font-bold px-6 py-2.5 rounded-xl flex items-center gap-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Nova Venda
        </button>
      </header>

      <div className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-brand-border bg-brand-card/50">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-text-secondary" />
            <input 
              type="text" 
              placeholder="Buscar por produto ou cliente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-brand-dark border border-brand-border rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-brand-green transition-colors"
            />
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-brand-border text-[10px] text-brand-text-secondary uppercase font-bold tracking-wider">
                <th className="px-6 py-4">Data</th>
                <th className="px-6 py-4">Produto</th>
                <th className="px-6 py-4">Qtd</th>
                <th className="px-6 py-4">Unitário</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Pagamento</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredVendas.length > 0 ? (
                filteredVendas.map((venda) => (
                  <tr key={venda.id} className="border-b border-brand-border/50 hover:bg-brand-border/10 transition-colors">
                    <td className="px-6 py-4 text-sm">{venda.data}</td>
                    <td className="px-6 py-4 text-sm font-medium">{venda.produto}</td>
                    <td className="px-6 py-4 text-sm">{venda.qtd}</td>
                    <td className="px-6 py-4 text-sm">{formatCurrency(venda.unitario)}</td>
                    <td className="px-6 py-4 text-sm font-bold text-brand-green">{formatCurrency(venda.total)}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className="px-2 py-1 bg-brand-border rounded-md text-[10px] font-bold uppercase">
                        {venda.pagamento}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => removeVenda(venda.id)}
                        className="p-2 text-brand-danger hover:bg-brand-danger/10 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-20 text-center">
                    <p className="text-brand-text-secondary">Nenhuma venda registrada ainda.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Nova Venda"
      >
        <form onSubmit={handleAddVenda} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-text-secondary uppercase">Produto</label>
            <input 
              type="text" 
              list="produtos-list"
              required
              value={formData.produto}
              onChange={(e) => handleProductChange(e.target.value)}
              className="w-full bg-brand-dark border border-brand-border rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-brand-green"
              placeholder="Nome do produto"
            />
            <datalist id="produtos-list">
              {produtos.map(p => (
                <option key={p.id} value={p.nome} />
              ))}
            </datalist>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-brand-text-secondary uppercase">Quantidade</label>
              <input 
                type="number" 
                min="1"
                required
                value={formData.qtd}
                onChange={(e) => setFormData({ ...formData, qtd: Number(e.target.value) })}
                onFocus={(e) => e.target.value === '0' && (e.target.value = '')}
                className="w-full bg-brand-dark border border-brand-border rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-brand-green"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-brand-text-secondary uppercase">Preço Unitário</label>
              <input 
                type="number" 
                step="0.01"
                required
                value={formData.unitario}
                onChange={(e) => setFormData({ ...formData, unitario: Number(e.target.value) })}
                onFocus={(e) => e.target.value === '0' && (e.target.value = '')}
                className="w-full bg-brand-dark border border-brand-border rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-brand-green"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-text-secondary uppercase">Forma de Pagamento</label>
            <select 
              value={formData.pagamento}
              onChange={(e) => setFormData({ ...formData, pagamento: e.target.value })}
              className="w-full bg-brand-dark border border-brand-border rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-brand-green"
            >
              <option>Pix</option>
              <option>Dinheiro</option>
              <option>Cartão de Crédito</option>
              <option>Cartão de Débito</option>
              <option>Fiado</option>
            </select>
          </div>

          {formData.pagamento === "Fiado" && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
              <label className="text-xs font-bold text-brand-text-secondary uppercase">Nome do Cliente / Telefone</label>
              <input 
                type="text" 
                required
                value={formData.cliente}
                onChange={(e) => setFormData({ ...formData, cliente: e.target.value })}
                className="w-full bg-brand-dark border border-brand-border rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-brand-green"
                placeholder="Ex: João Silva (11) 99999-9999"
              />
            </div>
          )}
          <div className="pt-4">
            <div className="flex justify-between items-center mb-4 p-4 bg-brand-dark rounded-xl border border-brand-border">
              <span className="text-sm text-brand-text-secondary">Total da Venda</span>
              <span className="text-xl font-bold text-brand-green">{formatCurrency(formData.qtd * formData.unitario)}</span>
            </div>
            <button 
              type="submit"
              className="w-full bg-brand-green hover:bg-brand-green-hover text-brand-dark font-bold py-4 rounded-2xl transition-all shadow-lg shadow-brand-green/20"
            >
              Finalizar Venda
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
