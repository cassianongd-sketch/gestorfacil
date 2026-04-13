import React, { useState, useEffect } from "react";
import { Store, Bell, Target, Clock, Save, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/src/lib/utils";
import { db, auth, handleFirestoreError, OperationType } from "../firebase";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";

export default function Configuracoes() {
  const [storeName, setStoreName] = useState("Minha Loja");
  const [alerts, setAlerts] = useState({
    metas: true,
    fiados: true
  });
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) return;

    const userDocRef = doc(db, "users", auth.currentUser.uid);
    const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setStoreName(data.storeName || "Minha Loja");
        setAlerts({
          metas: data.alertsEnabled !== false,
          fiados: data.alertsEnabled !== false
        });
      }
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `users/${auth.currentUser?.uid}`);
    });

    return () => unsubscribe();
  }, []);

  const handleSave = async () => {
    if (!auth.currentUser) return;
    try {
      await updateDoc(doc(db, "users", auth.currentUser.uid), {
        storeName,
        alertsEnabled: alerts.metas && alerts.fiados
      });
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${auth.currentUser.uid}`);
    }
  };

  return (
    <div className="space-y-8 relative">
      <AnimatePresence>
        {showSuccess && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-8 right-8 bg-brand-green text-brand-dark px-6 py-3 rounded-2xl font-bold flex items-center gap-2 z-50 shadow-xl"
          >
            <CheckCircle2 className="w-5 h-5" />
            Configurações salvas com sucesso!
          </motion.div>
        )}
      </AnimatePresence>

      <header>
        <h1 className="text-3xl font-bold">Configurações do Negócio</h1>
        <p className="text-brand-text-secondary">Personalize o Gestão Fácil Pro para o seu perfil comercial.</p>
      </header>

      <div className="max-w-4xl space-y-6">
        <section className="bg-brand-card border border-brand-border rounded-3xl p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-green/10 rounded-xl flex items-center justify-center">
              <Store className="w-5 h-5 text-brand-green" />
            </div>
            <h2 className="text-xl font-bold">Perfil da Loja</h2>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] text-brand-text-secondary uppercase font-bold tracking-wider">
              Nome do Estabelecimento
            </label>
            <input 
              type="text" 
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full bg-brand-dark border border-brand-border rounded-xl py-3 px-4 text-sm focus:outline-none focus:border-brand-green transition-colors"
            />
          </div>
        </section>

        <section className="bg-brand-card border border-brand-border rounded-3xl p-8 space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-500/10 rounded-xl flex items-center justify-center">
              <Bell className="w-5 h-5 text-orange-500" />
            </div>
            <h2 className="text-xl font-bold">Alertas Automáticos</h2>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-brand-dark/50 border border-brand-border rounded-2xl">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-brand-green/10 rounded-xl flex items-center justify-center">
                  <Target className="w-5 h-5 text-brand-green" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">Metas de Faturamento</h4>
                  <p className="text-xs text-brand-text-secondary">Alertar sobre o progresso das suas metas mensais.</p>
                </div>
              </div>
              <button 
                onClick={() => setAlerts({ ...alerts, metas: !alerts.metas })}
                className={cn(
                  "relative inline-flex items-center w-11 h-6 rounded-full transition-colors",
                  alerts.metas ? "bg-brand-green" : "bg-brand-border"
                )}
              >
                <div className={cn(
                  "absolute left-[2px] top-[2px] bg-white w-5 h-5 rounded-full transition-transform",
                  alerts.metas ? "translate-x-5" : "translate-x-0"
                )} />
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-brand-dark/50 border border-brand-border rounded-2xl">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-brand-danger/10 rounded-xl flex items-center justify-center">
                  <Clock className="w-5 h-5 text-brand-danger" />
                </div>
                <div>
                  <h4 className="font-bold text-sm">Fiados Pendentes</h4>
                  <p className="text-xs text-brand-text-secondary">Lembrar de cobranças que estão abertas há mais de 7 dias.</p>
                </div>
              </div>
              <button 
                onClick={() => setAlerts({ ...alerts, fiados: !alerts.fiados })}
                className={cn(
                  "relative inline-flex items-center w-11 h-6 rounded-full transition-colors",
                  alerts.fiados ? "bg-brand-green" : "bg-brand-border"
                )}
              >
                <div className={cn(
                  "absolute left-[2px] top-[2px] bg-white w-5 h-5 rounded-full transition-transform",
                  alerts.fiados ? "translate-x-5" : "translate-x-0"
                )} />
              </button>
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button 
            onClick={handleSave}
            className="bg-brand-green hover:bg-brand-green-hover text-brand-dark font-bold px-8 py-3 rounded-2xl flex items-center gap-2 transition-all shadow-lg shadow-brand-green/20"
          >
            <Save className="w-5 h-5" />
            Salvar Configurações
          </button>
        </div>
      </div>
    </div>
  );
}
