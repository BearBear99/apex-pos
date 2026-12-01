const KICK = new Uint8Array([0x1b, 0x70, 0x00, 0x19, 0xfa]);

export async function kickDrawer(): Promise<"ok" | "unsupported" | "cancelled" | "failed" | "bridge"> {
  try {
    const res = await fetch("http://127.0.0.1:9123/kick", { method: "GET" });
    if (res.ok) {
      const data = (await res.json()) as { ok?: boolean };
      if (data.ok) return "ok";
    }
  } catch {
    // Bridge is not running. Fall through to Web Serial.
  }

  const serial = (navigator as Navigator & { serial?: Serial }).serial;
  if (!serial) return "bridge";
  try {
    const port = await serial.requestPort();
    await port.open({ baudRate: 9600 });
    const writer = port.writable?.getWriter();
    if (!writer) {
      await port.close();
      return "failed";
    }
    await writer.write(KICK);
    writer.releaseLock();
    await port.close();
    return "ok";
  } catch (error) {
    if (error instanceof DOMException && error.name === "NotFoundError") return "cancelled";
    return "failed";
  }
}

interface SerialPort {
  open: (options: { baudRate: number }) => Promise<void>;
  close: () => Promise<void>;
  writable: { getWriter: () => { write: (data: Uint8Array) => Promise<void>; releaseLock: () => void } } | null;
}

interface Serial {
  requestPort: () => Promise<SerialPort>;
}
