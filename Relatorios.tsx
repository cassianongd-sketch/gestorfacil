import React, { useState, useEffect } from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Target,
  Edit2
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import { formatCurrency } from "@/src/lib/utils";
import Modal from "@/src/components/Modal";
import { db, auth, handleFirestoreError, OperationType } from "../firebase";
import { doc, onSnapshot, setDoc, updateDoc } from "firebase/firestore";

const data = [
  { name: "05 de abr.", vendas: 0.3, gastos: 0.2 },
  { name: "06 de abr.", vendas: 0.3, gastos: 0.2 },
  { name: "07 de abr.", vendas: 0.3, gastos: 0.2 },
  { name: "08 de abr.", vendas: 0.3, gastos: 0.2 },
  { name: "09 de abr.", vendas: 0.3, gastos: 0.2 },
  { name: "10 de abr.", vendas: 0.3, gastos: 0.2 },
  { name: "11 de abr.", vendas: 0.3, gastos: 0.2 },
];

const StatCard = ({ title, value, icon: Icon, colorClass }: any) => (
  <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-4">
    <div className={colorClass}>
      <Icon className="w-6 h-6" />
    </div>
    <div className="space-y-1">
      <p className="text-brand-text-secondary text-sm">{title}</p>
      <p className="text-2xl font-bold">{formatCurrency(value)}</p>
    </div>
  </div>
);

export default function Dashboard() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [meta, setMeta] = useState(0);
  const [faturado, setFaturado] = useState(0);
  const [despesasTotal, setDespesasTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const userDocRef = doc(db, "users", auth.currentUser.uid);
    
    const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setMeta(data.meta || 0);
        setFaturado(data.faturado || 0);
        setDespesasTotal(data.despesas || 0);
      } else {
        // Initialize user doc if it doesn't exist
        setDoc(userDocRef, {
          uid: auth.currentUser!.uid,
          email: auth.currentUser!.email,
          meta: 0,
          faturado: 0,
          despesas: 0,
          plan: "free"
        }).catch(err => handleFirestoreError(err, OperationType.CREATE, `users/${auth.currentUser!.uid}`));
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${auth.currentUser!.uid}`);
    });

    return () => unsubscribe();
  }, []);

  const handleSaveMeta = async () => {
    if (!auth.currentUser) return;
    try {
      await updateDoc(doc(db, "users", auth.currentUser.uid), {
        meta: meta,
        faturado: faturado
      });
      setIsModalOpen(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${auth.currentUser.uid}`);
    }
  };

  const progress = meta > 0 ? (faturado / meta) * 100 : 0;
  const dashOffset = 440 - (440 * Math.min(progress, 100)) / 100;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold">Dashboard Financeiro</h1>
        <p className="text-brand-text-secondary">Visão geral do seu negócio este mês.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Vendas Hoje" 
          value={0} 
          icon={DollarSign} 
          colorClass="text-brand-green" 
        />
        <StatCard 
          title="Vendas no Mês" 
          value={faturado} 
          icon={TrendingUp} 
          colorClass="text-blue-500" 
        />
        <StatCard 
          title="Despesas no Mês" 
          value={despesasTotal} 
          icon={TrendingDown} 
          colorClass="text-brand-danger" 
        />
        <StatCard 
          title="Lucro" 
          value={faturado - despesasTotal} 
          icon={TrendingUp} 
          colorClass="text-brand-green" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-brand-card border border-brand-border rounded-2xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Vendas vs Gastos (7 dias)</h2>
            <div className="flex items-center gap-4 text-xs">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-brand-green" />
                <span className="text-brand-text-secondary">Vendas</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-brand-danger" />
                <span className="text-brand-text-secondary">Gastos</span>
              </div>
            </div>
          </div>
          
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorVendas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00c853" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#00c853" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorGastos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff1744" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ff1744" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#a0a0a0" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#a0a0a0" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(value) => `R$ ${value}`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#121212", border: "1px solid #262626", borderRadius: "8px" }}
                  itemStyle={{ fontSize: "12px" }}
                />
                <Area 
                  type="monotone" 
                  dataKey="vendas" 
                  stroke="#00c853" 
                  fillOpacity={1} 
                  fill="url(#colorVendas)" 
                  strokeWidth={2}
                />
                <Area 
                  type="monotone" 
                  dataKey="gastos" 
                  stroke="#ff1744" 
                  fillOpacity={1} 
                  fill="url(#colorGastos)" 
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-brand-green" />
              <h2 className="text-lg font-bold">Meta Mensal</h2>
            </div>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="text-brand-green text-sm font-medium flex items-center gap-1 hover:underline"
            >
              Editar
            </button>
          </div>

          <div className="flex flex-col items-center justify-center space-y-4 py-4">
            <div className="relative w-40 h-40 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  className="text-brand-border"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={440}
                  strokeDashoffset={dashOffset}
                  className="text-brand-green transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold">{Math.round(progress)}%</span>
                <span className="text-xs text-brand-text-secondary">da meta atingida</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-end">
              <div>
                <p className="text-[10px] text-brand-text-secondary uppercase font-bold">Faturado</p>
                <p className="text-lg font-bold">{formatCurrency(faturado)}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-brand-text-secondary uppercase font-bold">Meta</p>
                <p className="text-lg font-bold">{formatCurrency(meta)}</p>
              </div>
            </div>
            <div className="w-full h-2 bg-brand-border rounded-full overflow-hidden">
              <div 
                className="h-full bg-brand-green transition-all duration-1000" 
                style={{ width: `${Math.min(progress, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Editar Meta Mensal"
      >
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-brand-text-secondary uppercase">Valor da Meta</label>
            <input 
              type="number" 
              value={meta}
              onChange={(e) => setMeta(Number(e.target.value))}
              onFocus={(e) => e.target.value === '0' && (e.target.value = '')}
              className="w-full bg-brand-dark border border-brand-border rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-brand-green"
              placeholder="0,00"
            />
          </div>
          <button 
            onClick={handleSaveMeta}
            className="w-full bg-brand-green hover:bg-brand-green-hover text-brand-dark font-bold py-4 rounded-2xl transition-all shadow-lg shadow-brand-green/20"
          >
            Salvar Meta
          </button>
        </div>
      </Modal>
    </div>
  );
}
