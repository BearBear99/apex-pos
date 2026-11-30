import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  defaultTables,
  seedCatalog,
  seedSales,
  sizedPrice,
  type CartLine,
  type Category,
  type FloorTable,
  type Lang,
  type MenuItem,
  type PayMethod,
  type Sale,
  type Service,
  type Size,
  type LoginLog,
  type Staff,
} from "@/lib/pos/model";

const catalog = seedCatalog();

export type PosState = {
  setupDone: boolean;
  storeName: string;
  address: string;
  accent: string;
  lang: Lang;
  logo?: string;
  openHour: number;
  closeHour: number;
  printMode: "off" | "ask" | "always";
  email: string;
  reportOn: boolean;
  reportTime: string;
  staff: Staff[];
  logs: LoginLog[];
  categories: Category[];
  items: MenuItem[];
  tables: FloorTable[];
  sales: Sale[];
  serial: number;
  sessionId: string | null;
  service: Service;
  tableId: string | null;
  cart: CartLine[];
  cartOpenedAt: number | null;
  createManager: (input: { name: string; id: string; pin: string; storeName: string }) => boolean;
  addStaff: (input: { name: string; id: string; pin: string; abn?: string }) => "ok" | "short" | "taken";
  updateStaff: (id: string, patch: Partial<Pick<Staff, "name" | "abn">>) => void;
  removeStaff: (id: string) => void;
  updateSettings: (patch: Partial<Pick<PosState, "storeName" | "address" | "accent" | "lang" | "logo" | "openHour" | "closeHour" | "printMode" | "email" | "reportOn" | "reportTime">>) => void;
  signIn: (id: string, pin: string) => boolean;
  signOut: () => void;
  resetShop: () => void;
  setService: (service: Service) => void;
  setTable: (id: string) => void;
  addToCart: (itemId: string, size?: Size) => void;
  changeQty: (key: string, delta: number) => void;
  removeLine: (key: string) => void;
  cycleSize: (key: string) => void;
  clearCart: () => void;
  checkout: (method: PayMethod) => Sale | null;
  reprint: (id: string) => void;
  saveItem: (item: MenuItem, isNew: boolean) => void;
  deleteItem: (id: string) => void;
  addCategory: (nameEn: string, nameZh: string, color: string) => void;
  renameCategory: (id: string, nameEn: string, nameZh: string) => void;
  recolorCategory: (id: string, color: string) => void;
  moveTable: (id: string, x: number, y: number) => void;
  renameTable: (id: string, name: string) => void;
  addTable: () => void;
  removeTable: (id: string) => void;
  clearSamples: () => void;
  voidSale: (id: string) => void;
};

export const usePos = create<PosState>()(
  persist(
    (set, get) => ({
      setupDone: false,
      storeName: "",
      address: "G03/21 Challis St, Dickson ACT 2602",
      accent: "#2563eb",
      lang: "en",
      openHour: 5,
      closeHour: 22,
      printMode: "off",
      email: "",
      reportOn: true,
      reportTime: "21:30",
      staff: [],
      logs: [],
      categories: catalog.categories,
      items: catalog.items,
      tables: defaultTables(),
      sales: seedSales(catalog.items),
      serial: 8746,
      sessionId: null,
      service: "takeaway",
      tableId: "t1",
      cart: [],
      cartOpenedAt: null,
      createManager: ({ name, id, pin, storeName }) => {
        const staffId = id.trim();
        const password = pin.trim();
        if (staffId.length < 3 || password.length < 4 || get().staff.some((s) => s.role === "manager")) return false;
        set({
          staff: [{ id: staffId, name: name.trim() || "Manager", pin: password, role: "manager" }],
          setupDone: true,
          sessionId: staffId,
          storeName: storeName.trim() || get().storeName,
        });
        return true;
      },
      addStaff: ({ name, id, pin, abn }) => {
        const staffId = id.trim();
        const password = pin.trim();
        if (staffId.length < 3 || password.length < 4) return "short";
        if (get().staff.some((s) => s.id === staffId)) return "taken";
        set({
          staff: [...get().staff, { id: staffId, name: name.trim() || staffId, pin: password, role: "cashier", abn: abn?.trim() || undefined }],
        });
        return "ok";
      },
      updateStaff: (id, patch) =>
        set({
          staff: get().staff.map((s) => (s.id === id ? { ...s, ...patch } : s)),
        }),
      removeStaff: (id) => {
        const current = get();
        if (current.sessionId === id) return;
        const target = current.staff.find((s) => s.id === id);
        if (!target) return;
        const managers = current.staff.filter((s) => s.role === "manager");
        if (target.role === "manager" && managers.length <= 1) return;
        set({ staff: current.staff.filter((s) => s.id !== id) });
      },
      updateSettings: (patch) => set(patch),
      signIn: (id, pin) => {
        const staff = get().staff.find((s) => s.id === id && s.pin === pin);
        if (!staff) return false;
        const log: LoginLog = { id: crypto.randomUUID(), staffId: staff.id, name: staff.name, at: Date.now(), type: "in" };
        set({ sessionId: staff.id, logs: [log, ...get().logs].slice(0, 200) });
        return true;
      },
      signOut: () => {
        const s = get();
        const staff = s.staff.find((x) => x.id === s.sessionId);
        const log: LoginLog = {
          id: crypto.randomUUID(),
          staffId: s.sessionId ?? "",
          name: staff?.name ?? "Staff",
          at: Date.now(),
          type: "out",
        };
        set({ sessionId: null, cart: [], cartOpenedAt: null, logs: [log, ...s.logs].slice(0, 200) });
      },
      resetShop: () =>
        set({
          setupDone: false,
          sessionId: null,
          storeName: "",
          staff: [],
          logs: [],
          sales: [],
          cart: [],
          email: "",
        }),
      setService: (service) => set({ service }),
      setTable: (id) => set({ tableId: id, service: "dine" }),
      addToCart: (itemId, size) => {
        const item = get().items.find((i) => i.id === itemId);
        if (!item) return;
        const key = `${item.id}:${size ?? "-"}`;
        const cart = get().cart.slice();
        const found = cart.find((l) => l.key === key);
        if (found) found.qty += 1;
        else
          cart.push({
            key,
            itemId: item.id,
            nameEn: item.nameEn,
            nameZh: item.nameZh || item.nameEn,
            size,
            unit: size ? sizedPrice(item.price, size) : item.price,
            qty: 1,
          });
        set({ cart, cartOpenedAt: get().cartOpenedAt ?? Date.now() });
      },
      changeQty: (key, delta) => {
        const cart = get()
          .cart.map((l) => (l.key === key ? { ...l, qty: l.qty + delta } : l))
          .filter((l) => l.qty > 0);
        set({ cart, cartOpenedAt: cart.length ? get().cartOpenedAt : null });
      },
      removeLine: (key) => {
        const cart = get().cart.filter((l) => l.key !== key);
        set({ cart, cartOpenedAt: cart.length ? get().cartOpenedAt : null });
      },
      cycleSize: (key) => {
        const order: Size[] = ["S", "M", "L"];
        const cart = get().cart.map((line) => {
          if (line.key !== key || !line.size) return line;
          const item = get().items.find((i) => i.id === line.itemId);
          if (!item) return line;
          const next = order[(order.indexOf(line.size) + 1) % order.length] ?? "M";
          const nextKey = `${line.itemId}:${next}`;
          return { ...line, size: next, key: nextKey, unit: sizedPrice(item.price, next) };
        });
        const merged: CartLine[] = [];
        for (const line of cart) {
          const hit = merged.find((m) => m.key === line.key);
          if (hit) hit.qty += line.qty;
          else merged.push({ ...line });
        }
        set({ cart: merged });
      },
      clearCart: () => set({ cart: [], cartOpenedAt: null }),
      checkout: (method) => {
        const s = get();
        if (!s.cart.length || !s.sessionId) return null;
        const staff = s.staff.find((x) => x.id === s.sessionId);
        const serial = s.serial + 1;
        const total = +s.cart.reduce((sum, l) => sum + l.unit * l.qty, 0).toFixed(2);
        const table = s.tables.find((tb) => tb.id === s.tableId);
        const sale: Sale = {
          id: crypto.randomUUID(),
          at: Date.now(),
          openedAt: s.cartOpenedAt ?? Date.now(),
          total,
          method,
          lines: s.cart,
          cashier: staff?.name ?? "Staff",
          service: s.service,
          table: s.service === "dine" ? table?.name : undefined,
          serial,
          chk: `${String(serial).padStart(5, "0")}/1`,
          prints: 1,
        };
        set({ sales: [sale, ...s.sales].slice(0, 2500), serial, cart: [], cartOpenedAt: null });
        return sale;
      },
      reprint: (id) =>
        set({
          sales: get().sales.map((s) => (s.id === id ? { ...s, prints: s.prints + 1 } : s)),
        }),
      saveItem: (item, isNew) => {
        const items = get().items.slice();
        const idx = items.findIndex((i) => i.id === item.id);
        if (idx >= 0) items[idx] = item;
        else if (isNew) items.push(item);
        const cart = get().cart.map((line) => {
          if (line.itemId !== item.id) return line;
          return {
            ...line,
            nameEn: item.nameEn,
            nameZh: item.nameZh,
            unit: line.size ? sizedPrice(item.price, line.size) : item.price,
          };
        });
        set({ items, cart });
      },
      deleteItem: (id) =>
        set({
          items: get().items.filter((i) => i.id !== id),
          cart: get().cart.filter((l) => l.itemId !== id),
        }),
      addCategory: (nameEn, nameZh, color) => {
        const name = nameEn.trim();
        if (!name) return;
        set({
          categories: [
            ...get().categories,
            { id: crypto.randomUUID(), nameEn: name, nameZh: nameZh.trim() || name, color: color || "#2563eb" },
          ],
        });
      },
      renameCategory: (id, nameEn, nameZh) => {
        const en = nameEn.trim();
        if (!en) return;
        set({
          categories: get().categories.map((c) => (c.id === id ? { ...c, nameEn: en, nameZh: nameZh.trim() || en } : c)),
        });
      },
      recolorCategory: (id, color) =>
        set({
          categories: get().categories.map((c) => (c.id === id ? { ...c, color } : c)),
        }),
      moveTable: (id, x, y) =>
        set({
          tables: get().tables.map((tb) => (tb.id === id ? { ...tb, x, y } : tb)),
        }),
      renameTable: (id, name) =>
        set({
          tables: get().tables.map((tb) => (tb.id === id ? { ...tb, name: name.trim() || tb.name } : tb)),
        }),
      addTable: () => {
        const n = get().tables.length + 1;
        set({
          tables: [
            ...get().tables,
            { id: crypto.randomUUID(), name: `T${n}`, x: 18 + (n % 4) * 20, y: 30 + (n % 3) * 18 },
          ],
        });
      },
      removeTable: (id) => {
        const tables = get().tables.filter((tb) => tb.id !== id);
        set({
          tables,
          tableId: get().tableId === id ? (tables[0]?.id ?? null) : get().tableId,
        });
      },
      clearSamples: () => set({ sales: get().sales.filter((s) => !s.sample) }),
      voidSale: (id) => set({ sales: get().sales.filter((s) => s.id !== id) }),
    }),
    { name: "apex-pos-v6", skipHydration: true },
  ),
);

export function currentStaff(state: PosState) {
  return state.staff.find((s) => s.id === state.sessionId) ?? null;
}
