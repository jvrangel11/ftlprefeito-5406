import { useState } from "react";
import { useLocation } from "wouter";
import {
  RotateCcw, Shield, Package, AlertTriangle, CheckCircle,
  ChevronDown, MessageCircle, Mail, Clock, Truck, CreditCard,
  ArrowRight, XCircle, Banknote,
} from "lucide-react";

export default function Trocas() {
  const [, navigate] = useLocation();
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const faqs = [
    {
      q: "Como faço para trocar o tamanho da minha camisa?",
      a: "Entre em contato com nossa equipe pelo WhatsApp ou e-mail informando o número do pedido e o tamanho desejado. Após confirmação, você receberá as instruções de envio. O prazo para solicitação é de até 30 dias após o recebimento.",
    },
    {
      q: "Quanto tempo leva para receber a nova peça?",
      a: "Após recebermos e analisarmos o produto devolvido, realizamos a troca em até 5 dias úteis. O prazo de entrega da nova peça segue o prazo normal de envio para sua região.",
    },
    {
      q: "Posso devolver um produto usado?",
      a: "Não. O produto deve estar sem sinais de uso, com etiquetas originais e em condições adequadas para revenda. Produtos utilizados não são elegíveis para troca ou devolução, exceto em caso de defeito de fabricação.",
    },
    {
      q: "Quando receberei meu reembolso?",
      a: "Para pagamentos via PIX ou boleto, o reembolso é realizado em até 10 dias úteis após a aprovação da devolução. Para cartão de crédito, o estorno pode aparecer em até 2 faturas subsequentes, conforme política da operadora.",
    },
    {
      q: "Preciso da embalagem original?",
      a: "Não é obrigatório manter a embalagem original do envio, mas o produto deve estar devidamente protegido para não sofrer danos durante o transporte. O importante é que o produto esteja em perfeitas condições.",
    },
    {
      q: "Como funciona a análise de defeitos?",
      a: "Você deve nos enviar fotos claras do defeito, o número do pedido e uma descrição do problema. Nossa equipe analisa em até 3 dias úteis e retorna com a solução: troca por produto novo ou reembolso integral.",
    },
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#0B2F21] via-[#071a13] to-black">
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: "repeating-linear-gradient(45deg, #D4AF37 0, #D4AF37 1px, transparent 0, transparent 50%)",
          backgroundSize: "20px 20px",
        }} />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-24 text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full border-2 border-[#D4AF37]/40 bg-[#D4AF37]/10 mb-8">
            <RotateCcw size={36} className="text-[#D4AF37]" />
          </div>
          <h1 className="font-[Montserrat] font-black text-4xl sm:text-5xl md:text-6xl uppercase tracking-tight mb-6">
            Política de <span className="text-[#D4AF37]">Trocas</span> e<br />Devoluções
          </h1>
          <p className="text-[#8a9e92] text-lg max-w-2xl mx-auto leading-relaxed">
            Na FTL queremos que sua experiência seja impecável. Caso precise trocar ou devolver um produto, confira abaixo todas as condições e procedimentos.
          </p>
          <div className="mt-8 h-px w-32 bg-[#D4AF37]/40 mx-auto" />
        </div>
      </section>

      {/* Seção 1 — Prazos */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-12">
          <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em]">Seção 01</span>
          <h2 className="font-[Montserrat] font-black text-3xl mt-2">Prazo para Trocas e Devoluções</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            {
              icon: Shield,
              title: "Direito de Arrependimento",
              days: "7 dias",
              label: "após o recebimento",
              desc: "O cliente possui até 7 dias corridos após o recebimento para solicitar a devolução do produto, conforme o Código de Defesa do Consumidor.",
              color: "from-[#0B2F21] to-[#071a13]",
            },
            {
              icon: RotateCcw,
              title: "Troca por Tamanho",
              days: "30 dias",
              label: "após o recebimento",
              desc: "O cliente pode solicitar troca de tamanho em até 30 dias após o recebimento do pedido, desde que o produto esteja em perfeitas condições.",
              color: "from-[#1a1a00] to-[#0d0d00]",
            },
          ].map(({ icon: Icon, title, days, label, desc, color }) => (
            <div key={title} className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${color} border border-[#1a4a32] p-8 group hover:border-[#D4AF37]/50 transition-all duration-300`}>
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4AF37]/5 rounded-full -translate-y-8 translate-x-8 group-hover:bg-[#D4AF37]/10 transition-all" />
              <Icon size={28} className="text-[#D4AF37] mb-4" />
              <h3 className="font-[Montserrat] font-black text-xl text-white mb-3">{title}</h3>
              <div className="flex items-end gap-2 mb-4">
                <span className="font-[Montserrat] font-black text-5xl text-[#D4AF37]">{days}</span>
                <span className="text-[#8a9e92] text-sm pb-2">{label}</span>
              </div>
              <p className="text-[#8a9e92] text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Seção 2 — Condições */}
      <section className="bg-[#060f0a] py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em]">Seção 02</span>
            <h2 className="font-[Montserrat] font-black text-3xl mt-2">Condições para Troca ou Devolução</h2>
            <p className="text-[#8a9e92] mt-3 max-w-xl mx-auto">O produto deve atender a todos os critérios abaixo para ser elegível à troca ou devolução.</p>
          </div>
          <div className="max-w-2xl mx-auto space-y-3">
            {[
              "Estar sem sinais de uso",
              "Não ter sido lavado",
              "Possuir etiquetas originais intactas",
              "Estar em condições adequadas para revenda",
              "Estar acompanhado do comprovante de compra",
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-4 p-4 bg-[#0d3525]/40 border border-[#1a4a32] rounded-xl hover:border-[#D4AF37]/30 transition-all group">
                <div className="flex-shrink-0 w-8 h-8 bg-[#D4AF37]/10 rounded-full flex items-center justify-center group-hover:bg-[#D4AF37]/20 transition-all">
                  <CheckCircle size={16} className="text-[#D4AF37]" />
                </div>
                <span className="text-white text-sm font-medium">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Seção 3 — Produtos com Defeito */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-12">
          <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em]">Seção 03</span>
          <h2 className="font-[Montserrat] font-black text-3xl mt-2">Produtos com Defeito</h2>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="bg-[#0d3525]/40 border border-[#1a4a32] rounded-2xl p-8">
            <AlertTriangle size={28} className="text-[#D4AF37] mb-4" />
            <h3 className="font-[Montserrat] font-bold text-xl text-white mb-4">O que você precisa enviar</h3>
            <div className="space-y-3">
              {[
                { n: "01", t: "Número do pedido" },
                { n: "02", t: "Fotos claras do defeito" },
                { n: "03", t: "Descrição detalhada do problema" },
              ].map(({ n, t }) => (
                <div key={n} className="flex items-center gap-3">
                  <span className="w-8 h-8 bg-[#D4AF37]/10 text-[#D4AF37] text-xs font-black font-[Montserrat] rounded-full flex items-center justify-center flex-shrink-0">{n}</span>
                  <span className="text-[#8a9e92] text-sm">{t}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="bg-gradient-to-br from-[#0B2F21] to-[#071a13] border border-[#D4AF37]/30 rounded-2xl p-8">
            <CheckCircle size={28} className="text-[#D4AF37] mb-4" />
            <h3 className="font-[Montserrat] font-bold text-xl text-white mb-4">Após análise da equipe FTL</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-[#D4AF37]/5 rounded-lg border border-[#D4AF37]/20">
                <Package size={18} className="text-[#D4AF37] flex-shrink-0" />
                <span className="text-white text-sm font-medium">Troca por um produto novo</span>
              </div>
              <div className="flex items-center gap-2 text-[#8a9e92] text-sm justify-center">
                <span>ou</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-[#D4AF37]/5 rounded-lg border border-[#D4AF37]/20">
                <CreditCard size={18} className="text-[#D4AF37] flex-shrink-0" />
                <span className="text-white text-sm font-medium">Reembolso integral do valor pago</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seção 4 — Como solicitar (timeline) */}
      <section className="bg-[#060f0a] py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em]">Seção 04</span>
            <h2 className="font-[Montserrat] font-black text-3xl mt-2">Como Solicitar uma Troca</h2>
          </div>
          <div className="relative">
            {/* Line */}
            <div className="hidden md:block absolute top-10 left-1/2 -translate-x-1/2 w-[80%] h-px bg-gradient-to-r from-transparent via-[#D4AF37]/40 to-transparent" />
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              {[
                { step: "01", title: "Contato", desc: "Entre em contato com a equipe da FTL via WhatsApp ou e-mail" },
                { step: "02", title: "Pedido", desc: "Informe o número do pedido e o motivo da solicitação" },
                { step: "03", title: "Instruções", desc: "Aguarde as instruções de envio da nossa equipe" },
                { step: "04", title: "Envio", desc: "Envie o produto para o endereço informado" },
                { step: "05", title: "Conclusão", desc: "Receba a troca ou o reembolso confirmado" },
              ].map(({ step, title, desc }, i) => (
                <div key={step} className="flex flex-col items-center text-center group">
                  <div className="relative z-10 w-20 h-20 rounded-full bg-[#0B2F21] border-2 border-[#D4AF37]/40 flex flex-col items-center justify-center group-hover:border-[#D4AF37] transition-all duration-300 group-hover:bg-[#0B2F21]/80">
                    <span className="text-[#D4AF37] text-xs font-bold">PASSO</span>
                    <span className="text-white font-[Montserrat] font-black text-xl">{step}</span>
                  </div>
                  <h4 className="font-[Montserrat] font-black text-white mt-4 mb-2">{title}</h4>
                  <p className="text-[#8a9e92] text-xs leading-relaxed">{desc}</p>
                  {i < 4 && (
                    <div className="md:hidden mt-4 text-[#D4AF37]/40">
                      <ChevronDown size={20} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Seção 5 — Reembolsos */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-12">
          <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em]">Seção 05</span>
          <h2 className="font-[Montserrat] font-black text-3xl mt-2">Reembolsos</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: CreditCard,
              title: "Cartão de Crédito",
              badge: "até 2 faturas",
              desc: "O estorno será solicitado à operadora do cartão e poderá aparecer em até duas faturas subsequentes.",
            },
            {
              icon: Banknote,
              title: "PIX",
              badge: "10 dias úteis",
              desc: "O reembolso será realizado para a conta de origem em até 10 dias úteis após aprovação.",
            },
            {
              icon: Package,
              title: "Boleto Bancário",
              badge: "10 dias úteis",
              desc: "O reembolso será realizado via transferência bancária em até 10 dias úteis após aprovação.",
            },
          ].map(({ icon: Icon, title, badge, desc }) => (
            <div key={title} className="bg-[#0d3525]/30 border border-[#1a4a32] rounded-2xl p-7 hover:border-[#D4AF37]/40 transition-all group text-center">
              <div className="w-14 h-14 bg-[#D4AF37]/10 rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:bg-[#D4AF37]/20 transition-all">
                <Icon size={24} className="text-[#D4AF37]" />
              </div>
              <h3 className="font-[Montserrat] font-black text-white text-lg mb-2">{title}</h3>
              <span className="inline-block px-3 py-1 bg-[#D4AF37]/10 border border-[#D4AF37]/30 rounded-full text-[#D4AF37] text-xs font-bold mb-4">{badge}</span>
              <p className="text-[#8a9e92] text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Seção 6 — Custos de Envio */}
      <section className="bg-[#060f0a] py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em]">Seção 06</span>
            <h2 className="font-[Montserrat] font-black text-3xl mt-2">Custos de Envio</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            <div className="bg-[#0B2F21]/60 border border-[#1a4a32] rounded-2xl p-7">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 bg-green-500/10 rounded-xl flex items-center justify-center">
                  <CheckCircle size={20} className="text-green-400" />
                </div>
                <h3 className="font-[Montserrat] font-bold text-white">Frete pago pela FTL</h3>
              </div>
              <div className="space-y-3">
                {["Produto com defeito de fabricação", "Produto enviado incorretamente"].map(item => (
                  <div key={item} className="flex items-center gap-3 text-sm text-[#8a9e92]">
                    <div className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] flex-shrink-0" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-[#0d0d0d] border border-[#1a4a32] rounded-2xl p-7">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 bg-orange-500/10 rounded-xl flex items-center justify-center">
                  <Truck size={20} className="text-orange-400" />
                </div>
                <h3 className="font-[Montserrat] font-bold text-white">Frete pago pelo cliente</h3>
              </div>
              <div className="space-y-3">
                {["Troca por tamanho", "Troca por preferência pessoal"].map(item => (
                  <div key={item} className="flex items-center gap-3 text-sm text-[#8a9e92]">
                    <div className="w-1.5 h-1.5 rounded-full bg-orange-400 flex-shrink-0" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seção 7 — Não elegíveis */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-12">
          <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em]">Seção 07</span>
          <h2 className="font-[Montserrat] font-black text-3xl mt-2">Produtos Não Elegíveis</h2>
          <p className="text-[#8a9e92] mt-3">Os seguintes produtos não poderão ser trocados ou devolvidos</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
          {[
            "Produtos personalizados",
            "Produtos com sinais de uso",
            "Produtos sem etiquetas originais",
            "Produtos danificados por mau uso",
            "Produtos alterados após a entrega",
          ].map(item => (
            <div key={item} className="flex items-center gap-3 p-4 bg-red-900/10 border border-red-900/30 rounded-xl hover:border-red-700/40 transition-all">
              <XCircle size={18} className="text-red-500 flex-shrink-0" />
              <span className="text-[#8a9e92] text-sm">{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Seção 8 — Atendimento */}
      <section className="bg-gradient-to-b from-[#060f0a] to-[#0B2F21]/30 py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em]">Seção 08</span>
            <h2 className="font-[Montserrat] font-black text-3xl mt-2">Atendimento</h2>
            <p className="text-[#8a9e92] mt-3">Nossa equipe está pronta para te ajudar</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {[
              {
                icon: MessageCircle,
                title: "WhatsApp",
                value: "(32) 98857-1723",
                action: "https://wa.me/5532988571723",
                label: "Chamar no WhatsApp",
                bg: "bg-green-900/20 border-green-900/40 hover:border-green-600/50",
                iconColor: "text-green-400",
                btnColor: "bg-green-700 hover:bg-green-600",
              },
              {
                icon: Mail,
                title: "E-mail",
                value: "contato@ftlwear.com.br",
                action: "mailto:contato@ftlwear.com.br",
                label: "Enviar e-mail",
                bg: "bg-blue-900/10 border-blue-900/30 hover:border-blue-700/50",
                iconColor: "text-blue-400",
                btnColor: "bg-blue-700 hover:bg-blue-600",
              },
              {
                icon: Clock,
                title: "Horário",
                value: "Seg–Sex 09h–18h",
                action: null,
                label: null,
                bg: "bg-[#0d3525]/30 border-[#1a4a32]",
                iconColor: "text-[#D4AF37]",
                btnColor: "",
              },
            ].map(({ icon: Icon, title, value, action, label, bg, iconColor, btnColor }) => (
              <div key={title} className={`${bg} border rounded-2xl p-7 text-center flex flex-col items-center gap-4 transition-all`}>
                <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center">
                  <Icon size={22} className={iconColor} />
                </div>
                <div>
                  <p className="text-[#8a9e92] text-xs uppercase tracking-widest font-bold mb-1">{title}</p>
                  <p className="text-white font-semibold text-sm">{value}</p>
                </div>
                {action && label && (
                  <a href={action} target="_blank" rel="noopener noreferrer"
                    className={`${btnColor} text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-lg transition-all flex items-center gap-2`}>
                    {label} <ArrowRight size={14} />
                  </a>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-12">
          <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em]">FAQ</span>
          <h2 className="font-[Montserrat] font-black text-3xl mt-2">Perguntas Frequentes</h2>
        </div>
        <div className="space-y-3">
          {faqs.map(({ q, a }, i) => (
            <div key={i}
              className={`border rounded-xl overflow-hidden transition-all duration-300 ${openFaq === i ? "border-[#D4AF37]/50 bg-[#0B2F21]/40" : "border-[#1a4a32] bg-[#060f0a] hover:border-[#1a4a32]"}`}>
              <button
                className="w-full flex items-center justify-between px-6 py-4 text-left"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                <span className="text-white font-medium text-sm pr-4">{q}</span>
                <ChevronDown size={18} className={`text-[#D4AF37] flex-shrink-0 transition-transform duration-300 ${openFaq === i ? "rotate-180" : ""}`} />
              </button>
              {openFaq === i && (
                <div className="px-6 pb-5">
                  <div className="h-px bg-[#1a4a32] mb-4" />
                  <p className="text-[#8a9e92] text-sm leading-relaxed">{a}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-[#0B2F21] to-[#071a13] border-t border-[#1a4a32]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center">
          <p className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em] mb-3">FTL WEAR</p>
          <h2 className="font-[Montserrat] font-black text-3xl text-white mb-4">Futebol, Tradição, Legado</h2>
          <p className="text-[#8a9e92] text-sm mb-8 max-w-xl mx-auto">Sua satisfação é nossa prioridade. Estamos aqui para garantir a melhor experiência de compra.</p>
          <button
            onClick={() => navigate("/produtos")}
            className="inline-flex items-center gap-2 bg-[#D4AF37] hover:bg-yellow-500 text-black font-[Montserrat] font-black text-sm uppercase tracking-widest px-8 py-4 rounded-lg transition-all duration-300 hover:scale-105">
            Explorar produtos <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </div>
  );
}
