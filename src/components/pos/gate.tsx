import { useEffect, useState } from "react";
import { Delete, Download } from "lucide-react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/pos/model";
import { usePos } from "@/lib/pos/store";
import { Wordmark } from "@/components/pos/chrome";

export function BootScreen() {
  return (
    <div className="grid h-dvh place-items-center bg-paper">
      <Wordmark className="h-14" />
    </div>
  );
}

export function Welcome({ onNext }: { onNext: (email: string, mode: "create" | "login") => void }) {
  const lang = usePos((s) => s.lang);
  const setLang = usePos((s) => s.updateSettings);
  const full = t(lang, "welcome");
  const [shown, setShown] = useState("");
  const [email, setEmail] = useState("");
  const [hint, setHint] = useState("");
  const [install, setInstall] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(full);
      return;
    }
    setShown("");
    let i = 0;
    const timer = window.setInterval(() => {
      i += 1;
      setShown(full.slice(0, i));
      if (i >= full.length) window.clearInterval(timer);
    }, 55);
    return () => window.clearInterval(timer);
  }, [full]);

  useEffect(() => {
    function onPrompt(e: Event) {
      e.preventDefault();
      setInstall(e as BeforeInstallPromptEvent);
    }
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  async function download() {
    if (install) {
      await install.prompt();
      return;
    }
    setHint(lang === "zh" ? "右上角三點 → 更多工具 → 建立捷徑 → 勾選開啟為視窗" : "Menu → More tools → Create shortcut → Open as window");
  }

  function go(mode: "create" | "login") {
    if (!email.includes("@")) return;
    onNext(email.trim(), mode);
  }

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden bg-card px-6 py-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-accent/10 via-transparent to-transparent" />
      <div className="relative flex items-center justify-between">
        <Wordmark />
        <div className="flex rounded-xl border border-line p-1 text-xs font-semibold">
          {(["en", "zh"] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setLang({ lang: code })}
              className={cn("h-8 rounded-lg px-2", lang === code ? "bg-accent text-on-accent" : "text-muted")}
            >
              {code === "en" ? "EN" : "繁"}
            </button>
          ))}
        </div>
      </div>
      <div className="relative flex flex-1 flex-col items-center justify-center text-center">
        <h1 className="max-w-xl text-balance text-4xl font-extrabold tracking-tight text-ink sm:text-6xl">
          {shown}
          <span className="ml-1 inline-block h-8 w-0.5 translate-y-1 bg-accent motion-safe:animate-pulse sm:h-12" />
        </h1>
        <p className="mt-4 max-w-md text-base text-muted sm:text-lg">{t(lang, "tagline")}</p>
        <div className="mt-8 flex w-full max-w-sm flex-col gap-3">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="h-12 rounded-xl border border-line bg-card px-3 text-center text-base outline-none focus:border-accent"
          />
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => go("create")} className="h-12 rounded-xl bg-accent text-sm font-semibold text-on-accent transition active:scale-[0.98]">
              {t(lang, "start")}
            </button>
            <button type="button" onClick={() => go("login")} className="h-12 rounded-xl border border-line bg-card text-sm font-semibold transition active:scale-[0.98]">
              {lang === "zh" ? "登入" : "Sign in"}
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={download}
          className="mt-4 inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-card px-4 text-sm font-semibold"
        >
          <Download className="size-4" />
          {lang === "zh" ? "下載 App" : "Download app"}
        </button>
        {hint ? <p className="mt-2 max-w-xs text-xs text-muted">{hint}</p> : null}
      </div>
      <p className="relative text-center text-xs font-semibold tracking-widest text-muted uppercase">{t(lang, "footer")}</p>
    </div>
  );
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

export function Setup({ mode }: { mode: "create" | "login" }) {
  const createManager = usePos((s) => s.createManager);
  const signIn = usePos((s) => s.signIn);
  const update = usePos((s) => s.updateSettings);
  const lang = usePos((s) => s.lang);
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [name, setName] = useState("");
  const [storeName, setStoreName] = useState("");
  const [error, setError] = useState("");

  function next() {
    if (!email.includes("@") || pin.length < 4 || pin !== confirm) {
      setError(lang === "zh" ? "請填正確 Email，密碼最少 4 位，兩次要一樣" : "Check email, password (4+), and confirm");
      return;
    }
    setError("");
    if (mode === "login") {
      const ok = signIn(email, pin);
      setError(ok ? "" : lang === "zh" ? "Email 或密碼不正確" : "Email or password is not correct");
      return;
    }
    setStep(2);
  }

  function finish() {
    const ok = createManager({ name: name || "Manager", id: email, pin, storeName: storeName || "My shop" });
    if (!ok) {
      setError(lang === "zh" ? "開戶失敗" : "Could not create account");
      return;
    }
    update({ email });
  }

  return (
    <div className="h-dvh overflow-y-auto" style={{ background: "linear-gradient(180deg, #ffffff 0%, #eef4ff 100%)" }}>
      <div className="mx-auto flex min-h-full w-full max-w-md flex-col px-5 py-8">
        <Wordmark className="h-14" />
        <p className="mt-6 text-xs font-semibold tracking-widest text-muted uppercase">
          {mode === "login" ? (lang === "zh" ? "登入" : "Sign in") : `Step ${step} of 2`}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
          {mode === "login" ? (lang === "zh" ? "登入" : "Sign in") : step === 1 ? (lang === "zh" ? "帳戶" : "Account") : (lang === "zh" ? "店舖" : "Store")}
        </h1>
        {mode === "login" || step === 1 ? (
          <form
            className="mt-6 flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              next();
            }}
          >
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-muted">Email</span>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 w-full rounded-xl border border-line bg-card px-3 text-base outline-none focus:border-accent" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-muted">{t(lang, "password")}</span>
              <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} className="h-12 w-full rounded-xl border border-line bg-card px-3 text-base outline-none focus:border-accent" />
            </label>
            {mode === "create" ? (
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-muted">{lang === "zh" ? "確認密碼" : "Confirm password"}</span>
                <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-12 w-full rounded-xl border border-line bg-card px-3 text-base outline-none focus:border-accent" />
              </label>
            ) : null}
            {error ? <p className="text-sm font-semibold text-accent">{error}</p> : null}
            <button type="submit" className="h-12 rounded-xl bg-accent text-base font-semibold text-on-accent">
              {mode === "login" ? (lang === "zh" ? "登入" : "Sign in") : t(lang, "continue")}
            </button>
          </form>
        ) : (
          <form
            className="mt-6 flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              finish();
            }}
          >
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-muted">{t(lang, "yourName")}</span>
              <input value={name} onChange={(e) => setName(e.target.value)} className="h-12 w-full rounded-xl border border-line bg-card px-3 text-base outline-none focus:border-accent" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-muted">{t(lang, "storeName")}</span>
              <input value={storeName} onChange={(e) => setStoreName(e.target.value)} className="h-12 w-full rounded-xl border border-line bg-card px-3 text-base outline-none focus:border-accent" />
            </label>
            <p className="text-sm text-muted">{lang === "zh" ? "Logo 可以之後喺設定加入" : "Logo can be added later in Settings"}</p>
            {error ? <p className="text-sm font-semibold text-accent">{error}</p> : null}
            <button type="submit" className="h-12 rounded-xl bg-accent text-base font-semibold text-on-accent">
              {t(lang, "continue")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
  const createManager = usePos((s) => s.createManager);
  const signIn = usePos((s) => s.signIn);
  const update = usePos((s) => s.updateSettings);
  const lang = usePos((s) => s.lang);
  const [formMode, setFormMode] = useState(mode);
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [confirm, setConfirm] = useState("");
  const [name, setName] = useState("");
  const [staffId, setStaffId] = useState("");
  const [pin, setPin] = useState("");
  const [report, setReport] = useState(true);
  const [reportTime, setReportTime] = useState("21:30");
  const [error, setError] = useState(false);

  return (
    <div className="h-dvh overflow-y-auto bg-paper">
      <div className="mx-auto flex min-h-full w-full max-w-md flex-col px-5 py-8">
        <Wordmark className="h-14" />
        <p className="mt-6 text-xs font-semibold tracking-widest text-muted uppercase">Step 2 of 2</p>
        <div className="mt-6 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setFormMode("login")}
            className={cn("h-11 rounded-xl border text-sm font-semibold", formMode === "login" ? "border-accent bg-accent text-on-accent" : "border-line bg-card")}
          >
            {lang === "zh" ? "登入" : "Sign in"}
          </button>
          <button
            type="button"
            onClick={() => setFormMode("create")}
            className={cn("h-11 rounded-xl border text-sm font-semibold", formMode === "create" ? "border-accent bg-accent text-on-accent" : "border-line bg-card")}
          >
            {lang === "zh" ? "開設帳戶" : "Create account"}
          </button>
        </div>
        <h1 className="mt-6 text-3xl font-extrabold tracking-tight">{formMode === "login" ? (lang === "zh" ? "登入" : "Sign in") : t(lang, "managerSetup")}</h1>
        <p className="mt-2 text-sm text-muted">{t(lang, "managerHint")}</p>
        <form
          className="mt-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (formMode === "login") {
              const ok = signIn(staffId, pin);
              setError(!ok);
              return;
            }
            const ok = createManager({ name, id: staffId, pin, storeName });
            if (!ok) {
              setError(true);
              return;
            }
            update({ email, reportOn: report, reportTime });
          }}
        >
          {formMode === "create" ? (
            <>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-muted">{t(lang, "yourName")}</span>
                <input value={name} onChange={(e) => setName(e.target.value)} className="h-12 w-full rounded-xl border border-line bg-card px-3 text-base outline-none focus:border-accent" />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-muted">{t(lang, "storeName")}</span>
                <input value={storeName} onChange={(e) => setStoreName(e.target.value)} className="h-12 w-full rounded-xl border border-line bg-card px-3 text-base outline-none focus:border-accent" />
              </label>
            </>
          ) : null}
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-muted">Email</span>
            <input type="email" value={email} readOnly className="h-12 w-full rounded-xl border border-line bg-paper px-3 text-base text-muted outline-none" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-muted">{t(lang, "enterId")}</span>
            <input value={staffId} inputMode="numeric" onChange={(e) => setStaffId(e.target.value.replace(/\D/g, "").slice(0, 6))} className="h-12 w-full rounded-xl border border-line bg-card px-3 text-base outline-none focus:border-accent" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-muted">{t(lang, "password")}</span>
            <input value={pin} inputMode="numeric" type="password" onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))} className="h-12 w-full rounded-xl border border-line bg-card px-3 text-base outline-none focus:border-accent" />
          </label>
          {formMode === "create" ? (
            <div className="rounded-2xl border border-line bg-card p-3">
              <label className="flex items-center justify-between text-sm font-semibold">
                <span>{lang === "zh" ? "每日營業報告" : "Daily sales report"}</span>
                <input type="checkbox" checked={report} onChange={(e) => setReport(e.target.checked)} />
              </label>
              {report ? (
                <label className="mt-2 block">
                  <span className="mb-1.5 mt-2 block text-xs font-semibold text-muted">{lang === "zh" ? "發送時間" : "Send at"}</span>
                  <input type="time" value={reportTime} onChange={(e) => setReportTime(e.target.value)} className="h-11 w-full rounded-xl border border-line px-3" />
                </label>
              ) : null}
            </div>
          ) : null}
          {error ? <p className="text-sm font-semibold text-accent">{t(lang, "pinShort")}</p> : null}
          <button type="submit" className="mt-2 h-12 rounded-xl bg-accent text-base font-semibold text-on-accent">
            {t(lang, "continue")}
          </button>
        </form>
      </div>
    </div>
  );
}

export function Login({ onBack }: { onBack: () => void }) {
  const lang = usePos((s) => s.lang);
  const storeName = usePos((s) => s.storeName);
  const signIn = usePos((s) => s.signIn);
  const [step, setStep] = useState<"id" | "pin">("id");
  const [id, setId] = useState("");
  const [pin, setPin] = useState("");
  const [bad, setBad] = useState(false);
  const welcome = t(lang, "welcome");
  const [shown, setShown] = useState("");

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setShown(welcome);
      return;
    }
    setShown("");
    let i = 0;
    const timer = window.setInterval(() => {
      i += 1;
      setShown(welcome.slice(0, i));
      if (i >= welcome.length) window.clearInterval(timer);
    }, 48);
    return () => window.clearInterval(timer);
  }, [welcome]);

  const value = step === "id" ? id : pin;

  function push(digit: string) {
    setBad(false);
    if (step === "id") setId((v) => (v + digit).slice(0, 6));
    else setPin((v) => (v + digit).slice(0, 6));
  }

  function clear() {
    setBad(false);
    if (step === "id") setId("");
    else setPin("");
  }

  function backspace() {
    setBad(false);
    if (step === "id") setId((v) => v.slice(0, -1));
    else setPin((v) => v.slice(0, -1));
  }

  function submit() {
    if (step === "id") {
      if (id.length < 3) return;
      setStep("pin");
      return;
    }
    if (pin.length < 4) return;
    const ok = signIn(id, pin);
    if (!ok) {
      setBad(true);
      setPin("");
    }
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key >= "0" && e.key <= "9") push(e.key);
      else if (e.key === "Backspace") backspace();
      else if (e.key === "Enter") submit();
      else if (e.key === "Escape" && step === "pin") {
        setStep("id");
        setPin("");
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⌫"];

  return (
    <div className="grid h-dvh place-items-center bg-paper px-4 py-8">
      <div className="w-full max-w-sm">
        <button type="button" onClick={onBack} className="mb-4 text-sm font-semibold text-muted">
          ← {lang === "zh" ? "返回" : "Back"}
        </button>
        <div className="mb-8 flex flex-col items-center gap-4 text-center">
          <Wordmark className="h-14" />
          <h1 className="min-h-8 text-2xl font-semibold tracking-tight text-ink">
            {shown}
            <span className="ml-0.5 inline-block h-6 w-0.5 translate-y-0.5 bg-accent motion-safe:animate-pulse" />
          </h1>
          <div className="space-y-0.5">
            <p className="text-base font-medium tracking-wide text-ink">{storeName}</p>
            <p className="text-xs font-medium tracking-widest text-muted uppercase">
              {step === "id" ? t(lang, "enterId") : t(lang, "password")}
            </p>
          </div>
        </div>
        <div
          className={cn(
            "mb-5 flex h-16 items-center justify-center rounded-2xl border bg-card text-2xl font-semibold tracking-[0.4em] shadow-sm",
            bad ? "border-accent" : "border-line",
          )}
        >
          {step === "pin" ? "•".repeat(value.length) || " " : value || " "}
        </div>
        {bad ? <p className="mb-3 text-center text-sm font-medium text-accent">{t(lang, "badLogin")}</p> : null}
        <div className="grid grid-cols-3 gap-2.5">
          {keys.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                if (key === "C") clear();
                else if (key === "⌫") backspace();
                else push(key);
              }}
              className="grid h-16 place-items-center rounded-2xl border border-line bg-card text-xl font-medium shadow-sm transition active:scale-[0.97] active:bg-paper"
              aria-label={key === "C" ? t(lang, "clear") : key === "⌫" ? t(lang, "back") : key}
            >
              {key === "⌫" ? <Delete className="size-5" /> : key}
            </button>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {step === "pin" ? (
            <button
              type="button"
              onClick={() => {
                setStep("id");
                setPin("");
                setBad(false);
              }}
              className="h-12 rounded-xl border border-line bg-card text-sm font-medium"
            >
              {t(lang, "back")}
            </button>
          ) : (
            <span />
          )}
          <button type="button" onClick={submit} className="h-12 rounded-xl bg-accent text-sm font-semibold text-on-accent shadow-sm">
            {t(lang, "ok")}
          </button>
        </div>
      </div>
    </div>
  );
}
