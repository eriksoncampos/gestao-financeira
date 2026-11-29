import { useState } from "react";
import { Wallet } from "lucide-react";
import api from "../services/api";

export default function Auth({ onLoginSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErro("");
    setLoading(true);

    try {
      if (isRegister) {
        await api.post("/users/register", { nome, email, password });
        alert("Cadastro realizado com sucesso! Faça login para continuar.");
        setIsRegister(false);
        setPassword("");
      } else {
        const response = await api.post("/users/login", { email, password });
        // Captura o token independente de vir como { token } ou { data: { token } }
        const token = response.data.token || response.data.data?.token;

        if (!token) {
          throw new Error("Token não retornado pela API.");
        }

        localStorage.setItem("@Financas:token", token);
        onLoginSuccess();
      }
    } catch (err) {
      setErro(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "Falha na autenticação.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-lg p-8">
        <div className="flex flex-col items-center mb-6">
          <div className="bg-emerald-100 p-3 rounded-full text-emerald-600 mb-3">
            <Wallet size={32} />
          </div>
          <h1 className="text-2xl font-bold text-slate-800">
            Gestão Financeira
          </h1>
          <p className="text-sm text-slate-500">
            {isRegister
              ? "Crie sua conta para começar"
              : "Entre para gerenciar suas finanças"}
          </p>
        </div>

        {erro && (
          <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg mb-4 border border-red-200">
            {erro}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Nome
              </label>
              <input
                type="text"
                placeholder="Ex: Erikson"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              E-mail
            </label>
            <input
              type="email"
              placeholder="seu@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Senha
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 rounded-lg transition cursor-pointer disabled:opacity-50"
          >
            {loading ? "Aguarde..." : isRegister ? "Criar Conta" : "Entrar"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => {
              setIsRegister(!isRegister);
              setErro("");
            }}
            className="text-sm text-emerald-600 hover:underline font-medium cursor-pointer"
          >
            {isRegister
              ? "Já possui uma conta? Faça login"
              : "Não tem conta? Cadastre-se"}
          </button>
        </div>
      </div>
    </div>
  );
}
