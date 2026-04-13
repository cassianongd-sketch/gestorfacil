import React from "react";
import { History, FileText } from "lucide-react";

export default function RelatoriosMensais() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold">Relatórios Mensais</h1>
        <p className="text-brand-text-secondary">Histórico de fechamentos mensais da sua loja.</p>
      </header>

      <div className="bg-brand-card border border-brand-border rounded-2xl p-6 space-y-6">
        <div className="flex items-center gap-2 text-xs text-brand-text-secondary uppercase font-bold">
          <History className="w-4 h-4" />
          Histórico Automático por Mês
        </div>

        <div className="border-2 border-dashed border-brand-border rounded-2xl py-20 flex flex-col items-center justify-center space-y-4">
          <div className="bg-brand-border/30 p-4 rounded-xl">
            <FileText className="w-10 h-10 text-brand-text-secondary" />
          </div>
          <p className="text-brand-text-secondary">Nenhum dado encontrado para gerar relatórios.</p>
        </div>
      </div>
    </div>
  );
}
