import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Package, User, MapPin, LogOut, ChevronRight, Clock } from "lucide-react";
import { authClient } from "../lib/auth";
import { apiFetch } from "../lib/api";
import { formatBRL } from "../lib/utils";

interface Order {
  id: number;
  orderNumber: string;
  total: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
}

const STATUS_LABEL: Record<string, string> = {
  pending: "Aguardando Pagamento",
  paid: "Pago",
  processing: "Processando",
  shipped: "Enviado",
  delivered: "Entregue",
  cancelled: "Cancelado",
};

const STATUS_COLOR: Record<string, string> = {
  pending: "text-yellow-400 bg-yellow-400/10",
  paid: "text-green-400 bg-green-400/10",
  processing: "text-blue-400 bg-blue-400/10",
  shipped: "text-purple-400 bg-purple-400/10",
  delivered: "text-emerald-400 bg-emerald-400/10",
  cancelled: "text-red-400 bg-red-400/10",
};

type Tab = "pedidos" | "perfil" | "enderecos";

export default function Conta() {
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<Tab>("pedidos");
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [session, setSession] = useState<{ user: { name: string; email: string } } | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileName, setProfileName] = useState("");

  useEffect(() => {
    authClient.getSession().then(s => {
      if (!s.data?.session) {
        navigate("/entrar?redirect=/conta");
        return;
      }
      const u = s.data.user as { name: string; email: string };
      setSession({ user: u });
      setProfileName(u.name || "");
    });
  }, []);

  useEffect(() => {
    if (tab === "pedidos" && session) {
      setOrdersLoading(true);
      apiFetch.get("/api/orders/my")
        .then(r => r.json())
        .then((data: unknown) => {
          const d = data as { orders?: Order[] };
          if (d?.orders) setOrders(d.orders);
        })
        .catch(() => {})
        .finally(() => setOrdersLoading(false));
    }
  }, [tab, session]);

  const handleSignOut = async () => {
    await authClient.signOut();
    navigate("/");
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "pedidos", label: "Meus Pedidos", icon: <Package size={16} /> },
    { id: "perfil", label: "Perfil", icon: <User size={16} /> },
    { id: "enderecos", label: "Endereços", icon: <MapPin size={16} /> },
  ];

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-16 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-black font-['Montserrat'] uppercase tracking-widest text-[#D4AF37]">Minha Conta</h1>
            {session && <p className="text-gray-400 text-sm mt-0.5">Olá, {session.user.name}!</p>}
          </div>
          <button onClick={handleSignOut} className="flex items-center gap-2 text-gray-400 hover:text-red-400 transition text-sm">
            <LogOut size={14} /> Sair
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <nav className="lg:col-span-1 space-y-1">
            {tabs.map(t => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded text-sm font-bold transition-all ${
                  tab === t.id ? "bg-[#D4AF37] text-black" : "bg-[#0a0a0a] text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <span className="flex items-center gap-2">{t.icon}{t.label}</span>
                <ChevronRight size={14} />
              </button>
            ))}
          </nav>

          {/* Content */}
          <div className="lg:col-span-3">
            {tab === "pedidos" && (
              <div>
                <h2 className="font-black font-['Montserrat'] text-sm uppercase tracking-widest mb-4">Meus Pedidos</h2>
                {ordersLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map(i => <div key={i} className="h-20 bg-[#0a0a0a] rounded animate-pulse" />)}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-16 bg-[#0a0a0a] rounded border border-white/10">
                    <Package size={40} className="text-gray-600 mx-auto mb-3" />
                    <p className="text-gray-400">Você ainda não fez nenhum pedido</p>
                    <button onClick={() => navigate("/produtos")} className="mt-4 text-[#D4AF37] text-sm hover:underline">
                      Explorar produtos
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map(order => (
                      <div key={order.id} className="bg-[#0a0a0a] border border-white/10 rounded p-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-bold text-sm font-['Montserrat'] font-mono">{order.orderNumber}</p>
                            <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                              <Clock size={10} />
                              {new Date(order.createdAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-black text-[#D4AF37] font-['Montserrat']">{formatBRL(order.total)}</p>
                            <span className={`text-xs px-2 py-0.5 rounded-full font-bold mt-1 inline-block ${STATUS_COLOR[order.status] || "text-gray-400 bg-gray-400/10"}`}>
                              {STATUS_LABEL[order.status] || order.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "perfil" && (
              <div>
                <h2 className="font-black font-['Montserrat'] text-sm uppercase tracking-widest mb-4">Meu Perfil</h2>
                <div className="bg-[#0a0a0a] border border-white/10 rounded p-5 space-y-4">
                  <div>
                    <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1.5">Nome</label>
                    <input
                      value={profileName}
                      onChange={e => setProfileName(e.target.value)}
                      className="w-full bg-black border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1.5">E-mail</label>
                    <input
                      value={session?.user.email || ""}
                      disabled
                      className="w-full bg-black border border-white/10 text-gray-500 px-4 py-3 rounded text-sm cursor-not-allowed"
                    />
                  </div>
                  <div className="flex items-center gap-3 pt-2">
                    <button
                      onClick={() => { setProfileSaved(true); setTimeout(() => setProfileSaved(false), 2000); }}
                      className="bg-[#D4AF37] text-black px-6 py-3 font-black text-xs uppercase tracking-widest hover:bg-yellow-500 transition"
                    >
                      SALVAR
                    </button>
                    {profileSaved && <span className="text-green-400 text-sm">Salvo!</span>}
                  </div>
                </div>
              </div>
            )}

            {tab === "enderecos" && (
              <div>
                <h2 className="font-black font-['Montserrat'] text-sm uppercase tracking-widest mb-4">Endereços Salvos</h2>
                <div className="text-center py-16 bg-[#0a0a0a] rounded border border-white/10">
                  <MapPin size={40} className="text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-400">Nenhum endereço salvo</p>
                  <p className="text-xs text-gray-600 mt-1">Endereços são salvos ao finalizar um pedido</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
