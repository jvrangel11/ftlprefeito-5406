import { useState } from "react";
import { Link } from "wouter";
import { ShoppingBag, Heart, Eye } from "lucide-react";
import { addToCart } from "../lib/cart";
import { formatBRL } from "../lib/utils";

interface Product {
  id: number;
  name: string;
  slug: string;
  images: string[];
  price: number;
  pixPrice?: number | null;
  originalPrice?: number | null;
  salePercent?: number | null;
  type: string;
  club?: string | null;
  nationalTeam?: string | null;
  brand?: string | null;
  sizes: { size: string; stock: number }[];
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  totalStock?: number;
}

interface Props {
  product: Product;
  onWishlistToggle?: (id: number) => void;
  isWishlisted?: boolean;
}

export default function ProductCard({ product, onWishlistToggle, isWishlisted }: Props) {
  const [hovered, setHovered] = useState(false);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);

  const availableSizes = product.sizes?.filter(s => s.stock > 0) ?? [];
  const isOutOfStock = availableSizes.length === 0;
  const image = product.images?.[0] ?? "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=800&fit=crop";

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isOutOfStock || adding) return;

    const size = selectedSize ?? availableSizes[0]?.size;
    if (!size) return;

    setAdding(true);
    addToCart({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      image,
      price: product.price,
      pixPrice: product.pixPrice ?? null,
      size,
      quantity: 1,
    });
    setAdded(true);
    setTimeout(() => { setAdding(false); setAdded(false); }, 1500);
  };

  return (
    <div
      className={`group relative bg-[#0d3525] rounded-2xl overflow-hidden border transition-all duration-300 ${hovered ? "border-[#D4AF37]/60 -translate-y-1 shadow-xl shadow-black/30" : "border-[#1a4a32]"}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Badges */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
        {product.salePercent && (
          <span className="bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
            -{product.salePercent}%
          </span>
        )}
        {product.isNewArrival && (
          <span className="bg-[#D4AF37] text-black text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
            Novo
          </span>
        )}
        {product.isBestSeller && (
          <span className="bg-[#0B2F21] border border-[#D4AF37]/50 text-[#D4AF37] text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
            Top
          </span>
        )}
        {isOutOfStock && (
          <span className="bg-gray-700 text-gray-300 text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
            Esgotado
          </span>
        )}
      </div>

      {/* Wishlist */}
      {onWishlistToggle && (
        <button
          onClick={e => { e.preventDefault(); onWishlistToggle(product.id); }}
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-[#0B2F21]/80 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200"
        >
          <Heart size={15} className={isWishlisted ? "fill-[#D4AF37] text-[#D4AF37]" : "text-white"} />
        </button>
      )}

      {/* Image */}
      <Link to={`/produto/${product.slug}`}>
        <div className="relative aspect-[3/4] overflow-hidden bg-[#071f16]">
          <img
            src={image}
            alt={product.name}
            className={`w-full h-full object-cover transition-transform duration-500 ${hovered ? "scale-105" : "scale-100"}`}
            loading="lazy"
          />
          {/* Quick view overlay */}
          <div className={`absolute inset-0 bg-black/20 flex items-center justify-center transition-opacity duration-300 ${hovered ? "opacity-100" : "opacity-0"}`}>
            <div className="flex items-center gap-2 bg-[#0B2F21]/90 text-white text-xs font-semibold px-4 py-2 rounded-full border border-[#D4AF37]/30">
              <Eye size={14} />
              Ver produto
            </div>
          </div>
        </div>
      </Link>

      {/* Info */}
      <div className="p-4">
        {/* Club/Team */}
        <p className="text-[#D4AF37] text-xs font-semibold uppercase tracking-wider mb-1">
          {product.club ?? product.nationalTeam ?? product.brand ?? "FTL WEAR"}
        </p>

        {/* Name */}
        <Link to={`/produto/${product.slug}`}>
          <h3 className="font-[Montserrat] font-bold text-white text-sm leading-snug line-clamp-2 hover:text-[#D4AF37] transition-colors cursor-pointer mb-3">
            {product.name}
          </h3>
        </Link>

        {/* Sizes quick select */}
        {availableSizes.length > 0 && (
          <div className="flex gap-1.5 mb-3 flex-wrap">
            {availableSizes.slice(0, 5).map(s => (
              <button
                key={s.size}
                onClick={e => { e.preventDefault(); setSelectedSize(s.size); }}
                className={`text-xs px-2 py-0.5 rounded border font-semibold transition-all duration-150 ${selectedSize === s.size ? "bg-[#D4AF37] border-[#D4AF37] text-black" : "border-[#1a4a32] text-[#8a9e92] hover:border-[#D4AF37]/50 hover:text-white"}`}
              >
                {s.size}
              </button>
            ))}
          </div>
        )}

        {/* Pricing */}
        <div className="mb-3">
          <div className="flex items-baseline gap-2">
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-xs text-[#8a9e92] line-through">{formatBRL(product.originalPrice)}</span>
            )}
            <span className="font-[Montserrat] font-bold text-white text-lg">{formatBRL(product.price)}</span>
          </div>
          {product.pixPrice && (
            <p className="text-[#D4AF37] text-xs font-semibold mt-0.5">
              {formatBRL(product.pixPrice)} no PIX
            </p>
          )}
        </div>

        {/* Add to cart */}
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock || adding}
          className={`w-full py-2.5 rounded-xl text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all duration-200 ${
            isOutOfStock
              ? "bg-gray-700/50 text-gray-500 cursor-not-allowed"
              : added
              ? "bg-green-600 text-white"
              : "bg-[#D4AF37] text-black hover:bg-[#b8962e] active:scale-95"
          }`}
        >
          <ShoppingBag size={16} />
          {isOutOfStock ? "Esgotado" : added ? "Adicionado!" : "Adicionar"}
        </button>
      </div>
    </div>
  );
}
