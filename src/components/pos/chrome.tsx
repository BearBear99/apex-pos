import {
  Coffee,
  Croissant,
  CupSoda,
  IceCreamCone,
  LayoutGrid,
  LineChart,
  Sandwich,
  Settings,
  ShoppingBag,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";
import type { ItemIcon, Lang } from "@/lib/pos/model";
import { t, type CopyKey } from "@/lib/pos/model";

export function Wordmark({ className }: { className?: string }) {
  return <img src="/apex-logo.jpg" alt="Apex POS" className={cn("block h-10 w-auto max-w-full object-contain", className)} />;
}

const ICONS: Record<ItemIcon, LucideIcon> = {
  coffee: Coffee,
  soda: CupSoda,
  sandwich: Sandwich,
  croissant: Croissant,
  gelato: IceCreamCone,
};

export function ItemGlyph({ icon, className }: { icon: ItemIcon; className?: string }) {
  const Icon = ICONS[icon];
  return <Icon className={className} strokeWidth={1.75} aria-hidden />;
}

export type TabId = "order" | "tables" | "sales" | "menu" | "settings";

const TABS: { id: TabId; key: CopyKey; icon: LucideIcon }[] = [
  { id: "order", key: "orders", icon: ShoppingBag },
  { id: "tables", key: "tables", icon: LayoutGrid },
  { id: "sales", key: "sales", icon: LineChart },
  { id: "menu", key: "menu", icon: UtensilsCrossed },
  { id: "settings", key: "settings", icon: Settings },
];

export function SideNav({ tab, setTab, lang }: { tab: TabId; setTab: (t: TabId) => void; lang: Lang }) {
  return (
    <aside className="hidden h-full w-56 shrink-0 flex-col border-r border-line bg-card px-3 py-5 lg:flex">
      <div className="px-2 pb-6">
        <Wordmark />
      </div>
      <nav className="flex flex-1 flex-col gap-1">
        {TABS.map((item) => {
          const Icon = item.icon;
          const on = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "flex h-12 items-center gap-3 rounded-xl px-3 text-left text-sm font-semibold",
                on ? "bg-accent-soft text-accent" : "text-muted hover:bg-paper",
              )}
            >
              <Icon className="size-5" strokeWidth={1.75} />
              {t(lang, item.key)}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}

export function BottomNav({ tab, setTab, lang }: { tab: TabId; setTab: (t: TabId) => void; lang: Lang }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card pb-[env(safe-area-inset-bottom)] lg:hidden">
      <div className="grid grid-cols-5">
        {TABS.map((item) => {
          const Icon = item.icon;
          const on = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn("flex flex-col items-center gap-1 py-2 text-xs font-semibold", on ? "text-accent" : "text-muted")}
            >
              <Icon className="size-5" strokeWidth={1.75} />
              {t(lang, item.key)}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-muted">{label}</span>
      <input
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 w-full rounded-xl border border-line bg-card px-3 text-base outline-none focus:border-accent"
      />
    </label>
  );
}
