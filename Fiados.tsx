import React, { useState, useEffect } from "react";
import { Plus, Search, Trash2, Edit3 } from "lucide-react";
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
  updateDoc 
} from "firebase/firestore";

interface Produto {
  id: string;
  nome: string;
  precoCusto: number;
  precoVenda: number;
  estoque: number;
  userId: string;
}

export default function Produtos() {
  const [produtos, setProdutos] = useState<Produto[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [userPlan, setUserPlan] = useState("free");

  useEffect(() => {
    if (!auth.currentUser) return;

    // Fetch User Plan
    const userDocRef = doc(db, "users", auth.currentUser.uid);
    const unsubscribeUser = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        setUserPlan(docSnap.data().plan || "free");
      }
    });

    const q = query(
      collection(db, "produtos"),
      where("userId", "==", auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Produto[];
      setProdutos(docs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "produtos");
    });

    return () => {
      unsubscribeUser();
      unsubscribe();
    };
  }, []);

  const [formData, setFormData] = useState({
    nome: "",
    precoCusto: 0,
    precoVenda: 0,
    estoque: 0
  });

  const handleAddProduto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    if (userPlan === "free" && produtos.length >= 20) {
      alert("Limite de 20 produtos atingido no plano gratuito. Faça upgrade para cadastrar mais!");
      return;
    }

    try {
      const novoProduto = {
        nome: formData.nome,
        precoCusto: formData.precoCusto,
        precoVenda: formData.precoVenda,
        estoque: formData.estoque,
        userId: auth.currentUser.uid
      };
      await addDoc(collection(db, "produtos"), novoProduto);
      setIsModalOpen(false);
      setFormData({ nome: "", precoCusto: 0, precoVenda: 0, estoque: 0 });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "produtos");
    }
  };

  const removeProduto = async (id: string) => {
    try {
      await deleteDoc(doc(db, "produtos", id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `produtos/${id}`);
    }
  };

  const filteredProdutos = produtos.filter(p => 
    p.nome.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Produtos e Estoque</h1>
          <div className="flex items-center gap-2 mt-1">
            <p className="text-brand-text-secondary">Gerencie seu catálogo e níveis de estoque.</p>
            <span className={cn(
              "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase",
              userPlan === "free" ? "bg-brand-border text-brand-text-secondary" : "bg-brand-green/20 text-brand-green"
            )}>
              Plano {userPlan === "free" ? "Gratuito" : "Premium"}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <button 
            onClick={() => setIsModalOpen(true)}
            disabled={userPlan === "free" && produtos.length >= 20}
            className={cn(
              "font-bold px-6 py-2.5 rounded-xl flex items-center gap-2 transition-colors",
              userPlan === "free" && produtos.length >= 20 
                ? "bg-brand-border text-brand-text-secondary cursor-not-allowed" 
                : "bg-brand-green hover:bg-brand-green-hover text-brand-dark"
            )}
          >
            <Plus className="w-5 h-5" />
            Novo Produto
          </button>
          {userPlan === "free" && (
            <p className="text-[10px] text-brand-text-secondary">
              {produtos.length}/20 produtos cadastrados
            </p>
          )}
        </div>
      </header>

      <div className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-brand-border bg-brand-card/50">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-text-secondary" />
            <input 
              type="text" 
              placeholder="Buscar produtos..."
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
                <th className="px-6 py-4">Produto</th>
                <th className="px-6 py-4">Preço Custo</th>
                <th className="px-6 py-4">Preço Venda</th>
                <th className="px-6 py-4">Estoque</th>
                <th className="px-6 py-4">Margem</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredProdutos.length > 0 ? (
                filteredProdutos.map((produto) => {
                  const margem = ((produto.precoVenda - produto.precoCusto) / produto.precoVenda) * 100;
                  return (
                    <tr key={produto.id} className="border-b border-brand-border/50 hover:bg-brand-border/10 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium">{produto.nome}</td>
                      <td className="px-6 py-4 text-sm text-brand-text-secondary">{formatCurrency(produto.precoCusto)}</td>
                      <td className="px-6 py-4 text-sm font-bold">{formatCurrency(produto.precoVenda)}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className={cn(
                          "px-2 py-1 rounded-md text-xs font-bold",
                          produto.estoque <= 5 ? "bg-brand-danger/20 text-brand-danger" : "bg-brand-green/20 text-brand-green"
                        )}>
                          {produto.estoque} un
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <span className="text-brand-green font-medium">{margem.toFixed(1)}%</span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button className="p-2 text-brand-text-secondary hover:text-white hover:bg-brand-border rounded-lg transition-colors">
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => removeProduto(produto.id)}
                          className="p-2 text-brand-danger hover:bg-brand-danger/10 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center">
                    <p className="text-brand-text-secondary">Nenhum produto encontrado.</p>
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
        title="Novo Produto"
      >
        {userPlan === "free" && produtos.length >= 20 ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-16 h-16 bg-brand-danger/10 text-brand-danger rounded-full flex items-center justify-center mx-auto">
              <Plus className="w-8 h-8 rotate-45" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-bold">Limite Atingido</h3>
              <p className="text-brand-text-secondary text-sm">
                Você atingiu o limite de 20 produtos do plano gratuito. 
                Faça upgrade para o plano Premium para cadastrar produtos ilimitados!
              </p>
            </div>
            <button 
              onClick={() => setIsModalOpen(false)}
              className="w-full bg-brand-green text-brand-dark font-bold py-4 rounded-2xl"
            >
              Entendido
            </button>
          </div>
        ) : (
          <form onSubmit={handleAddProduto} className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-brand-text-secondary uppercase">Nome do Produto</label>
              <input 
                type="text" 
                required
                value={formData.nome}
                onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                className="w-full bg-brand-dark border border-brand-border rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-brand-green"
                placeholder="Ex: Camiseta Branca"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-brand-text-secondary uppercase">Preço de Custo</label>
              <input 
                type="number" 
                step="0.01"
                required
                value={formData.precoCusto}
                onChange={(e) => setFormData({ ...formData, precoCusto: Number(e.target.value) })}
                onFocus={(e) => e.target.value === '0' && (e.target.value = '')}
                className="w-full bg-brand-dark border border-brand-border rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-brand-green"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-brand-text-secondary uppercase">Preço de Venda</label>
              <input 
                type="number" 
                step="0.01"
                required
                value={formData.precoVenda}
                onChange={(e) => setFormData({ ...formData, precoVenda: Number(e.target.value) })}
                onFocus={(e) => e.target.value === '0' && (e.target.value = '')}
                className="w-full bg-brand-dark border border-brand-border rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-brand-green"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-text-secondary uppercase">Estoque Inicial</label>
            <input 
              type="number" 
              required
              value={formData.estoque}
              onChange={(e) => setFormData({ ...formData, estoque: Number(e.target.value) })}
              onFocus={(e) => e.target.value === '0' && (e.target.value = '')}
              className="w-full bg-brand-dark border border-brand-border rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-brand-green"
            />
          </div>
          <div className="pt-4">
            <button 
              type="submit"
              className="w-full bg-brand-green hover:bg-brand-green-hover text-brand-dark font-bold py-4 rounded-2xl transition-all shadow-lg shadow-brand-green/20"
            >
              Cadastrar Produto
            </button>
          </div>
        </form>
        )}
      </Modal>
    </div>
  );
}
