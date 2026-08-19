import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Search, SlidersHorizontal, X, ChevronDown } from "lucide-react";
import { api } from "../lib/api";
import ProductCard from "../components/ProductCard";

const SIZES = ["PP", "P", "M", "G", "GG", "XGG", "2XGG"];
const TYPES = [
  { value: "", label: "Todos" },
  { value: "player", label: "Versão Jogador" },
  { value: "fan", label: "Versão Torcedor" },
  { value: "retro", label: "Retrô" },
];
const BRANDS = ["Nike", "Adidas", "Puma", "New Balance", "Umbro"];
const CLUBS = ["Real Madrid", "Barcelona", "Manchester City", "PSG", "Liverpool", "Juventus", "Bayern Munich"];
const NATIONALS = ["Brasil", "Argentina", "Portugal", "França", "Espanha", "Alemanha", "Itália"];

const SORT_OPTIONS = [
  { value: "newest", label: "Mais Recentes" },
  { value: "best_sellers", label: "Mais Vendidos" },
  { value: "price_asc", label: "Menor Preço" },
  { value: "price_desc", label: "Maior Preço" },
];

export default function ProdutosPage() {
  const [location] = useLocation();
  const params = new URLSearchParams(location.split("?")[1] ?? "");

  const [search, setSearch] = useState(params.get("search") ?? "");
  const [category, setCategory] = useState(params.get("category") ?? "");
  const [type, setType] = useState(params.get("type") ?? "");
  const [club, setClub] = useState(params.get("club") ?? "");
  const [nationalTeam, setNationalTeam] = useState(params.get("nationalTeam") ?? "");
  const [size, setSize] = useState(params.get("size") ?? "");
  const [brand, setBrand] = useState(params.get("brand") ?? "");
  const [minPrice, setMinPrice] = useState(params.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(params.get("maxPrice") ?? "");
  const [isBestSeller, setIsBestSeller] = useState(params.get("isBestSeller") === "true");
  const [isNewArrival, setIsNewArrival] = useState(params.get("isNewArrival") === "true");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const queryParams: any = { sort, page: String(page), limit: "24" };
  if (search) queryParams.search = search;
  if (category) queryParams.category = category;
  if (type) queryParams.type = type;
  if (club) queryParams.club = club;
  if (nationalTeam) queryParams.nationalTeam = nationalTeam;
  if (size) queryParams.size = size;
  if (brand) queryParams.brand = brand;
  if (minPrice) queryParams.minPrice = minPrice;
  if (maxPrice) queryParams.maxPrice = maxPrice;
  if (isBestSeller) queryParams.isBestSeller = "true";
  if (isNewArrival) queryParams.isNewArrival = "true";

  const { data, isLoading } = useQuery({
    queryKey: ["products", queryParams],
    queryFn: async () => (await api.products.$get({ query: queryParams })).json(),
  });

  const products = (data as any)?.products ?? [];
  const total = (data as any)?.total ?? 0;
  const pages = (data as any)?.pages ?? 1;

  const clearFilters = () => {
    setSearch(""); setType(""); setClub(""); setNationalTeam(""); setSize("");
    setBrand(""); setMinPrice(""); setMaxPrice(""); setIsBestSeller(false);
    setIsNewArrival(false); setPage(1);
  };

  const activeFiltersCount = [type, club, nationalTeam, size, brand, minPrice, maxPrice, isBestSeller, isNewArrival].filter(Boolean).length;

  const FilterPanel = () => (
    <aside className="w-full lg:w-64 shrink-0">
      <div className="bg-[#0d3525] border border-[#1a4a32] rounded-2xl p-6 sticky top-24">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-[Montserrat] font-bold text-white uppercase tracking-wider text-sm">Filtros</h3>
          {activeFiltersCount > 0 && (
            <button onClick={clearFilters} className="text-xs text-[#D4AF37] hover:underline flex items-center gap-1">
              Limpar <X size={12} />
            </button>
          )}
        </div>

        {/* Type */}
        <div className="mb-6">
          <p className="text-[#8a9e92] text-xs uppercase tracking-wider mb-3 font-semibold">Tipo</p>
          <div className="flex flex-col gap-2">
            {TYPES.map(t => (
              <button key={t.value} onClick={() => setType(t.value)}
                className={`text-left text-sm py-1.5 transition-colors ${type === t.value ? "text-[#D4AF37] font-semibold" : "text-white/70 hover:text-white"}`}>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* National Teams */}
        <div className="mb-6">
          <p className="text-[#8a9e92] text-xs uppercase tracking-wider mb-3 font-semibold">Seleção Nacional</p>
          <div className="flex flex-col gap-1">
            <button onClick={() => setNationalTeam("")} className={`text-left text-sm py-1 transition-colors ${nationalTeam === "" ? "text-[#D4AF37] font-semibold" : "text-white/70 hover:text-white"}`}>Todas</button>
            {NATIONALS.map(n => (
              <button key={n} onClick={() => setNationalTeam(n === nationalTeam ? "" : n)}
                className={`text-left text-sm py-1 transition-colors ${nationalTeam === n ? "text-[#D4AF37] font-semibold" : "text-white/70 hover:text-white"}`}>
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Clubs */}
        <div className="mb-6">
          <p className="text-[#8a9e92] text-xs uppercase tracking-wider mb-3 font-semibold">Clube</p>
          <div className="flex flex-col gap-1">
            <button onClick={() => setClub("")} className={`text-left text-sm py-1 transition-colors ${club === "" ? "text-[#D4AF37] font-semibold" : "text-white/70 hover:text-white"}`}>Todos</button>
            {CLUBS.map(cl => (
              <button key={cl} onClick={() => setClub(cl === club ? "" : cl)}
                className={`text-left text-sm py-1 transition-colors ${club === cl ? "text-[#D4AF37] font-semibold" : "text-white/70 hover:text-white"}`}>
                {cl}
              </button>
            ))}
          </div>
        </div>

        {/* Sizes */}
        <div className="mb-6">
          <p className="text-[#8a9e92] text-xs uppercase tracking-wider mb-3 font-semibold">Tamanho</p>
          <div className="flex flex-wrap gap-2">
            {SIZES.map(s => (
              <button key={s} onClick={() => setSize(s === size ? "" : s)}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all ${size === s ? "bg-[#D4AF37] border-[#D4AF37] text-black font-bold" : "border-[#1a4a32] text-white/70 hover:border-[#D4AF37]/50"}`}>
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Price */}
        <div className="mb-6">
          <p className="text-[#8a9e92] text-xs uppercase tracking-wider mb-3 font-semibold">Faixa de Preço</p>
          <div className="flex gap-2">
            <input type="number" placeholder="Min" value={minPrice} onChange={e => setMinPrice(e.target.value)}
              className="w-full bg-[#0B2F21] border border-[#1a4a32] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#D4AF37]" />
            <input type="number" placeholder="Max" value={maxPrice} onChange={e => setMaxPrice(e.target.value)}
              className="w-full bg-[#0B2F21] border border-[#1a4a32] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-[#D4AF37]" />
          </div>
        </div>

        {/* Special filters */}
        <div className="flex flex-col gap-3">
          {[
            { label: "Novidades", value: isNewArrival, toggle: () => setIsNewArrival(!isNewArrival) },
            { label: "Mais Vendidos", value: isBestSeller, toggle: () => setIsBestSeller(!isBestSeller) },
          ].map(f => (
            <label key={f.label} className="flex items-center gap-3 cursor-pointer">
              <div onClick={f.toggle} className={`w-10 h-5 rounded-full relative transition-colors ${f.value ? "bg-[#D4AF37]" : "bg-[#1a4a32]"}`}>
                <div className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${f.value ? "translate-x-5" : ""}`} />
              </div>
              <span className="text-sm text-white/80">{f.label}</span>
            </label>
          ))}
        </div>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-[Montserrat] font-black text-4xl text-white mb-2">Produtos</h1>
          <p className="text-[#8a9e92]">{total > 0 ? `${total} produtos encontrados` : "Buscando produtos..."}</p>
        </div>

        {/* Search + Sort bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8a9e92]" />
            <input
              type="text"
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              placeholder="Buscar camisas, clubes, seleções..."
              className="w-full bg-[#0d3525] border border-[#1a4a32] rounded-full pl-11 pr-4 py-3 text-white placeholder-[#8a9e92] focus:outline-none focus:border-[#D4AF37] text-sm"
            />
          </div>
          <div className="relative">
            <select
              value={sort}
              onChange={e => setSort(e.target.value)}
              className="appearance-none bg-[#0d3525] border border-[#1a4a32] rounded-full pl-4 pr-10 py-3 text-white text-sm focus:outline-none focus:border-[#D4AF37] cursor-pointer"
            >
              {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8a9e92] pointer-events-none" />
          </div>
          <button onClick={() => setFiltersOpen(!filtersOpen)} className="lg:hidden flex items-center gap-2 bg-[#0d3525] border border-[#1a4a32] rounded-full px-4 py-3 text-white text-sm font-semibold">
            <SlidersHorizontal size={16} />
            Filtros {activeFiltersCount > 0 && <span className="bg-[#D4AF37] text-black text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">{activeFiltersCount}</span>}
          </button>
        </div>

        <div className="flex gap-8">
          {/* Desktop sidebar */}
          <div className="hidden lg:block">
            <FilterPanel />
          </div>

          {/* Mobile filters drawer */}
          {filtersOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div className="absolute inset-0 bg-black/60" onClick={() => setFiltersOpen(false)} />
              <div className="absolute right-0 top-0 bottom-0 w-80 bg-[#0B2F21] overflow-y-auto p-4">
                <button onClick={() => setFiltersOpen(false)} className="absolute top-4 right-4 text-white"><X size={24} /></button>
                <FilterPanel />
              </div>
            </div>
          )}

          {/* Products grid */}
          <div className="flex-1">
            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {[...Array(8)].map((_, i) => <div key={i} className="aspect-[3/4] skeleton rounded-2xl" />)}
              </div>
            ) : products.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24">
                <p className="text-4xl mb-4">🔍</p>
                <p className="font-[Montserrat] font-bold text-xl text-white mb-2">Nenhum produto encontrado</p>
                <p className="text-[#8a9e92] mb-6">Tente outros filtros ou termos de busca</p>
                <button onClick={clearFilters} className="px-6 py-3 bg-[#D4AF37] text-black font-bold rounded-full text-sm">Limpar Filtros</button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                  {products.map((p: any) => <ProductCard key={p.id} product={p} />)}
                </div>

                {/* Pagination */}
                {pages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-12">
                    <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-4 py-2 rounded-full bg-[#0d3525] border border-[#1a4a32] text-white disabled:opacity-30 hover:border-[#D4AF37] transition-colors text-sm">Anterior</button>
                    {[...Array(Math.min(pages, 5))].map((_, i) => {
                      const p = i + 1;
                      return <button key={p} onClick={() => setPage(p)} className={`w-9 h-9 rounded-full text-sm font-semibold transition-colors ${page === p ? "bg-[#D4AF37] text-black" : "bg-[#0d3525] border border-[#1a4a32] text-white hover:border-[#D4AF37]"}`}>{p}</button>;
                    })}
                    <button disabled={page === pages} onClick={() => setPage(p => p + 1)} className="px-4 py-2 rounded-full bg-[#0d3525] border border-[#1a4a32] text-white disabled:opacity-30 hover:border-[#D4AF37] transition-colors text-sm">Próximo</button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
