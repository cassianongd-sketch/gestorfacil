import React, { useState } from "react";
import { Save, Download, FileSpreadsheet, CheckCircle2 } from "lucide-react";
import { formatCurrency } from "@/src/lib/utils";
import { motion, AnimatePresence } from "motion/react";

export default function Relatorios() {
  const [filter, setFilter] = useState("Este Mês");
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const handleAction = (message: string) => {
    setSuccessMessage(message);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Relatórios Detalhados</h1>
          <p className="text-brand-text-secondary">Analise o desempenho financeiro do seu negócio.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={() => handleAction("Relatório salvo no aplicativo!")}
            className="bg-brand-card border border-brand-border hover:bg-brand-border text-white font-bold px-4 py-2 rounded-xl flex items-center gap-2 transition-colors text-sm"
          >
            <Save className="w-4 h-4" />
            Salvar no App
          </button>
          <button 
            onClick={() => handleAction("Download do PDF iniciado...")}
            className="bg-brand-card border border-brand-border hover:bg-brand-border text-white font-bold px-4 py-2 rounded-xl flex items-center gap-2 transition-colors text-sm"
          >
            <Download className="w-4 h-4" />
            Baixar PDF
          </button>
          <button 
            onClick={() => handleAction("Exportando para planilhas...")}
            className="bg-brand-green hover:bg-brand-green-hover text-brand-dark font-bold px-4 py-2 rounded-xl flex items-center gap-2 transition-colors text-sm"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Abrir em Planilhas
          </button>
        </div>
      </header>

      <AnimatePresence>
        {showSuccess && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-brand-green/10 border border-brand-green/20 p-4 rounded-xl flex items-center gap-3 text-brand-green"
          >
            <CheckCircle2 className="w-5 h-5" />
            <p className="text-sm font-medium">{successMessage}</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex gap-2 p-1 bg-brand-card border border-brand-border rounded-xl w-fit">
        {["Hoje", "Esta Semana", "Este Mês", "Tudo"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-6 py-2 rounded-lg text-sm font-medium transition-colors ${
              f === filter
                ? "bg-brand-border text-white"
                : "text-brand-text-secondary hover:text-white"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-2">
          <p className="text-[10px] text-brand-text-secondary uppercase font-bold">Total de Vendas</p>
          <p className="text-2xl font-bold text-brand-green">{formatCurrency(0)}</p>
        </div>
        <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-2">
          <p className="text-[10px] text-brand-text-secondary uppercase font-bold">Total de Despesas</p>
          <p className="text-2xl font-bold text-brand-danger">{formatCurrency(0)}</p>
        </div>
        <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-2">
          <p className="text-[10px] text-brand-text-secondary uppercase font-bold">Saldo do Período</p>
          <p className="text-2xl font-bold text-brand-green">{formatCurrency(0)}</p>
        </div>
      </div>

      <div className="bg-brand-card border border-brand-border rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-brand-border bg-brand-card/50">
          <h2 className="font-bold">Extrato de Movimentações</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-brand-border text-[10px] text-brand-text-secondary uppercase font-bold tracking-wider">
                <th className="px-6 py-4">Data</th>
                <th className="px-6 py-4">Tipo</th>
                <th className="px-6 py-4">Descrição</th>
                <th className="px-6 py-4 text-right">Valor</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={4} className="px-6 py-20 text-center">
                  <p className="text-brand-text-secondary">Nenhum dado encontrado para gerar relatórios em {filter}.</p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
