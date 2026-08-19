import { ArrowRight, Trophy, Shield, Star, Heart, Globe, Users, Target, Zap, MessageCircle } from "lucide-react";
import { useLocation, Link } from "wouter";

export default function Sobre() {
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#0B2F21] via-[#071a13] to-black min-h-[70vh] flex items-center">
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: "repeating-linear-gradient(45deg, #D4AF37 0, #D4AF37 1px, transparent 0, transparent 50%)",
          backgroundSize: "20px 20px",
        }} />
        {/* Decorative circles */}
        <div className="absolute top-20 right-10 w-64 h-64 rounded-full border border-[#D4AF37]/10 opacity-40" />
        <div className="absolute top-32 right-24 w-40 h-40 rounded-full border border-[#D4AF37]/10 opacity-30" />
        <div className="absolute bottom-20 left-10 w-48 h-48 rounded-full border border-[#D4AF37]/10 opacity-20" />
        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-24 w-full">
          <div className="max-w-2xl">
            <p className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.4em] mb-4">Nossa história</p>
            <h1 className="font-[Montserrat] font-black text-5xl sm:text-6xl md:text-7xl uppercase leading-none mb-6">
              FTL<br />
              <span className="text-[#D4AF37]">Wear</span>
            </h1>
            <p className="text-[#8a9e92] text-xl leading-relaxed mb-2">
              Futebol, Tradição, Legado.
            </p>
            <p className="text-[#8a9e92] text-base leading-relaxed">
              Nascemos da paixão pelo futebol e pelo estilo. Somos uma marca brasileira dedicada a levar as melhores camisas e peças do universo do futebol e streetwear premium para quem vive o jogo.
            </p>
          </div>
        </div>
      </section>

      {/* Missão / Visão / Valores */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-12">
          <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em]">Nossa Essência</span>
          <h2 className="font-[Montserrat] font-black text-3xl mt-2">O que nos move</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Target,
              title: "Missão",
              desc: "Conectar torcedores apaixonados às melhores camisas do futebol mundial, com qualidade premium e preços justos, direto para todo o Brasil.",
            },
            {
              icon: Star,
              title: "Visão",
              desc: "Ser a maior referência em camisas de futebol e streetwear premium do Brasil, reconhecida pela qualidade, confiança e paixão pelo esporte.",
            },
            {
              icon: Heart,
              title: "Valores",
              desc: "Paixão pelo futebol. Compromisso com a qualidade. Transparência com o cliente. Tradição e legado em cada peça que entregamos.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="relative overflow-hidden bg-gradient-to-br from-[#0B2F21] to-[#071a13] border border-[#1a4a32] rounded-2xl p-8 hover:border-[#D4AF37]/50 transition-all group">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#D4AF37]/5 rounded-full -translate-y-8 translate-x-8 group-hover:bg-[#D4AF37]/10 transition-all" />
              <Icon size={28} className="text-[#D4AF37] mb-4" />
              <h3 className="font-[Montserrat] font-black text-xl text-white mb-3">{title}</h3>
              <p className="text-[#8a9e92] text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Slogan / Brand Identity */}
      <section className="bg-gradient-to-r from-[#0B2F21] via-[#0d3525] to-[#0B2F21] border-y border-[#D4AF37]/20 py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <div className="h-px w-24 bg-[#D4AF37]/40 mx-auto mb-10" />
          <p className="font-[Montserrat] font-black text-4xl sm:text-5xl text-white uppercase leading-tight">
            "Futebol,{" "}
            <span className="text-[#D4AF37]">Tradição,</span>{" "}
            Legado."
          </p>
          <div className="h-px w-24 bg-[#D4AF37]/40 mx-auto mt-10" />
        </div>
      </section>

      {/* O que oferecemos */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-12">
          <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em]">Nossos Produtos</span>
          <h2 className="font-[Montserrat] font-black text-3xl mt-2">O que a FTL oferece</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: Globe,
              title: "Seleções Nacionais",
              desc: "As melhores seleções do mundo no seu guarda-roupa. Brasil, Argentina, Portugal, França e muito mais.",
              link: "/produtos?category=nacionais",
            },
            {
              icon: Trophy,
              title: "Clubes Europeus",
              desc: "Real Madrid, Barcelona, Manchester City, PSG e os maiores clubes do futebol europeu.",
              link: "/produtos?category=europeias",
            },
            {
              icon: Star,
              title: "Retrô",
              desc: "Reviva os momentos históricos do futebol com nossas camisas retrô exclusivas.",
              link: "/produtos?type=retro",
            },
            {
              icon: Zap,
              title: "Versão Jogador",
              desc: "Camisas com tecnologia profissional — as mesmas usadas em campo, com qualidade superior.",
              link: "/produtos?type=player",
            },
          ].map(({ icon: Icon, title, desc, link }) => (
            <Link key={title} to={link} className="block bg-[#0d3525]/30 border border-[#1a4a32] rounded-2xl p-6 hover:border-[#D4AF37]/40 hover:bg-[#0d3525]/50 transition-all group cursor-pointer">
              <div className="w-12 h-12 bg-[#D4AF37]/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-[#D4AF37]/20 transition-all">
                <Icon size={22} className="text-[#D4AF37]" />
              </div>
              <h3 className="font-[Montserrat] font-bold text-white text-base mb-2">{title}</h3>
              <p className="text-[#8a9e92] text-xs leading-relaxed">{desc}</p>
              <div className="flex items-center gap-1 mt-4 text-[#D4AF37] text-xs font-bold group-hover:gap-2 transition-all">
                Ver produtos <ArrowRight size={12} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Por que escolher a FTL */}
      <section className="bg-[#060f0a] py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em]">Diferenciais</span>
            <h2 className="font-[Montserrat] font-black text-3xl mt-2">Por que escolher a FTL?</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
            {[
              { icon: Shield, title: "Qualidade Garantida", desc: "Cada peça passa por controle de qualidade rigoroso antes de chegar até você." },
              { icon: Trophy, title: "Seleção Premium", desc: "Curadoria das melhores camisas do futebol nacional e internacional." },
              { icon: Globe, title: "Frete Grátis", desc: "Entregamos para todo o Brasil gratuitamente, via Correios com rastreamento." },
              { icon: Users, title: "Atendimento Dedicado", desc: "Equipe pronta para te atender via WhatsApp e e-mail, de seg a sex." },
              { icon: Star, title: "Versão Jogador", desc: "Camisas profissionais com tecnologia de alto desempenho para os mais exigentes." },
              { icon: Heart, title: "Paixão pelo Futebol", desc: "Somos torcedores. Entendemos o que significa usar a camisa do seu time." },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-4 p-5 bg-[#0d3525]/30 border border-[#1a4a32] rounded-xl hover:border-[#D4AF37]/30 transition-all group">
                <div className="w-10 h-10 bg-[#D4AF37]/10 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-[#D4AF37]/20 transition-all">
                  <Icon size={18} className="text-[#D4AF37]" />
                </div>
                <div>
                  <h3 className="font-[Montserrat] font-bold text-white text-sm mb-1">{title}</h3>
                  <p className="text-[#8a9e92] text-xs leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contato */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-20">
        <div className="text-center mb-12">
          <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em]">Contato</span>
          <h2 className="font-[Montserrat] font-black text-3xl mt-2">Fale com a FTL</h2>
          <p className="text-[#8a9e92] mt-3">Estamos aqui para te ajudar</p>
        </div>
        <div className="flex justify-center">
          <a href="https://wa.me/5532988571723" target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-3 bg-green-700 hover:bg-green-600 text-white font-[Montserrat] font-black text-sm uppercase tracking-widest px-8 py-4 rounded-lg transition-all duration-300 hover:scale-105">
            <MessageCircle size={18} />
            Chamar no WhatsApp
          </a>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-[#0B2F21] to-[#071a13] border-t border-[#1a4a32]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center">
          <p className="text-[#D4AF37] text-xs font-bold uppercase tracking-[0.3em] mb-3">FTL WEAR</p>
          <h2 className="font-[Montserrat] font-black text-3xl text-white mb-4">Futebol é tradição. Estilo é legado.</h2>
          <p className="text-[#8a9e92] text-sm mb-8 max-w-xl mx-auto">Vista a camisa que você ama com a qualidade que você merece.</p>
          <button
            onClick={() => navigate("/produtos")}
            className="inline-flex items-center gap-2 bg-[#D4AF37] hover:bg-yellow-500 text-black font-[Montserrat] font-black text-sm uppercase tracking-widest px-8 py-4 rounded-lg transition-all duration-300 hover:scale-105">
            Ver coleção <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </div>
  );
}
