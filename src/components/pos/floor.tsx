import { useRef, useState } from "react";
import { t } from "@/lib/pos/model";
import { usePos } from "@/lib/pos/store";

export function FloorView() {
  const lang = usePos((s) => s.lang);
  const tables = usePos((s) => s.tables);
  const moveTable = usePos((s) => s.moveTable);
  const renameTable = usePos((s) => s.renameTable);
  const addTable = usePos((s) => s.addTable);
  const removeTable = usePos((s) => s.removeTable);
  const tableId = usePos((s) => s.tableId);
  const setTable = usePos((s) => s.setTable);
  const board = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<string | null>(tables[0]?.id ?? null);
  const active = tables.find((tb) => tb.id === selected) ?? null;

  return (
    <div className="flex h-full min-h-0 flex-col px-4 pt-4 pb-28 lg:pb-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold">{t(lang, "tables")}</h1>
          <p className="text-sm text-muted">{t(lang, "tablesHint")}</p>
        </div>
        <button type="button" onClick={addTable} className="h-11 shrink-0 rounded-xl bg-accent px-4 text-sm font-semibold text-on-accent">
          {t(lang, "addTable")}
        </button>
      </div>
      <div
        ref={board}
        className="relative mt-4 min-h-72 flex-1 overflow-hidden rounded-3xl border border-line bg-card"
      >
        {tables.map((tb) => (
          <button
            key={tb.id}
            type="button"
            onPointerDown={(e) => {
              const el = board.current;
              if (!el) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              setSelected(tb.id);
              setTable(tb.id);
              const rect = el.getBoundingClientRect();
              const move = (ev: PointerEvent) => {
                const x = Math.min(88, Math.max(12, ((ev.clientX - rect.left) / rect.width) * 100));
                const y = Math.min(84, Math.max(16, ((ev.clientY - rect.top) / rect.height) * 100));
                moveTable(tb.id, x, y);
              };
              const up = () => {
                window.removeEventListener("pointermove", move);
                window.removeEventListener("pointerup", up);
              };
              window.addEventListener("pointermove", move);
              window.addEventListener("pointerup", up);
            }}
            className="absolute grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl text-sm font-extrabold"
            style={{
              left: `${tb.x}%`,
              top: `${tb.y}%`,
              background: tb.id === tableId ? "var(--color-accent)" : "var(--color-paper)",
              color: tb.id === tableId ? "var(--color-on-accent)" : "var(--color-ink)",
              border: "1px solid var(--color-line)",
            }}
          >
            {tb.name}
          </button>
        ))}
      </div>
      {active ? (
        <div className="mt-3 flex gap-2">
          <input
            value={active.name}
            onChange={(e) => renameTable(active.id, e.target.value)}
            className="h-12 flex-1 rounded-xl border border-line bg-card px-3 text-base outline-none focus:border-accent"
            aria-label={t(lang, "tables")}
          />
          <button
            type="button"
            onClick={() => removeTable(active.id)}
            className="h-12 rounded-xl border border-line bg-card px-4 text-sm font-semibold"
          >
            {t(lang, "remove")}
          </button>
        </div>
      ) : null}
    </div>
  );
}
