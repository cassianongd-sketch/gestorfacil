import React, { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  DollarSign, 
  BarChart3, 
  FileText, 
  Users, 
  Star, 
  Settings, 
  LogOut,
  Bell,
  Sun,
  User
} from "lucide-react";
import { cn } from "@/src/lib/utils";
import { auth, db } from "../firebase";
import { signOut } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/" },
  { icon: ShoppingCart, label: "Vendas", path: "/vendas" },
  { icon: Package, label: "Produtos", path: "/produtos" },
  { icon: DollarSign, label: "Despesas", path: "/despesas" },
  { icon: BarChart3, label: "Relatórios", path: "/relatorios" },
  { icon: FileText, label: "Relatórios Mensais", path: "/relatorios-mensais" },
  { icon: Users, label: "Fiados (Pendura)", path: "/fiados" },
  { icon: Star, label: "Planos de Gestão", path: "/planos" },
  { icon: Settings, label: "Configurações", path: "/configuracoes" },
];

export default function Sidebar() {
  const navigate = useNavigate();
  const [storeName, setStoreName] = useState("Minha Loja");

  useEffect(() => {
    if (!auth.currentUser) return;
    const unsubscribe = onSnapshot(doc(db, "users", auth.currentUser.uid), (docSnap) => {
      if (docSnap.exists()) {
        setStoreName(docSnap.data().storeName || "Minha Loja");
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  return (
    <aside className="w-64 bg-brand-dark border-r border-brand-border flex flex-col h-screen sticky top-0">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-brand-green rounded-lg flex items-center justify-center">
          <span className="text-brand-dark font-bold text-xl">G</span>
        </div>
        <h1 className="text-xl font-bold tracking-tight">Gestão Fácil Pro</h1>
      </div>

      <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium",
                isActive
                  ? "bg-brand-green/10 text-brand-green"
                  : "text-brand-text-secondary hover:bg-brand-border hover:text-white"
              )
            }
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-brand-border space-y-4">
        <div className="flex items-center justify-between px-2">
          <div className="flex gap-2">
            <button className="p-2 text-brand-text-secondary hover:text-white transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <button className="p-2 text-brand-text-secondary hover:text-white transition-colors">
              <Sun className="w-5 h-5" />
            </button>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-brand-text-secondary uppercase font-bold">Seu Plano</p>
            <p className="text-[11px] text-brand-green font-bold leading-none">PLANO GRATUITO</p>
          </div>
        </div>

        <div className="bg-brand-border/30 rounded-xl p-3 flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-border rounded-full flex items-center justify-center overflow-hidden">
            <User className="w-6 h-6 text-brand-text-secondary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold truncate">{storeName}</p>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 bg-brand-green rounded-full" />
              <p className="text-[10px] text-brand-green font-bold uppercase truncate">Backup Automático Ativo</p>
            </div>
          </div>
        </div>

        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 text-brand-danger hover:bg-brand-danger/10 rounded-lg transition-colors text-sm font-medium"
        >
          <LogOut className="w-5 h-5" />
          Sair da conta
        </button>
      </div>
    </aside>
  );
}
