import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ArrowRight, Star, Package, ShieldCheck, Truck, RefreshCw, ChevronLeft, ChevronRight } from "lucide-react";
import { api } from "../lib/api";
import ProductCard from "../components/ProductCard";
import { useState, useEffect, useCallback } from "react";

// ── Carrossel de Hero ──────────────────────────────────────────────────────────
const HERO_SLIDES = [
  {
    image: "/hero-slide1.jpg",
    headline: ["FUTEBOL,", "TRADIÇÃO,", "LEGADO."],
    sub: "Camisas oficiais dos maiores clubes do mundo e das seleções que escreveram a história.",
    cta: { label: "Ver Coleção", to: "/produtos" },
    ctaSecondary: { label: "Seleções", to: "/produtos?category=selecoes" },
    accent: "#D4AF37",
  },
  {
    image: "/hero-slide2.jpg",
    headline: ["VESTE O", "CLUBE DO", "SEU CORAÇÃO."],
    sub: "Premier League, La Liga, Champions League — todas as camisas que você procura em um só lugar.",
    cta: { label: "Explorar Clubes", to: "/produtos?type=fan" },
    ctaSecondary: { label: "Ver Tudo", to: "/produtos" },
    accent: "#D4AF37",
  },
  {
    image: "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=1920&h=1080&fit=crop&q=85",
    headline: ["CLÁSSICOS", "QUE NÃO", "ENVELHECEM."],
    sub: "Relembre as glórias do passado com nossa coleção de camisas retrô — pura história do futebol.",
    cta: { label: "Ver Retrô", to: "/produtos?type=retro" },
    ctaSecondary: { label: "Lançamentos", to: "/produtos?isNewArrival=true" },
    accent: "#D4AF37",
  },
];

function HeroCarousel() {
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);
  const total = HERO_SLIDES.length;

  const goTo = useCallback(
    (idx: number) => {
      if (animating) return;
      setAnimating(true);
      setCurrent((idx + total) % total);
      setTimeout(() => setAnimating(false), 700);
    },
    [animating, total]
  );

  // Autoplay 6 s
  useEffect(() => {
    const t = setInterval(() => goTo(current + 1), 6000);
    return () => clearInterval(t);
  }, [current, goTo]);

  const slide = HERO_SLIDES[current];

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background images — cross-fade */}
      {HERO_SLIDES.map((s, i) => (
        <div
          key={i}
          className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-700"
          style={{
            backgroundImage: `url('${s.image}')`,
            opacity: i === current ? 1 : 0,
          }}
        />
      ))}
      {/* Overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B2F21]/95 via-[#0B2F21]/70 to-[#0B2F21]/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B2F21] via-transparent to-transparent" />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pb-24">
        <div
          key={current}
          className="max-w-3xl"
          style={{ animation: "fadeSlideIn 0.6s ease-out" }}
        >
          {/* Headline */}
          <h1 className="font-['Montserrat'] font-black leading-none mb-6 text-5xl sm:text-7xl lg:text-8xl">
            {slide.headline.map((line, i) => (
              <span key={i} className={`block ${i === 1 ? "text-[#D4AF37]" : "text-white"}`}>
                {line}
              </span>
            ))}
          </h1>

          {/* Subtitle */}
          <p className="text-white/70 text-lg sm:text-xl leading-relaxed mb-10 max-w-xl">
            {slide.sub}
          </p>

          {/* CTAs */}
          <div className="flex flex-wrap gap-4">
            <Link to={slide.cta.to}>
              <button className="px-8 py-4 bg-[#D4AF37] text-black font-bold uppercase tracking-widest text-sm rounded-full hover:bg-[#c9a52e] transition-all duration-200 flex items-center gap-2 active:scale-95">
                {slide.cta.label}
                <ArrowRight size={18} />
              </button>
            </Link>
            <Link to={slide.ctaSecondary.to}>
              <button className="px-8 py-4 border-2 border-white/30 text-white font-bold uppercase tracking-widest text-sm rounded-full hover:border-[#D4AF37] hover:text-[#D4AF37] transition-all duration-200">
                {slide.ctaSecondary.label}
              </button>
            </Link>
          </div>

          {/* Stats */}
          <div className="flex gap-10 mt-16">
            {[
              { label: "Produtos", value: "500+" },
              { label: "Clientes", value: "10k+" },
              { label: "Avaliação", value: "4.9★" },
            ].map(s => (
              <div key={s.label}>
                <p className="font-['Montserrat'] font-black text-[#D4AF37] text-2xl">{s.value}</p>
                <p className="text-white/50 text-xs uppercase tracking-wider mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Slide controls */}
      <div className="absolute bottom-8 left-0 right-0 flex items-center justify-between px-6 sm:px-12 z-20">
        {/* Dots */}
        <div className="flex gap-2">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => goTo(i)}
              className={`transition-all duration-300 rounded-full ${
                i === current ? "w-8 h-2 bg-[#D4AF37]" : "w-2 h-2 bg-white/30 hover:bg-white/60"
              }`}
            />
          ))}
        </div>

        {/* Arrows */}
        <div className="flex gap-2">
          <button
            onClick={() => goTo(current - 1)}
            className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white hover:border-[#D4AF37] hover:text-[#D4AF37] transition-all"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            onClick={() => goTo(current + 1)}
            className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center text-white hover:border-[#D4AF37] hover:text-[#D4AF37] transition-all"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10 pointer-events-none">
        <div className="w-px h-10 bg-gradient-to-b from-[#D4AF37]/60 to-transparent" />
        <span className="text-[#D4AF37]/40 text-[10px] uppercase tracking-widest">Scroll</span>
      </div>

      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </section>
  );
}

// ── Features bar ──────────────────────────────────────────────────────────────
function FeaturesBar() {
  const features = [
    { icon: Truck,       title: "Entrega Rápida",     desc: "Frete para todo Brasil" },
    { icon: ShieldCheck, title: "A Melhor Qualidade do Mercado", desc: "Camisas 1:1" },
    { icon: Star,        title: "PIX 5% OFF",          desc: "Desconto no pagamento PIX" },
    { icon: RefreshCw,   title: "Troca Garantida",    desc: "7 dias (exceto tamanho)" },
  ];
  return (
    <section className="py-10 border-y border-[#D4AF37]/10 bg-[#071f16]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(f => (
            <div key={f.title} className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/10 flex items-center justify-center text-[#D4AF37] shrink-0">
                <f.icon size={20} />
              </div>
              <div>
                <p className="font-['Montserrat'] font-bold text-white text-sm">{f.title}</p>
                <p className="text-[#8a9e92] text-xs">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Product Section ───────────────────────────────────────────────────────────
function ProductSection({ title, subtitle, icon, queryKey, fetchFn, link }: any) {
  const { data, isLoading } = useQuery({ queryKey: [queryKey], queryFn: fetchFn });
  const products = (data as any)?.products ?? [];

  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-end justify-between mb-12">
          <div className="flex items-center gap-4">
            {icon && (
              <div className="w-12 h-12 rounded-2xl bg-[#D4AF37]/10 border border-[#D4AF37]/20 flex items-center justify-center text-[#D4AF37]">
                {icon}
              </div>
            )}
            <div>
              {subtitle && (
                <p className="text-[#D4AF37] text-xs font-bold uppercase tracking-widest mb-1">
                  {subtitle}
                </p>
              )}
              <h2 className="font-['Montserrat'] font-black text-3xl sm:text-4xl text-white">
                {title}
              </h2>
            </div>
          </div>
          <Link to={link}>
            <button className="hidden sm:flex items-center gap-2 text-[#D4AF37] text-sm font-bold border border-[#D4AF37]/30 px-5 py-2.5 rounded-full hover:bg-[#D4AF37]/10 transition-all">
              Ver tudo <ArrowRight size={15} />
            </button>
          </Link>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-[#0d2a1c] animate-pulse rounded-2xl" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 text-[#8a9e92]">Nenhum produto encontrado.</div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.slice(0, 4).map((p: any) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}

        {/* Mobile ver tudo */}
        <div className="mt-8 sm:hidden flex justify-center">
          <Link to={link}>
            <button className="flex items-center gap-2 text-[#D4AF37] text-sm font-bold border border-[#D4AF37]/30 px-6 py-3 rounded-full hover:bg-[#D4AF37]/10 transition-all">
              Ver tudo <ArrowRight size={15} />
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
}

// ── Banner Grid (categorias) ──────────────────────────────────────────────────
function BannerGrid() {
  return (
    <section className="py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Card grande — Seleções */}
          <div className="md:col-span-2 relative rounded-3xl overflow-hidden h-80 group cursor-pointer">
            <img
              src="/cat-selecoes.jpg"
              alt="Seleções"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B2F21]/90 via-[#0B2F21]/50 to-transparent" />
            <div className="absolute inset-0 p-8 flex flex-col justify-end">
              <p className="text-[#D4AF37] text-xs font-bold uppercase tracking-widest mb-2">
                Coleção Especial
              </p>
              <h3 className="font-['Montserrat'] font-black text-3xl text-white mb-5">
                Seleções
              </h3>
              <Link to="/produtos?category=nacionais">
                <button className="inline-flex items-center gap-2 bg-[#D4AF37] text-black text-sm font-bold px-6 py-3 rounded-full hover:bg-[#c9a52e] transition-colors">
                  Explorar <ArrowRight size={14} />
                </button>
              </Link>
            </div>
          </div>

          {/* Times Brasileiros */}
          <div className="relative rounded-3xl overflow-hidden h-64 group cursor-pointer">
            <img
              src="/cat-brasileiros.jpg"
              alt="Times Brasileiros"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2F21]/90 to-[#0B2F21]/20" />
            <div className="absolute inset-0 p-6 flex flex-col justify-end">
              <p className="text-[#D4AF37] text-xs font-bold uppercase tracking-widest mb-1">Nova Coleção</p>
              <h3 className="font-['Montserrat'] font-black text-2xl text-white">
                Times Brasileiros
              </h3>
              <Link to="/produtos?category=brasileiros">
                <span className="text-[#D4AF37] text-xs font-semibold flex items-center gap-1 mt-2">
                  Ver coleção <ChevronRight size={12} />
                </span>
              </Link>
            </div>
          </div>

          {/* Cards pequenos */}
          <div className="flex flex-col gap-4">
            <div className="relative rounded-3xl overflow-hidden flex-1 min-h-[120px] group cursor-pointer">
              <img
                src="/cat-europeus.jpg"
                alt="Clubes Europeus"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B2F21]/90 to-[#0B2F21]/20" />
              <div className="absolute inset-0 p-5 flex flex-col justify-end">
                <h3 className="font-['Montserrat'] font-black text-xl text-white">
                  Clubes Europeus
                </h3>
                <Link to="/produtos?category=europeias">
                  <span className="text-[#D4AF37] text-xs font-semibold flex items-center gap-1 mt-1">
                    Ver coleção <ChevronRight size={12} />
                  </span>
                </Link>
              </div>
            </div>

            <div className="relative rounded-3xl overflow-hidden flex-1 min-h-[120px] group cursor-pointer">
              <img
                src="/cat-retro.jpg"
                alt="Camisas Retrô"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B2F21]/90 to-[#0B2F21]/20" />
              <div className="absolute inset-0 p-5 flex flex-col justify-end">
                <h3 className="font-['Montserrat'] font-black text-xl text-white">
                  Camisas Retrô
                </h3>
                <Link to="/produtos?category=retro">
                  <span className="text-[#D4AF37] text-xs font-semibold flex items-center gap-1 mt-1">
                    Ver coleção <ChevronRight size={12} />
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Newsletter ────────────────────────────────────────────────────────────────
function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || loading) return;
    setLoading(true);
    try {
      await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setSubmitted(true);
    } catch {}
    setLoading(false);
  };

  return (
    <section className="py-24 bg-[#071f16] relative overflow-hidden">
      {/* Decorative */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#D4AF37]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-2xl mx-auto px-4 text-center">
        <div className="inline-flex items-center gap-2 bg-[#D4AF37]/10 border border-[#D4AF37]/20 rounded-full px-4 py-2 mb-6">
          <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-widest">Newsletter</span>
        </div>
        <h2 className="font-['Montserrat'] font-black text-3xl sm:text-4xl text-white mb-4">
          Fique por dentro das novidades
        </h2>
        <p className="text-[#8a9e92] mb-10 leading-relaxed">
          Receba em primeira mão as novas coleções, promoções exclusivas e conteúdo sobre futebol.
        </p>
        {submitted ? (
          <div className="bg-[#0d3525] border border-[#D4AF37]/30 rounded-2xl p-8">
            <p className="text-[#D4AF37] font-bold text-xl">✓ Cadastro realizado!</p>
            <p className="text-[#8a9e92] text-sm mt-2">Você receberá nossas novidades em breve.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Seu melhor e-mail"
              className="flex-1 bg-[#0d3525] border border-[#1a4a32] text-white placeholder-[#8a9e92] rounded-full px-6 py-4 focus:outline-none focus:border-[#D4AF37] text-sm transition-colors"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-4 bg-[#D4AF37] text-black font-bold uppercase tracking-widest text-sm rounded-full hover:bg-[#c9a52e] transition-colors whitespace-nowrap disabled:opacity-50"
            >
              {loading ? "Enviando…" : "Cadastrar"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function HomePage() {
  return (
    <div>
      <HeroCarousel />
      <FeaturesBar />
      <BannerGrid />
      <ProductSection
        title="Mais Vendidos"
        subtitle="Best Sellers"
        icon={<Star size={20} />}
        queryKey="best-sellers"
        fetchFn={async () => (await api.products["best-sellers"].$get()).json()}
        link="/produtos?isBestSeller=true"
      />
      <ProductSection
        title="Novidades"
        subtitle="New Arrivals"
        icon={<Package size={20} />}
        queryKey="new-arrivals"
        fetchFn={async () => (await api.products["new-arrivals"].$get()).json()}
        link="/produtos?isNewArrival=true"
      />
      <NewsletterSection />
    </div>
  );
}
