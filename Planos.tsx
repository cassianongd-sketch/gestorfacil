import React, { useState, useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";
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

interface Despesa {
  id: string;
  data: string;
  tipo: string;
  observacao: string;
  valor: number;
  userId: string;
}

export default function Despesas() {
  const [despesas, setDespesas] = useState<Despesa[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, "despesas"),
      where("userId", "==", auth.currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Despesa[];
      setDespesas(docs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, "despesas");
    });

    return () => unsubscribe();
  }, []);

  const [formData, setFormData] = useState({
    tipo: "Fixo",
    observacao: "",
    valor: 0
  });

  const handleAddDespesa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    try {
      const novaDespesa = {
        data: new Date().toLocaleDateString("pt-BR"),
        tipo: formData.tipo,
        observacao: formData.observacao,
        valor: formData.valor,
        userId: auth.currentUser.uid
      };
      await addDoc(collection(db, "despesas"), novaDespesa);

      // Atualiza o total de despesas no documento do usuário
      await updateDoc(doc(db, "users", auth.currentUser.uid), {
        despesas: increment(formData.valor)
      });

      setIsModalOpen(false);
      setFormData({ tipo: "Fixo", observacao: "", valor: 0 });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "despesas");
    }
  };

  const removeDespesa = async (id: string) => {
    if (!auth.currentUser) return;
    const despesa = despesas.find(d => d.id === id);
    if (!despesa) return;

    try {
      await deleteDoc(doc(db, "despesas", id));
      
      // Atualiza o total de despesas no documento do usuário
      await updateDoc(doc(db, "users", auth.currentUser.uid), {
        despesas: increment(-despesa.valor)
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `despesas/${id}`);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Controle de Despesas</h1>
          <p className="text-brand-text-secondary">Gerencie os gastos fixos e variáveis da sua loja.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-brand-danger hover:bg-red-600 text-white font-bold px-6 py-2.5 rounded-xl flex items-center gap-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Nova Despesa
        </button>
      </header>

      <div className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-brand-border text-[10px] text-brand-text-secondary uppercase font-bold tracking-wider">
                <th className="px-6 py-4">Data</th>
                <th className="px-6 py-4">Tipo</th>
                <th className="px-6 py-4">Observação</th>
                <th className="px-6 py-4">Valor</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {despesas.length > 0 ? (
                despesas.map((despesa) => (
                  <tr key={despesa.id} className="border-b border-brand-border/50 hover:bg-brand-border/10 transition-colors">
                    <td className="px-6 py-4 text-sm">{despesa.data}</td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                        despesa.tipo === "Fixo" ? "bg-blue-500/20 text-blue-500" : "bg-orange-500/20 text-orange-500"
                      }`}>
                        {despesa.tipo}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-brand-text-secondary">{despesa.observacao}</td>
                    <td className="px-6 py-4 text-sm font-bold text-brand-danger">{formatCurrency(despesa.valor)}</td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => removeDespesa(despesa.id)}
                        className="p-2 text-brand-danger hover:bg-brand-danger/10 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                    <p className="text-brand-text-secondary">Nenhuma despesa registrada.</p>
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
        title="Nova Despesa"
      >
        <form onSubmit={handleAddDespesa} className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-text-secondary uppercase">Tipo de Despesa</label>
            <select 
              value={formData.tipo}
              onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
              className="w-full bg-brand-dark border border-brand-border rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-brand-green"
            >
              <option>Fixo</option>
              <option>Variável</option>
              <option>Investimento</option>
              <option>Outros</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-text-secondary uppercase">Valor</label>
            <input 
              type="number" 
              step="0.01"
              required
              value={formData.valor}
              onChange={(e) => setFormData({ ...formData, valor: Number(e.target.value) })}
              onFocus={(e) => e.target.value === '0' && (e.target.value = '')}
              className="w-full bg-brand-dark border border-brand-border rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-brand-green"
              placeholder="0,00"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-text-secondary uppercase">Observação</label>
            <textarea 
              rows={3}
              value={formData.observacao}
              onChange={(e) => setFormData({ ...formData, observacao: e.target.value })}
              className="w-full bg-brand-dark border border-brand-border rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-brand-green resize-none"
              placeholder="Descreva a despesa..."
            />
          </div>
          <div className="pt-4">
            <button 
              type="submit"
              className="w-full bg-brand-danger hover:bg-red-600 text-white font-bold py-4 rounded-2xl transition-all shadow-lg shadow-brand-danger/20"
            >
              Registrar Despesa
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
