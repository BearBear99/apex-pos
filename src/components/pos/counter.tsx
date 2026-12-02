import { useState } from "react";
import { Clock, Minus, Plus, Printer, Trash2 } from "lucide-react";
import { printReceipt } from "@/lib/pos/drawer";
import { cn } from "@/lib/cn";
import { catName, formatStamp, itemName, money, sizedPrice, t, type MenuItem, type Sale, type Size } from "@/lib/pos/model";
import { usePos } from "@/lib/pos/store";
import { ItemGlyph } from "@/components/pos/chrome";

export function OrderView({ onPay, onPrint }: { onPay: () => void; onPrint: (sale: Sale) => void }) {
  const lang = usePos((s) => s.lang);
  const categories = usePos((s) => s.categories);
  const items = usePos((s) => s.items);
  const service = usePos((s) => s.service);
  const setService = usePos((s) => s.setService);
  const addToCart = usePos((s) => s.addToCart);
  const cart = usePos((s) => s.cart);
  const [filter, setFilter] = useState("all");
  const [sizing, setSizing] = useState<MenuItem | null>(null);
  const [history, setHistory] = useState(false);

  const visible = items.filter((item) => item.active !== false && (filter === "all" || item.categoryId === filter));
  const count = cart.reduce((s, l) => s + l.qty, 0);
  const total = cart.reduce((s, l) => s + l.unit * l.qty, 0);

  function pick(item: MenuItem) {
    const drink = item.categoryId === "drinks" || item.icon === "soda" || item.icon === "coffee";
    if (drink) setSizing(item);
    else addToCart(item.id);
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center justify-between gap-3 px-4 pt-4">
        <h1 className="text-xl font-extrabold">{t(lang, "orders")}</h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setHistory(true)}
            className="grid size-10 place-items-center rounded-xl border border-line bg-card"
            aria-label="History"
          >
            <Clock className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setService("takeaway")}
            className={cn(
              "h-10 rounded-xl px-4 text-sm font-semibold",
              service === "takeaway" ? "bg-accent text-on-accent" : "bg-card text-muted border border-line",
            )}
          >
            {t(lang, "takeaway")}
          </button>
          <button
            type="button"
            onClick={() => setService("dine")}
            className={cn(
              "h-8 rounded-lg px-2.5 text-xs font-semibold",
              service === "dine" ? "bg-accent text-on-accent" : "bg-card text-muted border border-line",
            )}
          >
            {t(lang, "dine")}
          </button>
        </div>
      </div>
      {service === "dine" ? (
        <p className="mt-2 px-4 text-xs text-muted">{t(lang, "tablesInSettings")}</p>
      ) : null}
      <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto px-4">
        <FilterChip on={filter === "all"} label={t(lang, "all")} color="var(--color-accent)" onClick={() => setFilter("all")} />
        {categories.map((cat) => (
          <FilterChip
            key={cat.id}
            on={filter === cat.id}
            label={catName(cat, lang)}
            color={cat.color}
            onClick={() => setFilter(cat.id)}
          />
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-36 lg:pb-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {visible.map((item) => {
            const cat = categories.find((c) => c.id === item.categoryId);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => pick(item)}
                className="flex flex-col items-center gap-2 rounded-2xl border border-line bg-card p-3 text-center active:scale-[0.98]"
              >
                {item.image ? (
                  <img src={item.image} alt="" className="size-16 rounded-2xl object-cover" />
                ) : (
                  <span
                    className="grid size-16 place-items-center rounded-2xl"
                    style={{ background: `color-mix(in srgb, ${cat?.color ?? "#2563eb"} 14%, white)`, color: cat?.color }}
                  >
                    <ItemGlyph icon={item.icon} className="size-7" />
                  </span>
                )}
                <span className="line-clamp-2 min-h-10 text-sm font-semibold">{itemName(item, lang)}</span>
                <span className="text-sm font-medium text-muted">${money(item.price)}</span>
              </button>
            );
          })}
        </div>
      </div>
      {count > 0 ? (
        <button
          type="button"
          onClick={onPay}
          className="fixed inset-x-4 bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-20 flex h-14 items-center justify-between rounded-2xl bg-accent px-4 font-semibold text-on-accent lg:hidden"
        >
          <span>
            {count} · {t(lang, "cart")}
          </span>
          <span>${money(total)}</span>
        </button>
      ) : null}
      {sizing ? <SizeSheet item={sizing} onClose={() => setSizing(null)} /> : null}
      {history ? <HistorySheet onClose={() => setHistory(false)} onPrint={onPrint} /> : null}
    </div>
  );
}

function HistorySheet({ onClose, onPrint }: { onClose: () => void; onPrint: (sale: Sale) => void }) {
  const lang = usePos((s) => s.lang);
  const sales = usePos((s) => s.sales);
  const voidSale = usePos((s) => s.voidSale);
  const staff = usePos((s) => s.staff);
  const sessionId = usePos((s) => s.sessionId);
  const me = staff.find((s) => s.id === sessionId);
  const [pin, setPin] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const recent = sales.slice(0, 20);

  function remove(id: string) {
    if (me?.role === "manager") {
      voidSale(id);
      return;
    }
    setPending(id);
    setPin("");
  }

  function confirm() {
    const ok = staff.some((s) => s.role === "manager" && s.pin === pin);
    if (!ok || !pending) return;
    voidSale(pending);
    setPending(null);
    setPin("");
  }

  return (
    <div className="fixed inset-0 z-40 grid place-items-end bg-ink/40 sm:place-items-center" onClick={onClose}>
      <div className="max-h-[86dvh] w-full overflow-y-auto rounded-t-3xl bg-card p-4 sm:max-w-md sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-extrabold">Recent</h2>
        <ul className="mt-3 flex flex-col gap-2">
          {recent.map((sale) => (
            <li key={sale.id} className="flex items-center justify-between gap-2 rounded-xl border border-line px-3 py-2 text-sm">
              <div className="min-w-0">
                <p className="truncate font-semibold">
                  {sale.lines.map((l) => `${l.qty} ${itemName(l, lang)}`).join(", ")}
                </p>
                <p className="text-xs text-muted">
                  ${money(sale.total)} · {formatStamp(sale.at).slice(11, 16)}
                </p>
              </div>
              <div className="flex shrink-0 items-center">
                <button type="button" onClick={() => onPrint(sale)} className="grid size-9 place-items-center rounded-lg text-muted" aria-label="Print">
                  <Printer className="size-4" />
                </button>
                <button type="button" onClick={() => remove(sale.id)} className="grid size-9 place-items-center rounded-lg text-muted">
                  <Trash2 className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
        {pending ? (
          <div className="mt-3 flex gap-2">
            <input
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="Manager password"
              className="h-11 flex-1 rounded-xl border border-line px-3"
            />
            <button type="button" onClick={confirm} className="h-11 rounded-xl bg-accent px-4 text-sm font-semibold text-on-accent">
              OK
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function FilterChip({ on, label, color, onClick }: { on: boolean; label: string; color: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-10 shrink-0 rounded-full px-4 text-sm font-semibold"
      style={
        on
          ? { background: color, color: "#ffffff" }
          : { background: `color-mix(in srgb, ${color} 14%, white)`, color }
      }
    >
      {label}
    </button>
  );
}

function SizeSheet({ item, onClose }: { item: MenuItem; onClose: () => void }) {
  const lang = usePos((s) => s.lang);
  const addToCart = usePos((s) => s.addToCart);
  const sizes: Size[] = ["S", "M", "L"];
  return (
    <div className="fixed inset-0 z-40 grid place-items-center bg-ink/40 px-4" onClick={onClose}>
      <div className="w-full max-w-sm rounded-3xl bg-card p-5" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-lg font-extrabold">{itemName(item, lang)}</h2>
        <p className="mt-1 text-sm text-muted">{t(lang, "size")}</p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {sizes.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => {
                addToCart(item.id, size);
                onClose();
              }}
              className="flex h-20 flex-col items-center justify-center rounded-2xl border border-line bg-paper text-lg font-extrabold"
            >
              {size}
              <span className="mt-1 text-xs font-semibold text-muted">${money(sizedPrice(item.price, size))}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Ticket({ onCheckout, onDrawer }: { onCheckout: (method: "cash" | "card") => void; onDrawer: () => void }) {
  const lang = usePos((s) => s.lang);
  const cart = usePos((s) => s.cart);
  const changeQty = usePos((s) => s.changeQty);
  const removeLine = usePos((s) => s.removeLine);
  const staff = usePos((s) => s.staff);
  const sessionId = usePos((s) => s.sessionId);
  const me = staff.find((s) => s.id === sessionId);
  const [askPin, setAskPin] = useState(false);
  const [pin, setPin] = useState("");
  const total = cart.reduce((s, l) => s + l.unit * l.qty, 0);

  function open() {
    if (me?.role === "manager") {
      onDrawer();
      return;
    }
    setAskPin(true);
    setPin("");
  }

  function confirm() {
    const ok = staff.some((s) => s.role === "manager" && s.pin === pin);
    if (!ok) return;
    setAskPin(false);
    setPin("");
    onDrawer();
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-card">
      <h2 className="px-4 pt-4 text-lg font-extrabold">{t(lang, "cart")}</h2>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
        {cart.length === 0 ? (
          <p className="pt-8 text-center text-sm text-muted">{t(lang, "emptyCart")}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {cart.map((line) => (
              <li key={line.key} className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{itemName(line, lang)}</p>
                  <p className="text-sm text-muted">${money(line.unit)}</p>
                </div>
                {line.size ? (
                  <span className="grid h-10 place-items-center rounded-lg bg-accent-soft px-2 text-sm font-bold text-accent">
                    {line.size}
                  </span>
                ) : null}
                <div className="flex items-center gap-1">
                  <button type="button" aria-label="-" onClick={() => changeQty(line.key, -1)} className="grid size-10 place-items-center rounded-lg border border-line">
                    <Minus className="size-4" />
                  </button>
                  <span className="w-6 text-center text-sm font-bold">{line.qty}</span>
                  <button type="button" aria-label="+" onClick={() => changeQty(line.key, 1)} className="grid size-10 place-items-center rounded-lg border border-line">
                    <Plus className="size-4" />
                  </button>
                </div>
                <button type="button" aria-label="delete" onClick={() => removeLine(line.key)} className="grid size-10 place-items-center rounded-lg text-muted">
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="border-t border-line px-4 py-4">
        <Row label={t(lang, "subtotal")} value={money(total)} />
        <Row label={t(lang, "tax")} value="0.00" />
        <div className="mt-1 flex items-center justify-between text-lg font-extrabold">
          <span>{t(lang, "total")}</span>
          <span>${money(total)}</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={!cart.length}
            onClick={() => onCheckout("cash")}
            className="h-12 rounded-xl bg-ink text-sm font-semibold text-on-ink disabled:opacity-40"
          >
            {t(lang, "payCash")}
          </button>
          <button
            type="button"
            disabled={!cart.length}
            onClick={() => onCheckout("card")}
            className="h-12 rounded-xl bg-accent text-sm font-semibold text-on-accent disabled:opacity-40"
          >
            {t(lang, "payCard")}
          </button>
        </div>
        <button type="button" onClick={onDrawer} className="mt-2 h-10 w-full rounded-xl border border-line text-sm font-semibold text-muted">
          {lang === "zh" ? "開錢箱" : "Open drawer"}
        </button>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm text-muted">
      <span>{label}</span>
      <span>${value}</span>
    </div>
  );
}

export function ReceiptSheet({
  sale,
  onClose,
}: {
  sale: Sale;
  onClose: () => void;
}) {
  const lang = usePos((s) => s.lang);
  const storeName = usePos((s) => s.storeName);
  const address = usePos((s) => s.address);
  const reprint = usePos((s) => s.reprint);
  const live = usePos((s) => s.sales.find((x) => x.id === sale.id) ?? sale);

  return (
    <div className="fixed inset-0 z-40 grid place-items-end bg-ink/40 sm:place-items-center" onClick={onClose}>
      <div
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-paper p-4 sm:max-w-sm sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <article id="receipt-print" className="mx-auto w-full max-w-xs bg-card px-4 py-5 text-center font-mono text-xs leading-5 text-ink">
          <h3 className="text-center text-sm font-bold tracking-wide">{storeName.toUpperCase()}</h3>
          <p className="mt-1 text-center text-xs font-bold">TAX INVOICE</p>
          <p className="mt-1 text-center">{address}</p>
          <p className="mt-3 text-center text-sm font-bold">{live.service === "dine" ? "Dine In" : "Takeaway"}</p>
          {live.table ? <p className="text-center">Table {live.table}</p> : null}
          <p className="mt-3">
            {t(lang, "cashier")}: {live.cashier}
          </p>
          <p>
            {t(lang, "serial")}: {String(live.serial).padStart(9, "0")}
          </p>
          <p>
            {t(lang, "chk")}: {live.chk}
          </p>
          <p>
            {t(lang, "opened")}: {formatStamp(live.openedAt)}
          </p>
          <div className="my-2 border-t border-dashed border-ink" />
          {live.lines.map((line) => (
            <div key={line.key} className="flex justify-between gap-2">
              <span>
                {line.qty} {line.size ? `${line.size} ` : ""}
                {itemName(line, lang)}
              </span>
              <span>{money(line.unit * line.qty)}</span>
            </div>
          ))}
          <div className="my-2 border-t border-dashed border-ink" />
          <div className="flex justify-between">
            <span>{t(lang, "subtotal")}:</span>
            <span>{money(live.total)}</span>
          </div>
          <div className="flex justify-between">
            <span>{t(lang, "tax")}:</span>
            <span>0.00</span>
          </div>
          <div className="flex justify-between font-bold">
            <span>{t(lang, "total")}:</span>
            <span>{money(live.total)}</span>
          </div>
          <div className="flex justify-between">
            <span>{live.method === "card" ? "Debit Card" : "Cash"}:</span>
            <span>{money(live.total)}</span>
          </div>
          <div className="my-2 border-t border-dashed border-ink" />
          <p>
            {t(lang, "printed")}: {formatStamp(live.at)}
          </p>
          <p>
            {t(lang, "times")}: {live.prints}
          </p>
          <p className="mt-2 text-center font-bold">{t(lang, "thanks")}</p>
        </article>
        <div className="mt-3 grid grid-cols-2 gap-2 print:hidden">
          <button
            type="button"
            onClick={async () => {
              reprint(live.id);
              const text = [
                storeName.toUpperCase(),
                "TAX INVOICE",
                address,
                "",
                live.service === "dine" ? "Dine In" : "Takeaway",
                live.table ? `Table ${live.table}` : "",
                "",
                `${t(lang, "cashier")}: ${live.cashier}`,
                `${t(lang, "serial")}: ${String(live.serial).padStart(9, "0")}`,
                `${t(lang, "chk")}: ${live.chk}`,
                `${t(lang, "opened")}: ${formatStamp(live.openedAt)}`,
                "----------------",
                ...live.lines.map((line) => `${line.qty} ${line.size ? line.size + " " : ""}${itemName(line, lang)}  ${money(line.unit * line.qty)}`),
                "----------------",
                `${t(lang, "subtotal")}: ${money(live.total)}`,
                `${t(lang, "tax")}: 0.00`,
                `${t(lang, "total")}: ${money(live.total)}`,
                `${live.method === "card" ? "Debit Card" : "Cash"}: ${money(live.total)}`,
                "",
                `${t(lang, "printed")}: ${formatStamp(live.at)}`,
                `${t(lang, "times")}: ${live.prints}`,
                "",
                t(lang, "thanks"),
              ]
                .filter(Boolean)
                .join("\n");
              const ok = await printReceipt(text);
              if (!ok) window.print();
            }}
            className="flex h-12 items-center justify-center gap-2 rounded-xl border border-line bg-card text-sm font-semibold"
          >
            <Printer className="size-4" />
            {t(lang, "reprint")}
          </button>
          <button type="button" onClick={onClose} className="h-12 rounded-xl bg-accent text-sm font-semibold text-on-accent">
            {t(lang, "done")}
          </button>
        </div>
      </div>
    </div>
  );
}
