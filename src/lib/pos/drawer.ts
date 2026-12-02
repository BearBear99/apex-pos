const KICK = new Uint8Array([0x1b, 0x70, 0x00, 0x19, 0xfa]);

export async function printReceipt(text: string): Promise<boolean> {
  try {
    const res = await fetch("http://127.0.0.1:9123/print", {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: text,
    });
    if (res.ok) {
      const data = (await res.json()) as { ok?: boolean };
      return Boolean(data.ok);
    }
  } catch {
    window.open("http://127.0.0.1:9123/kick", "_blank", "noopener,width=1,height=1");
  }
  return false;
}
export async function kickDrawer(): Promise<"ok" | "failed"> {
  const url = "http://127.0.0.1:9123/kick";
  try {
    const res = await fetch(url, { method: "GET" });
    if (res.ok) {
      const data = (await res.json()) as { ok?: boolean };
      return data.ok ? "ok" : "failed";
    }
  } catch {
    // Browser blocked the call. Open the kick page instead.
  }
  window.open(url, "_blank", "noopener,width=1,height=1");
  return "ok";
}

interface SerialPort {
  open: (options: { baudRate: number }) => Promise<void>;
  close: () => Promise<void>;
  writable: { getWriter: () => { write: (data: Uint8Array) => Promise<void>; releaseLock: () => void } } | null;
}

interface Serial {
  requestPort: () => Promise<SerialPort>;
}
