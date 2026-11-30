export type Lang = "en" | "zh";
export type Role = "manager" | "cashier";
export type PayMethod = "cash" | "card";
export type Service = "dine" | "takeaway";
export type Size = "S" | "M" | "L";
export type ItemIcon = "coffee" | "soda" | "sandwich" | "croissant" | "gelato";
export type Period = "day" | "week" | "month";

export type Category = {
  id: string;
  nameEn: string;
  nameZh: string;
  color: string;
};

export type MenuItem = {
  id: string;
  nameEn: string;
  nameZh: string;
  categoryId: string;
  price: number;
  icon: ItemIcon;
  image?: string;
  descEn?: string;
  descZh?: string;
  sku?: string;
  active?: boolean;
};

export type Staff = {
  id: string;
  name: string;
  pin: string;
  role: Role;
  abn?: string;
};

export type LoginLog = {
  id: string;
  staffId: string;
  name: string;
  at: number;
  type: "in" | "out";
};

export type FloorTable = {
  id: string;
  name: string;
  x: number;
  y: number;
};

export type CartLine = {
  key: string;
  itemId: string;
  nameEn: string;
  nameZh: string;
  size?: Size;
  unit: number;
  qty: number;
};

export type Sale = {
  id: string;
  at: number;
  openedAt: number;
  total: number;
  method: PayMethod;
  lines: CartLine[];
  cashier: string;
  service: Service;
  table?: string;
  serial: number;
  chk: string;
  prints: number;
  sample?: boolean;
};

export const ACCENTS = [
  { id: "blue", hex: "#2563eb" },
  { id: "teal", hex: "#0f766e" },
  { id: "amber", hex: "#d97706" },
  { id: "rose", hex: "#e11d48" },
] as const;

export const copy = {
  en: {
    welcome: "Welcome to Apex POS",
    tagline: "Streamlined. Reliable. Built for your business.",
    footer: "Point of sale system",
    start: "Get started",
    managerSetup: "Manager account",
    managerHint: "Only the owner or a manager opens the shop. Add staff later from your account.",
    yourName: "Your name",
    password: "Password",
    pinShort: "ID needs 3 digits. Password needs 4.",
    idTaken: "That ID is already used.",
    staffAdded: "Staff added.",
    addStaff: "Add staff",
    staffList: "Staff",
    setupTitle: "Set up your store",
    setupHint: "Menu items come later. Only a manager can add them.",
    storeName: "Store name",
    language: "Language",
    accent: "Accent colour",
    logo: "Store logo",
    logoHint: "Optional. Each store can use its own logo.",
    uploadLogo: "Upload logo",
    continue: "Continue",
    login: "Sign in",
    enterId: "Enter staff ID",
    enterPin: "Enter PIN",
    ok: "OK",
    clear: "Clear",
    back: "Back",
    badLogin: "ID or password is not correct",
    orders: "Orders",
    tables: "Tables",
    sales: "Sales",
    menu: "Menu",
    settings: "Settings",
    dine: "Dine in",
    takeaway: "Takeaway",
    cart: "This order",
    emptyCart: "Tap an item to start",
    subtotal: "Subtotal",
    tax: "Tax",
    total: "Total",
    payCard: "Card",
    payCash: "Cash",
    drawer: "Cash drawer opened",
    thanks: "THANK YOU!",
    cashier: "Cashier",
    serial: "Serial",
    chk: "CHK",
    opened: "Open at",
    printed: "Printed at",
    times: "Times of printing",
    reprint: "Print again",
    done: "Done",
    daily: "Daily",
    weekly: "Weekly",
    monthly: "Monthly",
    totalSales: "Sales",
    ordersCount: "Orders",
    avgTicket: "Average",
    peak: "Busiest",
    addItem: "Add item",
    editItem: "Edit item",
    searchItems: "Search menu items...",
    menuTitle: "Menu Management",
    menuHint: "Create, organize and manage your menu items and categories.",
    status: "Status",
    active: "Active",
    inactive: "Inactive",
    skipTip: "Tip: You can skip images for items.",
    skipTipBody: "Leave the photo empty when adding or editing. The till stays light.",
    noMatch: "No items match.",
    save: "Save",
    cancel: "Cancel",
    delete: "Delete",
    price: "Price",
    category: "Category",
    nameEn: "English name",
    nameZh: "Chinese name",
    image: "Photo",
    noImage: "No photo",
    removeImage: "Remove photo",
    managerOnly: "Only a manager can change items and prices.",
    signOut: "Sign out",
    address: "Address",
    eftpos: "Card terminal",
    eftposHint: "Verifone T650p · connect later",
    addTable: "Add table",
    tablesHint: "Drag a table to place it. Layout is yours.",
    selectTable: "Choose a table",
    noSales: "No sales in this period yet.",
    sampleNote: "Sample sales are on this chart.",
    clearSample: "Clear sample",
    all: "All",
    size: "Size",
    newCategory: "New category",
    roleManager: "Manager",
    roleCashier: "Cashier",
    remove: "Remove",
    autoPrint: "Print after pay",
    chartHours: "Chart hours",
    tablesInSettings: "Tables are in Settings",
    abn: "ABN",
    loginLog: "Login log",
    loggedIn: "In",
    loggedOut: "Out",
    rename: "Rename",
    needName: "Add a name and a price.",
    top: "Top items",
    none: "None yet",
  },
  zh: {
    welcome: "歡迎使用 Apex POS",
    tagline: "簡潔、可靠，為你的店而設。",
    footer: "收銀系統",
    start: "開始設定",
    managerSetup: "經理帳戶",
    managerHint: "歡迎畫面只係老闆或經理先入。員工之後喺你嘅帳戶入面加。",
    yourName: "你的名字",
    password: "密碼",
    pinShort: "編號最少 3 位，密碼最少 4 位。",
    idTaken: "呢個編號已經用咗。",
    staffAdded: "已加入員工。",
    addStaff: "加員工",
    staffList: "員工",
    setupTitle: "店舖設定",
    setupHint: "菜品之後由經理加入，而家唔使設定。",
    storeName: "店名",
    language: "語言",
    accent: "副色",
    logo: "店舖標誌",
    logoHint: "可選。每間店可以放自己嘅 Logo。",
    uploadLogo: "上載標誌",
    continue: "繼續",
    login: "登入",
    enterId: "輸入員工編號",
    enterPin: "輸入密碼",
    ok: "確定",
    clear: "清除",
    back: "返回",
    badLogin: "編號或密碼不正確",
    orders: "點單",
    tables: "桌位",
    sales: "營業",
    menu: "菜品",
    settings: "設定",
    dine: "堂食",
    takeaway: "外帶",
    cart: "今單",
    emptyCart: "撳產品開始落單",
    subtotal: "小計",
    tax: "稅",
    total: "合計",
    payCard: "卡付款",
    payCash: "現金",
    drawer: "收銀櫃已打開",
    thanks: "THANK YOU!",
    cashier: "收銀員",
    serial: "單號",
    chk: "票號",
    opened: "開單",
    printed: "列印時間",
    times: "列印次數",
    reprint: "再印",
    done: "完成",
    daily: "每日",
    weekly: "每週",
    monthly: "每月",
    totalSales: "營業額",
    ordersCount: "訂單",
    avgTicket: "平均",
    peak: "最旺",
    addItem: "新增菜品",
    editItem: "編輯菜品",
    searchItems: "搜尋菜品...",
    menuTitle: "菜品管理",
    menuHint: "新增、整理同管理菜品同分類。",
    status: "狀態",
    active: "上架",
    inactive: "下架",
    skipTip: "提示：菜品可以不加圖片。",
    skipTipBody: "新增或編輯時唔使放相，點單畫面會更輕。",
    noMatch: "搵唔到相符菜品。",
    save: "儲存",
    cancel: "取消",
    delete: "刪除",
    price: "價錢",
    category: "分類",
    nameEn: "英文名",
    nameZh: "中文名",
    image: "圖片",
    noImage: "不加圖片",
    removeImage: "移除圖片",
    managerOnly: "只有經理可以改菜品同價錢。",
    signOut: "登出",
    address: "地址",
    eftpos: "付款機",
    eftposHint: "Verifone T650p · 稍後連接",
    addTable: "加桌",
    tablesHint: "拖動桌位去擺位。每間店唔同，你可以自己放。",
    selectTable: "選擇桌位",
    noSales: "呢段時間未有營業。",
    sampleNote: "圖表有示範數據。",
    clearSample: "清除示範",
    all: "全部",
    size: "尺寸",
    newCategory: "新分類",
    roleManager: "經理",
    roleCashier: "收銀員",
    remove: "移除",
    autoPrint: "付款後自動印單",
    chartHours: "營業圖時間",
    tablesInSettings: "桌位喺設定入面",
    abn: "ABN",
    loginLog: "登入記錄",
    loggedIn: "入",
    loggedOut: "出",
    rename: "改名",
    needName: "請填名稱同價錢。",
    top: "最暢銷",
    none: "未有",
  },
} as const;

export type CopyKey = keyof typeof copy.en;

export function t(lang: Lang, key: CopyKey) {
  return copy[lang][key];
}

export function money(n: number) {
  return n.toFixed(2);
}

export function sizedPrice(base: number, size: Size) {
  if (size === "S") return Math.max(0, +(base - 0.5).toFixed(2));
  if (size === "L") return +(base + 1).toFixed(2);
  return base;
}

export function catName(cat: Category, lang: Lang) {
  return lang === "zh" ? cat.nameZh : cat.nameEn;
}

export function itemName(item: { nameEn: string; nameZh: string }, lang: Lang) {
  return lang === "zh" ? item.nameZh : item.nameEn;
}

export function fileToDataUrl(file: File, max = 360): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("canvas"));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      const mime = file.type === "image/png" ? "image/png" : "image/jpeg";
      resolve(canvas.toDataURL(mime, 0.72));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image"));
    };
    img.src = url;
  });
}

function rand(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const HOUR_WEIGHT: Record<number, number> = {
  6: 1,
  7: 3,
  8: 8,
  9: 7,
  10: 4,
  11: 5,
  12: 8,
  13: 6,
  14: 3,
  15: 3,
  16: 4,
  17: 2,
  18: 1,
};

function pickHour(r: () => number) {
  const bag: number[] = [];
  for (const [h, w] of Object.entries(HOUR_WEIGHT)) {
    for (let i = 0; i < w; i++) bag.push(Number(h));
  }
  return bag[Math.floor(r() * bag.length)] ?? 8;
}

export function seedCatalog(): { categories: Category[]; items: MenuItem[] } {
  const categories: Category[] = [
    { id: "drinks", nameEn: "Drinks", nameZh: "飲品", color: "#2563eb" },
    { id: "food", nameEn: "Food", nameZh: "食物", color: "#d97706" },
    { id: "sweet", nameEn: "Sweet", nameZh: "甜品", color: "#db2777" },
  ];
  const items: MenuItem[] = [
    { id: "latte", nameEn: "Ice Latte", nameZh: "冰拿鐵", categoryId: "drinks", price: 7, icon: "soda" },
    { id: "long", nameEn: "Long Black", nameZh: "長黑", categoryId: "drinks", price: 5, icon: "coffee" },
    { id: "flat", nameEn: "Flat White", nameZh: "澳白", categoryId: "drinks", price: 5.5, icon: "coffee" },
    { id: "cap", nameEn: "Cappuccino", nameZh: "卡布奇諾", categoryId: "drinks", price: 5.5, icon: "coffee" },
    { id: "chai", nameEn: "Chai Latte", nameZh: "印度奶茶", categoryId: "drinks", price: 6, icon: "coffee" },
    { id: "choc", nameEn: "Iced Chocolate", nameZh: "冰朱古力", categoryId: "drinks", price: 7, icon: "soda" },
    { id: "toast", nameEn: "Cheese Toast", nameZh: "芝士多士", categoryId: "food", price: 8.5, icon: "sandwich" },
    { id: "bacon", nameEn: "Bacon & Egg Roll", nameZh: "煙肉蛋卷", categoryId: "food", price: 9.5, icon: "sandwich" },
    { id: "banana", nameEn: "Banana Bread", nameZh: "香蕉麵包", categoryId: "sweet", price: 6.5, icon: "croissant" },
    { id: "muffin", nameEn: "Muffin", nameZh: "鬆餅", categoryId: "sweet", price: 5.5, icon: "croissant" },
    { id: "gelato", nameEn: "Gelato", nameZh: "雪糕", categoryId: "sweet", price: 6, icon: "gelato" },
  ];
  return { categories, items };
}

export function seedSales(items: MenuItem[]): Sale[] {
  const r = rand(20261130);
  const sales: Sale[] = [];
  const now = new Date();
  now.setHours(12, 0, 0, 0);
  for (let day = 20; day >= 0; day--) {
    const count = 3 + Math.floor(r() * 4);
    for (let n = 0; n < count; n++) {
      const hour = pickHour(r);
      const at = new Date(now);
      at.setDate(now.getDate() - day);
      at.setHours(hour, Math.floor(r() * 50), 0, 0);
      if (at.getTime() > Date.now()) continue;
      const lines: CartLine[] = [];
      const lineCount = 1 + Math.floor(r() * 2);
      for (let i = 0; i < lineCount; i++) {
        const item = items[Math.floor(r() * items.length)];
        if (!item) continue;
        const size: Size | undefined = item.categoryId === "drinks" ? (["S", "M", "L"] as const)[Math.floor(r() * 3)] : undefined;
        const unit = size ? sizedPrice(item.price, size) : item.price;
        const qty = 1;
        lines.push({
          key: `${item.id}-${i}`,
          itemId: item.id,
          nameEn: item.nameEn,
          nameZh: item.nameZh,
          size,
          unit,
          qty,
        });
      }
      const total = +lines.reduce((s, l) => s + l.unit * l.qty, 0).toFixed(2);
      const serial = 8000 + sales.length;
      sales.push({
        id: `sample-${day}-${n}`,
        at: at.getTime(),
        openedAt: at.getTime() - 60_000,
        total,
        method: r() > 0.35 ? "card" : "cash",
        lines,
        cashier: "Yannis",
        service: r() > 0.45 ? "dine" : "takeaway",
        table: r() > 0.45 ? `T${1 + Math.floor(r() * 4)}` : undefined,
        serial,
        chk: `${String(serial).padStart(5, "0")}/1`,
        prints: 1,
        sample: true,
      });
    }
  }
  return sales;
}

export function defaultTables(): FloorTable[] {
  return [
    { id: "t1", name: "T1", x: 22, y: 28 },
    { id: "t2", name: "T2", x: 50, y: 28 },
    { id: "t3", name: "T3", x: 78, y: 28 },
    { id: "t4", name: "T4", x: 36, y: 62 },
    { id: "t5", name: "T5", x: 68, y: 62 },
  ];
}

function sameDay(a: number, b: number) {
  const da = new Date(a);
  const db = new Date(b);
  return da.getFullYear() === db.getFullYear() && da.getMonth() === db.getMonth() && da.getDate() === db.getDate();
}

export function buildReport(sales: Sale[], period: Period, lang: Lang, now = Date.now(), openHour = 5, closeHour = 22) {
  const points: { label: string; value: number }[] = [];
  const inRange: Sale[] = [];
  const from = Math.max(0, Math.min(23, openHour));
  const to = Math.max(from, Math.min(23, closeHour));

  if (period === "day") {
    for (let h = from; h <= to; h++) {
      const label =
        lang === "zh"
          ? h === from && from === 5
            ? "5:30"
            : `${h}時`
          : h === from && from === 5
            ? "5:30am"
            : h < 12
              ? `${h}am`
              : h === 12
                ? "12pm"
                : `${h - 12}pm`;
      const value = sales
        .filter((s) => sameDay(s.at, now) && new Date(s.at).getHours() === h)
        .reduce((sum, s) => sum + s.total, 0);
      points.push({ label, value: +value.toFixed(2) });
    }
    for (const s of sales) if (sameDay(s.at, now)) inRange.push(s);
  } else if (period === "week") {
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setHours(12, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const label = lang === "zh" ? `${d.getMonth() + 1}/${d.getDate()}` : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()] ?? "";
      const value = sales.filter((s) => sameDay(s.at, d.getTime())).reduce((sum, s) => sum + s.total, 0);
      points.push({ label, value: +value.toFixed(2) });
      for (const s of sales) if (sameDay(s.at, d.getTime())) inRange.push(s);
    }
  } else {
    const start = new Date(now);
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    const cursor = new Date(start);
    const end = new Date(now);
    while (cursor <= end) {
      const label = String(cursor.getDate());
      const value = sales.filter((s) => sameDay(s.at, cursor.getTime())).reduce((sum, s) => sum + s.total, 0);
      points.push({ label, value: +value.toFixed(2) });
      for (const s of sales) if (sameDay(s.at, cursor.getTime())) inRange.push(s);
      cursor.setDate(cursor.getDate() + 1);
    }
  }

  const total = +inRange.reduce((s, x) => s + x.total, 0).toFixed(2);
  const count = inRange.length;
  const avg = count ? +(total / count).toFixed(2) : 0;
  const topPoint = points.reduce((best, p) => (p.value > best.value ? p : best), points[0] ?? { label: "—", value: 0 });
  const names = new Map<string, { name: string; qty: number; total: number }>();
  for (const sale of inRange) {
    for (const line of sale.lines) {
      const name = lang === "zh" ? line.nameZh : line.nameEn;
      const prev = names.get(line.itemId) ?? { name, qty: 0, total: 0 };
      prev.qty += line.qty;
      prev.total += line.unit * line.qty;
      prev.name = name;
      names.set(line.itemId, prev);
    }
  }
  const top = [...names.values()].sort((a, b) => b.qty - a.qty).slice(0, 8);
  return { points, total, count, avg, peak: topPoint.value > 0 ? topPoint.label : "—", top };
}

export function formatStamp(ts: number) {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}
