const KICK = new Uint8Array([0x1b, 0x70, 0x00, 0x19, 0xfa]);

export async function kickDrawer(): Promise<"ok" | "unsupported" | "cancelled" | "failed" | "bridge"> {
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
