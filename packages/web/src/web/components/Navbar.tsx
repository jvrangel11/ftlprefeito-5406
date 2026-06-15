import { useState, useEffect, useCallback } from "react";
import { Link, useLocation } from "wouter";
import { ShoppingBag, Search, User, Menu, X, ChevronDown } from "lucide-react";
import { authClient, clearToken } from "../lib/auth";
import { getCart, getCartCount } from "../lib/cart";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [, navigate] = useLocation();
  const { data: session } = authClient.useSession();

  const updateCart = useCallback(() => {
    setCartCount(getCartCount(getCart()));
  }, []);

  useEffect(() => {
    updateCart();
    window.addEventListener("cartUpdated", updateCart);
    return () => window.removeEventListener("cartUpdated", updateCart);
  }, [updateCart]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/produtos?search=${encodeURIComponent(searchQuery)}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  const handleSignOut = async () => {
    await authClient.signOut();
    clearToken();
    navigate("/");
  };

  const navLinks = [
    { label: "Início", href: "/" },
    { label: "Produtos", href: "/produtos" },
    { label: "Nacionais", href: "/produtos?nationalTeam=Brasil&category=nacionais" },
    { label: "Europeus", href: "/produtos?type=fan" },
    { label: "Retrô", href: "/produtos?type=retro" },
    { label: "Novidades", href: "/produtos?isNewArrival=true" },
  ];

  return (
    <>
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? "bg-[#0B2F21]/95 backdrop-blur-md shadow-lg shadow-black/20" : "bg-transparent"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-18">
            {/* Logo */}
            <Link to="/">
              <div className="flex items-center gap-2 cursor-pointer">
                <img src="/logo.png" alt="FTL WEAR" className="h-14 w-auto drop-shadow-[0_0_8px_rgba(212,175,55,0.4)]" />
                <span className="hidden sm:block font-['Montserrat'] font-black text-lg tracking-widest text-white uppercase leading-tight">
                  FTL<span className="text-[#D4AF37]"> WEAR</span>
                </span>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-8">
              {navLinks.map(link => (
                <Link key={link.href} to={link.href}>
                  <span className="text-sm font-semibold uppercase tracking-wider text-white/80 hover:text-[#D4AF37] transition-colors duration-200 cursor-pointer font-[Montserrat]">
                    {link.label}
                  </span>
                </Link>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4">
              {/* Search */}
              <button onClick={() => setSearchOpen(!searchOpen)} className="text-white/80 hover:text-[#D4AF37] transition-colors">
                <Search size={20} />
              </button>

              {/* Account */}
              {session ? (
                <div className="relative group">
                  <Link to="/conta">
                    <button className="text-white/80 hover:text-[#D4AF37] transition-colors flex items-center gap-1">
                      <User size={20} />
                    </button>
                  </Link>
                  <div className="absolute right-0 top-full mt-2 w-48 bg-[#0d3525] border border-[#D4AF37]/20 rounded-xl shadow-xl opacity-0 group-hover:opacity-100 invisible group-hover:visible transition-all duration-200 overflow-hidden">
                    <div className="px-4 py-3 border-b border-[#D4AF37]/10">
                      <p className="text-sm font-semibold text-white truncate">{session.user.name}</p>
                      <p className="text-xs text-[#8a9e92] truncate">{session.user.email}</p>
                    </div>
                    <Link to="/conta"><div className="px-4 py-2 text-sm text-white/80 hover:text-[#D4AF37] hover:bg-[#0f3d2b] cursor-pointer transition-colors">Minha Conta</div></Link>
                    <Link to="/conta/pedidos"><div className="px-4 py-2 text-sm text-white/80 hover:text-[#D4AF37] hover:bg-[#0f3d2b] cursor-pointer transition-colors">Meus Pedidos</div></Link>
                    {(session.user as any).role === "admin" && (
                      <Link to="/admin"><div className="px-4 py-2 text-sm text-[#D4AF37] hover:bg-[#0f3d2b] cursor-pointer transition-colors font-semibold">Admin Panel</div></Link>
                    )}
                    <button onClick={handleSignOut} className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-[#0f3d2b] transition-colors">
                      Sair
                    </button>
                  </div>
                </div>
              ) : (
                <Link to="/entrar">
                  <button className="text-white/80 hover:text-[#D4AF37] transition-colors">
                    <User size={20} />
                  </button>
                </Link>
              )}

              {/* Cart */}
              <Link to="/carrinho">
                <button className="relative text-white/80 hover:text-[#D4AF37] transition-colors">
                  <ShoppingBag size={20} />
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-[#D4AF37] text-black text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                      {cartCount > 9 ? "9+" : cartCount}
                    </span>
                  )}
                </button>
              </Link>

              {/* Mobile hamburger */}
              <button onClick={() => setMenuOpen(!menuOpen)} className="lg:hidden text-white/80 hover:text-[#D4AF37] transition-colors">
                {menuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Search bar */}
        {searchOpen && (
          <div className="border-t border-[#D4AF37]/10 bg-[#0d3525] px-4 py-3">
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto relative">
              <input
                autoFocus
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Buscar camisas, clubes, seleções..."
                className="w-full bg-[#0B2F21] border border-[#D4AF37]/30 rounded-full px-5 py-2.5 text-white placeholder-[#8a9e92] focus:outline-none focus:border-[#D4AF37] text-sm"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-[#D4AF37]">
                <Search size={18} />
              </button>
            </form>
          </div>
        )}
      </nav>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 bg-[#0B2F21] flex flex-col pt-20 px-6 lg:hidden animate-fade-in">
          <div className="flex flex-col gap-6 mt-8">
            {navLinks.map(link => (
              <Link key={link.href} to={link.href}>
                <span
                  className="text-2xl font-black uppercase tracking-wider text-white hover:text-[#D4AF37] transition-colors cursor-pointer font-[Montserrat]"
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </span>
              </Link>
            ))}
          </div>
          <div className="mt-auto pb-8 flex gap-4">
            {session ? (
              <Link to="/conta"><button onClick={() => setMenuOpen(false)} className="flex-1 py-3 border border-[#D4AF37] text-[#D4AF37] font-bold rounded-full uppercase tracking-wider text-sm">Minha Conta</button></Link>
            ) : (
              <Link to="/entrar"><button onClick={() => setMenuOpen(false)} className="flex-1 py-3 bg-[#D4AF37] text-black font-bold rounded-full uppercase tracking-wider text-sm">Entrar</button></Link>
            )}
            <Link to="/carrinho">
              <button onClick={() => setMenuOpen(false)} className="relative flex-1 py-3 bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-white font-bold rounded-full flex items-center justify-center gap-2 text-sm">
                <ShoppingBag size={18} />
                Carrinho {cartCount > 0 && <span className="bg-[#D4AF37] text-black text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">{cartCount}</span>}
              </button>
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
