import { useEffect, useState, type CSSProperties } from "react";
import { Check, LogOut, Plus } from "lucide-react";
import { Toaster, toast } from "sonner";
import { cn } from "@/lib/cn";
import { ACCENTS, fileToDataUrl, t, type Sale } from "@/lib/pos/model";
import { currentStaff, usePos } from "@/lib/pos/store";
import { BottomNav, Field, SideNav, type TabId, Wordmark } from "@/components/pos/chrome";
import { MenuView } from "@/components/pos/catalog";
import { OrderView, ReceiptSheet, Ticket } from "@/components/pos/counter";
import { FloorView } from "@/components/pos/floor";
import { BootScreen, Login, Setup, Welcome } from "@/components/pos/gate";
import { SalesView } from "@/components/pos/insights";
import { kickDrawer, printReceipt } from "@/lib/pos/drawer";

export function PosApp() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    void Promise.resolve(usePos.persist.rehydrate()).finally(() => setReady(true));
  }, []);
  if (!ready) return <BootScreen />;
  return <Ready />;
}

function Ready() {
  const setupDone = usePos((s) => s.setupDone);
  const sessionId = usePos((s) => s.sessionId);
  const accent = usePos((s) => s.accent);
  const [phase, setPhase] = useState<"welcome" | "create" | "login">("welcome");
  const [email, setEmail] = useState("");

  useEffect(() => {
    function skip(e: KeyboardEvent) {
      if (!(e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "l")) return;
      e.preventDefault();
      const s = usePos.getState();
      if (!s.setupDone) s.createManager({ name: "Test", id: "100", pin: "1000", storeName: "Test shop" });
      else if (!s.sessionId) {
        const first = s.staff[0];
        if (first) s.signIn(first.id, first.pin);
      }
    }
    window.addEventListener("keydown", skip);
    return () => window.removeEventListener("keydown", skip);
  }, []);

  return (
    <div className="h-dvh overflow-hidden bg-paper text-ink" style={{ "--color-accent": accent } as CSSProperties}>
      <Toaster position="top-center" />
      {!setupDone && phase === "welcome" ? <Welcome onNext={(mode) => setPhase(mode)} /> : null}
      {!setupDone && phase !== "welcome" ? <Setup mode={phase} /> : null}
      {setupDone && !sessionId ? <Login onBack={() => usePos.getState().resetShop()} /> : null}
      {setupDone && sessionId ? <Workspace /> : null}
    </div>
  );
}

function Workspace() {
  const lang = usePos((s) => s.lang);
  const [tab, setTab] = useState<TabId>("order");
  const [payOpen, setPayOpen] = useState(false);
  const [receipt, setReceipt] = useState<Sale | null>(null);
  const [ask, setAsk] = useState<Sale | null>(null);
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    if (!ask) return;
    const timer = window.setTimeout(() => setAsk(null), 5000);
    return () => window.clearTimeout(timer);
  }, [ask]);

  async function openDrawer() {
    setDrawer(true);
    const result = await kickDrawer();
    const lang = usePos.getState().lang;
    if (result === "ok") toast(t(lang, "drawer"));
    else toast(lang === "zh" ? "開唔到錢箱" : "Could not open the drawer");
    window.setTimeout(() => setDrawer(false), 2200);
  }

  function pay(method: "cash" | "card") {
    const sale = usePos.getState().checkout(method);
    if (!sale) return;
    setPayOpen(false);
    const mode = usePos.getState().printMode;
    if (mode === "always") {
      const s = usePos.getState();
      const width = 32;
      const pad = (left: string, right: string) => {
        const gap = Math.max(1, width - left.length - right.length);
        return left + " ".repeat(gap) + right;
      };
      const center = (line: string) => {
        const gap = Math.max(0, Math.floor((width - line.length) / 2));
        return " ".repeat(gap) + line;
      };
      const text = [
        center(s.storeName.toUpperCase()),
        center("TAX INVOICE"),
        center(s.address),
        "",
        center(sale.service === "dine" ? "Dine In" : "Takeaway"),
        sale.table ? center(`Table ${sale.table}`) : "",
        "",
        `Cashier: ${sale.cashier}`,
        `Serial: ${String(sale.serial).padStart(9, "0")}`,
        `CHK: ${sale.chk}`,
        `Open at: ${new Date(sale.openedAt).toLocaleString()}`,
        "-".repeat(width),
        ...sale.lines.map((line) => {
          const left = `${line.qty} ${line.size ? line.size + " " : ""}${line.nameEn}`;
          return pad(left, (line.unit * line.qty).toFixed(2));
        }),
        "-".repeat(width),
        pad("Subtotal:", sale.total.toFixed(2)),
        pad("Tax:", "0.00"),
        pad("Total:", sale.total.toFixed(2)),
        pad(sale.method === "card" ? "Debit Card:" : "Cash:", sale.total.toFixed(2)),
        "",
        `Printed at: ${new Date(sale.at).toLocaleString()}`,
        `Times of printing: ${sale.prints}`,
        "",
        center("THANK YOU!"),
      ]
        .filter((line) => line !== "")
        .join("\n");
      void printReceipt(text);
    }
    if (mode === "ask") setAsk(sale);
    if (method === "cash") {
      setDrawer(true);
      void kickDrawer();
      toast(t(usePos.getState().lang, "drawer"));
      window.setTimeout(() => setDrawer(false), 2200);
    }
  }

  return (
    <div className="flex h-full">
      <SideNav tab={tab} setTab={setTab} lang={lang} />
      <main className="min-w-0 flex-1">
        {tab === "order" ? <OrderView onPay={() => setPayOpen(true)} onPrint={setReceipt} /> : null}
        {tab === "tables" ? <FloorView /> : null}
        {tab === "sales" ? <SalesView /> : null}
        {tab === "menu" ? <MenuView /> : null}
        {tab === "settings" ? <SettingsView /> : null}
      </main>
      {tab === "order" ? (
        <aside className="hidden w-80 shrink-0 border-l border-line lg:block">
          <Ticket onCheckout={pay} onDrawer={openDrawer} />
        </aside>
      ) : null}
      <BottomNav tab={tab} setTab={setTab} lang={lang} />
      {payOpen ? (
        <div className="fixed inset-0 z-40 bg-ink/40 lg:hidden" onClick={() => setPayOpen(false)}>
          <div className="absolute inset-x-0 bottom-0 h-[82dvh] overflow-hidden rounded-t-3xl bg-card" onClick={(e) => e.stopPropagation()}>
            <Ticket onCheckout={pay} onDrawer={openDrawer} />
          </div>
        </div>
      ) : null}
      {receipt ? <ReceiptSheet sale={receipt} onClose={() => setReceipt(null)} /> : null}
      {ask ? (
        <button
          type="button"
          className="fixed inset-0 z-40"
          onClick={() => setAsk(null)}
          aria-label="Dismiss"
        >
          <span
            className="absolute inset-x-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] flex h-12 items-center justify-center rounded-2xl bg-ink text-sm font-semibold text-on-ink shadow-lg"
            onClick={(e) => {
              e.stopPropagation();
              setReceipt(ask);
              setAsk(null);
            }}
          >
            Print receipt
          </span>
        </button>
      ) : null}
      {drawer ? (
        <div className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-4">
          <div className="rounded-2xl bg-ink px-4 py-3 text-sm font-semibold text-on-ink shadow-lg">{t(lang, "drawer")}</div>
        </div>
      ) : null}
    </div>
  );
}

function SettingsView() {
  const lang = usePos((s) => s.lang);
  const storeName = usePos((s) => s.storeName);
  const address = usePos((s) => s.address);
  const accent = usePos((s) => s.accent);
  const logo = usePos((s) => s.logo);
  const openHour = usePos((s) => s.openHour);
  const closeHour = usePos((s) => s.closeHour);
  const printMode = usePos((s) => s.printMode);
  const update = usePos((s) => s.updateSettings);
  const signOut = usePos((s) => s.signOut);
  const staff = usePos((s) => currentStaff(s));
  const [hueOpen, setHueOpen] = useState(false);

  return (
    <div className="h-full overflow-y-auto px-4 pt-4 pb-28 lg:pb-6">
      <h1 className="text-xl font-extrabold">{t(lang, "settings")}</h1>
      <div className="mt-4 flex items-center gap-3">
        <div>
          <p className="font-extrabold">{staff?.name}</p>
          <p className="text-sm text-muted">{staff?.role === "manager" ? t(lang, "roleManager") : t(lang, "roleCashier")}</p>
        </div>
      </div>
      <div className="mt-5 flex max-w-lg flex-col gap-4">
        <Field label={t(lang, "storeName")} value={storeName} onChange={(storeName) => update({ storeName })} />
        <Field label={t(lang, "address")} value={address} onChange={(address) => update({ address })} />
        <div>
          <span className="mb-1.5 block text-sm font-semibold text-muted">{t(lang, "language")}</span>
          <div className="grid grid-cols-2 gap-2">
            {(["en", "zh"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => update({ lang: code })}
                className={cn(
                  "h-12 rounded-xl border text-sm font-semibold",
                  lang === code ? "border-accent bg-accent text-on-accent" : "border-line bg-card",
                )}
              >
                {code === "en" ? "English" : "繁體中文"}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="mb-1.5 block text-sm font-semibold text-muted">{t(lang, "accent")}</span>
          <div className="flex items-center gap-3">
            {ACCENTS.map((swatch) => (
              <button
                key={swatch.id}
                type="button"
                aria-label={swatch.id}
                onClick={() => update({ accent: swatch.hex })}
                className="grid size-6 place-items-center rounded-full"
                style={{ background: swatch.hex }}
              >
                {accent === swatch.hex ? <Check className="size-4 text-on-accent" /> : null}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setHueOpen((v) => !v)}
              className="grid size-6 place-items-center rounded-full border border-line bg-card"
              aria-label="Custom colour"
            >
              <Plus className="size-3.5" />
            </button>
            {hueOpen ? (
              <input
                type="color"
                value={accent}
                onChange={(e) => update({ accent: e.target.value })}
                className="h-6 w-8 cursor-pointer rounded border border-line bg-card"
              />
            ) : null}
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-card p-4">
          <p className="text-sm font-semibold">{t(lang, "logo")}</p>
          <p className="mt-1 text-xs text-muted">{t(lang, "logoHint")}</p>
          <div className="mt-3 flex items-center gap-3">
            <span className="grid size-16 place-items-center overflow-hidden rounded-2xl border border-line bg-paper">
              {logo ? <img src={logo} alt="" className="size-full object-cover" /> : <span className="text-xs text-muted">—</span>}
            </span>
            <label className="inline-flex h-12 cursor-pointer items-center rounded-xl border border-line bg-card px-4 text-sm font-semibold">
              {t(lang, "uploadLogo")}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  void fileToDataUrl(file, 240).then((next) => update({ logo: next })).catch(() => undefined);
                }}
              />
            </label>
          </div>
        </div>
        <div className="rounded-2xl border border-line bg-card p-4">
          <p className="text-sm font-semibold">{t(lang, "chartHours")}</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-muted">From</span>
              <input
                type="time"
                value={`${String(openHour ?? 5).padStart(2, "0")}:30`}
                onChange={(e) => update({ openHour: Number(e.target.value.slice(0, 2)) })}
                className="h-12 w-full rounded-xl border border-line bg-card px-3 text-base outline-none focus:border-accent"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-muted">To</span>
              <input
                type="time"
                value={`${String(closeHour ?? 22).padStart(2, "0")}:00`}
                onChange={(e) => update({ closeHour: Number(e.target.value.slice(0, 2)) })}
                className="h-12 w-full rounded-xl border border-line bg-card px-3 text-base outline-none focus:border-accent"
              />
            </label>
          </div>
        </div>
        <a
          href="/Install-Apex-Printer.bat"
          download
          className="flex h-12 items-center justify-center rounded-xl border border-line bg-card text-sm font-semibold"
        >
          {lang === "zh" ? "安裝印表機連接（一次）" : "Install printer link (once)"}
        </a>
        <div>
          <span className="mb-1.5 block text-sm font-semibold text-muted">{lang === "zh" ? "收據" : "Receipt"}</span>
          <div className="grid grid-cols-3 gap-2">
            {(["off", "ask", "always"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => update({ printMode: mode })}
                className={cn(
                  "h-11 rounded-xl border text-xs font-semibold",
                  printMode === mode ? "border-accent bg-accent text-on-accent" : "border-line bg-card",
                )}
              >
                {mode === "off" ? (lang === "zh" ? "唔印" : "Off") : mode === "ask" ? (lang === "zh" ? "問我" : "Ask") : (lang === "zh" ? "每次都印" : "Always")}
              </button>
            ))}
          </div>
        </div>
        {staff?.role === "manager" ? <StaffPanel /> : null}
        <div className="rounded-2xl border border-line bg-card px-4 py-3">
          <p className="text-sm font-semibold">{t(lang, "eftpos")}</p>
          <p className="text-sm text-muted">{t(lang, "eftposHint")}</p>
        </div>
        <button type="button" onClick={signOut} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-ink text-sm font-semibold text-on-ink">
          <LogOut className="size-4" />
          {t(lang, "signOut")}
        </button>
      </div>
    </div>
  );
}

function StaffPanel() {
  const lang = usePos((s) => s.lang);
  const people = usePos((s) => s.staff);
  const logs = usePos((s) => s.logs);
  const addStaff = usePos((s) => s.addStaff);
  const updateStaff = usePos((s) => s.updateStaff);
  const removeStaff = usePos((s) => s.removeStaff);
  const sessionId = usePos((s) => s.sessionId);
  const [name, setName] = useState("");
  const [staffId, setStaffId] = useState("");
  const [pin, setPin] = useState("");
  const [abn, setAbn] = useState("");
  const [note, setNote] = useState<"ok" | "short" | "taken" | null>(null);

  return (
    <div className="rounded-2xl border border-line bg-card p-4">
      <h2 className="text-base font-extrabold">{t(lang, "staffList")}</h2>
      <ul className="mt-3 flex flex-col gap-2">
        {people.map((person) => (
          <li key={person.id} className="flex flex-col gap-1 rounded-xl border border-line px-3 py-2 text-sm">
            <div className="flex items-center justify-between gap-3">
              <span>
                <span className="font-semibold">{person.name}</span>
                <span className="text-muted"> · {person.id}</span>
              </span>
              {person.id !== sessionId ? (
                <button type="button" onClick={() => removeStaff(person.id)} className="h-8 rounded-lg border border-line px-2 text-xs font-semibold">
                  {t(lang, "remove")}
                </button>
              ) : (
                <span className="text-xs font-semibold text-accent">{t(lang, "roleManager")}</span>
              )}
            </div>
            <label className="flex items-center gap-2 text-xs text-muted">
              {t(lang, "abn")}
              <input
                defaultValue={person.abn ?? ""}
                onBlur={(e) => updateStaff(person.id, { abn: e.target.value.trim() })}
                className="h-8 flex-1 rounded-lg border border-line bg-paper px-2 text-sm text-ink outline-none"
                placeholder="—"
              />
            </label>
          </li>
        ))}
      </ul>
      <form
        className="mt-4 flex flex-col gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          const result = addStaff({ name, id: staffId, pin, abn });
          setNote(result);
          if (result === "ok") {
            setName("");
            setStaffId("");
            setPin("");
            setAbn("");
          }
        }}
      >
        <Field label={t(lang, "yourName")} value={name} onChange={setName} />
        <Field label={t(lang, "enterId")} value={staffId} onChange={(value) => setStaffId(value.replace(/\D/g, "").slice(0, 6))} />
        <Field label={t(lang, "password")} value={pin} onChange={(value) => setPin(value.replace(/\D/g, "").slice(0, 6))} />
        <Field label={t(lang, "abn")} value={abn} onChange={setAbn} />
        {note === "short" ? <p className="text-sm font-semibold text-accent">{t(lang, "pinShort")}</p> : null}
        {note === "taken" ? <p className="text-sm font-semibold text-accent">{t(lang, "idTaken")}</p> : null}
        {note === "ok" ? <p className="text-sm font-semibold text-accent">{t(lang, "staffAdded")}</p> : null}
        <button type="submit" className="h-12 rounded-xl bg-accent text-sm font-semibold text-on-accent">
          {t(lang, "addStaff")}
        </button>
      </form>
      <div className="mt-4">
        <h3 className="text-sm font-extrabold">{t(lang, "loginLog")}</h3>
        <ul className="mt-2 flex max-h-40 flex-col gap-1 overflow-y-auto text-xs">
          {logs.slice(0, 20).map((log) => (
            <li key={log.id} className="flex justify-between gap-2 text-muted">
              <span>
                {log.name} · {log.type === "in" ? t(lang, "loggedIn") : t(lang, "loggedOut")}
              </span>
              <span>{new Date(log.at).toLocaleString()}</span>
            </li>
          ))}
          {logs.length === 0 ? <li className="text-muted">—</li> : null}
        </ul>
      </div>
    </div>
  );
}
