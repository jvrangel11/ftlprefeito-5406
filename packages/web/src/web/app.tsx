import { Route, Switch } from "wouter";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";
import { Provider } from "./components/provider";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";

import Index from "./pages/index";
import Produtos from "./pages/produtos";
import Produto from "./pages/produto";
import Carrinho from "./pages/carrinho";
import Checkout from "./pages/checkout";
import Entrar from "./pages/entrar";
import Conta from "./pages/conta";
import Admin from "./pages/admin/index";
import Trocas from "./pages/trocas";
import Envio from "./pages/envio";
import Sobre from "./pages/sobre";

// Pages that don't show the global navbar/footer (full-screen layouts)
const BARE_ROUTES = ["/entrar", "/admin", "/admin/"];

function Layout() {
  const pathname = window.location.pathname;
  const isBare = BARE_ROUTES.some(r => pathname.startsWith(r));

  return (
    <div className="min-h-screen bg-black">
      {!isBare && <Navbar />}
      <Switch>
        <Route path="/" component={Index} />
        <Route path="/produtos" component={Produtos} />
        <Route path="/produto/:slug" component={Produto} />
        <Route path="/carrinho" component={Carrinho} />
        <Route path="/checkout" component={Checkout} />
        <Route path="/entrar" component={Entrar} />
        <Route path="/conta" component={Conta} />
        <Route path="/admin" component={Admin} />
        <Route path="/trocas" component={Trocas} />
        <Route path="/envio" component={Envio} />
        <Route path="/sobre" component={Sobre} />
        <Route>
          {/* 404 */}
          <div className="min-h-screen flex items-center justify-center text-center text-white px-4">
            <div>
              <p className="text-[#D4AF37] text-8xl font-black font-['Montserrat']">404</p>
              <p className="text-xl mt-4 mb-6">Página não encontrada</p>
              <a href="/" className="bg-[#D4AF37] text-black px-8 py-3 font-bold text-sm uppercase tracking-widest hover:bg-yellow-500 transition">
                VOLTAR PARA HOME
              </a>
            </div>
          </div>
        </Route>
      </Switch>
      {!isBare && <Footer />}
      {!isBare && <WhatsAppButton />}
    </div>
  );
}

function App() {
  return (
    <Provider>
      <Layout />
      {import.meta.env.DEV && <AgentFeedback />}
      <RunableBadge />
    </Provider>
  );
}

export default App;
