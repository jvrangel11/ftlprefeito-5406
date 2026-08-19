import { useState } from "react";
import { useLocation } from "wouter";
import { Eye, EyeOff, AlertCircle, ArrowLeft } from "lucide-react";
import { authClient } from "../lib/auth";

export default function Entrar() {
  const [, navigate] = useLocation();
  const [tab, setTab] = useState<"signin" | "signup">("signin");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [signin, setSignin] = useState({ email: "", password: "" });
  const [signup, setSignup] = useState({ name: "", email: "", password: "", confirm: "" });

  const params = new URLSearchParams(window.location.search);
  const redirect = params.get("redirect") || "/conta";

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await authClient.signIn.email({ email: signin.email, password: signin.password });
      if (res.error) throw new Error(res.error.message || "Credenciais inválidas");
      navigate(redirect);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao entrar");
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (signup.password !== signup.confirm) { setError("As senhas não coincidem"); return; }
    if (signup.password.length < 8) { setError("A senha deve ter pelo menos 8 caracteres"); return; }
    setLoading(true);
    try {
      const res = await authClient.signUp.email({ name: signup.name, email: signup.email, password: signup.password });
      if (res.error) throw new Error(res.error.message || "Erro ao criar conta");
      navigate(redirect);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao criar conta");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 pt-20 pb-16">
      <button
        onClick={() => navigate("/")}
        className="fixed top-6 left-6 flex items-center gap-2 text-gray-400 hover:text-[#D4AF37] transition-colors text-sm font-medium"
      >
        <ArrowLeft size={18} />
        Início
      </button>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <img src="/logo.png?v=3" alt="FTL WEAR" className="h-24 w-auto object-contain mx-auto mb-2" />
        </div>

        <div className="flex mb-8 border-b border-white/10">
          <button
            onClick={() => { setTab("signin"); setError(""); }}
            className={`flex-1 py-3 text-sm font-bold uppercase tracking-widest transition-colors ${tab === "signin" ? "text-[#D4AF37] border-b-2 border-[#D4AF37]" : "text-gray-500 hover:text-white"}`}
          >
            Entrar
          </button>
          <button
            onClick={() => { setTab("signup"); setError(""); }}
            className={`flex-1 py-3 text-sm font-bold uppercase tracking-widest transition-colors ${tab === "signup" ? "text-[#D4AF37] border-b-2 border-[#D4AF37]" : "text-gray-500 hover:text-white"}`}
          >
            Criar Conta
          </button>
        </div>

        {tab === "signin" ? (
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1.5">E-mail</label>
              <input
                type="email"
                value={signin.email}
                onChange={e => setSignin(s => ({ ...s, email: e.target.value }))}
                required
                placeholder="seu@email.com"
                className="w-full bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1.5">Senha</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={signin.password}
                  onChange={e => setSignin(s => ({ ...s, password: e.target.value }))}
                  required
                  placeholder="••••••••"
                  className="w-full bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 pr-10 rounded outline-none focus:border-[#D4AF37] text-sm"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded px-3 py-2">
                <AlertCircle size={14} /> {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#D4AF37] text-black py-4 font-black tracking-widest uppercase text-sm hover:bg-yellow-500 transition-colors disabled:opacity-50 mt-2"
            >
              {loading ? "ENTRANDO..." : "ENTRAR"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignUp} className="space-y-4">
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1.5">Nome completo</label>
              <input
                type="text"
                value={signup.name}
                onChange={e => setSignup(s => ({ ...s, name: e.target.value }))}
                required
                placeholder="Seu nome"
                className="w-full bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1.5">E-mail</label>
              <input
                type="email"
                value={signup.email}
                onChange={e => setSignup(s => ({ ...s, email: e.target.value }))}
                required
                placeholder="seu@email.com"
                className="w-full bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1.5">Senha</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={signup.password}
                  onChange={e => setSignup(s => ({ ...s, password: e.target.value }))}
                  required
                  placeholder="Mínimo 8 caracteres"
                  className="w-full bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 pr-10 rounded outline-none focus:border-[#D4AF37] text-sm"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div>
              <label className="text-xs text-gray-400 uppercase tracking-wider block mb-1.5">Confirmar senha</label>
              <input
                type="password"
                value={signup.confirm}
                onChange={e => setSignup(s => ({ ...s, confirm: e.target.value }))}
                required
                placeholder="Repita a senha"
                className="w-full bg-[#0a0a0a] border border-white/20 text-white px-4 py-3 rounded outline-none focus:border-[#D4AF37] text-sm"
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-400 text-sm bg-red-400/10 border border-red-400/20 rounded px-3 py-2">
                <AlertCircle size={14} /> {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#D4AF37] text-black py-4 font-black tracking-widest uppercase text-sm hover:bg-yellow-500 transition-colors disabled:opacity-50 mt-2"
            >
              {loading ? "CRIANDO..." : "CRIAR CONTA"}
            </button>
            <p className="text-xs text-gray-500 text-center">
              Ao criar uma conta, você concorda com nossos <span className="text-[#D4AF37] cursor-pointer hover:underline">Termos de Uso</span>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
