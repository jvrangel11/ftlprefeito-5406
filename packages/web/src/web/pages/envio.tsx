import { ArrowRight, Truck, Package, MapPin, Clock, Shield, CheckCircle, AlertTriangle, Mail, MessageCircle } from "lucide-react";
import { useLocation } from "wouter";

export default function Envio() {
  const [, navigate] = useLocation();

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
            <Truck size={36} className="text-[#D4AF37]" />
          </div>
          <h1 className="font-[Montserrat] font-black text-4xl sm:text-5xl md:text-6xl uppercase tracking-tight mb-6">
            Política de <span className="text-[#D4AF37]">Envio</span>
          </h1>
          <p className="text-[#8a9e92] text-lg max-w-2xl mx-auto leading-relaxed">
            Enviamos para todo o Brasil com rastreamento completo. Confira abaixo os prazos, custos e informações sobre nossas entregas.
          </p>
          <div className="mt-8 h-px w-32 bg-[#D4AF37]/40 mx-auto" />
        </div>
      </section>

      {/* Destaque: Frete Grátis */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0B2F21] via-[#0d3525] to-[#0B2F21] border border-[#D4AF37]/40 p-8 sm:p-12 text-center">
          <div className="absolute inset-0 opacity-5" style={{
            backgroundImage: "repeating-linear-gradient(-45deg, #D4AF37 0, #D4AF37 1px, transparent 0, transparent 50%)",
            backgroundSize: "30px 30px",
          }} />
          <div className="relative">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-[#D4AF37]/10 rounded-full mb-4">
              <Truck size={30} className="text-[#D4AF37]" />
            </div>
            <h2 className="font-[Montserrat] font-black text-4xl sm:text-5xl text-[#D4AF37] uppercase mb-3">Frete Grátis</h2>
            <p className="text-white text-xl font-bold">Para todo o Brasil</p>
            <p className="text-[#8a9e92] mt-2 text-sm">Em todas as compras, sem valor mínimo</p>
          </div>
        </div>
      </section>

      {/* Prazo de Entrega */}
      <section className="bg-[#060f0a] py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em]">Prazo</span>
            <h2 className="font-[Montserrat] font-black text-3xl mt-2">Qual o Prazo de Entrega?</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            <div className="bg-[#0d3525]/40 border border-[#1a4a32] rounded-2xl p-8 text-center hover:border-[#D4AF37]/40 transition-all">
              <Clock size={32} className="text-[#D4AF37] mx-auto mb-4" />
              <h3 className="font-[Montserrat] font-black text-white text-xl mb-3">Envio via Correios</h3>
              <div className="flex items-center justify-center gap-2 mb-4">
                <span className="font-[Montserrat] font-black text-4xl text-[#D4AF37]">15–30</span>
                <span className="text-[#8a9e92] text-sm">dias úteis</span>
              </div>
              <p className="text-[#8a9e92] text-sm leading-relaxed">
                Enviamos os produtos via Correios, com prazo de 15 a 30 dias úteis até o destino final.
              </p>
            </div>
            <div className="bg-[#0B2F21]/60 border border-[#D4AF37]/20 rounded-2xl p-8 text-center hover:border-[#D4AF37]/50 transition-all">
              <Package size={32} className="text-[#D4AF37] mx-auto mb-4" />
              <h3 className="font-[Montserrat] font-black text-white text-xl mb-3">Produtos Importados</h3>
              <div className="flex items-center justify-center gap-2 mb-4">
                <span className="font-[Montserrat] font-black text-4xl text-[#D4AF37]">Antecedência</span>
              </div>
              <p className="text-[#8a9e92] text-sm leading-relaxed">
                Produtos importados podem chegar com antecedência ao prazo informado, dependendo da rota de transporte.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Como funciona o envio */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-12">
          <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em]">Processo</span>
          <h2 className="font-[Montserrat] font-black text-3xl mt-2">Como Funciona o Envio</h2>
        </div>
        <div className="relative">
          <div className="hidden md:block absolute top-10 left-1/2 -translate-x-1/2 w-[75%] h-px bg-gradient-to-r from-transparent via-[#D4AF37]/40 to-transparent" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: "01", title: "Pedido confirmado", desc: "Após aprovação do pagamento, seu pedido entra em processamento" },
              { step: "02", title: "Embalagem", desc: "O produto é embalado com cuidado para garantir sua integridade" },
              { step: "03", title: "Despacho", desc: "Enviamos via Correios e você recebe o código de rastreamento" },
              { step: "04", title: "Entrega", desc: "O produto chega diretamente na sua porta dentro do prazo" },
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex flex-col items-center text-center group">
                <div className="relative z-10 w-20 h-20 rounded-full bg-[#0B2F21] border-2 border-[#D4AF37]/40 flex flex-col items-center justify-center group-hover:border-[#D4AF37] transition-all duration-300">
                  <span className="text-[#D4AF37] text-xs font-bold">PASSO</span>
                  <span className="text-white font-[Montserrat] font-black text-xl">{step}</span>
                </div>
                <h4 className="font-[Montserrat] font-black text-white mt-4 mb-2">{title}</h4>
                <p className="text-[#8a9e92] text-xs leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cobertura */}
      <section className="bg-[#060f0a] py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em]">Cobertura</span>
            <h2 className="font-[Montserrat] font-black text-3xl mt-2">Onde Entregamos</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {[
              {
                icon: MapPin,
                title: "Todo o Brasil",
                desc: "Entregamos em todos os estados e municípios atendidos pelos Correios.",
                badge: "Frete Grátis",
                badgeColor: "text-green-400 border-green-700/50 bg-green-900/10",
              },
              {
                icon: Package,
                title: "Rastreamento",
                desc: "Você recebe o código de rastreamento por e-mail assim que o pedido é despachado.",
                badge: "100% Rastreado",
                badgeColor: "text-[#D4AF37] border-[#D4AF37]/30 bg-[#D4AF37]/10",
              },
              {
                icon: Shield,
                title: "Embalagem Segura",
                desc: "Todos os produtos são embalados com proteção extra para chegarem em perfeitas condições.",
                badge: "Protegido",
                badgeColor: "text-blue-400 border-blue-700/50 bg-blue-900/10",
              },
            ].map(({ icon: Icon, title, desc, badge, badgeColor }) => (
              <div key={title} className="bg-[#0d3525]/30 border border-[#1a4a32] rounded-2xl p-7 text-center hover:border-[#D4AF37]/30 transition-all group">
                <div className="w-14 h-14 bg-[#D4AF37]/10 rounded-2xl flex items-center justify-center mx-auto mb-5 group-hover:bg-[#D4AF37]/20 transition-all">
                  <Icon size={24} className="text-[#D4AF37]" />
                </div>
                <h3 className="font-[Montserrat] font-black text-white text-lg mb-2">{title}</h3>
                <span className={`inline-block px-3 py-1 border rounded-full text-xs font-bold mb-4 ${badgeColor}`}>{badge}</span>
                <p className="text-[#8a9e92] text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Garantia e Suporte */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-12">
          <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em]">Garantia & Suporte</span>
          <h2 className="font-[Montserrat] font-black text-3xl mt-2">Problemas com sua Entrega?</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          <div className="bg-[#0B2F21]/60 border border-[#D4AF37]/20 rounded-2xl p-8">
            <Shield size={28} className="text-[#D4AF37] mb-4" />
            <h3 className="font-[Montserrat] font-bold text-xl text-white mb-3">Defeito de Fabricação</h3>
            <p className="text-[#8a9e92] text-sm leading-relaxed">
              Caso o produto apresente <span className="text-[#D4AF37] font-bold">defeito de fabricação</span>, entre em contato com nossa equipe imediatamente para que possamos analisar e resolver a situação o quanto antes.
            </p>
          </div>
          <div className="bg-[#0d0d0d] border border-red-900/30 rounded-2xl p-8">
            <AlertTriangle size={28} className="text-orange-400 mb-4" />
            <h3 className="font-[Montserrat] font-bold text-xl text-white mb-3">Atenção ao Tamanho</h3>
            <p className="text-[#8a9e92] text-sm leading-relaxed">
              <span className="text-orange-400 font-bold">Não realizamos trocas</span> por erro na escolha do tamanho. Recomendamos fortemente conferir a <span className="text-white font-bold">tabela de medidas</span> disponível em cada produto antes de concluir sua compra.
            </p>
          </div>
        </div>
      </section>

      {/* Checklist de condições */}
      <section className="bg-[#060f0a] py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em]">Compromisso</span>
            <h2 className="font-[Montserrat] font-black text-3xl mt-2">Nossa Garantia de Qualidade</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              "Produtos embalados com proteção extra",
              "Código de rastreamento enviado por e-mail",
              "Atendimento pós-venda dedicado",
              "Reenvio gratuito em caso de extravio",
              "Garantia contra defeitos de fabricação",
              "Suporte via WhatsApp e E-mail",
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-4 p-4 bg-[#0d3525]/40 border border-[#1a4a32] rounded-xl">
                <CheckCircle size={18} className="text-[#D4AF37] flex-shrink-0" />
                <span className="text-white text-sm font-medium">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contato */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-12">
          <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em]">Dúvidas?</span>
          <h2 className="font-[Montserrat] font-black text-3xl mt-2">Fale com a Gente</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          <a href="https://wa.me/5532988571723" target="_blank" rel="noopener noreferrer"
            className="flex flex-col items-center gap-4 p-7 bg-green-900/20 border border-green-900/40 hover:border-green-600/60 rounded-2xl transition-all group text-center">
            <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center group-hover:bg-green-500/20 transition-all">
              <MessageCircle size={22} className="text-green-400" />
            </div>
            <div>
              <p className="text-[#8a9e92] text-xs uppercase tracking-widest font-bold mb-1">WhatsApp</p>
              <p className="text-white font-semibold text-sm">(32) 98857-1723</p>
            </div>
            <span className="inline-flex items-center gap-2 bg-green-700 hover:bg-green-600 text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-lg transition-all">
              Chamar agora <ArrowRight size={14} />
            </span>
          </a>
          <a href="mailto:contato@ftlwear.com.br"
            className="flex flex-col items-center gap-4 p-7 bg-blue-900/10 border border-blue-900/30 hover:border-blue-700/50 rounded-2xl transition-all group text-center">
            <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center group-hover:bg-blue-500/20 transition-all">
              <Mail size={22} className="text-blue-400" />
            </div>
            <div>
              <p className="text-[#8a9e92] text-xs uppercase tracking-widest font-bold mb-1">E-mail</p>
              <p className="text-white font-semibold text-sm">contato@ftlwear.com.br</p>
            </div>
            <span className="inline-flex items-center gap-2 bg-blue-700 hover:bg-blue-600 text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-lg transition-all">
              Enviar e-mail <ArrowRight size={14} />
            </span>
          </a>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-[#0B2F21] to-[#071a13] border-t border-[#1a4a32]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center">
          <p className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em] mb-3">FTL WEAR</p>
          <h2 className="font-[Montserrat] font-black text-3xl text-white mb-4">Futebol, Tradição, Legado</h2>
          <p className="text-[#8a9e92] text-sm mb-8 max-w-xl mx-auto">Entregamos qualidade e estilo diretamente na sua porta, para todo o Brasil.</p>
          <button
            onClick={() => navigate("/produtos")}
            className="inline-flex items-center gap-2 bg-[#D4AF37] hover:bg-yellow-500 text-black font-[Montserrat] font-black text-sm uppercase tracking-widest px-8 py-4 rounded-lg transition-all duration-300 hover:scale-105">
            Comprar agora <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </div>
  );
}
