import { Link } from "wouter";
import { Instagram, MessageCircle, Mail, MapPin, Phone } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#071f16] border-t border-[#D4AF37]/10 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div>
            <img src="/logo.png?v=3" alt="FTL WEAR" className="h-16 w-auto object-contain mb-6" />
            <p className="text-[#8a9e92] text-sm leading-relaxed">
              A loja premium de camisas de futebol e streetwear. Qualidade de jogador, entregue na sua porta.
            </p>
            <div className="flex gap-4 mt-6">
              <a href="https://www.instagram.com/futstylewear" target="_blank" rel="noopener noreferrer"
                className="w-10 h-10 rounded-full border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black transition-all duration-200">
                <Instagram size={18} />
              </a>
              <a href="https://wa.me/5532988571723" target="_blank" rel="noopener noreferrer"
                className="w-10 h-10 rounded-full border border-[#25D366]/30 flex items-center justify-center text-[#25D366] hover:bg-[#25D366] hover:text-white transition-all duration-200">
                <MessageCircle size={18} />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-[Montserrat] font-bold uppercase tracking-wider text-white text-sm mb-6">Categorias</h4>
            <ul className="space-y-3">
              {[
                { label: "Seleções Nacionais", href: "/produtos?category=nacionais" },
                { label: "Clubes Europeus", href: "/produtos?type=fan" },
                { label: "Versão Jogador", href: "/produtos?type=player" },
                { label: "Retrô", href: "/produtos?type=retro" },
                { label: "Novidades", href: "/produtos?isNewArrival=true" },
              ].map(l => (
                <li key={l.href}>
                  <Link to={l.href}>
                    <span className="text-[#8a9e92] text-sm hover:text-[#D4AF37] transition-colors cursor-pointer">{l.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="font-[Montserrat] font-bold uppercase tracking-wider text-white text-sm mb-6">Informações</h4>
            <ul className="space-y-3">
              {[
                { label: "Sobre a FTL WEAR", href: "/sobre" },
                { label: "Política de Envio", href: "/envio" },
                { label: "Trocas e Devoluções", href: "/trocas" },
                { label: "Guia de Tamanhos", href: "/tamanhos" },
                { label: "Rastrear Pedido", href: "/rastrear" },
                { label: "Minha Conta", href: "/conta" },
              ].map(l => (
                <li key={l.href}>
                  <Link to={l.href}>
                    <span className="text-[#8a9e92] text-sm hover:text-[#D4AF37] transition-colors cursor-pointer">{l.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-[Montserrat] font-bold uppercase tracking-wider text-white text-sm mb-6">Contato</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3 text-[#8a9e92] text-sm">
                <Phone size={16} className="mt-0.5 text-[#D4AF37] shrink-0" />
                <span>(32) 98857-1723</span>
              </li>
              <li className="flex items-start gap-3 text-[#8a9e92] text-sm">
                <Phone size={16} className="mt-0.5 text-[#D4AF37] shrink-0" />
                <span>(32) 9909-0737</span>
              </li>
              <li className="flex items-start gap-3 text-[#8a9e92] text-sm">
                <Mail size={16} className="mt-0.5 text-[#D4AF37] shrink-0" />
                <span>contato@ftlwear.com.br</span>
              </li>
              <li className="flex items-start gap-3 text-[#8a9e92] text-sm">
                <MapPin size={16} className="mt-0.5 text-[#D4AF37] shrink-0" />
                <span>Juiz de Fora, MG — Brasil</span>
              </li>
            </ul>
            <div className="mt-6 p-4 bg-[#0d3525] rounded-xl border border-[#D4AF37]/10">
              <p className="text-xs text-[#8a9e92] mb-1">Formas de Pagamento</p>
              <p className="text-sm text-white font-semibold">PIX · Cartão · Mercado Pago</p>
              <p className="text-xs text-[#D4AF37] mt-1">5% de desconto no PIX</p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#D4AF37]/10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-[#8a9e92] text-xs">© 2026 FutStyle Wear. Todos os direitos reservados.</p>
          <p className="text-[#8a9e92] text-xs">CNPJ: 67.230.630/0001-23 · Minas Gerais</p>
        </div>
      </div>
    </footer>
  );
}
