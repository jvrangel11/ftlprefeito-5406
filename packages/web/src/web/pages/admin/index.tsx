import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import {
  BarChart2, Package, ShoppingCart, Users, Tag, AlertTriangle,
  TrendingUp, Plus, Edit, Trash2, X, RefreshCw, LogOut,
  Search, Menu
} from "lucide-react";
import { apiFetch } from "../../lib/api";
import { formatBRL } from "../../lib/utils";
import { authClient } from "../../lib/auth";

// ─── Types ───────────────────────────────────────────────────────────────────
interface Stats {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
  revenueToday: number;
  todayRevenue: number;
  todayOrders: number;
  avgTicket: number;
}

interface Product {
  id: number;
  name: string;
  slug: string;
  price: number;
  pixPrice: number | null;
  originalPrice: number | null;
  category?: string;
  categoryId?: number;
  totalStock: number;
  images: string | string[];
  isActive: boolean;
  sizes: string | Array<{ size: string; stock: number }>;
  soldCount: number;
  brand?: string;
  season?: string;
}

interface Order {
  id: number;
  orderNumber: string;
  userId: string;
  total: number;
  status: string;
  paymentMethod: string;
  createdAt: string;
  shippingName?: string;
  shippingEmail?: string;
}

interface Customer {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  orderCount?: number;
  totalSpent?: number;
}

interface Coupon {
  id: number;
  code: string;
  value: number;
  type: string;
  minOrderValue: number | null;
  usageCount: number;
  maxUsage: number | null;
  isActive: boolean;
  expiresAt: string | null;
}

type AdminTab = "dashboard" | "products" | "orders" | "customers" | "coupons" | "inventory";

const STATUS_LABEL: Record<string, string> = {
  pending: "Aguardando", paid: "Pago", processing: "Processando",
  shipped: "Enviado", delivered: "Entregue", cancelled: "Cancelado"
};
const STATUS_COLOR: Record<string, string> = {
  pending: "text-yellow-400", paid: "text-green-400", processing: "text-blue-400",
  shipped: "text-purple-400", delivered: "text-emerald-400", cancelled: "text-red-400"
};

function StatCard({ label, value, sub, icon, color = "text-[#D4AF37]" }: {
  label: string; value: string; sub?: string; icon: React.ReactNode; color?: string
}) {
  return (
    <div className="bg-[#0a0a0a] border border-white/10 rounded p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-400 text-xs uppercase tracking-wider">{label}</p>
          <p className={`text-2xl font-black font-['Montserrat'] mt-1 ${color}`}>{value}</p>
          {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
        </div>
        <div className="text-gray-600">{icon}</div>
      </div>
    </div>
  );
}

const SIZE_OPTIONS = ["P", "M", "G", "GG"];

function getProductImages(images: string | string[]): string[] {
  if (Array.isArray(images)) return images;
  try { return JSON.parse(images); } catch { return []; }
}

export default function AdminDashboard() {
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<AdminTab>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [stats, setStats] = useState<Stats | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [productSearch, setProductSearch] = useState("");
  const [editingProduct, setEditingProduct] = useState<Partial<Product> & { _imagesText?: string; _uploadingImages?: boolean } | null>(null);
  const [productModal, setProductModal] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderSearch, setOrderSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customerSearch, setCustomerSearch] = useState("");
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [couponModal, setCouponModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Partial<Coupon> | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [categories, setCategories] = useState<Array<{ id: number; name: string; slug: string }>>([]);

  useEffect(() => {
    authClient.getSession().then(s => {
      const user = s.data?.user as { role?: string } | undefined;
      if (!s.data?.session || user?.role !== "admin") {
        navigate("/entrar?redirect=/admin");
      }
    });
  }, []);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      if (tab === "dashboard") {
        const r = await apiFetch.get("/api/admin/stats");
        if (r.ok) setStats(await r.json() as Stats);
      } else if (tab === "products" || tab === "inventory") {
        const r = await apiFetch.get("/api/admin/products");
        if (r.ok) {
          const data = await r.json() as { products: Product[] };
          setProducts(data.products || []);
        }
      } else if (tab === "orders") {
        const r = await apiFetch.get("/api/admin/orders");
        if (r.ok) {
          const data = await r.json() as { orders: Order[] };
          setOrders(data.orders || []);
        }
      } else if (tab === "customers") {
        const r = await apiFetch.get("/api/admin/customers");
        if (r.ok) {
          const data = await r.json() as { customers: Customer[] };
          setCustomers(data.customers || []);
        }
      } else if (tab === "coupons") {
        const r = await apiFetch.get("/api/admin/coupons");
        if (r.ok) {
          const data = await r.json() as { coupons: Coupon[] };
          setCoupons(data.coupons || []);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Load categories once on mount
  useEffect(() => {
    apiFetch.get("/api/categories").then(r => r.ok ? r.json() : null).then((d: any) => {
      if (d?.categories) setCategories(d.categories);
    }).catch(() => {});
  }, []);

  const updateOrderStatus = async (id: number, status: string) => {
    if (status === "cancelled") {
      if (!confirm("Isso vai APAGAR o pedido permanentemente. Confirmar?")) return;
      setActionLoading(String(id));
      const res = await apiFetch.delete(`/api/admin/orders/${id}`);
      if (res.ok) setOrders(o => o.filter(x => x.id !== id));
      setActionLoading(null);
      return;
    }
    setActionLoading(String(id));
    await apiFetch.put(`/api/admin/orders/${id}/status`, { status });
    setOrders(o => o.map(x => x.id === id ? { ...x, status } : x));
    setActionLoading(null);
  };

  const deleteProduct = async (id: number) => {
    if (!confirm("Desativar produto?")) return;
    setActionLoading(String(id));
    try {
      const res = await apiFetch.delete(`/api/admin/products/${id}`);
      if (res.ok) {
        setProducts(p => p.filter(x => x.id !== id));
      } else {
        const err = await res.json().catch(() => ({ message: res.statusText }));
        alert(`Erro ao desativar: ${(err as any).message ?? res.status}`);
      }
    } catch (e: any) {
      alert(`Erro: ${e?.message ?? e}`);
    } finally {
      setActionLoading(null);
    }
  };

  const saveProduct = async () => {
    if (!editingProduct) return;
    setActionLoading("product-save");
    try {
      // Build images array — always use images state (array of real URLs), never _imagesText
      const images: string[] = getProductImages(editingProduct.images || "[]")
        .filter(u => u.startsWith("http") || u.startsWith("/"));

      // Build sizes array
      const sizesArr: Array<{ size: string; stock: number }> = Array.isArray(editingProduct.sizes)
        ? (editingProduct.sizes as Array<{ size: string; stock: number }>)
        : (() => { try { return JSON.parse(editingProduct.sizes as string || "[]"); } catch { return []; } })();
      const totalStock = sizesArr.reduce((sum, s) => sum + (Number(s.stock) || 0), 0);

      // Build tags array
      const tagsArr: string[] = Array.isArray(editingProduct.tags)
        ? (editingProduct.tags as string[])
        : (() => { try { return JSON.parse(editingProduct.tags as string || "[]"); } catch { return []; } })();

      // Strip frontend-only and auto fields; send clean payload with plain arrays
      const { _imagesText, _uploadingImages, id, createdAt, updatedAt, soldCount, viewCount, ...rest } = editingProduct as any;
      void _imagesText; void _uploadingImages;

      const payload = {
        ...rest,
        images,      // plain array — backend does JSON.stringify
        sizes: sizesArr,
        tags: tagsArr,
        totalStock,
        pixPrice: rest.pixPrice ?? (rest.price ? rest.price * 0.95 : undefined),
      };

      let res: Response;
      if (editingProduct.id) {
        res = await apiFetch.put(`/api/admin/products/${editingProduct.id}`, payload);
      } else {
        res = await apiFetch.post("/api/admin/products", payload);
      }

      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: res.statusText }));
        alert(`Erro ao salvar: ${(err as any).message ?? res.status}`);
        setActionLoading(null);
        return;
      }

      await fetchData();
      setProductModal(false);
      setEditingProduct(null);
    } catch (e: any) {
      alert(`Erro inesperado: ${e?.message ?? e}`);
    } finally {
      setActionLoading(null);
    }
  };

  const saveCoupon = async () => {
    if (!editingCoupon) return;
    setActionLoading("coupon-save");
    try {
      const { id, createdAt, updatedAt, usedCount, ...rest } = editingCoupon as any;
      void createdAt; void updatedAt; void usedCount;
      let res: Response;
      if (editingCoupon.id) {
        res = await apiFetch.put(`/api/admin/coupons/${editingCoupon.id}`, rest);
      } else {
        res = await apiFetch.post("/api/admin/coupons", rest);
      }
      if (!res.ok) {
        const err = await res.json().catch(() => ({ message: res.statusText }));
        alert(`Erro ao salvar cupom: ${(err as any).message ?? res.status}`);
        return;
      }
      await fetchData();
      setCouponModal(false);
      setEditingCoupon(null);
    } catch (e: any) {
      alert(`Erro inesperado: ${e?.message ?? e}`);
    } finally {
      setActionLoading(null);
    }
  };

  const deleteCoupon = async (id: number) => {
    if (!confirm("Excluir cupom?")) return;
    await apiFetch.delete(`/api/admin/coupons/${id}`);
    setCoupons(c => c.filter(x => x.id !== id));
  };

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: "dashboard", label: "Dashboard", icon: <BarChart2 size={16} /> },
    { id: "products", label: "Produtos", icon: <Package size={16} /> },
    { id: "orders", label: "Pedidos", icon: <ShoppingCart size={16} /> },
    { id: "customers", label: "Clientes", icon: <Users size={16} /> },
    { id: "coupons", label: "Cupons", icon: <Tag size={16} /> },
    { id: "inventory", label: "Estoque", icon: <AlertTriangle size={16} /> },
  ];

  return (
    <div className="min-h-screen bg-black text-white flex">
      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-56 bg-[#050505] border-r border-white/10 flex flex-col transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <div className="p-4 border-b border-white/10">
          <p className="font-black font-['Montserrat'] text-[#D4AF37] tracking-widest text-lg">FTL WEAR</p>
          <p className="text-[10px] text-gray-500 uppercase tracking-wider mt-0.5">Admin Panel</p>
        </div>
        <nav className="flex-1 py-4 px-2 space-y-1">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => { setTab(item.id); setSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded text-sm font-bold transition-all ${
                tab === item.id ? "bg-[#D4AF37] text-black" : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10">
          <button
            onClick={async () => { await authClient.signOut(); navigate("/"); }}
            className="flex items-center gap-2 text-gray-500 hover:text-red-400 transition text-xs"
          >
            <LogOut size={12} /> Sair
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-[#050505] border-b border-white/10 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="lg:hidden text-gray-400 hover:text-white">
              <Menu size={20} />
            </button>
            <h1 className="font-black font-['Montserrat'] text-sm uppercase tracking-widest">
              {navItems.find(n => n.id === tab)?.label}
            </h1>
          </div>
          <button onClick={fetchData} className="text-gray-400 hover:text-[#D4AF37] transition">
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>
        </header>

        <main className="flex-1 p-4 lg:p-6 overflow-auto">

          {/* ─── DASHBOARD ─── */}
          {tab === "dashboard" && (
            <div className="space-y-6">
              {stats ? (
                <>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard label="Receita Total" value={formatBRL(stats.totalRevenue)} sub={`Hoje: ${formatBRL(stats.todayRevenue ?? 0)}`} icon={<TrendingUp size={24} />} />
                    <StatCard label="Pedidos" value={String(stats.totalOrders)} sub={`Hoje: ${stats.todayOrders ?? 0}`} icon={<ShoppingCart size={24} />} />
                    <StatCard label="Clientes" value={String(stats.totalCustomers)} icon={<Users size={24} />} color="text-blue-400" />
                    <StatCard label="Produtos Ativos" value={String(stats.totalProducts)} icon={<Package size={24} />} color="text-purple-400" />
                  </div>
                  <div className="bg-[#0a0a0a] border border-white/10 rounded p-5">
                    <p className="font-bold text-sm font-['Montserrat'] uppercase tracking-wider mb-4">Atalhos</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
                      {[
                        { label: "Ver Pedidos", action: () => setTab("orders") },
                        { label: "Checar Estoque", action: () => setTab("inventory") },
                        { label: "Gerenciar Produtos", action: () => setTab("products") },
                        { label: "Ver Clientes", action: () => setTab("customers") },
                        { label: "Gerenciar Cupons", action: () => setTab("coupons") },
                      ].map(a => (
                        <button key={a.label} onClick={a.action} className="text-left text-[#D4AF37] hover:underline text-xs">
                          → {a.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[1,2,3,4].map(i => <div key={i} className="h-24 bg-[#0a0a0a] rounded animate-pulse" />)}
                </div>
              )}
            </div>
          )}

          {/* ─── PRODUCTS ─── */}
          {tab === "products" && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3 justify-between">
                <div className="relative flex-1 max-w-sm">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    placeholder="Buscar produto..."
                    value={productSearch}
                    onChange={e => setProductSearch(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-white/20 text-white pl-9 pr-4 py-2.5 rounded outline-none focus:border-[#D4AF37] text-sm"
                  />
                </div>
                <button
                  onClick={() => {
                    setEditingProduct({ isActive: true, sizes: "[]", images: "[]", _imagesText: "" });
                    setProductModal(true);
                  }}
                  className="flex items-center gap-2 bg-[#D4AF37] text-black px-4 py-2.5 font-black text-xs uppercase tracking-widest hover:bg-yellow-500 transition"
                >
                  <Plus size={14} /> Novo Produto
                </button>
              </div>

              <div className="bg-[#0a0a0a] border border-white/10 rounded overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
                        <th className="text-left px-4 py-3">Produto</th>
                        <th className="text-left px-4 py-3 hidden sm:table-cell">Marca</th>
                        <th className="text-left px-4 py-3">Preço</th>
                        <th className="text-left px-4 py-3 hidden md:table-cell">Estoque</th>
                        <th className="text-left px-4 py-3 hidden lg:table-cell">Status</th>
                        <th className="px-4 py-3"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {products
                        .filter(p => p.name.toLowerCase().includes(productSearch.toLowerCase()))
                        .map(p => {
                          const imgs = getProductImages(p.images);
                          return (
                            <tr key={p.id} className="border-b border-white/5 hover:bg-white/2 transition">
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-3">
                                  {imgs[0] && <img src={imgs[0]} alt={p.name} className="w-9 h-9 object-cover rounded" />}
                                  <span className="font-bold truncate max-w-[150px]">{p.name}</span>
                                </div>
                              </td>
                              <td className="px-4 py-3 hidden sm:table-cell text-gray-400">{p.brand || "—"}</td>
                              <td className="px-4 py-3 font-bold text-[#D4AF37]">{formatBRL(p.price)}</td>
                              <td className="px-4 py-3 hidden md:table-cell">
                                <span className={p.totalStock <= 5 ? "text-red-400 font-bold" : "text-gray-400"}>{p.totalStock}</span>
                              </td>
                              <td className="px-4 py-3 hidden lg:table-cell">
                                <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${p.isActive ? "text-green-400 bg-green-400/10" : "text-gray-500 bg-white/5"}`}>
                                  {p.isActive ? "Ativo" : "Inativo"}
                                </span>
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2 justify-end">
                                  <button
                                    onClick={() => {
                                      const imgs2 = getProductImages(p.images);
                                      setEditingProduct({ ...p, _imagesText: imgs2.join(", ") });
                                      setProductModal(true);
                                    }}
                                    className="text-gray-400 hover:text-[#D4AF37] transition"
                                  >
                                    <Edit size={14} />
                                  </button>
                                  <button
                                    onClick={() => deleteProduct(p.id)}
                                    disabled={actionLoading === String(p.id)}
                                    className="text-gray-400 hover:text-red-400 transition disabled:opacity-50"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                  {products.length === 0 && !loading && (
                    <div className="text-center py-10 text-gray-500 text-sm">Nenhum produto encontrado</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ─── ORDERS ─── */}
          {tab === "orders" && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1 max-w-sm">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    placeholder="Buscar pedido/email..."
                    value={orderSearch}
                    onChange={e => setOrderSearch(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-white/20 text-white pl-9 pr-4 py-2.5 rounded outline-none focus:border-[#D4AF37] text-sm"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  className="bg-[#0a0a0a] border border-white/20 text-white px-3 py-2.5 rounded text-sm outline-none focus:border-[#D4AF37]"
                >
                  <option value="all">Todos os status</option>
                  {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>

              <div className="bg-[#0a0a0a] border border-white/10 rounded overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
                        <th className="text-left px-4 py-3">Pedido</th>
                        <th className="text-left px-4 py-3 hidden sm:table-cell">Cliente</th>
                        <th className="text-left px-4 py-3">Total</th>
                        <th className="text-left px-4 py-3">Status</th>
                        <th className="text-left px-4 py-3 hidden md:table-cell">Pagamento</th>
                        <th className="text-left px-4 py-3 hidden lg:table-cell">Data</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders
                        .filter(o =>
                          (statusFilter === "all" || o.status === statusFilter) &&
                          (o.orderNumber.toLowerCase().includes(orderSearch.toLowerCase()) ||
                           (o.shippingEmail || "").toLowerCase().includes(orderSearch.toLowerCase()) ||
                           (o.shippingName || "").toLowerCase().includes(orderSearch.toLowerCase()))
                        )
                        .map(order => (
                          <tr key={order.id} className="border-b border-white/5 hover:bg-white/2 transition">
                            <td className="px-4 py-3 font-mono text-xs text-gray-300">{order.orderNumber}</td>
                            <td className="px-4 py-3 hidden sm:table-cell text-gray-400 text-xs">{order.shippingName || "—"}</td>
                            <td className="px-4 py-3 font-bold text-[#D4AF37]">{formatBRL(order.total)}</td>
                            <td className="px-4 py-3">
                              <select
                                value={order.status}
                                onChange={e => updateOrderStatus(order.id, e.target.value)}
                                disabled={actionLoading === String(order.id)}
                                className={`bg-transparent text-xs font-bold border-none outline-none cursor-pointer ${STATUS_COLOR[order.status] || "text-gray-400"}`}
                              >
                                {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k} className="bg-black text-white">{v}</option>)}
                              </select>
                            </td>
                            <td className="px-4 py-3 hidden md:table-cell text-gray-400 text-xs capitalize">{order.paymentMethod || "—"}</td>
                            <td className="px-4 py-3 hidden lg:table-cell text-gray-500 text-xs">
                              {new Date(order.createdAt).toLocaleDateString("pt-BR")}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                  {orders.length === 0 && !loading && (
                    <div className="text-center py-10 text-gray-500 text-sm">Nenhum pedido encontrado</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ─── CUSTOMERS ─── */}
          {tab === "customers" && (
            <div className="space-y-4">
              <div className="relative max-w-sm">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  placeholder="Buscar cliente..."
                  value={customerSearch}
                  onChange={e => setCustomerSearch(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-white/20 text-white pl-9 pr-4 py-2.5 rounded outline-none focus:border-[#D4AF37] text-sm"
                />
              </div>
              <div className="bg-[#0a0a0a] border border-white/10 rounded overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
                        <th className="text-left px-4 py-3">Nome</th>
                        <th className="text-left px-4 py-3">E-mail</th>
                        <th className="text-left px-4 py-3 hidden sm:table-cell">Pedidos</th>
                        <th className="text-left px-4 py-3 hidden md:table-cell">Total Gasto</th>
                        <th className="text-left px-4 py-3 hidden lg:table-cell">Desde</th>
                      </tr>
                    </thead>
                    <tbody>
                      {customers
                        .filter(c =>
                          c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
                          c.email.toLowerCase().includes(customerSearch.toLowerCase())
                        )
                        .map(c => (
                          <tr key={c.id} className="border-b border-white/5 hover:bg-white/2">
                            <td className="px-4 py-3 font-bold">{c.name}</td>
                            <td className="px-4 py-3 text-gray-400 text-xs">{c.email}</td>
                            <td className="px-4 py-3 hidden sm:table-cell text-gray-400">{c.orderCount ?? 0}</td>
                            <td className="px-4 py-3 hidden md:table-cell text-[#D4AF37] font-bold">{formatBRL(c.totalSpent ?? 0)}</td>
                            <td className="px-4 py-3 hidden lg:table-cell text-gray-500 text-xs">
                              {new Date(c.createdAt).toLocaleDateString("pt-BR")}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                  {customers.length === 0 && !loading && (
                    <div className="text-center py-10 text-gray-500 text-sm">Nenhum cliente encontrado</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ─── COUPONS ─── */}
          {tab === "coupons" && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  onClick={() => { setEditingCoupon({ type: "percent", isActive: true }); setCouponModal(true); }}
                  className="flex items-center gap-2 bg-[#D4AF37] text-black px-4 py-2.5 font-black text-xs uppercase tracking-widest hover:bg-yellow-500 transition"
                >
                  <Plus size={14} /> Novo Cupom
                </button>
              </div>
              <div className="bg-[#0a0a0a] border border-white/10 rounded overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
                        <th className="text-left px-4 py-3">Código</th>
                        <th className="text-left px-4 py-3">Desconto</th>
                        <th className="text-left px-4 py-3 hidden sm:table-cell">Uso</th>
                        <th className="text-left px-4 py-3 hidden md:table-cell">Mín. Pedido</th>
                        <th className="text-left px-4 py-3">Status</th>
                        <th className="px-4 py-3"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {coupons.map(c => (
                        <tr key={c.id} className="border-b border-white/5 hover:bg-white/2">
                          <td className="px-4 py-3 font-mono font-bold text-[#D4AF37] tracking-widest">{c.code}</td>
                          <td className="px-4 py-3 font-bold">
                            {c.type === "percent" ? `${c.value}%` : formatBRL(c.value)}
                          </td>
                          <td className="px-4 py-3 hidden sm:table-cell text-gray-400 text-xs">{c.usageCount}/{c.maxUsage ?? "∞"}</td>
                          <td className="px-4 py-3 hidden md:table-cell text-gray-400">{c.minOrderValue ? formatBRL(c.minOrderValue) : "—"}</td>
                          <td className="px-4 py-3">
                            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${c.isActive ? "text-green-400 bg-green-400/10" : "text-gray-500 bg-white/5"}`}>
                              {c.isActive ? "Ativo" : "Inativo"}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2 justify-end">
                              <button onClick={() => { setEditingCoupon(c); setCouponModal(true); }} className="text-gray-400 hover:text-[#D4AF37] transition">
                                <Edit size={14} />
                              </button>
                              <button onClick={() => deleteCoupon(c.id)} className="text-gray-400 hover:text-red-400 transition">
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {coupons.length === 0 && !loading && (
                    <div className="text-center py-10 text-gray-500 text-sm">Nenhum cupom cadastrado</div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ─── INVENTORY ─── */}
          {tab === "inventory" && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4 mb-4">
                <StatCard label="Total" value={String(products.length)} icon={<Package size={20} />} />
                <StatCard label="Estoque Baixo (≤5)" value={String(products.filter(p => p.totalStock <= 5 && p.totalStock > 0).length)} icon={<AlertTriangle size={20} />} color="text-orange-400" />
                <StatCard label="Sem Estoque" value={String(products.filter(p => p.totalStock === 0).length)} icon={<X size={20} />} color="text-red-500" />
              </div>
              <div className="bg-[#0a0a0a] border border-white/10 rounded overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-500">
                        <th className="text-left px-4 py-3">Produto</th>
                        <th className="text-left px-4 py-3">Estoque</th>
                        <th className="text-left px-4 py-3 hidden sm:table-cell">Vendidos</th>
                        <th className="text-left px-4 py-3">Alerta</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...products].sort((a, b) => a.totalStock - b.totalStock).map(p => (
                        <tr key={p.id} className="border-b border-white/5 hover:bg-white/2">
                          <td className="px-4 py-3 font-bold">{p.name}</td>
                          <td className="px-4 py-3">
                            <span className={`font-black font-['Montserrat'] ${p.totalStock === 0 ? "text-red-500" : p.totalStock <= 5 ? "text-orange-400" : "text-white"}`}>
                              {p.totalStock}
                            </span>
                          </td>
                          <td className="px-4 py-3 hidden sm:table-cell text-gray-400">{p.soldCount}</td>
                          <td className="px-4 py-3">
                            {p.totalStock === 0 ? (
                              <span className="text-xs text-red-400 bg-red-400/10 px-2 py-0.5 rounded-full font-bold">Sem estoque</span>
                            ) : p.totalStock <= 5 ? (
                              <span className="text-xs text-orange-400 bg-orange-400/10 px-2 py-0.5 rounded-full font-bold">Baixo</span>
                            ) : (
                              <span className="text-xs text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full font-bold">OK</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ─── PRODUCT MODAL ─── */}
      {productModal && editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="bg-[#0a0a0a] border border-white/20 rounded w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <h3 className="font-black font-['Montserrat'] text-sm uppercase tracking-widest">
                {editingProduct.id ? "Editar Produto" : "Novo Produto"}
              </h3>
              <button onClick={() => { setProductModal(false); setEditingProduct(null); }} className="text-gray-400 hover:text-white"><X size={18} /></button>
            </div>
            <div className="p-5 space-y-3">
              {[
                { key: "name", label: "Nome" },
                { key: "slug", label: "Slug (URL)" },
                { key: "brand", label: "Marca" },
                { key: "season", label: "Temporada" },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1">{f.label}</label>
                  <input
                    value={(editingProduct[f.key as keyof typeof editingProduct] as string) ?? ""}
                    onChange={e => setEditingProduct(p => ({ ...p, [f.key]: e.target.value }))}
                    className="w-full bg-black border border-white/20 text-white px-3 py-2 rounded outline-none focus:border-[#D4AF37] text-sm"
                  />
                </div>
              ))}
              {/* Categoria */}
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Categoria</label>
                <select
                  value={editingProduct.categoryId ?? ""}
                  onChange={e => setEditingProduct(p => ({ ...p, categoryId: e.target.value ? Number(e.target.value) : undefined }))}
                  className="w-full bg-black border border-white/20 text-white px-3 py-2 rounded outline-none focus:border-[#D4AF37] text-sm"
                >
                  <option value="">Sem categoria</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              {/* Descrição */}
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Descrição</label>
                <textarea
                  rows={3}
                  value={(editingProduct as any).description ?? ""}
                  onChange={e => setEditingProduct(p => ({ ...p, description: e.target.value }))}
                  className="w-full bg-black border border-white/20 text-white px-3 py-2 rounded outline-none focus:border-[#D4AF37] text-sm resize-none"
                  placeholder="Descrição do produto..."
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { key: "price", label: "Preço (R$)" },
                  { key: "originalPrice", label: "Preço original" },
                ].map(f => (
                  <div key={f.key}>
                    <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1">{f.label}</label>
                    <input
                      type="number"
                      value={(editingProduct[f.key as keyof typeof editingProduct] as number) ?? ""}
                      onChange={e => setEditingProduct(p => ({ ...p, [f.key]: Number(e.target.value) }))}
                      className="w-full bg-black border border-white/20 text-white px-3 py-2 rounded outline-none focus:border-[#D4AF37] text-sm"
                    />
                  </div>
                ))}
              </div>
              {/* Per-size stock */}
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wider block mb-2">Estoque por Tamanho</label>
                <div className="grid grid-cols-4 gap-2">
                  {SIZE_OPTIONS.map(sz => {
                    const sizesArr: Array<{ size: string; stock: number }> = Array.isArray(editingProduct.sizes)
                      ? editingProduct.sizes as Array<{ size: string; stock: number }>
                      : (() => { try { return JSON.parse((editingProduct.sizes as string) || "[]"); } catch { return []; } })();
                    const entry = sizesArr.find(s => s.size === sz);
                    return (
                      <div key={sz} className="flex flex-col items-center gap-1">
                        <span className="text-xs font-bold text-[#D4AF37]">{sz}</span>
                        <input
                          type="number"
                          min={0}
                          value={entry?.stock ?? 0}
                          onChange={e => {
                            const val = Number(e.target.value);
                            setEditingProduct(p => {
                              if (!p) return p;
                              const arr: Array<{ size: string; stock: number }> = Array.isArray(p.sizes)
                                ? [...(p.sizes as Array<{ size: string; stock: number }>)]
                                : (() => { try { return JSON.parse((p.sizes as string) || "[]"); } catch { return []; } })();
                              const idx = arr.findIndex(s => s.size === sz);
                              if (idx >= 0) { arr[idx] = { size: sz, stock: val }; }
                              else { arr.push({ size: sz, stock: val }); }
                              return { ...p, sizes: arr };
                            });
                          }}
                          className="w-full bg-black border border-white/20 text-white px-2 py-2 rounded outline-none focus:border-[#D4AF37] text-sm text-center"
                        />
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Total: {(() => {
                    const arr: Array<{ size: string; stock: number }> = Array.isArray(editingProduct.sizes)
                      ? editingProduct.sizes as Array<{ size: string; stock: number }>
                      : (() => { try { return JSON.parse((editingProduct.sizes as string) || "[]"); } catch { return []; } })();
                    return arr.reduce((s, x) => s + (Number(x.stock) || 0), 0);
                  })()} unidades
                </p>
              </div>
              {/* Image upload */}
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wider block mb-2">Imagens do Produto</label>
                {/* Existing images preview */}
                {getProductImages(editingProduct.images || "[]").length > 0 && (
                  <div className="flex gap-2 flex-wrap mb-2">
                    {getProductImages(editingProduct.images || "[]").map((url, i) => (
                      <div key={i} className="relative group">
                        <img src={url} alt="" className="w-16 h-16 object-cover rounded border border-white/20" />
                        <button
                          type="button"
                          onClick={() => {
                            const imgs = getProductImages(editingProduct.images || "[]").filter((_, j) => j !== i);
                            setEditingProduct(p => ({ ...p, images: JSON.stringify(imgs), _imagesText: imgs.join(", ") }));
                          }}
                          className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-4 h-4 text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                        >×</button>
                      </div>
                    ))}
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={editingProduct._uploadingImages}
                  onChange={async e => {
                    const files = Array.from(e.target.files || []);
                    if (!files.length) return;
                    setEditingProduct(p => ({ ...p, _uploadingImages: true }));
                    const newUrls: string[] = [];
                    for (const file of files) {
                      try {
                        const fd = new FormData();
                        fd.append("file", file);
                        const token = localStorage.getItem("ftl_bearer_token") ?? "";
                        const res = await fetch("/api/upload/image", {
                          method: "POST",
                          headers: token ? { Authorization: `Bearer ${token}` } : {},
                          body: fd,
                        });
                        if (res.ok) {
                          const { url } = await res.json() as { url: string };
                          newUrls.push(url);
                        } else {
                          const err = await res.json().catch(() => ({ message: res.statusText }));
                          alert(`Erro ao enviar ${file.name}: ${(err as any).message}`);
                        }
                      } catch (err: any) {
                        alert(`Erro ao enviar ${file.name}: ${err?.message}`);
                      }
                    }
                    setEditingProduct(p => {
                      const existing = getProductImages(p?.images || "[]");
                      const all = [...existing, ...newUrls];
                      return { ...p, images: JSON.stringify(all), _imagesText: all.join(", "), _uploadingImages: false };
                    });
                    e.target.value = "";
                  }}
                  className="w-full text-sm text-gray-400 file:mr-3 file:py-2 file:px-4 file:rounded file:border-0 file:text-xs file:font-bold file:bg-[#D4AF37] file:text-black hover:file:bg-yellow-500 cursor-pointer"
                />
                {editingProduct._uploadingImages && <p className="text-xs text-[#D4AF37] mt-1">Enviando para servidor...</p>}
                <p className="text-xs text-gray-500 mt-1">Ou cole URLs (separadas por vírgula):</p>
                <textarea
                  rows={1}
                  value={editingProduct._imagesText ?? ""}
                  onChange={e => {
                    const urls = e.target.value.split(",").map(s => s.trim()).filter(Boolean);
                    setEditingProduct(p => ({ ...p, _imagesText: e.target.value, images: JSON.stringify(urls) }));
                  }}
                  className="w-full bg-black border border-white/20 text-white px-3 py-2 rounded outline-none focus:border-[#D4AF37] text-sm resize-none mt-1"
                  placeholder="https://..., https://..."
                />
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={editingProduct.isActive ?? true}
                  onChange={e => setEditingProduct(p => ({ ...p, isActive: e.target.checked }))}
                  id="prod-active"
                  className="accent-[#D4AF37]"
                />
                <label htmlFor="prod-active" className="text-sm text-gray-300">Produto ativo</label>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={saveProduct}
                  disabled={actionLoading === "product-save"}
                  className="flex-1 bg-[#D4AF37] text-black py-3 font-black text-xs uppercase tracking-widest hover:bg-yellow-500 transition disabled:opacity-50"
                >
                  {actionLoading === "product-save" ? "SALVANDO..." : "SALVAR"}
                </button>
                <button onClick={() => { setProductModal(false); setEditingProduct(null); }} className="px-6 border border-white/20 text-gray-400 py-3 text-xs hover:border-white/40 transition">
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── COUPON MODAL ─── */}
      {couponModal && editingCoupon && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="bg-[#0a0a0a] border border-white/20 rounded w-full max-w-md">
            <div className="p-5 border-b border-white/10 flex items-center justify-between">
              <h3 className="font-black font-['Montserrat'] text-sm uppercase tracking-widest">
                {editingCoupon.id ? "Editar Cupom" : "Novo Cupom"}
              </h3>
              <button onClick={() => { setCouponModal(false); setEditingCoupon(null); }} className="text-gray-400 hover:text-white"><X size={18} /></button>
            </div>
            <div className="p-5 space-y-3">
              <div>
                <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Código</label>
                <input
                  value={editingCoupon.code || ""}
                  onChange={e => setEditingCoupon(c => ({ ...c, code: e.target.value.toUpperCase() }))}
                  placeholder="EXEMPLO10"
                  className="w-full bg-black border border-white/20 text-white px-3 py-2 rounded outline-none focus:border-[#D4AF37] text-sm tracking-widest"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Tipo</label>
                  <select
                    value={editingCoupon.type || "percent"}
                    onChange={e => setEditingCoupon(c => ({ ...c, type: e.target.value }))}
                    className="w-full bg-black border border-white/20 text-white px-3 py-2 rounded outline-none focus:border-[#D4AF37] text-sm"
                  >
                    <option value="percent">Percentual (%)</option>
                    <option value="fixed">Fixo (R$)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1">
                    Valor ({editingCoupon.type === "percent" ? "%" : "R$"})
                  </label>
                  <input
                    type="number"
                    value={editingCoupon.value || ""}
                    onChange={e => setEditingCoupon(c => ({ ...c, value: Number(e.target.value) }))}
                    className="w-full bg-black border border-white/20 text-white px-3 py-2 rounded outline-none focus:border-[#D4AF37] text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Pedido mínimo</label>
                  <input
                    type="number"
                    value={editingCoupon.minOrderValue || ""}
                    onChange={e => setEditingCoupon(c => ({ ...c, minOrderValue: e.target.value ? Number(e.target.value) : null }))}
                    placeholder="Opcional"
                    className="w-full bg-black border border-white/20 text-white px-3 py-2 rounded outline-none focus:border-[#D4AF37] text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1">Limite de uso</label>
                  <input
                    type="number"
                    value={editingCoupon.maxUsage || ""}
                    onChange={e => setEditingCoupon(c => ({ ...c, maxUsage: e.target.value ? Number(e.target.value) : null }))}
                    placeholder="Ilimitado"
                    className="w-full bg-black border border-white/20 text-white px-3 py-2 rounded outline-none focus:border-[#D4AF37] text-sm"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={editingCoupon.isActive ?? true}
                  onChange={e => setEditingCoupon(c => ({ ...c, isActive: e.target.checked }))}
                  id="coupon-active"
                  className="accent-[#D4AF37]"
                />
                <label htmlFor="coupon-active" className="text-sm text-gray-300">Cupom ativo</label>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={saveCoupon}
                  disabled={actionLoading === "coupon-save"}
                  className="flex-1 bg-[#D4AF37] text-black py-3 font-black text-xs uppercase tracking-widest hover:bg-yellow-500 transition disabled:opacity-50"
                >
                  {actionLoading === "coupon-save" ? "SALVANDO..." : "SALVAR"}
                </button>
                <button onClick={() => { setCouponModal(false); setEditingCoupon(null); }} className="px-6 border border-white/20 text-gray-400 py-3 text-xs hover:border-white/40 transition">
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
