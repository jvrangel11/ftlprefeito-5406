import { useState } from "react";
import { useParams, useLocation, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { ShoppingBag, Heart, Share2, Shield, Truck, RotateCcw, ChevronLeft, ChevronRight, Star, ZoomIn } from "lucide-react";
import { api } from "../lib/api";
import ProductCard from "../components/ProductCard";
import { addToCart } from "../lib/cart";
import { formatBRL, calcInstallments } from "../lib/utils";

export default function ProdutoPage() {
  const { slug } = useParams<{ slug: string }>();
  const [, navigate] = useLocation();
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["product", slug],
    queryFn: async () => (await api.products[":slug"].$get({ param: { slug: slug! } })).json(),
    enabled: !!slug,
  });

  const product = (data as any)?.product;
  const related = (data as any)?.related ?? [];
  const reviews = (data as any)?.reviews ?? [];

  if (isLoading) {
    return (
      <div className="min-h-screen pt-20">
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="aspect-square skeleton rounded-3xl" />
            <div className="space-y-4">
              <div className="h-8 skeleton rounded-xl w-3/4" />
              <div className="h-12 skeleton rounded-xl" />
              <div className="h-6 skeleton rounded-xl w-1/2" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="text-center">
          <p className="text-6xl mb-4">😕</p>
          <h2 className="font-[Montserrat] font-black text-2xl text-white mb-2">Produto não encontrado</h2>
          <button onClick={() => navigate("/produtos")} className="mt-4 px-6 py-3 bg-[#D4AF37] text-black font-bold rounded-full">Ver Todos</button>
        </div>
      </div>
    );
  }

  const images = product.images?.length > 0 ? product.images : ["https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&h=1000&fit=crop"];
  const availableSizes = product.sizes?.filter((s: any) => s.stock > 0) ?? [];
  const isOutOfStock = availableSizes.length === 0;
  const pixPrice = product.pixPrice ?? product.price * 0.95;
  const discount = Math.round(((product.price - pixPrice) / product.price) * 100);

  const handleAddToCart = () => {
    if (!selectedSize || adding || isOutOfStock) return;
    setAdding(true);
    addToCart({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      image: images[0],
      price: product.price,
      pixPrice,
      size: selectedSize,
      quantity,
    });
    setAdded(true);
    setTimeout(() => { setAdding(false); setAdded(false); }, 2000);
  };

  const handleBuyNow = () => {
    if (!selectedSize || isOutOfStock) return;
    addToCart({ productId: product.id, name: product.name, slug: product.slug, image: images[0], price: product.price, pixPrice, size: selectedSize, quantity });
    navigate("/carrinho");
  };

  const avgRating = reviews.length > 0 ? (reviews.reduce((a: number, r: any) => a + r.rating, 0) / reviews.length).toFixed(1) : null;

  return (
    <div className="min-h-screen pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-[#8a9e92] mb-8">
          <button onClick={() => navigate("/")} className="hover:text-[#D4AF37] transition-colors">Início</button>
          <span>/</span>
          <button onClick={() => navigate("/produtos")} className="hover:text-[#D4AF37] transition-colors">Produtos</button>
          <span>/</span>
          <span className="text-white truncate max-w-xs">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Images */}
          <div>
            {/* Main image */}
            <div className="relative aspect-square rounded-3xl overflow-hidden bg-[#0d3525] mb-4 group">
              <img
                src={images[selectedImage]}
                alt={product.name}
                className={`w-full h-full object-cover transition-transform duration-500 ${zoomed ? "scale-150" : "scale-100"}`}
                onClick={() => setZoomed(!zoomed)}
                style={{ cursor: zoomed ? "zoom-out" : "zoom-in" }}
              />
              <button onClick={() => setZoomed(!zoomed)} className="absolute top-4 right-4 w-10 h-10 rounded-full bg-[#0B2F21]/80 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn size={18} />
              </button>
              {images.length > 1 && (
                <>
                  <button onClick={() => setSelectedImage(i => (i - 1 + images.length) % images.length)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#0B2F21]/80 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <ChevronLeft size={20} />
                  </button>
                  <button onClick={() => setSelectedImage(i => (i + 1) % images.length)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-[#0B2F21]/80 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
              {product.salePercent && (
                <div className="absolute top-4 left-4 bg-red-600 text-white text-sm font-bold px-3 py-1.5 rounded-full">
                  -{product.salePercent}%
                </div>
              )}
            </div>
            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-3">
                {images.map((img: string, i: number) => (
                  <button key={i} onClick={() => setSelectedImage(i)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${selectedImage === i ? "border-[#D4AF37]" : "border-transparent opacity-60 hover:opacity-100"}`}>
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-[#D4AF37] text-sm font-bold uppercase tracking-wider mb-1">
                  {product.club ?? product.nationalTeam ?? product.brand ?? "FTL WEAR"}
                  {product.season && <span className="ml-2 text-[#8a9e92] font-normal">{product.season}</span>}
                </p>
                {product.type && (
                  <span className="text-xs bg-[#D4AF37]/10 border border-[#D4AF37]/20 text-[#D4AF37] px-3 py-1 rounded-full font-semibold uppercase tracking-wider">
                    {product.type === "player" ? "Versão Jogador" : product.type === "retro" ? "Retrô" : "Versão Torcedor"}
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <button className="w-10 h-10 rounded-full bg-[#0d3525] border border-[#1a4a32] flex items-center justify-center text-white hover:text-[#D4AF37] transition-colors">
                  <Heart size={18} />
                </button>
                <button className="w-10 h-10 rounded-full bg-[#0d3525] border border-[#1a4a32] flex items-center justify-center text-white hover:text-[#D4AF37] transition-colors">
                  <Share2 size={18} />
                </button>
              </div>
            </div>

            <h1 className="font-[Montserrat] font-black text-3xl sm:text-4xl text-white leading-tight mb-4">{product.name}</h1>

            {/* Rating */}
            {avgRating && (
              <div className="flex items-center gap-2 mb-4">
                <div className="flex gap-1">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} size={16} className={parseFloat(avgRating) >= s ? "fill-[#D4AF37] text-[#D4AF37]" : "text-[#8a9e92]"} />
                  ))}
                </div>
                <span className="text-white font-semibold text-sm">{avgRating}</span>
                <span className="text-[#8a9e92] text-sm">({reviews.length} avaliações)</span>
              </div>
            )}

            {/* Pricing */}
            <div className="bg-[#0d3525] rounded-2xl p-5 mb-6 border border-[#1a4a32]">
              <div className="flex items-baseline gap-3 mb-2">
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="text-[#8a9e92] text-sm line-through">{formatBRL(product.originalPrice)}</span>
                )}
                <span className="font-[Montserrat] font-black text-3xl text-white">{formatBRL(product.price)}</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 bg-[#D4AF37]/10 border border-[#D4AF37]/30 rounded-xl p-3">
                  <p className="text-[#D4AF37] font-black text-xl">{formatBRL(pixPrice)}</p>
                  <p className="text-[#D4AF37]/70 text-xs font-semibold">No PIX ({discount}% de desconto)</p>
                </div>
                <div className="flex-1 bg-[#0B2F21] border border-[#1a4a32] rounded-xl p-3">
                  <p className="text-white font-bold text-sm">{calcInstallments(product.price)}</p>
                  <p className="text-[#8a9e92] text-xs">Cartão de crédito</p>
                </div>
              </div>
            </div>

            {/* Size selector */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <p className="font-[Montserrat] font-bold text-white text-sm uppercase tracking-wider">Tamanho</p>
                <button className="text-[#D4AF37] text-xs font-semibold hover:underline">Guia de Tamanhos</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes?.map((s: any) => (
                  <button
                    key={s.size}
                    onClick={() => s.stock > 0 && setSelectedSize(s.size)}
                    disabled={s.stock === 0}
                    className={`relative px-4 py-2.5 rounded-xl border text-sm font-bold transition-all duration-200 ${
                      s.stock === 0 ? "opacity-30 cursor-not-allowed border-[#1a4a32] text-[#8a9e92]" :
                      selectedSize === s.size ? "bg-[#D4AF37] border-[#D4AF37] text-black scale-105" :
                      "border-[#1a4a32] text-white hover:border-[#D4AF37]/60"
                    }`}
                  >
                    {s.size}
                    {s.stock > 0 && s.stock <= 3 && (
                      <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-xs w-4 h-4 rounded-full flex items-center justify-center font-bold">{s.stock}</span>
                    )}
                  </button>
                ))}
              </div>
              {!selectedSize && !isOutOfStock && (
                <p className="text-[#8a9e92] text-xs mt-2">Selecione um tamanho para adicionar ao carrinho</p>
              )}
            </div>

            {/* Quantity */}
            {!isOutOfStock && (
              <div className="flex items-center gap-4 mb-6">
                <p className="font-[Montserrat] font-bold text-white text-sm uppercase tracking-wider">Quantidade</p>
                <div className="flex items-center gap-2 bg-[#0d3525] border border-[#1a4a32] rounded-full px-4 py-2">
                  <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="text-white hover:text-[#D4AF37] transition-colors font-bold text-lg w-6 text-center">-</button>
                  <span className="text-white font-bold w-8 text-center">{quantity}</span>
                  <button onClick={() => setQuantity(q => q + 1)} className="text-white hover:text-[#D4AF37] transition-colors font-bold text-lg w-6 text-center">+</button>
                </div>
              </div>
            )}

            {/* CTA Buttons */}
            <div className="flex flex-col gap-3 mb-8">
              <button
                onClick={handleAddToCart}
                disabled={!selectedSize || adding || isOutOfStock}
                className={`w-full py-4 rounded-2xl font-[Montserrat] font-black text-base uppercase tracking-widest flex items-center justify-center gap-3 transition-all duration-200 ${
                  isOutOfStock ? "bg-gray-700 text-gray-400 cursor-not-allowed" :
                  !selectedSize ? "bg-[#D4AF37]/40 text-black/60 cursor-not-allowed" :
                  added ? "bg-green-600 text-white" :
                  "bg-[#D4AF37] text-black hover:bg-[#b8962e] active:scale-95"
                }`}
              >
                <ShoppingBag size={20} />
                {isOutOfStock ? "Esgotado" : !selectedSize ? "Selecione o Tamanho" : added ? "✓ Adicionado ao Carrinho!" : "Adicionar ao Carrinho"}
              </button>
              <button
                onClick={handleBuyNow}
                disabled={!selectedSize || isOutOfStock}
                className="w-full py-4 rounded-2xl font-[Montserrat] font-black text-base uppercase tracking-widest border-2 border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37]/10 transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed active:scale-95"
              >
                Comprar Agora
              </button>
            </div>

            {/* Guarantees */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Shield, label: "Produto", sub: "Garantido", href: null },
                { icon: Truck, label: "Entrega", sub: "Rápida", href: null },
                { icon: RotateCcw, label: "Troca", sub: "7 dias", href: "/trocas" },
              ].map(g => (
                g.href ? (
                  <Link key={g.label} to={g.href} className="flex flex-col items-center gap-1.5 p-3 bg-[#0d3525] rounded-xl border border-[#1a4a32] text-center hover:border-[#D4AF37]/40 transition-all">
                    <g.icon size={20} className="text-[#D4AF37]" />
                    <p className="text-white text-xs font-bold">{g.label}</p>
                    <p className="text-[#8a9e92] text-xs">{g.sub}</p>
                  </Link>
                ) : (
                  <div key={g.label} className="flex flex-col items-center gap-1.5 p-3 bg-[#0d3525] rounded-xl border border-[#1a4a32] text-center">
                    <g.icon size={20} className="text-[#D4AF37]" />
                    <p className="text-white text-xs font-bold">{g.label}</p>
                    <p className="text-[#8a9e92] text-xs">{g.sub}</p>
                  </div>
                )
              ))}
            </div>
          </div>
        </div>

        {/* Description */}
        {product.description && (
          <div className="mt-16 grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <h2 className="font-[Montserrat] font-black text-2xl text-white mb-4">Descrição</h2>
              <p className="text-[#8a9e92] leading-relaxed">{product.description}</p>
            </div>
            <div>
              <h2 className="font-[Montserrat] font-black text-2xl text-white mb-4">Informações</h2>
              <div className="space-y-3">
                {[
                  { label: "Marca", value: product.brand },
                  { label: "Tipo", value: product.type === "player" ? "Versão Jogador" : product.type === "retro" ? "Retrô" : "Versão Torcedor" },
                  { label: "Temporada", value: product.season },
                  { label: "Clube/Seleção", value: product.club ?? product.nationalTeam },
                ].filter(i => i.value).map(i => (
                  <div key={i.label} className="flex justify-between py-2 border-b border-[#1a4a32]">
                    <span className="text-[#8a9e92] text-sm">{i.label}</span>
                    <span className="text-white text-sm font-semibold">{i.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tabela de Medidas */}
        <div className="mt-16">
          <h2 className="font-[Montserrat] font-black text-2xl text-white mb-2">Guia de Medidas</h2>
          <p className="text-[#8a9e92] text-sm mb-8">Medidas em centímetros (cm). Em caso de dúvida sobre o tamanho que deve escolher, meça uma camisa que fique bem em você, confira as medidas e escolha o tamanho mais próximo.</p>

          {/* Tabela por Marca */}
          <h3 className="font-[Montserrat] font-bold text-lg text-[#D4AF37] uppercase tracking-widest mb-4">Tabela de Medidas por Marca</h3>
          <div className="space-y-6">
            {[
              {
                brand: "Nike",
                rows: [
                  { label: "Largura (cm)", p: "48-50", m: "50-52", g: "53-54", gg: "54-56", xxl: "56-58" },
                  { label: "Altura (cm)",  p: "68-70", m: "70-73", g: "73-76", gg: "76-79", xxl: "79-81" },
                ],
              },
              {
                brand: "Adidas",
                rows: [
                  { label: "Largura (cm)", p: "50-52", m: "52-54", g: "54-56", gg: "56-58", xxl: "58-60" },
                  { label: "Altura (cm)",  p: "66-68", m: "68-71", g: "71-74", gg: "74-76", xxl: "76-79" },
                ],
              },
              {
                brand: "Puma",
                rows: [
                  { label: "Largura (cm)", p: "50-52", m: "52-54", g: "54-56", gg: "56-58", xxl: "58-60" },
                  { label: "Altura (cm)",  p: "67-69", m: "69-72", g: "73-76", gg: "74-76", xxl: "76-79" },
                ],
              },
              {
                brand: "Umbro",
                rows: [
                  { label: "Largura (cm)", p: "46-48", m: "48-50", g: "50-52", gg: "52-54", xxl: "54-56" },
                  { label: "Altura (cm)",  p: "65-68", m: "69-71", g: "73-75", gg: "75-77", xxl: "77-79" },
                ],
              },
            ].map(({ brand, rows }) => (
              <div key={brand} className="overflow-x-auto rounded-xl border border-[#1a4a32]">
                <table className="w-full text-sm text-center">
                  <thead>
                    <tr className="bg-[#0B2F21]">
                      <th className="px-4 py-3 text-left text-[#D4AF37] font-[Montserrat] font-black text-base uppercase tracking-widest w-36">{brand}</th>
                      {["P (S)", "M (M)", "G (L)", "GG (XL)", "XXL"].map(h => (
                        <th key={h} className="px-4 py-3 text-[#D4AF37] font-bold uppercase tracking-wider text-xs">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, i) => (
                      <tr key={row.label} className={`border-t border-[#1a4a32] ${i % 2 === 0 ? "bg-[#0d3525]/40" : ""}`}>
                        <td className="px-4 py-3 text-left text-[#8a9e92] font-semibold uppercase text-xs tracking-wide">{row.label}</td>
                        <td className="px-4 py-3 text-white font-bold">{row.p}</td>
                        <td className="px-4 py-3 text-white font-bold">{row.m}</td>
                        <td className="px-4 py-3 text-white font-bold">{row.g}</td>
                        <td className="px-4 py-3 text-white font-bold">{row.gg}</td>
                        <td className="px-4 py-3 text-white font-bold">{row.xxl}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>

          {/* Tabela Versão Jogador */}
          <h3 className="font-[Montserrat] font-bold text-lg text-[#D4AF37] uppercase tracking-widest mt-10 mb-4">Versão Jogador</h3>
          <div className="overflow-x-auto rounded-xl border border-[#1a4a32]">
            <table className="w-full text-sm text-center">
              <thead>
                <tr className="bg-[#0B2F21] text-[#D4AF37] font-bold uppercase tracking-wider text-xs">
                  <th className="px-4 py-3 text-left">Tamanho</th>
                  <th className="px-4 py-3">Comprimento (cm)</th>
                  <th className="px-4 py-3">Largura (cm)</th>
                  <th className="px-4 py-3">Altura (cm)</th>
                  <th className="px-4 py-3">Peso (kg)</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { size: "P",   comp: "69-69", larg: "49-51", alt: "162-170", peso: "50-62" },
                  { size: "M",   comp: "69-71", larg: "51-53", alt: "170-176", peso: "62-78" },
                  { size: "G",   comp: "71-73", larg: "53-55", alt: "176-182", peso: "78-83" },
                  { size: "GG",  comp: "73-75", larg: "55-57", alt: "182-190", peso: "83-90" },
                  { size: "XXL", comp: "75-77", larg: "57-59", alt: "190-195", peso: "90-97" },
                ].map((row, i) => (
                  <tr key={row.size} className={`border-t border-[#1a4a32] ${i % 2 === 0 ? "bg-[#0d3525]/40" : ""}`}>
                    <td className="px-4 py-3 text-left font-black text-[#D4AF37] font-[Montserrat] text-base">{row.size}</td>
                    <td className="px-4 py-3 text-white font-bold">{row.comp}</td>
                    <td className="px-4 py-3 text-white font-bold">{row.larg}</td>
                    <td className="px-4 py-3 text-white font-bold">{row.alt}</td>
                    <td className="px-4 py-3 text-white font-bold">{row.peso}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-[#8a9e92] mt-4 border border-[#1a4a32] rounded-lg px-4 py-3 bg-[#0d3525]/30">
            ⚠️ <strong className="text-white">Atenção:</strong> Não trocamos por erro no tamanho. Meça bem antes de finalizar o pedido.
          </p>
        </div>

        {/* Reviews */}
        {reviews.length > 0 && (
          <div className="mt-16">
            <h2 className="font-[Montserrat] font-black text-2xl text-white mb-8">
              Avaliações ({reviews.length})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.slice(0, 6).map((r: any) => (
                <div key={r.id} className="bg-[#0d3525] rounded-2xl p-5 border border-[#1a4a32]">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex gap-1">
                      {[1,2,3,4,5].map(s => <Star key={s} size={14} className={r.rating >= s ? "fill-[#D4AF37] text-[#D4AF37]" : "text-[#8a9e92]"} />)}
                    </div>
                    {r.verified && <span className="text-xs text-green-400 font-semibold">✓ Compra verificada</span>}
                  </div>
                  {r.title && <p className="text-white font-bold text-sm mb-1">{r.title}</p>}
                  {r.body && <p className="text-[#8a9e92] text-sm">{r.body}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-16">
            <h2 className="font-[Montserrat] font-black text-2xl text-white mb-8">Produtos Relacionados</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {related.map((p: any) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
