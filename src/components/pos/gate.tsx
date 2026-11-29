import { useEffect, useState } from "react";
import { Delete } from "lucide-react";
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

export function Welcome({ onNext }: { onNext: () => void }) {
  const lang = usePos((s) => s.lang);
  const setLang = usePos((s) => s.updateSettings);
  const full = t(lang, "welcome");
  const [shown, setShown] = useState("");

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

  return (
    <div className="flex h-dvh flex-col bg-card px-6 py-8">
      <div className="flex items-center justify-between">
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
      <div className="flex flex-1 flex-col justify-center">
        <h1 className="max-w-xl text-balance text-4xl font-extrabold tracking-tight text-ink sm:text-6xl">
          {shown}
          <span className="ml-1 inline-block h-8 w-0.5 translate-y-1 bg-accent motion-safe:animate-pulse sm:h-12" />
        </h1>
        <p className="mt-4 max-w-md text-base text-muted sm:text-lg">{t(lang, "tagline")}</p>
        <button
          type="button"
          onClick={onNext}
          className="mt-8 h-12 w-full max-w-xs rounded-xl bg-accent text-base font-semibold text-on-accent"
        >
          {t(lang, "start")}
        </button>
      </div>
      <p className="text-center text-xs font-semibold tracking-widest text-muted uppercase">{t(lang, "footer")}</p>
    </div>
  );
}

export function Setup() {
  const createManager = usePos((s) => s.createManager);
  const initialName = usePos((s) => s.storeName);
  const lang = usePos((s) => s.lang);
  const [storeName, setStoreName] = useState(initialName);
  const [name, setName] = useState("");
  const [staffId, setStaffId] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  return (
    <div className="h-dvh overflow-y-auto bg-paper">
      <div className="mx-auto flex min-h-full w-full max-w-md flex-col px-5 py-8">
        <Wordmark className="h-14" />
        <h1 className="mt-8 text-3xl font-extrabold tracking-tight">{t(lang, "managerSetup")}</h1>
        <p className="mt-2 text-sm text-muted">{t(lang, "managerHint")}</p>
        <form
          className="mt-6 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            const ok = createManager({ name, id: staffId, pin, storeName });
            setError(!ok);
          }}
        >
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-muted">{t(lang, "yourName")}</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-12 w-full rounded-xl border border-line bg-card px-3 text-base outline-none focus:border-accent"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-muted">{t(lang, "storeName")}</span>
            <input
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="h-12 w-full rounded-xl border border-line bg-card px-3 text-base outline-none focus:border-accent"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-muted">{t(lang, "enterId")}</span>
            <input
              value={staffId}
              inputMode="numeric"
              onChange={(e) => setStaffId(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className="h-12 w-full rounded-xl border border-line bg-card px-3 text-base outline-none focus:border-accent"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-muted">{t(lang, "password")}</span>
            <input
              value={pin}
              inputMode="numeric"
              type="password"
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className="h-12 w-full rounded-xl border border-line bg-card px-3 text-base outline-none focus:border-accent"
            />
          </label>
          {error ? <p className="text-sm font-semibold text-accent">{t(lang, "pinShort")}</p> : null}
          <button type="submit" className="h-12 rounded-xl bg-accent text-base font-semibold text-on-accent">
            {t(lang, "continue")}
          </button>
        </form>
      </div>
    </div>
  );
}

export function Login() {
  const lang = usePos((s) => s.lang);
  const storeName = usePos((s) => s.storeName);
  const signIn = usePos((s) => s.signIn);
  const [step, setStep] = useState<"id" | "pin">("id");
  const [id, setId] = useState("");
  const [pin, setPin] = useState("");
  const [bad, setBad] = useState(false);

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
    <div className="grid h-dvh place-items-center bg-paper px-4 py-6">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <Wordmark className="h-16" />
          <div>
            <p className="text-lg font-extrabold">{storeName}</p>
            <p className="text-sm text-muted">{step === "id" ? t(lang, "enterId") : t(lang, "password")}</p>
          </div>
        </div>
        <div
          className={cn(
            "mb-4 flex h-14 items-center justify-center rounded-2xl border bg-card text-2xl font-bold tracking-[0.3em]",
            bad ? "border-accent" : "border-line",
          )}
        >
          {step === "pin" ? "•".repeat(value.length) || " " : value || " "}
        </div>
        {bad ? <p className="mb-3 text-center text-sm font-semibold text-accent">{t(lang, "badLogin")}</p> : null}
        <div className="grid grid-cols-3 gap-2">
          {keys.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                if (key === "C") clear();
                else if (key === "⌫") backspace();
                else push(key);
              }}
              className="grid h-14 place-items-center rounded-2xl border border-line bg-card text-xl font-semibold active:bg-paper"
              aria-label={key === "C" ? t(lang, "clear") : key === "⌫" ? t(lang, "back") : key}
            >
              {key === "⌫" ? <Delete className="size-5" /> : key}
            </button>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {step === "pin" ? (
            <button
              type="button"
              onClick={() => {
                setStep("id");
                setPin("");
                setBad(false);
              }}
              className="h-12 rounded-xl border border-line bg-card text-sm font-semibold"
            >
              {t(lang, "back")}
            </button>
          ) : (
            <span />
          )}
          <button type="button" onClick={submit} className="h-12 rounded-xl bg-accent text-sm font-semibold text-on-accent">
            {t(lang, "ok")}
          </button>
        </div>
      </div>
    </div>
  );
}
