import { useMemo, useState } from "react";
import { Lock, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { catName, fileToDataUrl, itemName, money, t, type MenuItem } from "@/lib/pos/model";
import { currentStaff, usePos } from "@/lib/pos/store";
import { ItemGlyph } from "@/components/pos/chrome";

export function MenuView() {
  const lang = usePos((s) => s.lang);
  const items = usePos((s) => s.items);
  const categories = usePos((s) => s.categories);
  const staff = usePos((s) => currentStaff(s));
  const saveItem = usePos((s) => s.saveItem);
  const deleteItem = usePos((s) => s.deleteItem);
  const addCategory = usePos((s) => s.addCategory);
  const renameCategory = usePos((s) => s.renameCategory);
  const recolorCategory = usePos((s) => s.recolorCategory);
  const manager = staff?.role === "manager";
  const [editing, setEditing] = useState<MenuItem | "new" | null>(null);
  const [query, setQuery] = useState("");
  const [catEn, setCatEn] = useState("");
  const [catZh, setCatZh] = useState("");
  const [catColor, setCatColor] = useState("#2563eb");
  const [hueOpen, setHueOpen] = useState(false);
  const presets = ["#2563eb", "#0f766e", "#d97706", "#db2777", "#7c3aed", "#0891b2", "#65a30d"];

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((item) =>
      [item.nameEn, item.nameZh, item.sku, item.descEn, item.descZh].some((v) => v?.toLowerCase().includes(q)),
    );
  }, [items, query]);

  return (
    <div className="h-full overflow-y-auto px-4 pt-4 pb-28 lg:pb-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold">{t(lang, "menuTitle")}</h1>
          <p className="mt-1 text-sm text-muted">{t(lang, "menuHint")}</p>
        </div>
        {manager ? (
          <button
            type="button"
            onClick={() => setEditing("new")}
            className="inline-flex h-11 items-center gap-1 rounded-xl bg-accent px-3 text-sm font-semibold text-on-accent"
          >
            <Plus className="size-4" />
            {t(lang, "addItem")}
          </button>
        ) : null}
      </div>
      <div className="mt-4 flex items-center gap-2">
        <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-line bg-card px-3">
          <Search className="size-4 shrink-0 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, "searchItems")}
            className="min-w-0 flex-1 bg-transparent text-base outline-none"
          />
        </label>
      </div>
      {!manager ? (
        <p className="mt-3 flex items-center gap-2 rounded-2xl bg-accent-soft px-3 py-3 text-sm font-medium">
          <Lock className="size-4 text-accent" />
          {t(lang, "managerOnly")}
        </p>
      ) : (
        <form
          className="mt-3 flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            addCategory(catEn, catZh, catColor);
            setCatEn("");
            setCatZh("");
          }}
        >
          <div className="flex gap-2">
            <input
              value={catEn}
              onChange={(e) => setCatEn(e.target.value)}
              placeholder={t(lang, "nameEn")}
              className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-card px-3 text-base outline-none focus:border-accent"
            />
            <input
              value={catZh}
              onChange={(e) => setCatZh(e.target.value)}
              placeholder={t(lang, "nameZh")}
              className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-card px-3 text-base outline-none focus:border-accent"
            />
            <button type="submit" className="h-11 shrink-0 rounded-xl border border-line bg-card px-3 text-sm font-semibold">
              {t(lang, "newCategory")}
            </button>
          </div>
          <div className="flex items-center gap-2">
            {presets.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setCatColor(color)}
                className="size-7 rounded-full border-2"
                style={{ background: color, borderColor: catColor === color ? "#0f172a" : "transparent" }}
                aria-label={color}
              />
            ))}
            <button
              type="button"
              onClick={() => setHueOpen((v) => !v)}
              className="grid size-7 place-items-center rounded-full border border-line bg-card text-sm font-bold"
            >
              <Plus className="size-4" />
            </button>
            {hueOpen ? (
              <input
                type="color"
                value={catColor}
                onChange={(e) => setCatColor(e.target.value)}
                className="h-7 w-10 cursor-pointer rounded border border-line bg-card"
              />
            ) : null}
          </div>
        </form>
      )}
      {manager ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <label key={cat.id} className="flex items-center gap-1 rounded-full border border-line bg-card px-2 py-1 text-xs">
              <input
                type="color"
                value={cat.color}
                onChange={(e) => recolorCategory(cat.id, e.target.value)}
                className="size-4 cursor-pointer rounded-full border-0 bg-transparent p-0"
                aria-label={cat.color}
              />
              <input
                defaultValue={catName(cat, lang)}
                onBlur={(e) => {
                  const next = e.target.value.trim();
                  if (!next) return;
                  if (lang === "zh") renameCategory(cat.id, cat.nameEn, next);
                  else renameCategory(cat.id, next, cat.nameZh);
                }}
                className="w-24 bg-transparent outline-none"
              />
            </label>
          ))}
        </div>
      ) : null}
      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-card">
        <div className="hidden grid-cols-[1.6fr_0.8fr_0.6fr_0.6fr_auto] gap-3 border-b border-line px-3 py-2 text-xs font-semibold text-muted sm:grid">
          <span>{t(lang, "menu")}</span>
          <span>{t(lang, "category")}</span>
          <span>{t(lang, "price")}</span>
          <span>{t(lang, "status")}</span>
          <span className="w-11" />
        </div>
        {shown.length === 0 ? (
          <p className="px-3 py-6 text-sm text-muted">{t(lang, "noMatch")}</p>
        ) : (
          <ul>
            {shown.map((item) => {
              const cat = categories.find((c) => c.id === item.categoryId);
              const on = item.active !== false;
              return (
                <li
                  key={item.id}
                  className="grid items-center gap-3 border-b border-line px-3 py-3 last:border-0 sm:grid-cols-[1.6fr_0.8fr_0.6fr_0.6fr_auto]"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    {item.image ? (
                      <img src={item.image} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
                    ) : (
                      <span
                        className="grid size-12 shrink-0 place-items-center rounded-xl"
                        style={{
                          background: `color-mix(in srgb, ${cat?.color ?? "#2563eb"} 14%, white)`,
                          color: cat?.color,
                        }}
                      >
                        <ItemGlyph icon={item.icon} className="size-5" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-semibold">{itemName(item, lang)}</p>
                      <p className="truncate text-sm text-muted">
                        {(lang === "zh" ? item.descZh : item.descEn) || " "}
                      </p>
                    </div>
                  </div>
                  {cat ? (
                    <span
                      className="w-fit rounded-full px-2 py-1 text-xs font-semibold"
                      style={{ background: `color-mix(in srgb, ${cat.color} 14%, white)`, color: cat.color }}
                    >
                      {catName(cat, lang)}
                    </span>
                  ) : (
                    <span />
                  )}
                  <span className="font-semibold">${money(item.price)}</span>
                  <span className={on ? "text-sm font-semibold text-accent" : "text-sm font-semibold text-muted"}>
                    {on ? t(lang, "active") : t(lang, "inactive")}
                  </span>
                  {manager ? (
                    <button
                      type="button"
                      aria-label={t(lang, "editItem")}
                      onClick={() => setEditing(item)}
                      className="grid size-11 place-items-center rounded-xl border border-line"
                    >
                      <Pencil className="size-4" />
                    </button>
                  ) : (
                    <span />
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <div className="mt-4 flex items-start gap-3 rounded-2xl bg-accent-soft px-3 py-3">
        <div>
          <p className="text-sm font-semibold">{t(lang, "skipTip")}</p>
          <p className="text-sm text-muted">{t(lang, "skipTipBody")}</p>
        </div>
      </div>
      {editing ? (
        <ItemEditor
          item={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSave={(item, isNew) => {
            saveItem(item, isNew);
            setEditing(null);
          }}
          onDelete={(id) => {
            deleteItem(id);
            setEditing(null);
          }}
        />
      ) : null}
    </div>
  );
}

function ItemEditor({
  item,
  onClose,
  onSave,
  onDelete,
}: {
  item: MenuItem | null;
  onClose: () => void;
  onSave: (item: MenuItem, isNew: boolean) => void;
  onDelete: (id: string) => void;
}) {
  const lang = usePos((s) => s.lang);
  const categories = usePos((s) => s.categories);
  const [nameEn, setNameEn] = useState(item?.nameEn ?? "");
  const [descEn, setDescEn] = useState(item?.descEn ?? "");
  const [price, setPrice] = useState(item ? String(item.price) : "");
  const [categoryId, setCategoryId] = useState(item?.categoryId ?? categories[0]?.id ?? "");
  const [active, setActive] = useState(item?.active !== false);
  const [image, setImage] = useState<string | undefined>(item?.image);
  const [error, setError] = useState(false);

  return (
    <div className="fixed inset-0 z-40 grid place-items-end bg-ink/40 sm:place-items-center" onClick={onClose}>
      <form
        className="max-h-[92dvh] w-full overflow-y-auto rounded-t-3xl bg-card p-4 sm:max-w-md sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          const amount = Number(price);
          if (!nameEn.trim() || !Number.isFinite(amount) || amount < 0) {
            setError(true);
            return;
          }
          const blob = nameEn.toLowerCase();
          let icon = item?.icon;
          if (!icon) {
            if (blob.includes("gelato")) icon = "gelato";
            else if (blob.includes("ice")) icon = "soda";
            else if (categoryId === "food") icon = "sandwich";
            else if (categoryId === "sweet") icon = "croissant";
            else icon = "coffee";
          }
          const name = nameEn.trim();
          onSave(
            {
              id: item?.id ?? crypto.randomUUID(),
              nameEn: name,
              nameZh: name,
              descEn: descEn.trim() || undefined,
              price: +amount.toFixed(2),
              categoryId,
              image,
              icon,
              active,
              sku: item?.sku,
            },
            !item,
          );
        }}
      >
        <h2 className="text-lg font-extrabold">{item ? t(lang, "editItem") : t(lang, "addItem")}</h2>
        <div className="mt-4 flex flex-col gap-3">
          <Input label={t(lang, "nameEn")} value={nameEn} onChange={setNameEn} />
          <Input label="Description" value={descEn} onChange={setDescEn} />
          <Input label={t(lang, "price")} value={price} onChange={setPrice} inputMode="decimal" />
          <label className="block">
            <span className="mb-1.5 block text-sm font-semibold text-muted">{t(lang, "category")}</span>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="h-12 w-full rounded-xl border border-line bg-card px-3 text-base outline-none"
            >
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {catName(cat, lang)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="size-4" />
            {t(lang, "active")}
          </label>
          <div className="flex items-center gap-3">
            <span className="grid size-14 place-items-center overflow-hidden rounded-2xl border border-line bg-paper text-xs text-muted">
              {image ? <img src={image} alt="" className="size-full object-cover" /> : t(lang, "noImage")}
            </span>
            <label className="inline-flex h-11 cursor-pointer items-center rounded-xl border border-line px-3 text-sm font-semibold">
              {t(lang, "image")}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  void fileToDataUrl(file).then(setImage).catch(() => undefined);
                }}
              />
            </label>
            {image ? (
              <button type="button" onClick={() => setImage(undefined)} className="text-sm font-semibold text-muted">
                {t(lang, "removeImage")}
              </button>
            ) : null}
          </div>
          <p className="text-sm text-muted">{t(lang, "skipTipBody")}</p>
          {error ? <p className="text-sm font-semibold text-accent">{t(lang, "needName")}</p> : null}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {item ? (
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              className="inline-flex h-12 items-center justify-center gap-1 rounded-xl border border-line text-sm font-semibold"
            >
              <Trash2 className="size-4" />
              {t(lang, "delete")}
            </button>
          ) : (
            <button type="button" onClick={onClose} className="h-12 rounded-xl border border-line text-sm font-semibold">
              {t(lang, "cancel")}
            </button>
          )}
          <button type="submit" className="h-12 rounded-xl bg-accent text-sm font-semibold text-on-accent">
            {t(lang, "save")}
          </button>
        </div>
      </form>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  inputMode?: "decimal";
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-muted">{label}</span>
      <input
        value={value}
        inputMode={inputMode}
        onChange={(e) => onChange(e.target.value)}
        className="h-12 w-full rounded-xl border border-line bg-card px-3 text-base outline-none focus:border-accent"
      />
    </label>
  );
}
