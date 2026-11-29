import { useState } from "react";
import { Lock, Pencil, Plus, Trash2 } from "lucide-react";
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
  const manager = staff?.role === "manager";
  const [editing, setEditing] = useState<MenuItem | "new" | null>(null);
  const [catEn, setCatEn] = useState("");
  const [catZh, setCatZh] = useState("");

  return (
    <div className="h-full overflow-y-auto px-4 pt-4 pb-28 lg:pb-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold">{t(lang, "menu")}</h1>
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
      {!manager ? (
        <p className="mt-3 flex items-center gap-2 rounded-2xl bg-accent-soft px-3 py-3 text-sm font-medium">
          <Lock className="size-4 text-accent" />
          {t(lang, "managerOnly")}
        </p>
      ) : (
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            addCategory(catEn, catZh);
            setCatEn("");
            setCatZh("");
          }}
        >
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
        </form>
      )}
      <ul className="mt-4 flex flex-col gap-2">
        {items.map((item) => {
          const cat = categories.find((c) => c.id === item.categoryId);
          return (
            <li key={item.id} className="flex items-center gap-3 rounded-2xl border border-line bg-card p-3">
              {item.image ? (
                <img src={item.image} alt="" className="size-12 rounded-xl object-cover" />
              ) : (
                <span
                  className="grid size-12 place-items-center rounded-xl"
                  style={{ background: `color-mix(in srgb, ${cat?.color ?? "#2563eb"} 14%, white)`, color: cat?.color }}
                >
                  <ItemGlyph icon={item.icon} className="size-5" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{itemName(item, lang)}</p>
                <p className="text-sm text-muted">${money(item.price)}</p>
              </div>
              {cat ? (
                <span
                  className="hidden rounded-full px-2 py-1 text-xs font-semibold sm:inline"
                  style={{ background: `color-mix(in srgb, ${cat.color} 14%, white)`, color: cat.color }}
                >
                  {catName(cat, lang)}
                </span>
              ) : null}
              {manager ? (
                <button type="button" aria-label={t(lang, "editItem")} onClick={() => setEditing(item)} className="grid size-11 place-items-center rounded-xl border border-line">
                  <Pencil className="size-4" />
                </button>
              ) : null}
            </li>
          );
        })}
      </ul>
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
  const [nameZh, setNameZh] = useState(item?.nameZh ?? "");
  const [price, setPrice] = useState(item ? String(item.price) : "");
  const [categoryId, setCategoryId] = useState(item?.categoryId ?? categories[0]?.id ?? "");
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
          if (!nameEn.trim() || !nameZh.trim() || !Number.isFinite(amount) || amount < 0) {
            setError(true);
            return;
          }
          const blob = `${nameEn} ${nameZh}`.toLowerCase();
          let icon = item?.icon;
          if (!icon) {
            if (blob.includes("gelato") || nameZh.includes("雪")) icon = "gelato";
            else if (blob.includes("ice") || nameZh.includes("冰")) icon = "soda";
            else if (categoryId === "food") icon = "sandwich";
            else if (categoryId === "sweet") icon = "croissant";
            else icon = "coffee";
          }
          onSave(
            {
              id: item?.id ?? crypto.randomUUID(),
              nameEn: nameEn.trim(),
              nameZh: nameZh.trim(),
              price: +amount.toFixed(2),
              categoryId,
              image,
              icon,
            },
            !item,
          );
        }}
      >
        <h2 className="text-lg font-extrabold">{item ? t(lang, "editItem") : t(lang, "addItem")}</h2>
        <div className="mt-4 flex flex-col gap-3">
          <Input label={t(lang, "nameEn")} value={nameEn} onChange={setNameEn} />
          <Input label={t(lang, "nameZh")} value={nameZh} onChange={setNameZh} />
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
          {error ? <p className="text-sm font-semibold text-accent">{t(lang, "needName")}</p> : null}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {item ? (
            <button type="button" onClick={() => onDelete(item.id)} className="flex h-12 items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold">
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
  inputMode?: "decimal" | "text";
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
