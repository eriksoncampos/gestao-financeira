import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

export default function GraficosFinanceiros({
  transacoes,
  totalEntradas,
  totalSaidas,
}) {
  const dadosResumo = [
    { name: "Entradas", value: totalEntradas, color: "#10b981" },
    { name: "Saídas", value: totalSaidas, color: "#ef4444" },
  ].filter((item) => item.value > 0);

  const agrupadoPorData = transacoes.reduce((acc, item) => {
    const dataBruta = item.data_transacao || item.data;
    if (!dataBruta) return acc;

    const apenasData = dataBruta.split("T")[0];
    const [ano, mes, dia] = apenasData.split("-");
    const chave = `${dia}/${mes}`;

    if (!acc[chave]) {
      acc[chave] = {
        data: chave,
        ordem: `${ano}-${mes}-${dia}`,
        entrada: 0,
        saida: 0,
      };
    }

    if (item.tipo?.toLowerCase() === "entrada") {
      acc[chave].entrada += Number(item.valor);
    } else {
      acc[chave].saida += Number(item.valor);
    }

    return acc;
  }, {});

  const dadosPorDia = Object.values(agrupadoPorData).sort((a, b) =>
    a.ordem.localeCompare(b.ordem),
  );

  const formatarMoeda = (valor) =>
    Number(valor).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

  if (transacoes.length === 0) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 print:grid-cols-2 gap-6 mb-8 no-break">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 no-break">
        <h2 className="text-sm font-semibold text-slate-700 uppercase mb-4">
          Proporção Entradas vs. Saídas
        </h2>
        <div className="h-64 print:h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={dadosResumo}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={4}
                isAnimationActive={false}
              >
                {dadosResumo.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatarMoeda(value)} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 no-break">
        <h2 className="text-sm font-semibold text-slate-700 uppercase mb-4">
          Movimentações por Data
        </h2>
        <div className="h-64 print:h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dadosPorDia}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="data" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip formatter={(value) => formatarMoeda(value)} />
              <Legend />
              <Bar
                dataKey="entrada"
                name="Entradas"
                fill="#10b981"
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />
              <Bar
                dataKey="saida"
                name="Saídas"
                fill="#ef4444"
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
