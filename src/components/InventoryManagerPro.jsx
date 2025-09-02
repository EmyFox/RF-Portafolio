
// InventoryManagerPro.jsx — HUD PRO+ (functional core, undo/redo, sorting, column toggles, CSV export, command palette)
// - Lógica 100% funcional: reducer puro con historia (undo/redo) y baseReducer para operaciones de inventario.
// - HUD mejorado: ordenamiento por columnas, visibilidad de columnas, densidad "ultra", barra de estado enriquecida.
// - Acciones masivas: exportar CSV de inventario y movimientos, importar JSON (items+txs).
// - Command Palette (⌘K / Ctrl+K): ejecutar acciones, saltar a vistas, filtrar artículos y ejecutar prefills.
// - Prefill desde la tabla hacia Acciones Rápidas. FEFO real, costo promedio en compras.
// - Persistencia en localStorage. Sin dependencias extra (React + Tailwind + DaisyUI).

import React, { useEffect, useMemo, useReducer, useRef, useState, useCallback } from "react";

/* ===================== Utils ===================== */
const cn = (...xs) => xs.filter(Boolean).join(" ");
const round = (n, d = 0) => { const m = Math.pow(10, d); return Math.round((n + Number.EPSILON) * m) / m; };
const todayISO = () => new Date().toISOString();
const daysFromNow = (d) => { const x = new Date(); x.setDate(x.getDate() + d); return x; };
const newId = () => (globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2));
const pct = (num, den) => den > 0 ? Math.round((num / den) * 100) : 0;
const fmtNumber = (x) => (Number.isFinite(Number(x)) ? Number(x).toLocaleString() : x);
const fmtMoney = (x) => (Number.isFinite(Number(x)) ? Number(x).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : x);

const LS = {
  get: (k, fallback) => { try { const raw = localStorage.getItem(k); return raw ? JSON.parse(raw) : fallback; } catch { return fallback; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
};

/* ===================== Paleta Nord (fallback si no carga el tema) ===================== */
const NORD_VARS = {
  "--b1": "220 28% 94%",  "--b2": "220 27% 90%",  "--b3": "220 26% 85%",  "--bc": "220 15% 20%",
  "--p":  "199 48% 72%",  "--pc": "214 32% 14%",
  "--s":  "210 34% 63%",  "--sc": "214 32% 14%",
  "--a":  "179 28% 65%",  "--ac": "214 32% 14%",
  "--in": "199 48% 72%",  "--su": "92 28% 60%", "--wa": "37 92% 60%", "--er": "354 64% 54%",
  "--rounded-box": "1rem", "--rounded-btn": "0.7rem", "--rounded-badge": "1.5rem",
  "--animation-btn": "0.12s", "--btn-text-case": "none"
};

/* ===================== Seeds ===================== */
const SEED_LOCATIONS = [
  { id: "loc-main", code: "MAIN", name: "Almacén Central" },
  { id: "loc-shop", code: "SHOP", name: "Piso de Venta" },
  { id: "loc-back", code: "BACK", name: "Resguardo" }
];
const SEED_SUPPLIERS = [
  { id: "sup-a", name: "Distribuidora A", email: "compras@distra.com", leadTimeDays: 5 },
  { id: "sup-b", name: "Proveedor B", email: "ventas@prob.com", leadTimeDays: 3 }
];
const SEED_ITEMS = [
  {
    id: "sku-ARROZ1",
    sku: "ARZ-1KG",
    name: "Arroz 1kg",
    category: "Abarrotes",
    uom: "kg",
    primarySupplierId: "sup-a",
    reorderPoint: 20,
    reorderQty: 50,
    avgCost: 18.5,
    batches: [
      { id: newId(), lot: "L-001", expiry: daysFromNow(180).toISOString().slice(0, 10), qty: 30, unitCost: 18.0, locationId: "loc-main", receivedAt: todayISO() },
      { id: newId(), lot: "L-002", expiry: daysFromNow(300).toISOString().slice(0, 10), qty: 10, unitCost: 19.0, locationId: "loc-shop", receivedAt: todayISO() }
    ]
  },
  {
    id: "sku-LECHE1",
    sku: "LCH-1LT",
    name: "Leche 1L",
    category: "Lácteos",
    uom: "lt",
    primarySupplierId: "sup-b",
    reorderPoint: 40,
    reorderQty: 80,
    avgCost: 14.2,
    batches: [
      { id: newId(), lot: "L-101", expiry: daysFromNow(12).toISOString().slice(0, 10), qty: 25, unitCost: 14.0, locationId: "loc-main", receivedAt: todayISO() },
      { id: newId(), lot: "L-102", expiry: daysFromNow(25).toISOString().slice(0, 10), qty: 10, unitCost: 14.5, locationId: "loc-shop", receivedAt: todayISO() }
    ]
  },
  {
    id: "sku-GEL",
    sku: "ALC-500",
    name: "Gel antibacterial 500ml",
    category: "Higiene",
    uom: "pz",
    primarySupplierId: "sup-a",
    reorderPoint: 10,
    reorderQty: 30,
    avgCost: 22.0,
    batches: [
      { id: newId(), lot: "L-501", expiry: "", qty: 12, unitCost: 22.0, locationId: "loc-back", receivedAt: todayISO() }
    ]
  }
];

/* ===================== Funciones de dominio (puras) ===================== */
const computeOnHand = (item, filterLocId) => {
  if (!item?.batches) return 0;
  return item.batches.reduce((s, b) => s + (filterLocId && b.locationId !== filterLocId ? 0 : b.qty), 0);
};
const sortFEFO = (batches) => {
  const safe = (x) => (x ? new Date(x).getTime() : Number.MAX_SAFE_INTEGER);
  return [...(batches || [])].sort((a, b) => {
    const ea = safe(a.expiry), eb = safe(b.expiry);
    if (ea !== eb) return ea - eb;
    const ra = new Date(a.receivedAt || 0).getTime(), rb = new Date(b.receivedAt || 0).getTime();
    if (ra !== rb) return ra - rb;
    return (a.lot || "").localeCompare(b.lot || "");
  });
};
const computeExpiryAlerts = (items, withinDays = 21) => {
  const now = new Date(); const lim = new Date(now.getTime() + withinDays * 86400000);
  const out = [];
  for (const it of items) for (const b of it.batches || []) {
    if (!b.expiry) continue;
    const d = new Date(b.expiry);
    if (d <= lim) out.push({ itemId: it.id, sku: it.sku, name: it.name, lot: b.lot, expiry: b.expiry, qty: b.qty, locationId: b.locationId, days: Math.ceil((d - now) / 86400000) });
  }
  return out.sort((a, b) => a.days - b.days);
};
const stockValue = (items) => items.reduce((s, it) => s + computeOnHand(it) * (Number(it.avgCost) || 0), 0);
const computeReorder = (items) =>
  items.map(it => {
    const on = computeOnHand(it);
    const below = on <= (it.reorderPoint || 0);
    const suggestQty = below ? Math.max(it.reorderQty || 0, (it.reorderPoint || 0) * 2 - on) : 0;
    return { id: it.id, sku: it.sku, name: it.name, below, onHand: on, reorderPoint: it.reorderPoint || 0, suggestQty, supplierId: it.primarySupplierId };
  }).filter(x => x.below && x.suggestQty > 0);

/* ===== Operaciones puras sobre un ítem ===== */
function applyReceive(item, { qty, unitCost, locationId, lot, expiry }) {
  qty = Number(qty) || 0; unitCost = Number(unitCost) || 0;
  const onHand = computeOnHand(item);
  const newAvg = (onHand * (Number(item.avgCost) || 0) + qty * unitCost) / (onHand + qty);
  const nb = { id: newId(), lot: lot || "", expiry: expiry || "", qty, unitCost, locationId, receivedAt: todayISO() };
  return { ...item, avgCost: round(newAvg, 2), batches: [...item.batches, nb] };
}
function applySell(item, { qty, locationId }) {
  let remaining = Number(qty) || 0;
  if (remaining <= 0) return item;
  const bs = sortFEFO(item.batches);
  const next = [];
  const keepOthers = item.batches.filter(b => locationId && b.locationId !== locationId);
  for (const b of bs) {
    if (locationId && b.locationId !== locationId) continue;
    if (remaining <= 0) { next.push(b); continue; }
    if (b.qty <= remaining) { remaining -= b.qty; }
    else { next.push({ ...b, qty: b.qty - remaining }); remaining = 0; }
  }
  return { ...item, batches: [...keepOthers, ...next] };
}
function applyAdjust(item, { delta, locationId, reason }) {
  const q = Number(delta) || 0;
  if (q === 0) return item;
  if (q > 0) {
    const nb = { id: newId(), lot: `ADJ+${newId().slice(0,5)}`, expiry: "", qty: q, unitCost: Number(item.avgCost) || 0, locationId: locationId || "", receivedAt: todayISO(), reason };
    return { ...item, batches: [...item.batches, nb] };
  }
  return applySell(item, { qty: Math.abs(q), locationId });
}
function applyTransfer(item, { qty, srcLocationId, dstLocationId }) {
  let remaining = Number(qty) || 0;
  const bs = sortFEFO(item.batches);
  const keep = [], moved = [];
  const others = item.batches.filter(b => b.locationId !== srcLocationId);
  for (const b of bs) {
    if (b.locationId !== srcLocationId) continue;
    if (remaining <= 0) { keep.push(b); continue; }
    const take = Math.min(b.qty, remaining);
    if (take < b.qty) keep.push({ ...b, qty: b.qty - take });
    moved.push({ qty: take, unitCost: b.unitCost, lot: b.lot, expiry: b.expiry });
    remaining -= take;
  }
  const movedBatches = moved.map(m => ({ id: newId(), lot: m.lot, expiry: m.expiry, qty: m.qty, unitCost: m.unitCost, locationId: dstLocationId, receivedAt: todayISO() }));
  return { ...item, batches: [...others, ...keep, ...movedBatches] };
}

/* ===================== Estado e historial (undo/redo) ===================== */
const baseInitial = () => ({
  locations: LS.get("inv-locations", SEED_LOCATIONS),
  suppliers: LS.get("inv-suppliers", SEED_SUPPLIERS),
  items:     LS.get("inv-items", SEED_ITEMS),
  txs:       LS.get("inv-transactions", []),
});
function baseReducer(state, action) {
  switch (action.type) {
    case "ADD_ITEM": return { ...state, items: [action.item, ...state.items] };
    case "DELETE_ITEM": return { ...state, items: state.items.filter(x => x.id !== action.id) };
    case "RECEIVE": {
      const { itemId, qty, unitCost, locationId, lot, expiry, supplierId } = action.payload;
      const items = state.items.map(it => it.id !== itemId ? it : applyReceive(it, { qty, unitCost, locationId, lot, expiry }));
      const txs = [{ id: newId(), ts: todayISO(), type: "purchase", itemId, qty: Number(qty), unitCost: Number(unitCost), locationId, lot: lot || "", expiry: expiry || "", supplierId: supplierId || "" }, ...state.txs].slice(0, 5000);
      return { ...state, items, txs };
    }
    case "SELL": {
      const { itemId, qty, locationId, ref, avgCost } = action.payload;
      const items = state.items.map(it => it.id !== itemId ? it : applySell(it, { qty, locationId }));
      const cogs = round((Number(avgCost) || 0) * Number(qty || 0), 2);
      const txs = [{ id: newId(), ts: todayISO(), type: "sale", itemId, qty: Number(qty), locationId, cogs, ref: ref || "" }, ...state.txs].slice(0, 5000);
      return { ...state, items, txs };
    }
    case "ADJUST": {
      const { itemId, delta, locationId, reason } = action.payload;
      const items = state.items.map(it => it.id !== itemId ? it : applyAdjust(it, { delta, locationId, reason }));
      const txs = [{ id: newId(), ts: todayISO(), type: "adjust", itemId, delta: Number(delta), locationId, reason: reason || "" }, ...state.txs].slice(0, 5000);
      return { ...state, items, txs };
    }
    case "TRANSFER": {
      const { itemId, qty, srcLocationId, dstLocationId } = action.payload;
      const items = state.items.map(it => it.id !== itemId ? it : applyTransfer(it, { qty, srcLocationId, dstLocationId }));
      const txs = [{ id: newId(), ts: todayISO(), type: "transfer", itemId, qty: Number(qty), srcLocationId, dstLocationId }, ...state.txs].slice(0, 5000);
      return { ...state, items, txs };
    }
    case "IMPORT_SET": {
      const { items, txs } = action.payload;
      return { ...state, items: items || state.items, txs: txs || state.txs };
    }
    default: return state;
  }
}
// History wrapper
const historyInitial = () => ({ past: [], present: baseInitial(), future: [] });
function historyReducer(state, action) {
  switch (action.type) {
    case "UNDO": {
      if (!state.past.length) return state;
      const prev = state.past[state.past.length - 1];
      const past = state.past.slice(0, -1);
      const future = [state.present, ...state.future].slice(0, 100);
      return { past, present: prev, future };
    }
    case "REDO": {
      if (!state.future.length) return state;
      const next = state.future[0];
      const future = state.future.slice(1);
      const past = [...state.past, state.present].slice(-100);
      return { past, present: next, future };
    }
    case "RESET_ALL": {
      return { past: [], present: baseInitial(), future: [] };
    }
    default: {
      // actions that change data are wrapped as APPLY
      if (action.type === "APPLY") {
        const newPresent = baseReducer(state.present, action.inner);
        if (newPresent === state.present) return state;
        const past = [...state.past, state.present].slice(-100);
        return { past, present: newPresent, future: [] };
      }
      return state;
    }
  }
}

/* ===================== UI atoms ===================== */
const Card = ({ children, className, bodyClass }) => (
  <div className={cn("card bg-base-100/85 backdrop-blur border border-base-300 shadow-sm hover:shadow-md transition-shadow", className)}>
    <div className={cn("card-body p-4", bodyClass)}>{children}</div>
  </div>
);
const Field = ({ label, children, hint }) => (
  <label className="form-control">
    <div className="label"><span className="label-text">{label}</span>{hint && <span className="label-text-alt opacity-60">{hint}</span>}</div>
    {children}
  </label>
);
const AutoGrid = ({ children, min = 320, className }) => (
  <div className={cn("grid gap-3", className)} style={{ gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))` }}>{children}</div>
);
const BrandLogo = ({ className = "w-8 h-8" }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden>
    <defs><linearGradient id="g1" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stopColor="hsl(var(--p))"/><stop offset="1" stopColor="hsl(var(--a))"/></linearGradient></defs>
    <rect x="7" y="9" width="34" height="26" rx="6" fill="url(#g1)" />
    <path d="M10 20h28M16 16h16" stroke="hsl(var(--pc))" strokeWidth="2" strokeLinecap="round" />
    <path d="M14 37l7-5h6l7 5" fill="hsl(var(--s))" opacity="0.25"/>
    <circle cx="14" cy="29" r="2" fill="hsl(var(--s))"/><circle cx="34" cy="29" r="2" fill="hsl(var(--s))"/>
  </svg>
);

/* ===================== Helpers CSV & File ===================== */
const toCSV = (rows, headers) => {
  const esc = (v) => {
    if (v == null) return "";
    const s = String(v).replace(/"/g, '""');
    return /[",\n]/.test(s) ? `"${s}"` : s;
  };
  const head = headers.map(h => esc(h.label)).join(",");
  const body = rows.map(r => headers.map(h => esc(h.get(r))).join(",")).join("\n");
  return head + "\n" + body;
};
function downloadText(filename, text) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

/* ===================== Componente principal ===================== */
export default function InventoryManagerPro() {
  const [hist, dispatch] = useReducer(historyReducer, undefined, historyInitial);
  const inv = hist.present;

  // Persistencia
  useEffect(() => LS.set("inv-locations", inv.locations), [inv.locations]);
  useEffect(() => LS.set("inv-suppliers", inv.suppliers), [inv.suppliers]);
  useEffect(() => LS.set("inv-items", inv.items), [inv.items]);
  useEffect(() => LS.set("inv-transactions", inv.txs), [inv.txs]);

  // UI state
  const [tab, setTab] = useState(LS.get("ui-tab", "inventory"));
  const [search, setSearch] = useState(LS.get("ui-search", ""));
  const [filterLoc, setFilterLoc] = useState(LS.get("inv-filterLoc", ""));
  const [filterCat, setFilterCat] = useState(LS.get("inv-filterCat", ""));
  const [density, setDensity] = useState(LS.get("inv-density", "cozy")); // compact | cozy | roomy | ultra
  const [toast, setToast] = useState("");
  const [prefill, setPrefill] = useState({ kind: "", ts: 0, data: {} });
  const [sort, setSort] = useState(LS.get("inv-sort", { key: "name", dir: "asc" })); // asc|desc
  const [cols, setCols] = useState(LS.get("inv-cols", { sku: true, name: true, cat: true, stock: true, avg: true, val: true, actions: true }));
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => LS.set("ui-tab", tab), [tab]);
  useEffect(() => LS.set("ui-search", search), [search]);
  useEffect(() => LS.set("inv-filterLoc", filterLoc), [filterLoc]);
  useEffect(() => LS.set("inv-filterCat", filterCat), [filterCat]);
  useEffect(() => LS.set("inv-density", density), [density]);
  useEffect(() => LS.set("inv-sort", sort), [sort]);
  useEffect(() => LS.set("inv-cols", cols), [cols]);

  const notify = useCallback((s) => { setToast(s); setTimeout(() => setToast(""), 1700); }, []);

  // Inspector
  const [inspectorId, setInspectorId] = useState("");
  const inspectorItem = inv.items.find(i => i.id === inspectorId) || null;

  // Shortcuts
  const searchRef = useRef(null);
  useEffect(() => {
    const onKey = (e) => {
      if ((e.key === "k") && (e.metaKey || e.ctrlKey)) { e.preventDefault(); setPaletteOpen(v => !v); }
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); searchRef.current?.focus(); }
      if ((e.key === "z") && (e.metaKey || e.ctrlKey)) { e.preventDefault(); if (e.shiftKey) dispatch({ type: "REDO" }); else dispatch({ type: "UNDO" }); }
      if ((e.key === "n") && (e.metaKey || e.ctrlKey)) { e.preventDefault(); addItem(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Derivados
  const categories = useMemo(() => Array.from(new Set(inv.items.map(i => i.category).filter(Boolean))).sort(), [inv.items]);
  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inv.items.filter(it => {
      if (filterLoc && computeOnHand(it, filterLoc) <= 0) return false;
      if (filterCat && it.category !== filterCat) return false;
      if (!q) return true;
      const hay = [it.sku, it.name, it.category].join(" ").toLowerCase();
      return hay.includes(q);
    });
  }, [inv.items, search, filterLoc, filterCat]);

  const sortedItems = useMemo(() => {
    const xs = [...filteredItems];
    const dir = sort.dir === "desc" ? -1 : 1;
    xs.sort((a, b) => {
      const onA = computeOnHand(a, filterLoc || undefined);
      const onB = computeOnHand(b, filterLoc || undefined);
      const valA = onA * (Number(a.avgCost) || 0);
      const valB = onB * (Number(b.avgCost) || 0);
      const map = {
        sku: () => a.sku.localeCompare(b.sku) * dir,
        name: () => a.name.localeCompare(b.name) * dir,
        cat: () => (a.category || "").localeCompare(b.category || "") * dir,
        stock: () => (onA - onB) * dir,
        avg: () => ((a.avgCost || 0) - (b.avgCost || 0)) * dir,
        val: () => (valA - valB) * dir
      };
      return (map[sort.key] || map.name)();
    });
    return xs;
  }, [filteredItems, sort, filterLoc]);

  const lowStock = useMemo(() => sortedItems.filter(it => computeOnHand(it) <= (it.reorderPoint || 0)).length, [sortedItems]);
  const valueTotal = useMemo(() => round(stockValue(inv.items), 2), [inv.items]);
  const expiryAlerts = useMemo(() => computeExpiryAlerts(inv.items, 21), [inv.items]);

  /* -------- Shell imperativo: validar y despachar (APPLY) -------- */
  const apply = (inner) => dispatch({ type: "APPLY", inner });

  const receive = useCallback((payload) => {
    const it = inv.items.find(i => i.id === payload.itemId);
    if (!it) return alert("Artículo inválido");
    const qty = Number(payload.qty); const unitCost = Number(payload.unitCost);
    if (!payload.locationId) return alert("Ubicación requerida");
    if (!(qty > 0)) return alert("Cantidad inválida");
    if (!(unitCost >= 0)) return alert("Costo inválido");
    apply({ type: "RECEIVE", payload });
    notify("Compra recibida");
  }, [inv.items, notify]);

  const sell = useCallback((payload) => {
    const it = inv.items.find(i => i.id === payload.itemId);
    if (!it) return alert("Artículo inválido");
    const qty = Number(payload.qty); if (!(qty > 0)) return alert("Cantidad inválida");
    const on = computeOnHand(it, payload.locationId || undefined);
    if (qty > on) return alert(`Stock insuficiente. Disponible: ${on}`);
    apply({ type: "SELL", payload: { ...payload, avgCost: it.avgCost } });
    notify("Venta registrada");
  }, [inv.items, notify]);

  const adjust = useCallback((payload) => {
    const it = inv.items.find(i => i.id === payload.itemId);
    if (!it) return alert("Artículo inválido");
    const delta = Number(payload.delta);
    if (!delta) return alert("Δ debe ser distinto de 0");
    if (delta < 0) {
      const on = computeOnHand(it, payload.locationId || undefined);
      if (Math.abs(delta) > on) return alert(`No puedes dejar negativo. Disponible: ${on}`);
    }
    apply({ type: "ADJUST", payload });
    notify("Ajuste aplicado");
  }, [inv.items, notify]);

  const transfer = useCallback((payload) => {
    const it = inv.items.find(i => i.id === payload.itemId);
    if (!it) return alert("Artículo inválido");
    const qty = Number(payload.qty); if (!(qty > 0)) return alert("Cantidad inválida");
    if (!payload.srcLocationId || !payload.dstLocationId) return alert("Origen/destino requeridos");
    if (payload.srcLocationId === payload.dstLocationId) return alert("Origen y destino no pueden ser iguales");
    const onSrc = computeOnHand(it, payload.srcLocationId);
    if (qty > onSrc) return alert(`Stock insuficiente en origen. Disponible: ${onSrc}`);
    apply({ type: "TRANSFER", payload });
    notify("Transferencia realizada");
  }, [inv.items, notify]);

  // CRUD
  const addItem = useCallback(() => {
    const sku = prompt("SKU")?.trim(); if (!sku) return;
    if (inv.items.some(i => i.id === `sku-${sku}` || i.sku === sku)) { alert("SKU ya existe"); return; }
    const name = prompt("Nombre")?.trim() || sku;
    const category = prompt("Categoría")?.trim() || "General";
    const uom = prompt("Unidad (pz, kg, lt)")?.trim() || "pz";
    const reorderPoint = Number(prompt("Punto de reorden", "10") || 10);
    const reorderQty = Number(prompt("Cantidad sugerida", "20") || 20);
    const primarySupplierId = inv.suppliers[0]?.id || "";
    const item = { id: `sku-${sku}`, sku, name, category, uom, primarySupplierId, reorderPoint, reorderQty, avgCost: 0, batches: [] };
    apply({ type: "ADD_ITEM", item });
    notify("Artículo creado");
  }, [inv.items, inv.suppliers, notify]);

  const deleteItem = useCallback((id) => {
    const it = inv.items.find(x => x.id === id);
    if (!it) return;
    const on = computeOnHand(it);
    if (on > 0 && !confirm(`Aún hay ${on} en inventario. ¿Eliminar de todos modos?`)) return;
    apply({ type: "DELETE_ITEM", id });
    notify("Artículo eliminado");
  }, [inv.items, notify]);

  // CSV export
  const exportInventory = () => {
    const rows = inv.items.map(it => {
      const on = computeOnHand(it);
      const val = round(on * (Number(it.avgCost) || 0), 2);
      return { sku: it.sku, name: it.name, category: it.category, uom: it.uom, onHand: on, reorderPoint: it.reorderPoint, avgCost: it.avgCost, value: val };
    });
    const headers = [
      { label: "SKU", get: r => r.sku },
      { label: "Nombre", get: r => r.name },
      { label: "Categoría", get: r => r.category },
      { label: "UOM", get: r => r.uom },
      { label: "OnHand", get: r => r.onHand },
      { label: "ROP", get: r => r.reorderPoint },
      { label: "AvgCost", get: r => r.avgCost },
      { label: "Valor", get: r => r.value },
    ];
    downloadText(`inventario_${new Date().toISOString().slice(0,10)}.csv`, toCSV(rows, headers));
  };
  const exportTxs = () => {
    const headers = [
      { label: "Fecha", get: r => r.ts },
      { label: "Tipo", get: r => r.type },
      { label: "ItemId", get: r => r.itemId },
      { label: "SKU", get: r => inv.items.find(i=>i.id===r.itemId)?.sku || "" },
      { label: "Qty", get: r => r.qty ?? r.delta ?? "" },
      { label: "Loc", get: r => r.locationId || `${r.srcLocationId||""}->${r.dstLocationId||""}` },
      { label: "Costo", get: r => r.unitCost ?? r.cogs ?? "" },
      { label: "Lote", get: r => r.lot ?? "" },
      { label: "Caducidad", get: r => r.expiry ?? "" },
      { label: "Ref/Motivo", get: r => r.ref ?? r.reason ?? "" },
    ];
    downloadText(`movimientos_${new Date().toISOString().slice(0,10)}.csv`, toCSV(inv.txs, headers));
  };

  // Import JSON (items+txs)
  const fileRef = useRef(null);
  const onImport = async (file) => {
    if (!file) return;
    const text = await file.text();
    try {
      const data = JSON.parse(text);
      if (!Array.isArray(data.items) || !Array.isArray(data.txs)) throw new Error("JSON debe contener { items: [], txs: [] }");
      apply({ type: "IMPORT_SET", payload: { items: data.items, txs: data.txs } });
      notify("Datos importados");
    } catch (e) {
      alert("Error importando JSON: " + (e?.message || e));
    }
  };

  // Densidad + alturas
  const densityClass = density === "ultra" ? "text-[0.92rem]" : density === "compact" ? "text-[0.94rem]" : density === "roomy" ? "text-[1.03rem]" : "text-[1rem]";
  const rowPad = density === "ultra" ? "py-1" : density === "compact" ? "py-1.5" : "py-2";
  const H_MAIN = "calc(100vh - 168px)";
  const H_SIDE = "calc(100vh - 208px)";

  // Sort header helper
  const SortHead = ({ id, children, className }) => (
    <th className={cn("cursor-pointer select-none", className)} onClick={()=>{
      setSort(s => s.key === id ? { key:id, dir:(s.dir==="asc"?"desc":"asc") } : { key:id, dir:"asc" });
    }}>
      <div className="flex items-center gap-1">
        <span>{children}</span>
        {sort.key===id && <span className="opacity-60">{sort.dir==="asc"?"▲":"▼"}</span>}
      </div>
    </th>
  );

  // Command Palette items
  const paletteItems = [
    { group: "Acciones", name: "Undo", k: "undo", run: ()=>dispatch({type:"UNDO"}) },
    { group: "Acciones", name: "Redo", k: "redo", run: ()=>dispatch({type:"REDO"}) },
    { group: "Acciones", name: "Nuevo artículo", k: "add", run: ()=>addItem() },
    { group: "Vistas", name: "Inventario", k: "tab-inventory", run: ()=>setTab("inventory") },
    { group: "Vistas", name: "Movimientos", k: "tab-movements", run: ()=>setTab("movements") },
    { group: "Vistas", name: "Sugerencias", k: "tab-orders", run: ()=>setTab("orders") },
    { group: "Vistas", name: "Reportes", k: "tab-reports", run: ()=>setTab("reports") },
    { group: "Exportar", name: "Inventario a CSV", k: "exp-inv", run: ()=>exportInventory() },
    { group: "Exportar", name: "Movimientos a CSV", k: "exp-tx", run: ()=>exportTxs() },
    { group: "UI", name: "Densidad Ultra", k: "dens-ultra", run: ()=>setDensity("ultra") },
    { group: "UI", name: "Densidad Compact", k: "dens-compact", run: ()=>setDensity("compact") },
    { group: "UI", name: "Densidad Cozy", k: "dens-cozy", run: ()=>setDensity("cozy") },
    { group: "UI", name: "Densidad Roomy", k: "dens-roomy", run: ()=>setDensity("roomy") },
  ];
  const [paletteQuery, setPaletteQuery] = useState("");
  const filteredPalette = useMemo(()=>{
    const q = paletteQuery.toLowerCase();
    const base = [...paletteItems,
      ...inv.items.slice(0,200).map(it => ({ group:"Artículos", name:`${it.sku} · ${it.name}`, k: it.id, run: ()=>{
        setPrefill({ kind: "sell", ts: Date.now(), data: { itemId: it.id, locationId: inv.locations[0]?.id || "" } });
        setPaletteOpen(false);
        document.getElementById("quick-actions")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }}))
    ];
    return base.filter(x => x.name.toLowerCase().includes(q));
  }, [paletteQuery, inv.items, inv.locations]);

  return (
    <div
      data-theme="nord"
      className={cn("theme-nord min-h-screen bg-base-200", densityClass)}
      style={{ ...Object.fromEntries(Object.entries(NORD_VARS).map(([k, v]) => [k, v])) }}
    >
      {/* NAVBAR */}
      <div className="navbar sticky top-0 z-40 border-b border-base-300 bg-base-100/75 backdrop-blur">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <div className="min-w-0">
              <div className="font-semibold leading-tight truncate">Inventory Manager Pro</div>
              <div className="text-xs opacity-70">FEFO · Costo promedio · Multi-almacén</div>
            </div>
            <span className="badge badge-sm ml-2">Nord</span>
          </div>
        </div>
        <div className="flex-none flex items-center gap-2">
          <div className="hidden md:block">
            <div className="join" role="search" title="Buscar ( / )">
              <input ref={searchRef} value={search} onChange={e => setSearch(e.target.value)} className="input input-sm input-bordered join-item w-72" placeholder="Buscar SKU, nombre… ( / )" />
              <button className="btn btn-sm join-item">Buscar</button>
            </div>
          </div>
          <div className="dropdown dropdown-end">
            <div tabIndex={0} role="button" className="btn btn-ghost btn-sm">Vista</div>
            <ul className="dropdown-content menu p-2 shadow bg-base-100 rounded-box w-64">
              <li className="menu-title">Densidad</li>
              {["ultra","compact","cozy","roomy"].map(d => (
                <li key={d}><button className={density===d?"active":""} onClick={()=>setDensity(d)}>{d}</button></li>
              ))}
              <li className="menu-title mt-2">Sección</li>
              {["inventory","movements","orders","reports"].map(k => (
                <li key={k}><button className={tab===k?"active":""} onClick={()=>setTab(k)}>{k}</button></li>
              ))}
              <li className="menu-title mt-2">Columnas</li>
              <li><label className="label cursor-pointer justify-start gap-2"><input type="checkbox" className="checkbox checkbox-xs" checked={cols.sku} onChange={()=>setCols(x=>({...x, sku:!x.sku}))} />SKU</label></li>
              <li><label className="label cursor-pointer justify-start gap-2"><input type="checkbox" className="checkbox checkbox-xs" checked={cols.name} onChange={()=>setCols(x=>({...x, name:!x.name}))} />Nombre</label></li>
              <li><label className="label cursor-pointer justify-start gap-2"><input type="checkbox" className="checkbox checkbox-xs" checked={cols.cat} onChange={()=>setCols(x=>({...x, cat:!x.cat}))} />Categoría</label></li>
              <li><label className="label cursor-pointer justify-start gap-2"><input type="checkbox" className="checkbox checkbox-xs" checked={cols.stock} onChange={()=>setCols(x=>({...x, stock:!x.stock}))} />OnHand·ROP</label></li>
              <li><label className="label cursor-pointer justify-start gap-2"><input type="checkbox" className="checkbox checkbox-xs" checked={cols.avg} onChange={()=>setCols(x=>({...x, avg:!x.avg}))} />AvgCost</label></li>
              <li><label className="label cursor-pointer justify-start gap-2"><input type="checkbox" className="checkbox checkbox-xs" checked={cols.val} onChange={()=>setCols(x=>({...x, val:!x.val}))} />Valor</label></li>
              <li><label className="label cursor-pointer justify-start gap-2"><input type="checkbox" className="checkbox checkbox-xs" checked={cols.actions} onChange={()=>setCols(x=>({...x, actions:!x.actions}))} />Acciones</label></li>
              <li className="menu-title mt-2">Datos</li>
              <li><button onClick={exportInventory}>Exportar inventario CSV</button></li>
              <li><button onClick={exportTxs}>Exportar movimientos CSV</button></li>
              <li>
                <label className="btn btn-ghost btn-sm w-full">
                  Importar JSON
                  <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={(e)=>onImport(e.target.files?.[0])} />
                </label>
              </li>
              <li><button className="text-error" onClick={()=>{ if (confirm("¿Reiniciar todo?")) dispatch({type:"RESET_ALL"}); }}>Reiniciar demo</button></li>
            </ul>
          </div>
          <button className="btn btn-sm btn-primary" onClick={addItem} title="Nuevo (⌘/Ctrl+N)">+ Artículo</button>
          <button className="btn btn-ghost btn-sm" onClick={()=>setPaletteOpen(true)} title="Command Palette (⌘/Ctrl+K)">⌘K</button>
          <div className="avatar placeholder ml-1">
            <div className="bg-base-200 text-base-content w-8 rounded-full ring-1 ring-base-300">IM</div>
          </div>
        </div>
      </div>

      {/* KPI STRIP */}
      <div className="max-w-[1800px] mx-auto px-4 pt-3">
        <AutoGrid min={260}>
          <Card className="bg-gradient-to-br from-primary/10 to-base-100">
            <div className="stat">
              <div className="stat-title">Valor del stock</div>
              <div className="stat-value">${fmtMoney(valueTotal)}</div>
              <div className="stat-desc">Costo promedio</div>
            </div>
          </Card>
          <Card><div className="stat"><div className="stat-title">Bajo stock</div><div className="stat-value">{fmtNumber(lowStock)}</div><div className="stat-desc">Por debajo del ROP</div></div></Card>
          <Card><div className="stat"><div className="stat-title">Ítems</div><div className="stat-value">{fmtNumber(inv.items.length)}</div><div className="stat-desc">Categorías {fmtNumber(Array.from(new Set(inv.items.map(i=>i.category))).length)}</div></div></Card>
          <Card><div className="stat"><div className="stat-title">Movimientos</div><div className="stat-value">{fmtNumber(inv.txs.length)}</div><div className="stat-desc">Historial total</div></div></Card>
        </AutoGrid>
      </div>

      {/* LAYOUT 3 ZONAS */}
      <div className="max-w-[1800px] mx-auto w-full grid grid-cols-1 xl:grid-cols-[320px_minmax(720px,1fr)_400px] gap-4 px-4 pb-6">
        {/* SIDEBAR */}
        <aside className="space-y-4">
          <Card bodyClass="p-4">
            <div className="font-semibold mb-2">Filtros</div>
            <Field label="Ubicación">
              <select className="select select-sm select-bordered" value={filterLoc} onChange={e => setFilterLoc(e.target.value)}>
                <option value="">(todas)</option>
                {inv.locations.map(l => <option key={l.id} value={l.id}>{l.code} · {l.name}</option>)}
              </select>
            </Field>
            <Field label="Categoría">
              <select className="select select-sm select-bordered" value={filterCat} onChange={e => setFilterCat(e.target.value)}>
                <option value="">(todas)</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </Field>
            <div className="divider my-2" />
            <div className="text-sm">Artículos: <b>{fmtNumber(sortedItems.length)}</b></div>
            <div className="text-sm">Bajo stock: <b>{fmtNumber(lowStock)}</b></div>
            <div className="text-sm">Valor stock: <b>${fmtMoney(valueTotal)}</b></div>
          </Card>

          <Card>
            <div className="font-semibold mb-2">Alertas (caducidad ≤ 21 días)</div>
            <ul className="menu menu-sm overflow-auto" style={{ maxHeight: H_SIDE }}>
              {expiryAlerts.map(a => {
                const tone = a.days <= 3 ? "badge-error" : a.days <= 7 ? "badge-warning" : "badge-info";
                return (
                  <li key={`${a.itemId}-${a.lot}`} className="text-xs">
                    <div className="flex justify-between gap-2">
                      <span className="truncate">{a.name} · {a.lot || "(s/n)"}</span>
                      <span className={cn("badge badge-xs", tone)}>{a.days}d</span>
                    </div>
                    <div className="opacity-70">{a.qty} en {inv.locations.find(l => l.id === a.locationId)?.code || a.locationId}</div>
                  </li>
                );
              })}
              {!expiryAlerts.length && <li className="opacity-60">Sin alertas</li>}
            </ul>
          </Card>
        </aside>

        {/* PRINCIPAL */}
        <main className="space-y-4 min-w-0">
          {tab === "inventory" && (
            <Card>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="font-semibold">Inventario</div>
                <div className="text-sm opacity-70">{fmtNumber(sortedItems.length)} artículos</div>
              </div>
              <div className="mt-3 overflow-auto rounded-box border border-base-300" style={{ maxHeight: H_MAIN }}>
                <table className="table table-sm">
                  <thead className="sticky top-0 bg-base-100/95 backdrop-blur z-10">
                    <tr>
                      {cols.sku && <SortHead id="sku" className="w-[120px]">SKU</SortHead>}
                      {cols.name && <SortHead id="name">Nombre</SortHead>}
                      {cols.cat && <SortHead id="cat" className="w-[140px]">Cat</SortHead>}
                      {cols.stock && <SortHead id="stock" className="w-[240px]">OnHand · ROP</SortHead>}
                      {cols.avg && <SortHead id="avg" className="w-[110px]">AvgCost</SortHead>}
                      {cols.val && <SortHead id="val" className="w-[120px]">Valor</SortHead>}
                      {cols.actions && <th className="w-[360px]">Acciones</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {sortedItems.map(it => {
                      const on = computeOnHand(it, filterLoc || undefined);
                      const rop = it.reorderPoint || 0;
                      const val = round(on * (Number(it.avgCost) || 0), 2);
                      const low = on <= rop;
                      const progress = Math.min(100, pct(on, Math.max(rop, on || 1)));
                      const cls = progress >= 100 ? "progress-success" : progress >= 60 ? "progress-info" : progress >= 30 ? "progress-warning" : "progress-error";
                      return (
                        <tr key={it.id} className={cn("hover", rowPad)}>
                          {cols.sku && <td className="font-mono whitespace-nowrap">{it.sku}</td>}
                          {cols.name && (
                            <td className="truncate max-w-[360px]">
                              <button className="link link-hover" onClick={()=>setInspectorId(it.id)} title="Ver detalle">{it.name}</button>
                              {low && <span className="badge badge-warning ml-2">Bajo</span>}
                            </td>
                          )}
                          {cols.cat && <td>{it.category}</td>}
                          {cols.stock && (
                            <td>
                              <div className="text-xs flex justify-between"><span>{fmtNumber(on)} {it.uom}</span><span>ROP {fmtNumber(rop)}</span></div>
                              <progress className={cn("progress w-full", cls)} value={progress} max="100" />
                            </td>
                          )}
                          {cols.avg && <td>${fmtMoney(it.avgCost)}</td>}
                          {cols.val && <td>${fmtMoney(val)}</td>}
                          {cols.actions && (
                            <td className="whitespace-nowrap">
                              <div className="join">
                                <button
                                  className="btn btn-xs join-item"
                                  onClick={() => {
                                    setPrefill({ kind: "receive", ts: Date.now(), data: { itemId: it.id, unitCost: it.avgCost || "", locationId: inv.locations[0]?.id || "", supplierId: it.primarySupplierId || "" } });
                                    document.getElementById("quick-actions")?.scrollIntoView({ behavior: "smooth", block: "start" });
                                  }}>Recibir</button>
                                <button
                                  className="btn btn-xs join-item"
                                  onClick={() => {
                                    setPrefill({ kind: "sell", ts: Date.now(), data: { itemId: it.id, locationId: inv.locations[0]?.id || "" } });
                                    document.getElementById("quick-actions")?.scrollIntoView({ behavior: "smooth", block: "start" });
                                  }}>Vender</button>
                                <button
                                  className="btn btn-xs join-item"
                                  onClick={() => {
                                    setPrefill({ kind: "adjust", ts: Date.now(), data: { itemId: it.id, locationId: inv.locations[0]?.id || "" } });
                                    document.getElementById("quick-actions")?.scrollIntoView({ behavior: "smooth", block: "start" });
                                  }}>Ajuste</button>
                                <button
                                  className="btn btn-xs join-item"
                                  onClick={() => {
                                    setPrefill({ kind: "transfer", ts: Date.now(), data: { itemId: it.id, srcLocationId: inv.locations[0]?.id || "", dstLocationId: inv.locations[1]?.id || "" } });
                                    document.getElementById("quick-actions")?.scrollIntoView({ behavior: "smooth", block: "start" });
                                  }}>Transferir</button>
                                <button className="btn btn-xs btn-ghost join-item" onClick={() => deleteItem(it.id)}>Eliminar</button>
                              </div>
                            </td>
                          )}
                        </tr>
                      );
                    })}
                    {!sortedItems.length && <tr><td colSpan={7} className="opacity-60">Sin resultados</td></tr>}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {tab === "movements" && (
            <Card>
              <div className="font-semibold mb-2">Movimientos recientes</div>
              <div className="overflow-auto rounded-box border border-base-300" style={{ maxHeight: H_MAIN }}>
                <table className="table table-sm">
                  <thead className="sticky top-0 bg-base-100/95 backdrop-blur z-10">
                    <tr><th className="w-[200px]">Fecha</th><th className="w-[110px]">Tipo</th><th className="w-[130px]">SKU</th><th className="w-[90px]">Cant</th><th className="w-[160px]">Loc</th><th>Detalle</th></tr>
                  </thead>
                  <tbody>
                    {inv.txs.slice(0, 1000).map(t => {
                      const it = inv.items.find(i => i.id === t.itemId);
                      const tone = t.type==="purchase"?"badge-info":t.type==="sale"?"badge-success":t.type==="adjust"?"badge-warning":"badge-ghost";
                      return (
                        <tr key={t.id}>
                          <td className="whitespace-nowrap">{new Date(t.ts).toLocaleString()}</td>
                          <td><span className={cn("badge", tone)}>{t.type}</span></td>
                          <td className="font-mono">{it?.sku || t.itemId}</td>
                          <td>{t.qty ?? t.delta}</td>
                          <td>{t.locationId || `${t.srcLocationId || ""}→{t.dstLocationId || ""}`}</td>
                          <td className="truncate max-w-[520px]">
                            {t.type === "purchase" && <>${fmtMoney(t.unitCost)} · {t.lot || "(s/n)"} {t.expiry ? `· vence ${t.expiry}` : ""}</>}
                            {t.type === "sale" && <>COGS ${fmtMoney(t.cogs)} {t.ref ? `· ref ${t.ref}` : ""}</>}
                            {t.type === "adjust" && <>{t.reason || "ajuste"}</>}
                            {t.type === "transfer" && <>de {t.srcLocationId} a {t.dstLocationId}</>}
                          </td>
                        </tr>
                      );
                    })}
                    {!inv.txs.length && <tr><td colSpan={6} className="opacity-60">Sin movimientos</td></tr>}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {tab === "orders" && (
            <Card>
              <div className="flex items-center justify-between">
                <div className="font-semibold">Sugerencias de compra</div>
                <div className="opacity-70 text-sm">{computeReorder(inv.items).length} partidas</div>
              </div>
              <div className="mt-2 space-y-3" style={{ maxHeight: H_MAIN, overflow: "auto" }}>
                {(() => {
                  const suggestions = computeReorder(inv.items);
                  const bySup = new Map();
                  for (const s of suggestions) { const k = s.supplierId || "__NA__"; if (!bySup.has(k)) bySup.set(k, []); bySup.get(k).push(s); }
                  const entries = Array.from(bySup.entries());
                  return entries.length ? entries.map(([supId, list]) => (
                    <div key={supId} className="p-2 rounded-box border border-base-300 bg-base-100/70">
                      <div className="flex items-center justify-between">
                        <div className="font-medium">Proveedor: {inv.suppliers.find(s => s.id === supId)?.name || "(Sin asignar)"}</div>
                        <button className="btn btn-xs" onClick={() => {
                          for (const s of list) {
                            const it = inv.items.find(i => i.id === s.id);
                            if (!it) continue;
                            receive({ itemId: it.id, qty: s.suggestQty, unitCost: it.avgCost || 1, locationId: inv.locations[0]?.id, lot: `PO-${Date.now()}`, expiry: "", supplierId: supId });
                          }
                        }}>Recibir (rápido)</button>
                      </div>
                      <div className="overflow-auto mt-2">
                        <table className="table table-xs">
                          <thead><tr><th>SKU</th><th>Nombre</th><th>OnHand</th><th>ROP</th><th>Sugerido</th></tr></thead>
                          <tbody>
                            {list.map(s => (<tr key={s.id}><td className="font-mono">{s.sku}</td><td className="truncate max-w-[360px]" title={s.name}>{s.name}</td><td>{fmtNumber(s.onHand)}</td><td>{fmtNumber(s.reorderPoint)}</td><td>{fmtNumber(s.suggestQty)}</td></tr>))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )) : <div className="opacity-60">Sin sugerencias de reabastecimiento</div>;
                })()}
              </div>
            </Card>
          )}

          {tab === "reports" && (
            <Card>
              <div className="font-semibold mb-2">Resumen (30 días)</div>
              <AutoGrid min={240}>
                <div className="stat bg-base-200 rounded-box border border-base-300"><div className="stat-title">Valor stock</div><div className="stat-value">${fmtMoney(valueTotal)}</div><div className="stat-desc">Costo promedio</div></div>
                <div className="stat bg-base-200 rounded-box border border-base-300"><div className="stat-title">COGS</div><div className="stat-value">${fmtMoney(inv.txs.filter(t=>t.type==="sale").reduce((s,t)=>s+(t.cogs||0),0))}</div><div className="stat-desc">Últimas 4 semanas</div></div>
                <div className="stat bg-base-200 rounded-box border border-base-300"><div className="stat-title">Movimientos</div><div className="stat-value">{fmtNumber(inv.txs.length)}</div><div className="stat-desc">Historial total</div></div>
              </AutoGrid>
            </Card>
          )}

          {/* Acciones rápidas (con PREFILL) */}
          <Card>
            <div className="flex items-center justify-between mb-2">
              <div className="font-semibold">Acciones rápidas</div>
              <div className="text-xs opacity-70">Tip: Selecciona desde la tabla para pre-llenar aquí</div>
            </div>
            <div id="quick-actions" className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
              <QuickReceive {...{ items: inv.items, locations: inv.locations, suppliers: inv.suppliers, receive, prefill }} />
              <QuickSell {...{ items: inv.items, locations: inv.locations, sell, prefill }} />
              <QuickAdjust {...{ items: inv.items, locations: inv.locations, adjust, prefill }} />
              <QuickTransfer {...{ items: inv.items, locations: inv.locations, transfer, prefill }} />
            </div>
          </Card>
        </main>

        {/* INSPECTOR */}
        <aside>
          <Card className="sticky top-4" bodyClass="p-4">
            {!inspectorItem ? (
              <div className="text-sm opacity-60" style={{ minHeight: H_SIDE }}>
                Selecciona un artículo (click en el nombre) para ver detalle FEFO, lotes y ubicaciones.
              </div>
            ) : (
              <div style={{ maxHeight: H_SIDE, overflow: "auto" }}>
                <div className="flex items-center justify-between">
                  <div className="min-w-0">
                    <div className="text-xs opacity-70 font-mono">{inspectorItem.sku}</div>
                    <div className="font-semibold truncate" title={inspectorItem.name}>{inspectorItem.name}</div>
                  </div>
                  <button className="btn btn-ghost btn-sm" onClick={()=>setInspectorId("")}>Cerrar</button>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  <div className="stat bg-base-200 rounded-box border border-base-300"><div className="stat-title">OnHand</div><div className="stat-value text-base">{fmtNumber(computeOnHand(inspectorItem))} {inspectorItem.uom}</div></div>
                  <div className="stat bg-base-200 rounded-box border border-base-300"><div className="stat-title">ROP</div><div className="stat-value text-base">{fmtNumber(inspectorItem.reorderPoint)}</div></div>
                  <div className="stat bg-base-200 rounded-box border border-base-300"><div className="stat-title">AvgCost</div><div className="stat-value text-base">${fmtMoney(inspectorItem.avgCost)}</div></div>
                </div>
                <div className="mt-3">
                  <div className="font-medium mb-1">Lotes (FEFO)</div>
                  <div className="rounded-box border border-base-300 overflow-auto">
                    <table className="table table-xs">
                      <thead className="bg-base-100 sticky top-0"><tr><th>Lote</th><th>Ubic.</th><th>Qty</th><th>Vence</th></tr></thead>
                      <tbody>
                        {sortFEFO(inspectorItem.batches).map(b => {
                          const d = b.expiry ? Math.ceil((new Date(b.expiry).getTime() - Date.now())/86400000) : null;
                          const tone = d==null ? "badge-ghost" : d<=3 ? "badge-error" : d<=7 ? "badge-warning" : "badge-info";
                          return (
                            <tr key={b.id}>
                              <td className="font-mono">{b.lot || "(s/n)"}</td>
                              <td>{(inv.locations.find(l => l.id===b.locationId)?.code)||b.locationId}</td>
                              <td>{fmtNumber(b.qty)}</td>
                              <td>{b.expiry ? <span className={cn("badge badge-sm", tone)}>{b.expiry} · {d}d</span> : <span className="opacity-60">—</span>}</td>
                            </tr>
                          );
                        })}
                        {!inspectorItem.batches?.length && <tr><td colSpan={4} className="opacity-60">Sin lotes</td></tr>}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </Card>
        </aside>
      </div>

      {/* Footer / Status bar */}
      <div className="sticky bottom-0 z-30 border-t border-base-300 bg-base-100/80 backdrop-blur px-4 py-2">
        <div className="max-w-[1800px] mx-auto flex items-center justify-between text-xs opacity-80">
          <div className="flex items-center gap-3">
            <span>Vista: <b className="uppercase">{tab}</b></span>
            <span>Filtro loc: <b>{filterLoc ? (inv.locations.find(l=>l.id===filterLoc)?.code) : "todas"}</b></span>
            <span>Densidad: <b>{density}</b></span>
            <span>Orden: <b>{sort.key}/{sort.dir}</b></span>
            <span>Undo: <b>{hist.past.length}</b> · Redo: <b>{hist.future.length}</b></span>
          </div>
          <div>v2.5 PRO+</div>
        </div>
      </div>

      {/* Command Palette */}
      {paletteOpen && (
        <div className="fixed inset-0 z-[70]">
          <div className="absolute inset-0 bg-black/30" onClick={()=>setPaletteOpen(false)} />
          <div className="absolute left-1/2 top-24 -translate-x-1/2 w-[680px] max-w-[95vw]">
            <div className="rounded-2xl border border-base-300 shadow-xl bg-base-100">
              <div className="p-2 border-b border-base-300">
                <input autoFocus value={paletteQuery} onChange={e=>setPaletteQuery(e.target.value)} placeholder="Escribe para buscar… (Esc para cerrar)"
                  onKeyDown={e=>{ if (e.key==="Escape") setPaletteOpen(false); }}
                  className="input input-sm input-ghost w-full" />
              </div>
              <div className="max-h-[60vh] overflow-auto">
                {["Acciones","Vistas","Exportar","UI","Artículos"].map(group => {
                  const groupItems = filteredPalette.filter(x=>x.group===group);
                  if (!groupItems.length) return null;
                  return (
                    <div key={group}>
                      <div className="px-3 pt-2 text-xs opacity-60">{group}</div>
                      <ul className="menu menu-sm">
                        {groupItems.map(it => (
                          <li key={it.k}><button onClick={()=>{ it.run(); setPaletteOpen(false); setPaletteQuery(""); }}>{it.name}</button></li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
                {!filteredPalette.length && <div className="p-4 opacity-60">Sin resultados</div>}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="toast toast-end z-[60]">
          <div className="alert alert-success"><span>{toast}</span></div>
        </div>
      )}
    </div>
  );
}

/* ===================== Acciones rápidas (con PREFILL) ===================== */
function QuickReceive({ items, locations, suppliers, receive, prefill }) {
  const [f, setF] = React.useState({ itemId: "", qty: "", unitCost: "", locationId: "", lot: "", expiry: "", supplierId: "" });
  React.useEffect(() => { if (prefill.kind === "receive" && prefill.data?.itemId) setF(x => ({ ...x, ...prefill.data })); }, [prefill]);
  return (
    <div className="p-2 rounded-box border border-base-300 bg-base-100/70">
      <div className="font-medium mb-1">Recibir compra</div>
      <Field label="Artículo">
        <select className="select select-sm select-bordered" value={f.itemId} onChange={e => setF(x => ({ ...x, itemId: e.target.value }))}>
          <option value="">—</option>
          {items.map(i => <option key={i.id} value={i.id}>{i.sku} · {i.name}</option>)}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Cant"><input className="input input-sm input-bordered" value={f.qty} onChange={e => setF(x => ({ ...x, qty: e.target.value }))} placeholder="10" /></Field>
        <Field label="Costo"><input className="input input-sm input-bordered" value={f.unitCost} onChange={e => setF(x => ({ ...x, unitCost: e.target.value }))} placeholder="18.5" /></Field>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Ubicación">
          <select className="select select-sm select-bordered" value={f.locationId} onChange={e => setF(x => ({ ...x, locationId: e.target.value }))}>
            <option value="">—</option>
            {locations.map(l => <option key={l.id} value={l.id}>{l.code}</option>)}
          </select>
        </Field>
        <Field label="Proveedor">
          <select className="select select-sm select-bordered" value={f.supplierId} onChange={e => setF(x => ({ ...x, supplierId: e.target.value }))}>
            <option value="">—</option>
            {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Lote"><input className="input input-sm input-bordered" value={f.lot} onChange={e => setF(x => ({ ...x, lot: e.target.value }))} placeholder="L-123" /></Field>
        <Field label="Caducidad"><input type="date" className="input input-sm input-bordered" value={f.expiry} onChange={e => setF(x => ({ ...x, expiry: e.target.value }))} /></Field>
      </div>
      <button className="btn btn-sm mt-2 w-full" onClick={() => receive(f)}>Recibir</button>
    </div>
  );
}
function QuickSell({ items, locations, sell, prefill }) {
  const [f, setF] = React.useState({ itemId: "", qty: "", locationId: "", ref: "" });
  React.useEffect(() => { if (prefill.kind === "sell" && prefill.data?.itemId) setF(x => ({ ...x, ...prefill.data })); }, [prefill]);
  return (
    <div className="p-2 rounded-box border border-base-300 bg-base-100/70">
      <div className="font-medium mb-1">Registrar venta</div>
      <Field label="Artículo">
        <select className="select select-sm select-bordered" value={f.itemId} onChange={e => setF(x => ({ ...x, itemId: e.target.value }))}>
          <option value="">—</option>
          {items.map(i => <option key={i.id} value={i.id}>{i.sku} · {i.name}</option>)}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Cant"><input className="input input-sm input-bordered" value={f.qty} onChange={e => setF(x => ({ ...x, qty: e.target.value }))} placeholder="5" /></Field>
        <Field label="Ubicación">
          <select className="select select-sm select-bordered" value={f.locationId} onChange={e => setF(x => ({ ...x, locationId: e.target.value }))}>
            <option value="">—</option>
            {locations.map(l => <option key={l.id} value={l.id}>{l.code}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Referencia"><input className="input input-sm input-bordered" value={f.ref} onChange={e => setF(x => ({ ...x, ref: e.target.value }))} placeholder="SO-1001" /></Field>
      <button className="btn btn-sm mt-2 w-full" onClick={() => sell(f)}>Vender</button>
    </div>
  );
}
function QuickAdjust({ items, locations, adjust, prefill }) {
  const [f, setF] = React.useState({ itemId: "", delta: "", locationId: "", reason: "" });
  React.useEffect(() => { if (prefill.kind === "adjust" && prefill.data?.itemId) setF(x => ({ ...x, ...prefill.data })); }, [prefill]);
  return (
    <div className="p-2 rounded-box border border-base-300 bg-base-100/70">
      <div className="font-medium mb-1">Ajuste inventario</div>
      <Field label="Artículo">
        <select className="select select-sm select-bordered" value={f.itemId} onChange={e => setF(x => ({ ...x, itemId: e.target.value }))}>
          <option value="">—</option>
          {items.map(i => <option key={i.id} value={i.id}>{i.sku} · {i.name}</option>)}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Δ Cant"><input className="input input-sm input-bordered" value={f.delta} onChange={e => setF(x => ({ ...x, delta: e.target.value }))} placeholder="-2 o 3" /></Field>
        <Field label="Ubicación">
          <select className="select select-sm select-bordered" value={f.locationId} onChange={e => setF(x => ({ ...x, locationId: e.target.value }))}>
            <option value="">—</option>
            {locations.map(l => <option key={l.id} value={l.id}>{l.code}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Motivo"><input className="input input-sm input-bordered" value={f.reason} onChange={e => setF(x => ({ ...x, reason: e.target.value }))} placeholder="merma, conteo, etc." /></Field>
      <button className="btn btn-sm mt-2 w-full" onClick={() => adjust(f)}>Ajustar</button>
    </div>
  );
}
function QuickTransfer({ items, locations, transfer, prefill }) {
  const [f, setF] = React.useState({ itemId: "", qty: "", srcLocationId: "", dstLocationId: "" });
  React.useEffect(() => { if (prefill.kind === "transfer" && prefill.data?.itemId) setF(x => ({ ...x, ...prefill.data })); }, [prefill]);
  return (
    <div className="p-2 rounded-box border border-base-300 bg-base-100/70">
      <div className="font-medium mb-1">Transferir</div>
      <Field label="Artículo">
        <select className="select select-sm select-bordered" value={f.itemId} onChange={e => setF(x => ({ ...x, itemId: e.target.value }))}>
          <option value="">—</option>
          {items.map(i => <option key={i.id} value={i.id}>{i.sku} · {i.name}</option>)}
        </select>
      </Field>
      <Field label="Cant"><input className="input input-sm input-bordered" value={f.qty} onChange={e => setF(x => ({ ...x, qty: e.target.value }))} placeholder="8" /></Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Origen">
          <select className="select select-sm select-bordered" value={f.srcLocationId} onChange={e => setF(x => ({ ...x, srcLocationId: e.target.value }))}>
            <option value="">—</option>
            {items.length && locations.map(l => <option key={l.id} value={l.id}>{l.code}</option>)}
          </select>
        </Field>
        <Field label="Destino">
          <select className="select select-sm select-bordered" value={f.dstLocationId} onChange={e => setF(x => ({ ...x, dstLocationId: e.target.value }))}>
            <option value="">—</option>
            {items.length && locations.map(l => <option key={l.id} value={l.id}>{l.code}</option>)}
          </select>
        </Field>
      </div>
      <button className="btn btn-sm mt-2 w-full" onClick={() => transfer(f)}>Transferir</button>
    </div>
  );
}
