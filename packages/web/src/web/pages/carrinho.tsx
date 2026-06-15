import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Trash2, Plus, Minus, ShoppingBag, Tag, X } from "lucide-react";
import { getCart, saveCart, CartItem } from "../lib/cart";
import { apiFetch } from "../lib/api";
import { formatBRL } from "../lib/utils";

export default function Carrinho() {
  const [, navigate] = useLocation();
  const [items, setItems] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number; type: string; value: number } | null>(null);
  const [couponError, setCouponError] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);

  useEffect(() => {
    setItems(getCart());
  }, []);

  const refresh = () => setItems(getCart());

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const couponDiscount = appliedCoupon
    ? appliedCoupon.type === "percent"
      ? subtotal * (appliedCoupon.value / 100)
      : appliedCoupon.value
    : 0;

  const shipping = subtotal > 299 ? 0 : 29.9;
  const total = subtotal - couponDiscount + shipping;

  const handleQty = (productId: number, size: string, delta: number, current: number) => {
    const next = current + delta;
    const cart = getCart();
    if (next <= 0) {
      saveCart(cart.filter(i => !(i.productId === productId && i.size === size)));
    } else {
      saveCart(cart.map(i => i.productId === productId && i.size === size ? { ...i, quantity: next } : i));
    }
    refresh();
  };

  const handleRemove = (productId: number, size: string) => {
    saveCart(getCart().filter(i => !(i.productId === productId && i.size === size)));
    refresh();
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponError("");
    try {
      const res = await apiFetch.post("/api/coupon/validate", { code: couponCode.trim().toUpperCase(), orderValue: subtotal });
      const data = await res.json() as { valid: boolean; message?: string; coupon?: { type: string; value: number }; discount?: number };
      if (data.valid && data.coupon) {
        setAppliedCoupon({
          code: couponCode.trim().toUpperCase(),
          discount: data.discount ?? 0,
          type: data.coupon.type,
          value: data.coupon.value,
        });
      } else {
        setCouponError(data.message || "Cupom inválido");
      }
    } catch {
      setCouponError("Erro ao validar cupom");
    } finally {
      setCouponLoading(false);
    }
  };

  const handleCheckout = () => {
    if (items.length === 0) return;
    if (appliedCoupon) localStorage.setItem("ftl_checkout_coupon", JSON.stringify(appliedCoupon));
    else localStorage.removeItem("ftl_checkout_coupon");
    localStorage.removeItem("ftl_checkout_pix");
    navigate("/checkout");
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-6 px-4">
        <ShoppingBag size={64} className="text-[#D4AF37] opacity-60" />
        <h2 className="text-white text-2xl font-bold font-['Montserrat']">Seu carrinho está vazio</h2>
        <p className="text-gray-400 text-center">Explore nossa coleção e adicione produtos ao carrinho.</p>
        <Link href="/produtos">
          <button className="bg-[#D4AF37] text-black px-8 py-3 font-bold tracking-widest uppercase text-sm hover:bg-yellow-500 transition-colors">
            VER PRODUTOS
          </button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-16 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-black font-['Montserrat'] uppercase tracking-widest mb-10 text-[#D4AF37]">
          Carrinho
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => {
              const displayPrice = item.price;
              return (
                <div
                  key={`${item.productId}-${item.size}`}
                  className="flex gap-4 bg-[#0a0a0a] border border-white/10 p-4 rounded"
                >
                  <Link href={`/produto/${item.slug}`}>
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-24 h-24 object-cover rounded cursor-pointer hover:opacity-80 transition"
                    />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <div>
                        <Link href={`/produto/${item.slug}`}>
                          <p className="font-bold font-['Montserrat'] text-white hover:text-[#D4AF37] transition text-sm uppercase tracking-wide cursor-pointer">
                            {item.name}
                          </p>
                        </Link>
                        <p className="text-gray-400 text-xs mt-0.5">Tamanho: {item.size}</p>
                      </div>
                      <button
                        onClick={() => handleRemove(item.productId, item.size)}
                        className="text-gray-500 hover:text-red-400 transition ml-2 flex-shrink-0"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleQty(item.productId, item.size, -1, item.quantity)}
                          className="w-7 h-7 border border-white/20 flex items-center justify-center hover:border-[#D4AF37] hover:text-[#D4AF37] transition"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                        <button
                          onClick={() => handleQty(item.productId, item.size, 1, item.quantity)}
                          className="w-7 h-7 border border-white/20 flex items-center justify-center hover:border-[#D4AF37] hover:text-[#D4AF37] transition"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-[#D4AF37] font-['Montserrat']">
                          {formatBRL(displayPrice * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}

            <button
              onClick={() => { saveCart([]); refresh(); }}
              className="text-xs text-gray-500 hover:text-red-400 transition underline mt-2"
            >
              Limpar carrinho
            </button>
          </div>

          {/* Summary */}
          <div className="space-y-4">
            {/* PIX info banner */}
            <div className="bg-[#0B2F21]/40 border border-[#D4AF37]/30 rounded p-4 flex items-center gap-3">
              <span className="text-2xl">⚡</span>
              <div>
                <p className="font-bold text-sm font-['Montserrat'] text-[#D4AF37]">5% de desconto no PIX</p>
                <p className="text-xs text-gray-400 mt-0.5">Aplicado automaticamente ao escolher PIX no checkout</p>
              </div>
            </div>

            {/* Coupon */}
            <div className="bg-[#0a0a0a] border border-white/10 rounded p-4">
              <p className="font-bold text-sm font-['Montserrat'] mb-3 flex items-center gap-2">
                <Tag size={14} className="text-[#D4AF37]" />
                Cupom de desconto
              </p>
              {appliedCoupon ? (
                <div className="flex items-center justify-between bg-[#0B2F21]/40 border border-[#D4AF37]/40 rounded px-3 py-2">
                  <div>
                    <span className="text-[#D4AF37] font-bold text-sm">{appliedCoupon.code}</span>
                    <span className="text-gray-400 text-xs ml-2">-{formatBRL(couponDiscount)}</span>
                  </div>
                  <button onClick={() => setAppliedCoupon(null)} className="text-gray-400 hover:text-white transition">
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                    onKeyDown={(e) => e.key === "Enter" && handleApplyCoupon()}
                    placeholder="CÓDIGO"
                    className="flex-1 bg-black border border-white/20 text-white text-sm px-3 py-2 rounded outline-none focus:border-[#D4AF37] tracking-widest placeholder:tracking-normal placeholder:text-gray-600"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    disabled={couponLoading}
                    className="bg-[#D4AF37] text-black px-4 py-2 text-xs font-bold uppercase hover:bg-yellow-500 transition disabled:opacity-50"
                  >
                    {couponLoading ? "..." : "OK"}
                  </button>
                </div>
              )}
              {couponError && <p className="text-red-400 text-xs mt-2">{couponError}</p>}
            </div>

            {/* Order summary */}
            <div className="bg-[#0a0a0a] border border-white/10 rounded p-4 space-y-3">
              <p className="font-bold font-['Montserrat'] text-sm uppercase tracking-wider mb-4">Resumo</p>
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Subtotal</span>
                <span>{formatBRL(subtotal)}</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-sm text-[#D4AF37]">
                  <span>Cupom {appliedCoupon.code}</span>
                  <span>- {formatBRL(couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-gray-400">Frete</span>
                <span className={shipping === 0 ? "text-green-400 text-xs" : ""}>{shipping === 0 ? "Grátis" : formatBRL(shipping)}</span>
              </div>
              <div className="border-t border-white/10 pt-3 flex justify-between font-black font-['Montserrat'] text-lg">
                <span>Total</span>
                <span className="text-[#D4AF37]">{formatBRL(total)}</span>
              </div>
              <button
                onClick={handleCheckout}
                className="w-full bg-[#D4AF37] text-black py-4 font-black tracking-widest uppercase text-sm hover:bg-yellow-500 transition-colors mt-2"
              >
                FINALIZAR COMPRA
              </button>
              <Link href="/produtos">
                <button className="w-full border border-white/20 text-white py-3 text-xs font-bold tracking-widest uppercase hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors">
                  CONTINUAR COMPRANDO
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
