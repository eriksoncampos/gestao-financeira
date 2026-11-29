import { useEffect, useState, useMemo, useRef } from "react";
import { useReactToPrint } from "react-to-print";
import {
  ArrowUpCircle,
  ArrowDownCircle,
  DollarSign,
  LogOut,
  Pencil,
  Trash2,
  Plus,
  Search,
  FilterX,
  Download,
} from "lucide-react";
import api from "../services/api";
import GraficosFinanceiros from "../components/GraficosFinanceiros";

export default function Dashboard({ onLogout }) {
  const [transacoes, setTransacoes] = useState([]);
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [tipo, setTipo] = useState("entrada");
  const [dataTransacao, setDataTransacao] = useState(
    () => new Date().toISOString().split("T")[0],
  );
  const [editandoId, setEditandoId] = useState(null);
  const [loading, setLoading] = useState(true);

  // Estados dos Filtros
  const [filtroMes, setFiltroMes] = useState(() =>
    new Date().toISOString().slice(0, 7),
  );
  const [filtroTipo, setFiltroTipo] = useState("todos");
  const [filtroBusca, setFiltroBusca] = useState("");

  // Referência da área que será exportada para PDF
  const relatorioRef = useRef(null);

  const handleExportarPDF = useReactToPrint({
    contentRef: relatorioRef,
    documentTitle: `Relatorio_Financeiro_${filtroMes || "Geral"}`,
  });

  async function carregarTransacoes() {
    try {
      const response = await api.get("/transacoes");
      const lista = Array.isArray(response.data)
        ? response.data
        : response.data.data || [];
      setTransacoes(lista);
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        onLogout();
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregarTransacoes();
  }, []);

  async function handleSalvar(e) {
    e.preventDefault();

    const payload = {
      descricao,
      valor: Number(valor),
      tipo,
      data_transacao: dataTransacao,
    };

    try {
      if (editandoId) {
        await api.put(`/transacoes/${editandoId}`, payload);
        setEditandoId(null);
      } else {
        await api.post("/transacoes", payload);
      }

      limparFormulario();
      carregarTransacoes();
    } catch (error) {
      alert(error.response?.data?.message || "Erro ao salvar transação.");
    }
  }

  async function handleExcluir(id) {
    if (!confirm("Deseja realmente excluir esta transação?")) return;
    try {
      await api.delete(`/transacoes/${id}`);
      carregarTransacoes();
    } catch {
      alert("Erro ao excluir transação.");
    }
  }

  function iniciarEdicao(item) {
    setEditandoId(item.id);
    setDescricao(item.descricao);
    setValor(item.valor);
    setTipo(item.tipo);
    const dataBruta = item.data_transacao || item.data || "";
    setDataTransacao(dataBruta ? dataBruta.split("T")[0] : "");
  }

  function limparFormulario() {
    setEditandoId(null);
    setDescricao("");
    setValor("");
    setTipo("entrada");
    setDataTransacao(new Date().toISOString().split("T")[0]);
  }

  function limparFiltros() {
    setFiltroMes("");
    setFiltroTipo("todos");
    setFiltroBusca("");
  }

  const transacoesFiltradas = useMemo(() => {
    return transacoes.filter((item) => {
      const dataItem = (item.data_transacao || item.data || "").slice(0, 7);
      const bateMes = !filtroMes || dataItem === filtroMes;
      const bateTipo =
        filtroTipo === "todos" || item.tipo?.toLowerCase() === filtroTipo;
      const bateBusca =
        !filtroBusca ||
        item.descricao?.toLowerCase().includes(filtroBusca.toLowerCase());

      return bateMes && bateTipo && bateBusca;
    });
  }, [transacoes, filtroMes, filtroTipo, filtroBusca]);

  const totalEntradas = transacoesFiltradas
    .filter((t) => t.tipo?.toLowerCase() === "entrada")
    .reduce((acc, t) => acc + Number(t.valor), 0);

  const totalSaidas = transacoesFiltradas
    .filter((t) => t.tipo?.toLowerCase() === "saida")
    .reduce((acc, t) => acc + Number(t.valor), 0);

  const saldoTotal = totalEntradas - totalSaidas;

  function formatarMoeda(num) {
    return Number(num || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function formatarData(dataStr) {
    if (!dataStr) return "-";
    const apenasData = dataStr.split("T")[0];
    const [ano, mes, dia] = apenasData.split("-");
    return `${dia}/${mes}/${ano}`;
  }

  function formatarMesAno(mesAnoStr) {
    if (!mesAnoStr) return "Todo o histórico";
    const [ano, mes] = mesAnoStr.split("-");
    return `${mes}/${ano}`;
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800">
      {/* Cabeçalho (Oculto no PDF) */}
      <header className="bg-emerald-700 text-white shadow print:hidden">
        <div className="max-w-5xl mx-auto px-4 py-5 flex justify-between items-center">
          <h1 className="text-xl font-bold flex items-center gap-2">
            💰 Controle Financeiro
          </h1>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleExportarPDF()}
              className="flex items-center gap-2 bg-white text-emerald-800 hover:bg-emerald-50 font-medium px-3 py-1.5 rounded-lg text-sm transition cursor-pointer shadow-sm"
            >
              <Download size={16} /> Exportar PDF
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-2 bg-emerald-800 hover:bg-emerald-900 px-3 py-1.5 rounded-lg text-sm transition cursor-pointer"
            >
              <LogOut size={16} /> Sair
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Barra de Filtros (Oculta no PDF) */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 flex flex-wrap gap-4 items-end print:hidden">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
              Mês / Ano
            </label>
            <input
              type="month"
              value={filtroMes}
              onChange={(e) => setFiltroMes(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
              Tipo
            </label>
            <select
              value={filtroTipo}
              onChange={(e) => setFiltroTipo(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="todos">Todos</option>
              <option value="entrada">Entradas</option>
              <option value="saida">Saídas</option>
            </select>
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">
              Buscar Descrição
            </label>
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                placeholder="Filtrar por nome..."
                value={filtroBusca}
                onChange={(e) => setFiltroBusca(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={limparFiltros}
            className="flex items-center gap-1.5 px-3 py-2 text-sm text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition cursor-pointer"
          >
            <FilterX size={16} /> Ver Tudo
          </button>
        </div>

        {/* ======================================================== */}
        {/* INÍCIO DO CONTEÚDO EXPORTADO NO PDF                      */}
        {/* ======================================================== */}
        <div ref={relatorioRef} className="print:p-4 print:bg-white">
          {/* Cabeçalho exclusivo que só aparece no PDF */}
          <div className="hidden print:flex justify-between items-center border-b-2 border-emerald-700 pb-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                💰 Relatório Financeiro
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Período: <strong>{formatarMesAno(filtroMes)}</strong>
                {filtroTipo !== "todos" && ` • Tipo: ${filtroTipo.toUpperCase()}`}
                {filtroBusca && ` • Busca: "${filtroBusca}"`}
              </p>
            </div>
            <div className="text-right text-xs text-slate-500">
              <p>Emitido em</p>
              <p className="font-semibold text-slate-700">
                {new Date().toLocaleDateString("pt-BR")}
              </p>
            </div>
          </div>

          {/* Cards de Resumo */}
          <div className="grid grid-cols-1 md:grid-cols-3 print:grid-cols-3 gap-4 mb-8 no-break">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-center text-slate-500 mb-2">
                <span className="text-sm font-medium">Entradas (Período)</span>
                <ArrowUpCircle className="text-emerald-500" size={24} />
              </div>
              <p className="text-2xl font-bold text-emerald-600">
                {formatarMoeda(totalEntradas)}
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-center text-slate-500 mb-2">
                <span className="text-sm font-medium">Saídas (Período)</span>
                <ArrowDownCircle className="text-red-500" size={24} />
              </div>
              <p className="text-2xl font-bold text-red-600">
                {formatarMoeda(totalSaidas)}
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-center text-slate-500 mb-2">
                <span className="text-sm font-medium">Saldo (Período)</span>
                <DollarSign className="text-blue-500" size={24} />
              </div>
              <p
                className={`text-2xl font-bold ${saldoTotal >= 0 ? "text-slate-800" : "text-red-600"}`}
              >
                {formatarMoeda(saldoTotal)}
              </p>
            </div>
          </div>

          {/* Gráficos Dinâmicos */}
          <div className="no-break mb-8">
            <GraficosFinanceiros
              transacoes={transacoesFiltradas}
              totalEntradas={totalEntradas}
              totalSaidas={totalSaidas}
            />
          </div>

          {/* Formulário de Transação (Oculto no PDF) */}
          <form
            onSubmit={handleSalvar}
            className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8 grid grid-cols-1 md:grid-cols-12 gap-4 items-end print:hidden"
          >
            <div className="md:col-span-4">
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Descrição
              </label>
              <input
                type="text"
                placeholder="Ex: Salário, Supermercado..."
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Valor (R$)
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0,00"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Tipo
              </label>
              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="entrada">Entrada</option>
                <option value="saida">Saída</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Data
              </label>
              <input
                type="date"
                value={dataTransacao}
                onChange={(e) => setDataTransacao(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="md:col-span-2 flex gap-2">
              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2 px-4 rounded-lg flex items-center justify-center gap-1 transition cursor-pointer"
              >
                <Plus size={18} /> {editandoId ? "Salvar" : "Adicionar"}
              </button>
              {editandoId && (
                <button
                  type="button"
                  onClick={limparFormulario}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 px-3 py-2 rounded-lg text-sm cursor-pointer"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>

          {/* Tabela de Listagem */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            {loading ? (
              <p className="p-8 text-center text-slate-500">
                Carregando movimentações...
              </p>
            ) : transacoesFiltradas.length === 0 ? (
              <p className="p-8 text-center text-slate-500">
                Nenhuma transação encontrada para os filtros selecionados.
              </p>
            ) : (
              <div className="overflow-x-auto print:overflow-visible">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                      <th className="py-3 px-4">Descrição</th>
                      <th className="py-3 px-4">Data</th>
                      <th className="py-3 px-4">Tipo</th>
                      <th className="py-3 px-4">Valor</th>
                      <th className="py-3 px-4 text-right print:hidden">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {transacoesFiltradas.map((item) => {
                      const isEntrada = item.tipo?.toLowerCase() === "entrada";
                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-slate-50 no-break"
                        >
                          <td className="py-3 px-4 font-medium text-slate-800">
                            {item.descricao}
                          </td>
                          <td className="py-3 px-4 text-slate-500">
                            {formatarData(item.data_transacao || item.data)}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                isEntrada
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >
                              {isEntrada ? "Entrada" : "Saída"}
                            </span>
                          </td>
                          <td
                            className={`py-3 px-4 font-semibold ${
                              isEntrada ? "text-emerald-600" : "text-red-600"
                            }`}
                          >
                            {isEntrada ? "+ " : "- "}
                            {formatarMoeda(item.valor)}
                          </td>
                          <td className="py-3 px-4 text-right space-x-2 print:hidden">
                            <button
                              onClick={() => iniciarEdicao(item)}
                              title="Editar"
                              className="text-blue-600 hover:text-blue-800 p-1 cursor-pointer"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              onClick={() => handleExcluir(item.id)}
                              title="Excluir"
                              className="text-red-600 hover:text-red-800 p-1 cursor-pointer"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
        {/* ======================================================== */}
        {/* FIM DO CONTEÚDO EXPORTADO NO PDF                         */}
        {/* ======================================================== */}
      </main>
    </div>
  );
}