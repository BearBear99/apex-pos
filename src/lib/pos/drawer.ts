const KICK = new Uint8Array([0x1b, 0x70, 0x00, 0x19, 0xfa]);

export async function kickDrawer(): Promise<"ok" | "unsupported" | "cancelled" | "failed" | "bridge"> {
  try {
    const res = await fetch("http://127.0.0.1:9123/kick", { method: "GET" });
    if (res.ok) {
      const data = (await res.json()) as { ok?: boolean };
      if (data.ok) return "ok";
      return "failed";
    }
  } catch {
    return "bridge";
  }
  return "bridge";
}

interface SerialPort {
  open: (options: { baudRate: number }) => Promise<void>;
  close: () => Promise<void>;
  writable: { getWriter: () => { write: (data: Uint8Array) => Promise<void>; releaseLock: () => void } } | null;
}

interface Serial {
  requestPort: () => Promise<SerialPort>;
}
