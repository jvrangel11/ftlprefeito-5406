import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { CheckCircle, Copy, ChevronRight, CreditCard, Smartphone, AlertCircle } from "lucide-react";
import { getCart, saveCart, CartItem } from "../lib/cart";
import { apiFetch } from "../lib/api";
import { authClient } from "../lib/auth";
import { formatBRL } from "../lib/utils";

type Step = "address" | "payment" | "confirmation";
type PaymentMethod = "pix" | "credit_card" | "mercadopago";

interface Address {
  name: string;
  zip: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
}

export default function Checkout() {
  const [, navigate] = useLocation();
  const [step, setStep] = useState<Step>("address");
  const [items, setItems] = useState<CartItem[]>([]);
  const [pixMode, setPixMode] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; value: number; type: string } | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("pix");
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [pixCode, setPixCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const [address, setAddress] = useState<Address>({
    name: "", zip: "", street: "", number: "", complement: "", neighborhood: "", city: "", state: ""
  });

  const [card, setCard] = useState({ number: "", name: "", expiry: "", cvv: "", installments: "1" });

  useEffect(() => {
    setItems(getCart());
    const pix = localStorage.getItem("ftl_checkout_pix");
    if (pix === "1") { setPixMode(true); setPaymentMethod("pix"); }
    const couponRaw = localStorage.getItem("ftl_checkout_coupon");
    if (couponRaw) { try { setAppliedCoupon(JSON.parse(couponRaw)); } catch {} }
  }, []);

  const subtotal = items.reduce((acc, i) => acc + (paymentMethod === "pix" && i.pixPrice ? i.pixPrice : i.price) * i.quantity, 0);

  const couponDiscount = appliedCoupon
    ? appliedCoupon.type === "percent"
      ? subtotal * (appliedCoupon.value / 100)
      : appliedCoupon.value
    : 0;

  const shipping = subtotal > 299 ? 0 : 29.9;
  const total = subtotal - couponDiscount + shipping;

  const fetchCep = async (cep: string) => {
    const raw = cep.replace(/\D/g, "");
    if (raw.length !== 8) return;
    try {
      const res = await fetch(`https://viacep.com.br/ws/${raw}/json/`);
      const data = await res.json() as { logradouro?: string; bairro?: string; localidade?: string; uf?: string; erro?: boolean };
      if (!data.erro) {
        setAddress(a => ({
          ...a,
          street: data.logradouro || a.street,
          neighborhood: data.bairro || a.neighborhood,
          city: data.localidade || a.city,
          state: data.uf || a.state,
        }));
      }
    } catch {}
  };

  const handlePlaceOrder = async () => {
    const session = await authClient.getSession();
    if (!session.data?.session) {
      navigate("/entrar?redirect=/checkout");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await apiFetch.post("/api/orders", {
        items: items.map(i => ({ productId: i.productId, quantity: i.quantity, size: i.size })),
        paymentMethod,
        shippingAddress: {
          name: address.name,
          street: address.street,
          number: address.number,
          complement: address.complement,
          neighborhood: address.neighborhood,
          city: address.city,
          state: address.state,
          zip: address.zip,
        },
        shippingCost: shipping,
        couponCode: appliedCoupon?.code ?? null,
      });

      if (!res.ok) {
        const err = await res.json() as { message?: string };
        throw new Error(err.message || "Erro ao criar pedido");
      }

      const data = await res.json() as { order: { id: number; orderNumber: string; pixCode?: string } };
      setOrderId(data.order.orderNumber);
      if (data.order.pixCode) setPixCode(data.order.pixCode);

      saveCart([]);
      localStorage.removeItem("ftl_checkout_coupon");
      localStorage.removeItem("ftl_checkout_pix");
      setStep("confirmation");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erro ao processar pedido");
    } finally {
      setLoading(false);
    }
  };

  const copyPix = () => {
    navigator.clipboard.writeText(pixCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const steps: { id: Step; label: string; num: number }[] = [
    { id: "address", label: "Endereço", num: 1 },
    { id: "payment", label: "Pagamento", num: 2 },
    { id: "confirmation", label: "Confirmação", num: 3 },
  ];

  const stepIndex = steps.findIndex(s => s.id === step);

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-16 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Steps */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {steps.map((s, i) => (
            <div key={s.id} className="flex items-center gap-2">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider transition-all ${
                s.id === step
                  ? "bg-[#D4AF37] text-black"
                  : i < stepIndex
                    ? "bg-[#0B2F21] text-[#D4AF37] border border-[#D4AF37]/30"
                    : "bg-white/5 text-gray-500"
              }`}>
                {s.num}. {s.label}
              </div>
              {i < steps.length - 1 && <ChevronRight size={14} className="text-gray-600" />}
            </div>
          ))}
        </div>

        {/* ── ADDRESS ── */}
        {step === "address" && (
          <div className="max-w-xl mx-auto">
            <h2 className="text-xl font-black font-['Montserrat'] uppercase tracking-widest mb-6">Endereço de Entrega</h2>
            <div className="space-y-4">
              <input
                placeholder="Nome completo"
                value={address.name}
                onChange={e => setAddress(a => ({ ...a, name: e.target.value }))}
                className="w-full bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm"
              />
              <input
                placeholder="CEP (só números)"
                value={address.zip}
                maxLength={8}
                onChange={e => {
                  const v = e.target.value.replace(/\D/g, "").slice(0, 8);
                  setAddress(a => ({ ...a, zip: v }));
                  if (v.length === 8) fetchCep(v);
                }}
                className="w-full bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm"
              />
              <div className="grid grid-cols-3 gap-3">
                <input
                  placeholder="Rua / Av."
                  value={address.street}
                  onChange={e => setAddress(a => ({ ...a, street: e.target.value }))}
                  className="col-span-2 bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm"
                />
                <input
                  placeholder="Número"
                  value={address.number}
                  onChange={e => setAddress(a => ({ ...a, number: e.target.value }))}
                  className="bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm"
                />
              </div>
              <input
                placeholder="Complemento (opcional)"
                value={address.complement}
                onChange={e => setAddress(a => ({ ...a, complement: e.target.value }))}
                className="w-full bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm"
              />
              <input
                placeholder="Bairro"
                value={address.neighborhood}
                onChange={e => setAddress(a => ({ ...a, neighborhood: e.target.value }))}
                className="w-full bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm"
              />
              <div className="grid grid-cols-3 gap-3">
                <input
                  placeholder="Cidade"
                  value={address.city}
                  onChange={e => setAddress(a => ({ ...a, city: e.target.value }))}
                  className="col-span-2 bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm"
                />
                <input
                  placeholder="UF"
                  value={address.state}
                  maxLength={2}
                  onChange={e => setAddress(a => ({ ...a, state: e.target.value.toUpperCase() }))}
                  className="bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm"
                />
              </div>
              {error && <p className="text-red-400 text-sm">{error}</p>}
              <button
                onClick={() => {
                  if (!address.name || !address.zip || !address.street || !address.number || !address.city || !address.state) {
                    setError("Preencha todos os campos obrigatórios");
                    return;
                  }
                  setError("");
                  setStep("payment");
                }}
                className="w-full bg-[#D4AF37] text-black py-4 font-black tracking-widest uppercase text-sm hover:bg-yellow-500 transition-colors mt-2"
              >
                CONTINUAR
              </button>
            </div>
          </div>
        )}

        {/* ── PAYMENT ── */}
        {step === "payment" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div>
              <h2 className="text-xl font-black font-['Montserrat'] uppercase tracking-widest mb-6">Forma de Pagamento</h2>
              <div className="space-y-3 mb-6">
                {([
                  { id: "pix" as PaymentMethod, label: "PIX", desc: "5% de desconto automático", icon: <Smartphone size={18} /> },
                  { id: "credit_card" as PaymentMethod, label: "Cartão de Crédito", desc: "Até 12x sem juros", icon: <CreditCard size={18} /> },
                  { id: "mercadopago" as PaymentMethod, label: "Mercado Pago", desc: "Parcelamento facilitado", icon: <span className="text-xs font-black text-blue-400">MP</span> },
                ] as { id: PaymentMethod; label: string; desc: string; icon: React.ReactNode }[]).map(opt => (
                  <button
                    key={opt.id}
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`w-full flex items-center gap-4 p-4 rounded border transition-all text-left ${
                      paymentMethod === opt.id
                        ? "border-[#D4AF37] bg-[#D4AF37]/10"
                        : "border-white/10 bg-[#0a0a0a] hover:border-white/30"
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${paymentMethod === opt.id ? "border-[#D4AF37]" : "border-white/30"}`}>
                      {paymentMethod === opt.id && <div className="w-2.5 h-2.5 rounded-full bg-[#D4AF37]" />}
                    </div>
                    <span className={`w-6 flex-shrink-0 ${paymentMethod === opt.id ? "text-[#D4AF37]" : "text-gray-400"}`}>{opt.icon}</span>
                    <div>
                      <p className="font-bold text-sm">{opt.label}</p>
                      <p className="text-xs text-gray-400">{opt.desc}</p>
                    </div>
                  </button>
                ))}
              </div>

              {paymentMethod === "credit_card" && (
                <div className="space-y-3">
                  <input
                    placeholder="Número do cartão"
                    value={card.number}
                    onChange={e => setCard(c => ({ ...c, number: e.target.value.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim() }))}
                    className="w-full bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm tracking-widest"
                  />
                  <input
                    placeholder="Nome no cartão"
                    value={card.name}
                    onChange={e => setCard(c => ({ ...c, name: e.target.value.toUpperCase() }))}
                    className="w-full bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      placeholder="MM/AA"
                      value={card.expiry}
                      onChange={e => {
                        let v = e.target.value.replace(/\D/g, "").slice(0, 4);
                        if (v.length >= 3) v = v.slice(0, 2) + "/" + v.slice(2);
                        setCard(c => ({ ...c, expiry: v }));
                      }}
                      className="bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm"
                    />
                    <input
                      placeholder="CVV"
                      value={card.cvv}
                      maxLength={4}
                      onChange={e => setCard(c => ({ ...c, cvv: e.target.value.replace(/\D/g, "") }))}
                      className="bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm"
                    />
                  </div>
                  <select
                    value={card.installments}
                    onChange={e => setCard(c => ({ ...c, installments: e.target.value }))}
                    className="w-full bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm"
                  >
                    {[1,2,3,4,5,6,7,8,9,10,11,12].map(n => (
                      <option key={n} value={String(n)}>
                        {n}x de {formatBRL(total / n)}{n === 1 ? " à vista" : " sem juros"}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {paymentMethod === "pix" && (
                <div className="bg-[#0B2F21]/40 border border-[#D4AF37]/30 rounded p-4 text-sm">
                  <p className="text-[#D4AF37] font-bold mb-1">5% de desconto ativo</p>
                  <p className="text-gray-400">O código PIX copia-e-cola será gerado após confirmar.</p>
                </div>
              )}

              {paymentMethod === "mercadopago" && (
                <div className="bg-[#0a0a0a] border border-white/10 rounded p-4 text-sm text-gray-400">
                  Você será redirecionado ao Mercado Pago após confirmar o pedido.
                </div>
              )}

              {error && (
                <div className="flex items-center gap-2 text-red-400 text-sm mt-3">
                  <AlertCircle size={14} /> {error}
                </div>
              )}

              <button
                onClick={handlePlaceOrder}
                disabled={loading}
                className="w-full bg-[#D4AF37] text-black py-4 font-black tracking-widest uppercase text-sm hover:bg-yellow-500 transition-colors mt-6 disabled:opacity-50"
              >
                {loading ? "PROCESSANDO..." : "CONFIRMAR PEDIDO"}
              </button>
            </div>

            {/* Order summary */}
            <div className="bg-[#0a0a0a] border border-white/10 rounded p-5 h-fit">
              <p className="font-black font-['Montserrat'] text-sm uppercase tracking-widest mb-4 text-[#D4AF37]">Resumo</p>
              <div className="space-y-3 mb-4">
                {items.map(item => {
                  const p = paymentMethod === "pix" && item.pixPrice ? item.pixPrice : item.price;
                  return (
                    <div key={`${item.productId}-${item.size}`} className="flex gap-3">
                      <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded" />
                      <div className="flex-1">
                        <p className="text-xs font-bold truncate">{item.name}</p>
                        <p className="text-xs text-gray-400">Tam. {item.size} × {item.quantity}</p>
                      </div>
                      <p className="text-xs font-bold text-[#D4AF37]">{formatBRL(p * item.quantity)}</p>
                    </div>
                  );
                })}
              </div>
              <div className="border-t border-white/10 pt-3 space-y-2 text-sm">
                <div className="flex justify-between text-gray-400">
                  <span>Subtotal</span><span>{formatBRL(subtotal)}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-[#D4AF37]">
                    <span>Cupom {appliedCoupon.code}</span><span>- {formatBRL(couponDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-400">
                  <span>Frete</span>
                  <span className={shipping === 0 ? "text-green-400" : ""}>{shipping === 0 ? "Grátis" : formatBRL(shipping)}</span>
                </div>
                <div className="flex justify-between font-black text-base border-t border-white/10 pt-2">
                  <span>Total</span><span className="text-[#D4AF37]">{formatBRL(total)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── CONFIRMATION ── */}
        {step === "confirmation" && (
          <div className="max-w-lg mx-auto text-center">
            <CheckCircle size={64} className="text-[#D4AF37] mx-auto mb-6" />
            <h2 className="text-2xl font-black font-['Montserrat'] uppercase tracking-widest mb-2">Pedido Confirmado!</h2>
            <p className="text-gray-400 mb-2 font-mono">{orderId}</p>
            <p className="text-gray-400 text-sm mb-8">Você receberá atualizações por e-mail sobre o status do seu pedido.</p>

            {paymentMethod === "pix" && pixCode && (
              <div className="bg-[#0a0a0a] border border-[#D4AF37]/30 rounded p-6 mb-8 text-left">
                <p className="font-bold text-[#D4AF37] mb-3 text-center">Pague via PIX — Copia e Cola</p>
                <div className="bg-black/50 rounded p-3 font-mono text-xs text-gray-300 break-all mb-3">{pixCode}</div>
                <button
                  onClick={copyPix}
                  className="w-full flex items-center justify-center gap-2 bg-[#D4AF37] text-black py-3 font-bold text-sm hover:bg-yellow-500 transition"
                >
                  <Copy size={14} />
                  {copied ? "COPIADO!" : "COPIAR CÓDIGO PIX"}
                </button>
                <p className="text-xs text-gray-500 text-center mt-3">Válido por 30 minutos. Total: {formatBRL(total)}</p>
              </div>
            )}

            <div className="flex flex-col gap-3">
              <button onClick={() => navigate("/conta")} className="bg-[#D4AF37] text-black px-10 py-4 font-black tracking-widest uppercase text-sm hover:bg-yellow-500 transition">
                VER MEUS PEDIDOS
              </button>
              <button onClick={() => navigate("/produtos")} className="border border-white/20 text-gray-400 px-10 py-3 text-sm hover:border-white/40 transition">
                Continuar comprando
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
