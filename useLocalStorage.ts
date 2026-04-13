import React, { useState } from "react";
import { Check, Star, Zap, ShieldCheck, CheckCircle2 } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { motion, AnimatePresence } from "motion/react";

const plans = [
  {
    name: "Plano Gratuito",
    price: "R$ 0",
    description: "Ideal para quem está começando.",
    icon: Zap,
    iconColor: "text-brand-green",
    features: [
      "Vendas ilimitadas",
      "Até 20 produtos cadastrados",
      "Dashboard financeiro básico",
      "Exportação Excel/PDF",
      "Suporte via comunidade",
    ],
    buttonText: "Plano Atual",
    current: true,
  },
  {
    name: "Plano Profissional",
    price: "R$ 49,90",
    period: "/mês",
    description: "Para negócios em crescimento.",
    icon: Star,
    iconColor: "text-blue-500",
    features: [
      "Vendas ilimitadas",
      "Produtos ilimitados",
      "Relatórios avançados",
      "Backup automático",
      "Suporte prioritário",
    ],
    buttonText: "Assinar Agora",
    popular: true,
  },
  {
    name: "Plano Premium",
    price: "R$ 89,90",
    period: "/mês",
    description: "Gestão completa e inteligência.",
    icon: Zap,
    iconColor: "text-purple-500",
    features: [
      "Tudo do Plano Pro",
      "Produtos ilimitados",
      "Gráficos avançados",
      "Previsão de faturamento (IA)",
      "Multi-usuários",
      "Consultoria mensal",
    ],
    buttonText: "Assinar Agora",
  },
];

export default function Planos() {
  const [showSuccess, setShowSuccess] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState("");

  const handleSubscribe = (planName: string) => {
    setSelectedPlan(planName);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  return (
    <div className="space-y-12">
      <header className="text-center space-y-4">
        <h1 className="text-4xl font-bold">Escolha o plano ideal</h1>
        <p className="text-brand-text-secondary max-w-2xl mx-auto">
          Potencialize seu negócio com ferramentas profissionais de gestão.
        </p>
      </header>

      <AnimatePresence>
        {showSuccess && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-brand-green/10 border border-brand-green/20 p-4 rounded-xl flex items-center gap-3 text-brand-green max-w-md mx-auto"
          >
            <CheckCircle2 className="w-5 h-5" />
            <p className="text-sm font-medium">Redirecionando para o checkout do {selectedPlan}...</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {plans.map((plan) => (
          <div 
            key={plan.name}
            className={cn(
              "relative bg-brand-card border rounded-3xl p-8 flex flex-col space-y-8 transition-all hover:scale-[1.02]",
              plan.popular ? "border-brand-green ring-1 ring-brand-green" : "border-brand-border",
              plan.current && "opacity-80"
            )}
          >
            {plan.popular && (
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-brand-green text-brand-dark text-[10px] font-bold uppercase px-4 py-1 rounded-full">
                Mais Popular
              </div>
            )}

            <div className="space-y-4">
              <div className={cn("w-12 h-12 rounded-xl bg-brand-border/30 flex items-center justify-center", plan.iconColor)}>
                <plan.icon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-bold">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mt-2">
                  <span className="text-3xl font-bold">{plan.price}</span>
                  {plan.period && <span className="text-brand-text-secondary text-sm">{plan.period}</span>}
                </div>
                <p className="text-brand-text-secondary text-sm mt-2">{plan.description}</p>
              </div>
            </div>

            <ul className="flex-1 space-y-4">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-3 text-sm">
                  <Check className="w-5 h-5 text-brand-green shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <button 
              onClick={() => !plan.current && handleSubscribe(plan.name)}
              className={cn(
                "w-full py-4 rounded-2xl font-bold transition-all",
                plan.current 
                  ? "bg-brand-border text-brand-text-secondary cursor-default" 
                  : plan.popular
                    ? "bg-brand-green hover:bg-brand-green-hover text-brand-dark shadow-lg shadow-brand-green/20"
                    : "bg-white text-brand-dark hover:bg-gray-100"
              )}
            >
              {plan.buttonText}
            </button>
          </div>
        ))}
      </div>

      <div className="bg-brand-card border border-brand-border rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-brand-green/10 rounded-xl flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-brand-green" />
          </div>
          <div>
            <h4 className="font-bold">Pagamento 100% Seguro</h4>
            <p className="text-sm text-brand-text-secondary">Aceitamos Pix, Cartão de Crédito e Boleto.</p>
          </div>
        </div>
        <div className="flex items-center gap-6 opacity-50 grayscale">
          <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" className="h-4" referrerPolicy="no-referrer" />
          <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-8" referrerPolicy="no-referrer" />
          <img src="https://upload.wikimedia.org/wikipedia/commons/a/a2/Logo_Pix.png" alt="Pix" className="h-6" referrerPolicy="no-referrer" />
        </div>
      </div>
    </div>
  );
}
