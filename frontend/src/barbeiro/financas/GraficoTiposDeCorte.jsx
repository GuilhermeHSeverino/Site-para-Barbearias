import { useState } from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

const CORES = ["#22c55e", "#3b82f6", "#facc15", "#ef4444", "#a855f7", "#64748b"];
const MAX_FATIAS = 5; // os demais serviços entram em "Outros", senão a legenda e os rótulos se sobrepõem
const RAD = Math.PI / 180;

// agrupa os serviços menos feitos em "Outros"
function agruparServicos(lista) {
    const ordenada = [...lista].sort((a, b) => b.value - a.value);
    if (ordenada.length <= MAX_FATIAS + 1) return ordenada;
    const outros = ordenada.slice(MAX_FATIAS).reduce((acc, s) => acc + s.value, 0);
    return [...ordenada.slice(0, MAX_FATIAS), { name: "Outros", value: outros }];
}

// porcentagem dentro da fatia, para não colidir com a legenda nem ser cortada nas bordas
function rotuloFatia({ cx, cy, midAngle, outerRadius, percent }) {
    if (percent < 0.06) return null;
    const r = outerRadius * 0.62;
    return (
        <text
            x={cx + r * Math.cos(-midAngle * RAD)}
            y={cy + r * Math.sin(-midAngle * RAD)}
            fill="#ffffff"
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={13}
            fontWeight={600}
        >
            {`${(percent * 100).toFixed(0)}%`}
        </text>
    );
}

export default function GraficoTiposDeCorte({ dados, estiloTooltip }) {
    const fatias = agruparServicos(dados);
    // em telas estreitas (celular) a legenda vai para baixo da pizza
    const [estreito, setEstreito] = useState(false);
    return (
        <ResponsiveContainer width="100%" height={estreito ? 360 : 260} onResize={(largura) => setEstreito(largura < 520)}>
            <PieChart>
                <Pie data={fatias} dataKey="value" nameKey="name" cx="50%" cy={estreito ? 115 : "50%"} outerRadius={estreito ? 95 : 100}
                    label={rotuloFatia} labelLine={false} stroke="#17181a" isAnimationActive={false}>
                    {fatias.map((f, index) => (
                        <Cell key={f.name} fill={CORES[index % CORES.length]} />
                    ))}
                </Pie>
                <Tooltip {...estiloTooltip} formatter={(value, name) => [`${value} corte(s)`, name]} />
                {/* a legenda segue a ordem das fatias (o padrão do Recharts é ordem alfabética) */}
                <Legend layout="vertical" align={estreito ? "center" : "right"} verticalAlign={estreito ? "bottom" : "middle"}
                    itemSorter={(item) => fatias.findIndex((f) => f.name === item.value)}
                    wrapperStyle={{ fontSize: 13, color: "#9ca3af", lineHeight: "22px", maxWidth: estreito ? "100%" : "45%" }} />
            </PieChart>
        </ResponsiveContainer>
    );
}
