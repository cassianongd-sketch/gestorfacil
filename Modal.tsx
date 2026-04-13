import React, { useState, useEffect } from "react";
import { Search, AlertCircle, Plus, Trash2, CheckCircle2 } from "lucide-react";
import { formatCurrency, cn } from "@/src/lib/utils";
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
  updateDoc,
  increment
} from "firebase/firestore";

interface Fiado {
  id: string;
  cliente: string;
  produto: string;
  valor: number;
  data: string;
  pago: boolean;
  userId: string;
}

export default function Fiados() {
  const [fiados, setFiados] = useState<Fiado[]>([]);
  const [produtos, setProdutos] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newFiado, setNewFiado] = useState({ cliente: "", produto: "", valor: "" });
  const [showPaid, setShowPaid] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    // Fetch Fiados
    const qFiados = query(
      collection(db, "fiados"),
      where("userId", "==", auth.currentUser.uid)
    );

    const unsubscribeFiados = onSnapshot(qFiados, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Fiado[];
      setFiados(docs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "fiados");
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
      unsubscribeFiados();
      unsubscribeProdutos();
    };
  }, []);

  const handleProductChange = (name: string) => {
    const product = produtos.find(p => p.nome === name);
    if (product) {
      setNewFiado({
        ...newFiado,
        produto: name,
        valor: product.precoVenda.toString()
      });
    } else {
      setNewFiado({
        ...newFiado,
        produto: name
      });
    }
  };

  const filteredFiados = fiados.filter(f => {
    const matchesSearch = f.cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         f.produto.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = showPaid ? f.pago : !f.pago;
    return matchesSearch && matchesStatus;
  });

  const totalReceber = fiados.filter(f => !f.pago).reduce((acc, curr) => acc + curr.valor, 0);

  const handleAddFiado = async () => {
    if (!newFiado.cliente || !newFiado.produto || !newFiado.valor || !auth.currentUser) return;
    
    try {
      const fiado = {
        cliente: newFiado.cliente,
        produto: newFiado.produto,
        valor: Number(newFiado.valor),
        data: new Date().toLocaleDateString('pt-BR'),
        pago: false,
        userId: auth.currentUser.uid
      };

      await addDoc(collection(db, "fiados"), fiado);
      setNewFiado({ cliente: "", produto: "", valor: "" });
      setIsModalOpen(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "fiados");
    }
  };

  const removeFiado = async (id: string) => {
    if (!auth.currentUser) return;
    const fiado = fiados.find(f => f.id === id);
    if (!fiado) return;

    try {
      await deleteDoc(doc(db, "fiados", id));
      
      // Se estava pago, subtrai do faturado
      if (fiado.pago) {
        await updateDoc(doc(db, "users", auth.currentUser.uid), {
          faturado: increment(-fiado.valor)
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `fiados/${id}`);
    }
  };

  const markAsPaid = async (id: string) => {
    const fiado = fiados.find(f => f.id === id);
    if (!fiado || !auth.currentUser) return;
    try {
      const newPaidStatus = !fiado.pago;
      await updateDoc(doc(db, "fiados", id), { pago: newPaidStatus });

      // Atualiza o faturado no documento do usuário
      // Se marcou como pago, soma. Se desmarcou, subtrai.
      await updateDoc(doc(db, "users", auth.currentUser.uid), {
        faturado: increment(newPaidStatus ? fiado.valor : -fiado.valor)
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `fiados/${id}`);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Controle de Fiados</h1>
          <p className="text-brand-text-secondary">Gerencie as vendas pendentes de pagamento.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-brand-card border border-brand-border rounded-xl p-3 flex items-center gap-4">
            <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center">
              <span className="text-orange-500 font-bold text-xl">$</span>
            </div>
            <div>
              <p className="text-[10px] text-brand-text-secondary uppercase font-bold">Total a Receber</p>
              <p className="text-xl font-bold text-orange-500">{formatCurrency(totalReceber)}</p>
            </div>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-brand-green hover:bg-brand-green-hover text-brand-dark font-bold px-6 py-3 rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-brand-green/20"
          >
            <Plus className="w-5 h-5" />
            Novo Fiado
          </button>
        </div>
      </header>

      <div className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-brand-border bg-brand-card/50 flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-text-secondary" />
            <input 
              type="text" 
              placeholder="Buscar por nome do cliente ou produto..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-brand-dark border border-brand-border rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-brand-green transition-colors"
            />
          </div>
          <div className="flex items-center gap-2 bg-brand-dark p-1 rounded-xl border border-brand-border">
            <button 
              onClick={() => setShowPaid(false)}
              className={cn(
                "px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                !showPaid ? "bg-brand-border text-white" : "text-brand-text-secondary hover:text-white"
              )}
            >
              Pendentes
            </button>
            <button 
              onClick={() => setShowPaid(true)}
              className={cn(
                "px-4 py-1.5 rounded-lg text-xs font-bold transition-all",
                showPaid ? "bg-brand-green text-brand-dark" : "text-brand-text-secondary hover:text-white"
              )}
            >
              Pagos
            </button>
          </div>
        </div>
        
        {filteredFiados.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-brand-border text-[10px] text-brand-text-secondary uppercase font-bold tracking-wider">
                  <th className="px-6 py-4">Cliente</th>
                  <th className="px-6 py-4">Produto</th>
                  <th className="px-6 py-4">Data</th>
                  <th className="px-6 py-4">Valor</th>
                  <th className="px-6 py-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {filteredFiados.map((fiado) => (
                  <tr key={fiado.id} className="text-sm hover:bg-brand-dark/30 transition-colors">
                    <td className="px-6 py-4 font-medium">{fiado.cliente}</td>
                    <td className="px-6 py-4 text-brand-text-secondary">{fiado.produto}</td>
                    <td className="px-6 py-4 text-brand-text-secondary">{fiado.data}</td>
                    <td className={cn(
                      "px-6 py-4 font-bold",
                      fiado.pago ? "text-brand-green line-through opacity-50" : "text-orange-500"
                    )}>
                      {formatCurrency(fiado.valor)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => markAsPaid(fiado.id)}
                          className={cn(
                            "p-2 rounded-lg transition-all",
                            fiado.pago 
                              ? "bg-brand-green/10 text-brand-green hover:bg-brand-green/20" 
                              : "hover:bg-brand-green/10 hover:text-brand-green"
                          )}
                          title={fiado.pago ? "Marcar como pendente" : "Marcar como pago"}
                        >
                          <CheckCircle2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => removeFiado(fiado.id)}
                          className="p-2 hover:bg-brand-danger/10 hover:text-brand-danger rounded-lg transition-all"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-20 flex flex-col items-center justify-center space-y-4">
            <div className="bg-brand-border/30 p-4 rounded-full">
              <AlertCircle className="w-10 h-10 text-brand-text-secondary" />
            </div>
            <p className="text-brand-text-secondary">
              {showPaid ? "Nenhum fiado pago encontrado." : "Nenhum fiado pendente encontrado."}
            </p>
          </div>
        )}
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Novo Fiado"
      >
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-text-secondary uppercase">Nome do Cliente</label>
            <input 
              type="text" 
              value={newFiado.cliente}
              onChange={(e) => setNewFiado({ ...newFiado, cliente: e.target.value })}
              className="w-full bg-brand-dark border border-brand-border rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-brand-green"
              placeholder="Ex: João Silva"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-text-secondary uppercase">Produto/Serviço</label>
            <input 
              type="text" 
              list="fiados-produtos-list"
              value={newFiado.produto}
              onChange={(e) => handleProductChange(e.target.value)}
              className="w-full bg-brand-dark border border-brand-border rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-brand-green"
              placeholder="Ex: Camiseta Polo"
            />
            <datalist id="fiados-produtos-list">
              {produtos.map(p => (
                <option key={p.id} value={p.nome} />
              ))}
            </datalist>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-text-secondary uppercase">Valor</label>
            <input 
              type="number" 
              value={newFiado.valor}
              onChange={(e) => setNewFiado({ ...newFiado, valor: e.target.value })}
              onFocus={(e) => e.target.value === '0' && (e.target.value = '')}
              className="w-full bg-brand-dark border border-brand-border rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-brand-green"
              placeholder="0,00"
            />
          </div>
          <button 
            onClick={handleAddFiado}
            className="w-full bg-brand-green hover:bg-brand-green-hover text-brand-dark font-bold py-4 rounded-2xl transition-all shadow-lg shadow-brand-green/20"
          >
            Cadastrar Fiado
          </button>
        </div>
      </Modal>
    </div>
  );
}
