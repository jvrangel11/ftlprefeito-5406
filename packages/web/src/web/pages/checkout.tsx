import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { CheckCircle, ChevronRight, Smartphone, CreditCard, AlertCircle, Copy } from "lucide-react";
import { getCart, saveCart, CartItem } from "../lib/cart";
import { apiFetch } from "../lib/api";
import { authClient } from "../lib/auth";
import { formatBRL } from "../lib/utils";

declare global {
  interface Window {
    MercadoPago: any;
  }
}

type Step = "address" | "payment" | "processing" | "confirmation";
type PaymentMethod = "pix" | "credit_card" | "mercadopago";

interface Address {
  name: string; zip: string; street: string; number: string;
  complement: string; neighborhood: string; city: string; state: string;
}

const MP_PUBLIC_KEY = import.meta.env.VITE_MP_PUBLIC_KEY ?? "";

export default function Checkout() {
  const [, navigate] = useLocation();
  const [step, setStep] = useState<Step>("address");
  const [items, setItems] = useState<CartItem[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; value: number; type: string } | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("pix");
  const [loading, setLoading] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [pixData, setPixData] = useState<{ qr_code?: string | null; qr_code_base64?: string | null; ticket_url?: string | null } | null>(null);
  const [pixCopied, setPixCopied] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const brickContainerRef = useRef<HTMLDivElement>(null);
  const brickControllerRef = useRef<any>(null);

  const [address, setAddress] = useState<Address>({
    name: "", zip: "", street: "", number: "",
    complement: "", neighborhood: "", city: "", state: ""
  });

  useEffect(() => {
    setItems(getCart());
    const pix = localStorage.getItem("ftl_checkout_pix");
    if (pix === "1") setPaymentMethod("pix");
    const couponRaw = localStorage.getItem("ftl_checkout_coupon");
    if (couponRaw) { try { setAppliedCoupon(JSON.parse(couponRaw)); } catch {} }
  }, []);

  // Carregar SDK do MP
  useEffect(() => {
    if (document.getElementById("mp-sdk")) return;
    const script = document.createElement("script");
    script.id = "mp-sdk";
    script.src = "https://sdk.mercadopago.com/js/v2";
    document.head.appendChild(script);
  }, []);

  const subtotal = items.reduce((acc, i) => {
    const p = paymentMethod === "pix" && i.pixPrice ? i.pixPrice : i.price;
    return acc + p * i.quantity;
  }, 0);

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

  // Criar pedido no backend → o pagamento é criado depois, via Orders API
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
        shippingAddress: address,
        shippingCost: shipping,
        couponCode: appliedCoupon?.code ?? null,
      });

      if (!res.ok) {
        const err = await res.json() as { message?: string };
        throw new Error(err.message || "Erro ao criar pedido");
      }

      const data = await res.json() as {
        order: { orderNumber: string };
      };

      setOrderId(data.order.orderNumber);

      saveCart([]);
      localStorage.removeItem("ftl_checkout_coupon");
      localStorage.removeItem("ftl_checkout_pix");

      setStep("processing");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erro ao processar pedido");
    } finally {
      setLoading(false);
    }
  };

  // Montar o Brick quando entrar no step processing
  useEffect(() => {
    if (step !== "processing" || !orderId) return;
    if (!window.MercadoPago) {
      // Aguardar SDK carregar
      const interval = setInterval(() => {
        if (window.MercadoPago) { clearInterval(interval); mountBrick(); }
      }, 300);
      return () => clearInterval(interval);
    }
    mountBrick();
  }, [step, orderId]);

  const mountBrick = async () => {
    if (!brickContainerRef.current) return;
    if (brickControllerRef.current) {
      brickControllerRef.current.unmount?.();
      brickControllerRef.current = null;
    }

    const key = MP_PUBLIC_KEY;
    if (!key) {
      setError("Chave pública do Mercado Pago não configurada.");
      return;
    }

    console.log("[MP Brick] Montando com key:", key.substring(0, 20) + "...");
    console.log("[MP Brick] amount:", parseFloat(total.toFixed(2)));
    console.log("[MP Brick] paymentMethod:", paymentMethod);

    const mp = new window.MercadoPago(key, { locale: "pt-BR" });
    const bricksBuilder = mp.bricks();

    // Brick só aceita "all" ou valores positivos — "none" é inválido em qualquer campo
    // Então só declaramos o método que queremos ativar, omitimos o resto
    const paymentMethodsConfig = paymentMethod === "pix"
      ? { bankTransfer: "all" as const }
      : { creditCard: "all" as const };

    const settings: any = {
      initialization: {
        amount: parseFloat(total.toFixed(2)),
        payer: {
          entityType: "individual",
        },
      },
      customization: {
        visual: {
          style: { theme: "dark" },
          hideFormTitle: false,
          hidePaymentButton: false,
        },
        paymentMethods: paymentMethodsConfig,
      },
      callbacks: {
        onReady: () => { console.log("[MP Brick] Pronto ✓"); },
        onSubmit: async ({ selectedPaymentMethod, formData }: any) => {
          console.log("[MP Brick] Submit:", selectedPaymentMethod, formData);
          try {
            const res = await apiFetch.post("/api/payments/process", {
              formData,
              orderNumber: orderId,
              paymentMethod,
            });
            const data = await res.json() as any;
            console.log("[MP Brick] Resposta backend:", data);

            if (data?.pix?.qr_code || data?.pix?.qr_code_base64) {
              setPixData(data.pix);
            }

            if (data.paymentStatus === "paid") {
              setError("");
              setStep("confirmation");
            } else if (data.paymentStatus === "pending") {
              setError("");
              if (data?.pix?.qr_code || data?.pix?.qr_code_base64) {
                // mantém o usuário no step de pagamento para exibir o QR Code
              } else {
                setStep("confirmation");
              }
            } else {
              setError(data.detail || data.message || "Pagamento não aprovado. Tente novamente.");
            }
          } catch (err: any) {
            console.error("[MP Brick] Erro submit:", err);
            setError("Erro ao processar pagamento.");
          }
        },
        onError: (err: any) => {
          console.error("[MP Brick] onError completo:", JSON.stringify(err, null, 2));
          const msg = err?.message || err?.cause?.message || JSON.stringify(err);
          setError(`Erro no formulário de pagamento: ${msg}`);
        },
      },
    };

    try {
      brickControllerRef.current = await bricksBuilder.create("payment", "mp-brick-container", settings);
    } catch (e: any) {
      console.error("[MP Brick] create() exception:", e);
      setError(`Erro ao inicializar pagamento: ${e?.message ?? String(e)}`);
    }
  };

  const steps = [
    { id: "address" as Step, label: "Endereço", num: 1 },
    { id: "payment" as Step, label: "Pagamento", num: 2 },
    { id: "processing" as Step, label: "Finalizar", num: 3 },
    { id: "confirmation" as Step, label: "Confirmação", num: 4 },
  ];
  const stepIndex = steps.findIndex(s => s.id === step);

  return (
    <div className="min-h-screen bg-black text-white pt-24 pb-16 px-4">
      <div className="max-w-5xl mx-auto">

        {/* Steps */}
        <div className="flex items-center justify-center gap-2 mb-10 flex-wrap">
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

        {/* ── ENDEREÇO ── */}
        {step === "address" && (
          <div className="max-w-xl mx-auto">
            <h2 className="text-xl font-black font-['Montserrat'] uppercase tracking-widest mb-6">Endereço de Entrega</h2>
            <div className="space-y-4">
              <input placeholder="Nome completo" value={address.name}
                onChange={e => setAddress(a => ({ ...a, name: e.target.value }))}
                className="w-full bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm" />
              <input placeholder="CEP (só números)" value={address.zip} maxLength={8}
                onChange={e => {
                  const v = e.target.value.replace(/\D/g, "").slice(0, 8);
                  setAddress(a => ({ ...a, zip: v }));
                  if (v.length === 8) fetchCep(v);
                }}
                className="w-full bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm" />
              <div className="grid grid-cols-3 gap-3">
                <input placeholder="Rua / Av." value={address.street}
                  onChange={e => setAddress(a => ({ ...a, street: e.target.value }))}
                  className="col-span-2 bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm" />
                <input placeholder="Número" value={address.number}
                  onChange={e => setAddress(a => ({ ...a, number: e.target.value }))}
                  className="bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm" />
              </div>
              <input placeholder="Complemento (opcional)" value={address.complement}
                onChange={e => setAddress(a => ({ ...a, complement: e.target.value }))}
                className="w-full bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm" />
              <input placeholder="Bairro" value={address.neighborhood}
                onChange={e => setAddress(a => ({ ...a, neighborhood: e.target.value }))}
                className="w-full bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm" />
              <div className="grid grid-cols-3 gap-3">
                <input placeholder="Cidade" value={address.city}
                  onChange={e => setAddress(a => ({ ...a, city: e.target.value }))}
                  className="col-span-2 bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm" />
                <input placeholder="UF" value={address.state} maxLength={2}
                  onChange={e => setAddress(a => ({ ...a, state: e.target.value.toUpperCase() }))}
                  className="bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm" />
              </div>
              {error && <p className="text-red-400 text-sm">{error}</p>}
              <button onClick={() => {
                if (!address.name || !address.zip || !address.street || !address.number || !address.city || !address.state) {
                  setError("Preencha todos os campos obrigatórios");
                  return;
                }
                setError("");
                setStep("payment");
              }}
                className="w-full bg-[#D4AF37] text-black py-4 font-black tracking-widest uppercase text-sm hover:bg-yellow-500 transition-colors mt-2">
                CONTINUAR
              </button>
            </div>
          </div>
        )}

        {/* ── PAGAMENTO ── */}
        {step === "payment" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div>
              <h2 className="text-xl font-black font-['Montserrat'] uppercase tracking-widest mb-6">Forma de Pagamento</h2>
              <div className="space-y-3 mb-6">
                {([
                  { id: "pix" as PaymentMethod, label: "PIX", desc: "5% de desconto automático", icon: <Smartphone size={18} /> },
                  { id: "credit_card" as PaymentMethod, label: "Cartão de Crédito", desc: "Até 12x sem juros", icon: <CreditCard size={18} /> },
                ] as { id: PaymentMethod; label: string; desc: string; icon: React.ReactNode }[]).map(opt => (
                  <button key={opt.id} onClick={() => setPaymentMethod(opt.id)}
                    className={`w-full flex items-center gap-4 p-4 rounded border transition-all text-left ${
                      paymentMethod === opt.id
                        ? "border-[#D4AF37] bg-[#D4AF37]/10"
                        : "border-white/10 bg-[#0a0a0a] hover:border-white/30"
                    }`}>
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

              {paymentMethod === "pix" && (
                <div className="bg-[#0B2F21]/40 border border-[#D4AF37]/30 rounded p-4 text-sm mb-6">
                  <p className="text-[#D4AF37] font-bold mb-1">5% de desconto ativo</p>
                  <p className="text-gray-400">O QR Code e código Copia e Cola serão gerados na próxima etapa.</p>
                </div>
              )}

              {paymentMethod === "credit_card" && (
                <div className="bg-[#0a0a0a] border border-white/10 rounded p-4 text-sm text-gray-400 mb-6">
                  O formulário seguro do cartão será exibido na próxima etapa.
                </div>
              )}

              {error && (
                <div className="flex items-center gap-2 text-red-400 text-sm mb-4">
                  <AlertCircle size={14} /> {error}
                </div>
              )}

              <button onClick={handlePlaceOrder} disabled={loading}
                className="w-full bg-[#D4AF37] text-black py-4 font-black tracking-widest uppercase text-sm hover:bg-yellow-500 transition-colors disabled:opacity-50">
                {loading ? "PROCESSANDO..." : "CONTINUAR PARA PAGAMENTO"}
              </button>
            </div>

            {/* Resumo */}
            <OrderSummary items={items} paymentMethod={paymentMethod} subtotal={subtotal} couponDiscount={couponDiscount} coupon={appliedCoupon} shipping={shipping} total={total} />
          </div>
        )}

        {/* ── PROCESSING (Bricks) ── */}
        {step === "processing" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div>
              <h2 className="text-xl font-black font-['Montserrat'] uppercase tracking-widest mb-2">
                {paymentMethod === "pix" ? "Pagar com PIX" : "Dados do Cartão"}
              </h2>
              <p className="text-gray-400 text-sm mb-6">
                {paymentMethod === "pix"
                  ? "Escaneie o QR Code ou copie o código abaixo."
                  : "Preencha os dados do seu cartão com segurança."}
              </p>

              {error && (
                <div className="flex items-center gap-2 text-red-400 text-sm mb-4 bg-red-400/10 border border-red-400/20 rounded px-4 py-3">
                  <AlertCircle size={14} /> {error}
                </div>
              )}

              {/* PIX gerado — QR Code + copia e cola */}
              {pixData && (pixData.qr_code_base64 || pixData.qr_code) && (
                <div className="mb-6 border border-white/10 rounded p-6 text-center">
                  {pixData.qr_code_base64 && (
                    <img
                      src={`data:image/png;base64,${pixData.qr_code_base64}`}
                      alt="QR Code PIX"
                      className="w-56 h-56 mx-auto bg-white p-2 rounded"
                    />
                  )}
                  {pixData.qr_code && (
                    <>
                      <p className="text-gray-400 text-xs mt-5 mb-2 uppercase tracking-widest">Código copia e cola</p>
                      <p className="font-mono text-[10px] text-gray-300 break-all bg-black/40 border border-white/10 rounded p-3">
                        {pixData.qr_code}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(pixData.qr_code!);
                          setPixCopied(true);
                          setTimeout(() => setPixCopied(false), 2500);
                        }}
                        className="mt-4 w-full bg-[#D4AF37] text-black px-10 py-3 font-black tracking-widest uppercase text-xs hover:bg-yellow-500 transition"
                      >
                        {pixCopied ? "CÓDIGO COPIADO" : "COPIAR CÓDIGO PIX"}
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => setStep("confirmation")}
                    className="mt-3 w-full border border-white/20 text-gray-400 px-10 py-3 text-xs hover:border-white/40 transition"
                  >
                    Já paguei
                  </button>
                </div>
              )}

              {/* Container do Brick */}
              <div
                ref={brickContainerRef}
                id="mp-brick-container"
                className={`min-h-[300px] ${pixData ? "hidden" : ""}`}
              />
            </div>

            <OrderSummary items={items} paymentMethod={paymentMethod} subtotal={subtotal} couponDiscount={couponDiscount} coupon={appliedCoupon} shipping={shipping} total={total} />
          </div>
        )}

        {/* ── CONFIRMAÇÃO ── */}
        {step === "confirmation" && (
          <div className="max-w-lg mx-auto text-center">
            <CheckCircle size={64} className="text-[#D4AF37] mx-auto mb-6" />
            <h2 className="text-2xl font-black font-['Montserrat'] uppercase tracking-widest mb-2">Pedido Confirmado!</h2>
            <p className="text-gray-400 mb-2 font-mono text-sm">{orderId}</p>
            <p className="text-gray-400 text-sm mb-8">
              {paymentMethod === "pix"
                ? "Aguardando confirmação do pagamento PIX."
                : "Pagamento processado! Você receberá atualizações por e-mail."}
            </p>
            <div className="flex flex-col gap-3">
              <button onClick={() => navigate("/conta")}
                className="bg-[#D4AF37] text-black px-10 py-4 font-black tracking-widest uppercase text-sm hover:bg-yellow-500 transition">
                VER MEUS PEDIDOS
              </button>
              <button onClick={() => navigate("/produtos")}
                className="border border-white/20 text-gray-400 px-10 py-3 text-sm hover:border-white/40 transition">
                Continuar comprando
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

// ── Componente resumo do pedido ─────────────────────────────────────────────
function OrderSummary({ items, paymentMethod, subtotal, couponDiscount, coupon, shipping, total }: {
  items: CartItem[];
  paymentMethod: string;
  subtotal: number;
  couponDiscount: number;
  coupon: { code: string; value: number; type: string } | null;
  shipping: number;
  total: number;
}) {
  return (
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
        {coupon && (
          <div className="flex justify-between text-[#D4AF37]">
            <span>Cupom {coupon.code}</span><span>- {formatBRL(couponDiscount)}</span>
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
  );
}
