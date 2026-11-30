import { useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { cn } from "@/lib/cn";
import { buildReport, money, t, type Period } from "@/lib/pos/model";
import { usePos } from "@/lib/pos/store";

export function SalesView() {
  const lang = usePos((s) => s.lang);
  const sales = usePos((s) => s.sales);
  const accent = usePos((s) => s.accent);
  const clearSamples = usePos((s) => s.clearSamples);
  const openHour = usePos((s) => s.openHour);
  const closeHour = usePos((s) => s.closeHour);
  const [period, setPeriod] = useState<Period>("day");
  const [day, setDay] = useState(() => new Date().toISOString().slice(0, 10));
  const when = period === "day" ? new Date(day).getTime() : Date.now();
  const report = buildReport(sales, period, lang, when, openHour ?? 5, closeHour ?? 22);
  const hasSample = sales.some((s) => s.sample);

  return (
    <div className="h-full overflow-y-auto px-4 pt-4 pb-28 lg:pb-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold">{t(lang, "sales")}</h1>
        {period === "day" ? (
          <input
            type="date"
            value={day}
            onChange={(e) => setDay(e.target.value)}
            className="h-10 rounded-xl border border-line bg-card px-3 text-sm outline-none"
          />
        ) : null}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {(["day", "week", "month"] as const).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setPeriod(id)}
            className={cn(
              "h-11 rounded-xl text-sm font-semibold",
              period === id ? "bg-accent text-on-accent" : "border border-line bg-card",
            )}
          >
            {t(lang, id === "day" ? "daily" : id === "week" ? "weekly" : "monthly")}
          </button>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        <Metric label={t(lang, "totalSales")} value={`$${money(report.total)}`} />
        <Metric label={t(lang, "ordersCount")} value={String(report.count)} />
        <Metric label={t(lang, "peak")} value={report.peak} />
      </div>
      <div className="mt-3 h-64 rounded-3xl border border-line bg-card p-3">
        {report.total === 0 ? (
          <p className="grid h-full place-items-center text-sm text-muted">{t(lang, "noSales")}</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={report.points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="var(--color-line)" vertical={false} />
              <XAxis dataKey="label" tick={{ fill: "var(--color-muted)", fontSize: 11 }} axisLine={false} tickLine={false} interval={period === "day" ? 2 : period === "month" ? 2 : 0} />
              <YAxis tick={{ fill: "var(--color-muted)", fontSize: 11 }} axisLine={false} tickLine={false} width={36} />
              <Tooltip
                formatter={(value) => [`$${money(Number(value))}`, t(lang, "totalSales")]}
                contentStyle={{ borderRadius: 12, borderColor: "var(--color-line)" }}
              />
              <Line type="monotone" dataKey="value" stroke={accent} strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
      <p className="mt-2 text-sm text-muted">
        {t(lang, "avgTicket")} ${money(report.avg)}
      </p>
      <h2 className="mt-5 text-sm font-extrabold">{t(lang, "top")}</h2>
      <ul className="mt-2 flex flex-col gap-2">
        {report.top.length === 0 ? (
          <li className="text-sm text-muted">{t(lang, "none")}</li>
        ) : (
          report.top.map((row) => (
            <li key={row.name} className="flex items-center justify-between rounded-2xl border border-line bg-card px-3 py-3 text-sm">
              <span className="font-semibold">{row.name}</span>
              <span className="text-muted">
                {row.qty} · ${money(row.total)}
              </span>
            </li>
          ))
        )}
      </ul>
      {hasSample ? (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-accent-soft px-3 py-3 text-sm">
          <span className="font-medium text-ink">{t(lang, "sampleNote")}</span>
          <button type="button" onClick={clearSamples} className="h-10 shrink-0 rounded-lg bg-accent px-3 font-semibold text-on-accent">
            {t(lang, "clearSample")}
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card px-3 py-3">
      <p className="text-xs font-semibold text-muted">{label}</p>
      <p className="mt-1 truncate text-lg font-extrabold">{value}</p>
    </div>
  );
}
