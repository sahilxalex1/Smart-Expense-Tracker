import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Plus, Trash2, Pencil, Save, Loader2, Check, X, ChevronDown,
  FolderPlus, TrendingUp, Calendar, Receipt, Trophy, PiggyBank,
  UtensilsCrossed, Car, ShoppingBag, Film, Heart, Plane,
  GraduationCap, ShoppingCart, MoreHorizontal, AlertTriangle,
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

/* ---------- palette-as-data: curated "colored pencil" set for categories ---------- */
const CATEGORIES = [
  { id: 'food', label: 'Food & Dining', short: 'Food', icon: UtensilsCrossed, hex: '#C1694F' },
  { id: 'transport', label: 'Transport', short: 'Transport', icon: Car, hex: '#3E6E8E' },
  { id: 'shopping', label: 'Shopping', short: 'Shopping', icon: ShoppingBag, hex: '#C79A3B' },
  { id: 'entertainment', label: 'Entertainment', short: 'Fun', icon: Film, hex: '#7B5C82' },
  { id: 'bills', label: 'Bills & Utilities', short: 'Bills', icon: Receipt, hex: '#5A6B7A' },
  { id: 'health', label: 'Health', short: 'Health', icon: Heart, hex: '#B15E67' },
  { id: 'travel', label: 'Travel', short: 'Travel', icon: Plane, hex: '#4C7A63' },
  { id: 'education', label: 'Education', short: 'Study', icon: GraduationCap, hex: '#8A6642' },
  { id: 'groceries', label: 'Groceries', short: 'Grocery', icon: ShoppingCart, hex: '#6B7F4A' },
  { id: 'other', label: 'Other', short: 'Other', icon: MoreHorizontal, hex: '#8C8577' },
];
const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
const SHEET_EMOJIS = ['💰', '✈️', '🏠', '🎓', '💼', '🎉', '🛒', '☕', '🚗', '❤️'];

/* ---------- currencies ---------- */
const CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'AED', symbol: 'DH', name: 'UAE Dirham' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc' },
  { code: 'THB', symbol: '฿', name: 'Thai Baht' },
  { code: 'NPR', symbol: 'Rs', name: 'Nepalese Rupee' },
  { code: 'LKR', symbol: 'Rs', name: 'Sri Lankan Rupee' },
];
const CURRENCY_MAP = Object.fromEntries(CURRENCIES.map((c) => [c.code, c]));

// Last-resort static rates (units of CODE per 1 USD) — only used if live + cached rates are both unavailable.
const FALLBACK_RATES = {
  USD: 1, INR: 95.6, EUR: 0.873, GBP: 0.749, JPY: 163.5, AUD: 1.435,
  CAD: 1.406, SGD: 1.292, AED: 3.6725, CNY: 6.756, CHF: 0.815,
  THB: 33.54, NPR: 153.0, LKR: 300,
};

const GLOBAL_CSS = `
:root {
  --paper: #EEF2EA;
  --paper-line: rgba(27,58,54,0.08);
  --card: #FCFBF7;
  --card-border: #DDE4D7;
  --ink: #1B3A36;
  --ink-soft: #5C7A74;
  --ink-faint: #93A69F;
  --red-ink: #9C3B2E;
  --brass: #B4872E;
}
.bg-paper { background-color: var(--paper); }
.bg-card { background-color: var(--card); }
.bg-ink { background-color: var(--ink); }
.border-card { border-color: var(--card-border); }
.text-ink { color: var(--ink); }
.text-ink-soft { color: var(--ink-soft); }
.text-ink-faint { color: var(--ink-faint); }
.text-red-ink { color: var(--red-ink); }
.text-brass { color: var(--brass); }
.btn-ink { background-color: var(--ink); color: #FCFBF7; }
.btn-ink:hover { background-color: #14302C; }
.btn-brass { background-color: var(--brass); color: #FCFBF7; }
.btn-brass:hover { background-color: #9C7226; }
.btn-red { background-color: var(--red-ink); color: #FCFBF7; }
.btn-red:hover { background-color: #832F24; }

@keyframes fade-in-up {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in-up { animation: fade-in-up 0.3s ease-out; }

@keyframes shake-x {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-6px); }
  40% { transform: translateX(6px); }
  60% { transform: translateX(-4px); }
  80% { transform: translateX(4px); }
}
.animate-shake { animation: shake-x 0.4s ease-in-out; }

@keyframes highlight-flash {
  0% { background-color: rgba(180,135,46,0.18); }
  100% { background-color: transparent; }
}
.animate-highlight { animation: highlight-flash 1.2s ease-out; }

@keyframes seal-pulse {
  0% { transform: translate(-50%,-50%) scale(0.5); opacity: 0.6; }
  100% { transform: translate(-50%,-50%) scale(2.6); opacity: 0; }
}
.seal-ring {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 36px;
  height: 36px;
  border-radius: 9999px;
  border: 2px solid #E7CE94;
  animation: seal-pulse 0.75s ease-out forwards;
  pointer-events: none;
}
`;

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
function formatCurrency(n, code) {
  const num = Number(n) || 0;
  const c = code || 'INR';
  try {
    return new Intl.NumberFormat(c === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency: c,
      maximumFractionDigits: 2,
    }).format(num);
  } catch {
    const sym = (CURRENCY_MAP[c] && CURRENCY_MAP[c].symbol) || c + ' ';
    return sym + num.toLocaleString('en-IN', { maximumFractionDigits: 2 });
  }
}
function todayStr() {
  const d = new Date();
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}
function formatDateLabel(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (d.getTime() === today.getTime()) return 'Today';
  if (d.getTime() === yesterday.getTime()) return 'Yesterday';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: d.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
  });
}

// amount in fromCode -> equivalent in toCode, pivoting through USD
function convertAmount(amount, fromCode, toCode, rates) {
  if (!rates || fromCode === toCode) return amount;
  const fromRate = rates[fromCode];
  const toRate = rates[toCode];
  if (!fromRate || !toRate) return amount;
  return (amount / fromRate) * toRate;
}

// Rates are fetched with USD as base (units of CODE per 1 USD), so any pair can be derived.
// Source: fawazahmed0/currency-api, a free keyless CDN-hosted rates feed, with its official
// Cloudflare Pages mirror as a fallback if jsDelivr is unreachable.
async function fetchLiveRates() {
  const urls = [
    'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json',
    'https://latest.currency-api.pages.dev/v1/currencies/usd.json',
  ];
  for (const url of urls) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) continue;
      const data = await res.json();
      if (data && data.usd) {
        const rates = { USD: 1 };
        Object.entries(data.usd).forEach(([k, v]) => {
          rates[k.toUpperCase()] = v;
        });
        return rates;
      }
    } catch {
      // try next source
    }
  }
  return null;
}

function useCountUp(target, duration = 600) {
  const [value, setValue] = useState(target);
  const prevRef = useRef(target);
  useEffect(() => {
    const start = prevRef.current;
    const diff = target - start;
    if (diff === 0) return;
    let startTime = null;
    let raf;
    function tick(ts) {
      if (!startTime) startTime = ts;
      const progress = Math.min((ts - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(start + diff * eased);
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        prevRef.current = target;
      }
    }
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

/* ---------- persistence layer: Claude's built-in storage, not browser localStorage ---------- */
const STORAGE = {
  async getIndex() {
    try {
      const res = await window.storage.get('sheets-index', false);
      return res ? JSON.parse(res.value) : [];
    } catch {
      return [];
    }
  },
  async setIndex(index) {
    try {
      await window.storage.set('sheets-index', JSON.stringify(index), false);
      return true;
    } catch {
      return false;
    }
  },
  async getSheet(id) {
    try {
      const res = await window.storage.get(`sheet:${id}`, false);
      return res ? JSON.parse(res.value) : null;
    } catch {
      return null;
    }
  },
  async setSheet(sheet) {
    try {
      await window.storage.set(`sheet:${sheet.id}`, JSON.stringify(sheet), false);
      return true;
    } catch {
      return false;
    }
  },
  async deleteSheet(id) {
    try {
      await window.storage.delete(`sheet:${id}`, false);
      return true;
    } catch {
      return false;
    }
  },
  async getActiveId() {
    try {
      const res = await window.storage.get('active-sheet-id', false);
      return res ? res.value : null;
    } catch {
      return null;
    }
  },
  async setActiveId(id) {
    try {
      await window.storage.set('active-sheet-id', id, false);
    } catch {
      /* non-critical */
    }
  },
  async getRates() {
    try {
      const res = await window.storage.get('fx-rates-cache', false);
      return res ? JSON.parse(res.value) : null;
    } catch {
      return null;
    }
  },
  async setRates(rates) {
    try {
      await window.storage.set('fx-rates-cache', JSON.stringify({ rates, fetchedAt: new Date().toISOString() }), false);
    } catch {
      /* non-critical */
    }
  },
};

function createNewSheet(name, emoji, baseCurrency) {
  return {
    id: uid(),
    name: name || 'My Expenses',
    emoji: emoji || '💰',
    baseCurrency: baseCurrency || 'INR',
    createdAt: new Date().toISOString(),
    expenses: [],
  };
}

// Backfills older saved sheets/expenses (from before multi-currency support) with sane defaults.
function normalizeSheet(sheet) {
  if (!sheet) return sheet;
  const baseCurrency = sheet.baseCurrency || 'INR';
  return {
    ...sheet,
    baseCurrency,
    expenses: (sheet.expenses || []).map((e) => ({
      ...e,
      currency: e.currency || baseCurrency,
      baseAmount: typeof e.baseAmount === 'number' ? e.baseAmount : Number(e.amount) || 0,
    })),
  };
}

function StatCard({ icon: Icon, label, value, iconColor, chipColor, delay }) {
  return (
    <div
      className="bg-card border border-card rounded-md p-4 shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all animate-fade-in-up"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'backwards' }}
    >
      <div
        className="w-8 h-8 rounded flex items-center justify-center mb-2"
        style={{ backgroundColor: chipColor, color: iconColor }}
      >
        <Icon className="w-4 h-4" />
      </div>
      <p className="text-lg font-mono font-bold text-ink truncate">{value}</p>
      <p className="text-xs text-ink-faint mt-0.5">{label}</p>
    </div>
  );
}

function ExpenseRow({ exp, baseCurrency, isFlash, isConfirmDelete, onEdit, onDeleteClick, onConfirmDelete, onCancelDelete }) {
  const cat = CATEGORY_MAP[exp.category] || CATEGORY_MAP.other;
  const Icon = cat.icon;
  const isForeign = exp.currency && exp.currency !== baseCurrency;
  return (
    <div
      className={`group flex items-center gap-3 rounded-md px-2.5 py-2.5 transition-colors animate-fade-in-up ${isFlash ? 'animate-highlight' : ''}`}
    >
      <div
        className="flex-shrink-0 w-10 h-10 rounded flex items-center justify-center"
        style={{ backgroundColor: cat.hex + '22', color: cat.hex }}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-ink truncate">{exp.note || cat.label}</p>
        {exp.note && <p className="text-xs text-ink-faint truncate">{cat.label}</p>}
      </div>
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <div className="text-right leading-tight mr-1">
          <div className="font-mono font-semibold text-red-ink text-sm">-{formatCurrency(exp.baseAmount, baseCurrency)}</div>
          {isForeign && <div className="font-mono text-ink-faint text-xs">{formatCurrency(exp.amount, exp.currency)}</div>}
        </div>
        {isConfirmDelete ? (
          <>
            <button aria-label="Confirm delete" onClick={onConfirmDelete} className="p-1.5 rounded btn-red transition-colors">
              <Check className="w-3.5 h-3.5" />
            </button>
            <button aria-label="Cancel delete" onClick={onCancelDelete} className="p-1.5 rounded text-ink-soft hover:bg-paper transition-colors">
              <X className="w-3.5 h-3.5" />
            </button>
          </>
        ) : (
          <>
            <button aria-label="Edit expense" onClick={onEdit} className="p-1.5 rounded text-ink-faint hover:bg-paper hover:text-ink transition-colors">
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button aria-label="Delete expense" onClick={onDeleteClick} className="p-1.5 rounded text-ink-faint hover:bg-paper hover:text-red-ink transition-colors">
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default function ExpenseTracker() {
  const [loading, setLoading] = useState(true);
  const [sheetsIndex, setSheetsIndex] = useState([]);
  const [currentSheet, setCurrentSheet] = useState(null);
  const [saveStatus, setSaveStatus] = useState('idle');
  const [toast, setToast] = useState(null);

  const [rates, setRates] = useState(FALLBACK_RATES);
  const [ratesStatus, setRatesStatus] = useState('fallback'); // fallback | cached | live

  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [newSheetMode, setNewSheetMode] = useState(false);
  const [newSheetName, setNewSheetName] = useState('');
  const [newSheetEmoji, setNewSheetEmoji] = useState('💰');
  const [newSheetCurrency, setNewSheetCurrency] = useState('INR');
  const [confirmDeleteSheet, setConfirmDeleteSheet] = useState(false);

  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [category, setCategory] = useState('food');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(todayStr());
  const [editingId, setEditingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [flashId, setFlashId] = useState(null);
  const [amountError, setAmountError] = useState(false);

  const isInitialLoad = useRef(true);
  const saveTimer = useRef(null);
  const toastTimer = useRef(null);
  const amountInputRef = useRef(null);

  useEffect(() => {
    (async () => {
      let index = await STORAGE.getIndex();
      if (!index || index.length === 0) {
        const sheet = createNewSheet('My Expenses', '💰', 'INR');
        await STORAGE.setSheet(sheet);
        index = [{ id: sheet.id, name: sheet.name, emoji: sheet.emoji, baseCurrency: sheet.baseCurrency, total: 0, count: 0, updatedAt: sheet.createdAt }];
        await STORAGE.setIndex(index);
        await STORAGE.setActiveId(sheet.id);
        setCurrentSheet(sheet);
      } else {
        const activeId = await STORAGE.getActiveId();
        const meta = index.find((s) => s.id === activeId) || index[0];
        const loaded = await STORAGE.getSheet(meta.id);
        const active = normalizeSheet(
          loaded || { id: meta.id, name: meta.name, emoji: meta.emoji, baseCurrency: meta.baseCurrency, createdAt: new Date().toISOString(), expenses: [] }
        );
        setCurrentSheet(active);
      }
      setSheetsIndex(index);
      setLoading(false);
      setTimeout(() => {
        isInitialLoad.current = false;
      }, 300);

      // rates: show cached immediately if we have them, then try to refresh live in the background
      const cached = await STORAGE.getRates();
      if (cached && cached.rates) {
        setRates(cached.rates);
        setRatesStatus('cached');
      }
      const live = await fetchLiveRates();
      if (live) {
        setRates(live);
        setRatesStatus('live');
        STORAGE.setRates(live);
      }
    })();
  }, []);

  function showToast(msg) {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }

  async function persist(sheet, index) {
    setSaveStatus('saving');
    try {
      const [ok1, ok2] = await Promise.all([STORAGE.setSheet(sheet), STORAGE.setIndex(index)]);
      if (ok1 && ok2) {
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus((s) => (s === 'saved' ? 'idle' : s)), 2000);
      } else {
        setSaveStatus('error');
      }
    } catch {
      setSaveStatus('error');
    }
  }

  async function flushPending(toastMsg) {
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    if (!currentSheet) return;
    const total = currentSheet.expenses.reduce((s, e) => s + Number(e.baseAmount), 0);
    const updatedIndex = sheetsIndex.map((s) =>
      s.id === currentSheet.id
        ? {
            ...s,
            name: currentSheet.name,
            emoji: currentSheet.emoji,
            baseCurrency: currentSheet.baseCurrency,
            total,
            count: currentSheet.expenses.length,
            updatedAt: new Date().toISOString(),
          }
        : s
    );
    setSheetsIndex(updatedIndex);
    await persist(currentSheet, updatedIndex);
    if (toastMsg) showToast(toastMsg);
  }

  useEffect(() => {
    if (isInitialLoad.current || !currentSheet) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      flushPending(null);
    }, 700);
    return () => clearTimeout(saveTimer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSheet]);

  function resetForm() {
    setAmount('');
    setCategory('food');
    setNote('');
    setDate(todayStr());
    setEditingId(null);
    setAmountError(false);
    setCurrency(currentSheet ? currentSheet.baseCurrency : 'INR');
  }

  async function switchSheet(id) {
    if (!currentSheet || id === currentSheet.id) {
      setSwitcherOpen(false);
      return;
    }
    setSwitcherOpen(false);
    await flushPending(null);
    setLoading(true);
    const meta = sheetsIndex.find((s) => s.id === id);
    const loaded = await STORAGE.getSheet(id);
    const sheet = normalizeSheet(
      loaded || { id, name: meta ? meta.name : 'My Expenses', emoji: meta ? meta.emoji : '💰', baseCurrency: meta ? meta.baseCurrency : 'INR', createdAt: new Date().toISOString(), expenses: [] }
    );
    isInitialLoad.current = true;
    setConfirmDeleteId(null);
    setCurrentSheet(sheet);
    setAmount('');
    setCategory('food');
    setNote('');
    setDate(todayStr());
    setEditingId(null);
    setAmountError(false);
    setCurrency(sheet.baseCurrency);
    STORAGE.setActiveId(id);
    setLoading(false);
    setTimeout(() => {
      isInitialLoad.current = false;
    }, 300);
  }

  async function addSheet() {
    const name = newSheetName.trim() || 'New Sheet';
    await flushPending(null);
    const sheet = createNewSheet(name, newSheetEmoji, newSheetCurrency);
    await STORAGE.setSheet(sheet);
    const newIndex = [
      ...sheetsIndex,
      { id: sheet.id, name: sheet.name, emoji: sheet.emoji, baseCurrency: sheet.baseCurrency, total: 0, count: 0, updatedAt: sheet.createdAt },
    ];
    await STORAGE.setIndex(newIndex);
    await STORAGE.setActiveId(sheet.id);
    setSheetsIndex(newIndex);
    isInitialLoad.current = true;
    setCurrentSheet(sheet);
    setAmount('');
    setCategory('food');
    setNote('');
    setDate(todayStr());
    setEditingId(null);
    setAmountError(false);
    setCurrency(sheet.baseCurrency);
    setTimeout(() => {
      isInitialLoad.current = false;
    }, 300);
    setNewSheetMode(false);
    setNewSheetName('');
    setNewSheetEmoji('💰');
    setNewSheetCurrency('INR');
    setSwitcherOpen(false);
    showToast(`Created "${name}"`);
  }

  async function deleteCurrentSheet() {
    if (sheetsIndex.length <= 1) {
      setConfirmDeleteSheet(false);
      showToast('You need at least one sheet');
      return;
    }
    if (saveTimer.current) {
      clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    const remaining = sheetsIndex.filter((s) => s.id !== currentSheet.id);
    await STORAGE.deleteSheet(currentSheet.id);
    await STORAGE.setIndex(remaining);
    const nextMeta = remaining[0];
    const loaded = await STORAGE.getSheet(nextMeta.id);
    const next = normalizeSheet(
      loaded || { id: nextMeta.id, name: nextMeta.name, emoji: nextMeta.emoji, baseCurrency: nextMeta.baseCurrency, createdAt: new Date().toISOString(), expenses: [] }
    );
    await STORAGE.setActiveId(next.id);
    setSheetsIndex(remaining);
    isInitialLoad.current = true;
    setCurrentSheet(next);
    setAmount('');
    setCategory('food');
    setNote('');
    setDate(todayStr());
    setEditingId(null);
    setAmountError(false);
    setCurrency(next.baseCurrency);
    setTimeout(() => {
      isInitialLoad.current = false;
    }, 300);
    setConfirmDeleteSheet(false);
    setSwitcherOpen(false);
    showToast('Sheet deleted');
  }

  function manualSave() {
    flushPending('Sheet saved');
  }

  function submitExpense() {
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) {
      setAmountError(true);
      setTimeout(() => setAmountError(false), 420);
      amountInputRef.current?.focus();
      return;
    }
    const baseAmount = convertAmount(amt, currency, currentSheet.baseCurrency, rates);
    if (editingId) {
      const id = editingId;
      setCurrentSheet((s) => ({
        ...s,
        expenses: s.expenses.map((ex) => (ex.id === id ? { ...ex, amount: amt, currency, baseAmount, category, note: note.trim(), date } : ex)),
      }));
      showToast('Expense updated');
      resetForm();
    } else {
      const newExpense = { id: uid(), amount: amt, currency, baseAmount, category, note: note.trim(), date, createdAt: new Date().toISOString() };
      setCurrentSheet((s) => ({ ...s, expenses: [newExpense, ...s.expenses] }));
      setFlashId(newExpense.id);
      setTimeout(() => setFlashId(null), 1100);
      resetForm();
    }
    amountInputRef.current?.focus();
  }

  function startEdit(exp) {
    setEditingId(exp.id);
    setAmount(String(exp.amount));
    setCurrency(exp.currency || currentSheet.baseCurrency);
    setCategory(exp.category);
    setNote(exp.note || '');
    setDate(exp.date);
    setConfirmDeleteId(null);
    amountInputRef.current?.focus();
  }

  function deleteExpense(id) {
    setCurrentSheet((s) => ({ ...s, expenses: s.expenses.filter((e) => e.id !== id) }));
    setConfirmDeleteId(null);
    if (editingId === id) resetForm();
  }

  const total = useMemo(() => (currentSheet ? currentSheet.expenses.reduce((s, e) => s + Number(e.baseAmount), 0) : 0), [currentSheet]);
  const animatedTotal = useCountUp(total);

  const monthTotal = useMemo(() => {
    if (!currentSheet) return 0;
    const ym = todayStr().slice(0, 7);
    return currentSheet.expenses.filter((e) => e.date.startsWith(ym)).reduce((s, e) => s + Number(e.baseAmount), 0);
  }, [currentSheet]);

  const categoryBreakdown = useMemo(() => {
    if (!currentSheet) return [];
    const map = {};
    currentSheet.expenses.forEach((e) => {
      map[e.category] = (map[e.category] || 0) + Number(e.baseAmount);
    });
    return Object.entries(map)
      .map(([id, value]) => ({ id, value, ...(CATEGORY_MAP[id] || CATEGORY_MAP.other) }))
      .sort((a, b) => b.value - a.value);
  }, [currentSheet]);

  const topCategory = categoryBreakdown[0];

  const groupedExpenses = useMemo(() => {
    if (!currentSheet) return [];
    const sorted = [...currentSheet.expenses].sort((a, b) => (b.date + b.createdAt).localeCompare(a.date + a.createdAt));
    const groups = {};
    sorted.forEach((e) => {
      if (!groups[e.date]) groups[e.date] = [];
      groups[e.date].push(e);
    });
    return Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]));
  }, [currentSheet]);

  const previewBase = currentSheet && currency !== currentSheet.baseCurrency ? convertAmount(parseFloat(amount) || 0, currency, currentSheet.baseCurrency, rates) : null;

  if (loading || !currentSheet) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-paper">
        <style>{GLOBAL_CSS}</style>
        <div className="w-9 h-9 rounded-full animate-spin" style={{ border: '3px solid #DDE4D7', borderTopColor: 'var(--ink)' }} />
        <p className="mt-4 text-sm font-mono text-ink-soft">Loading your ledger…</p>
      </div>
    );
  }

  return (
    <div
      className="relative min-h-screen bg-paper"
      style={{
        backgroundImage: 'repeating-linear-gradient(to bottom, transparent, transparent 27px, var(--paper-line) 27px, var(--paper-line) 28px)',
      }}
    >
      <style>{GLOBAL_CSS}</style>

      <header className="sticky top-0 z-20 bg-ink" style={{ borderBottom: '3px solid var(--brass)' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded flex items-center justify-center flex-shrink-0" style={{ backgroundColor: 'var(--brass)', color: '#1B3A36' }}>
              <PiggyBank className="w-5 h-5" />
            </div>
            <div className="hidden sm:block">
              <h1 className="font-mono text-base font-bold text-white uppercase tracking-wider leading-tight">Pocket Ledger</h1>
              <p className="text-xs leading-tight" style={{ color: '#9FB8B2' }}>track every rupee, happily</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setSwitcherOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full bg-card hover:opacity-90 pl-3 pr-2.5 py-1.5 text-sm font-medium text-ink transition-opacity shadow-sm"
              >
                <span className="text-base leading-none">{currentSheet.emoji}</span>
                <span className="whitespace-nowrap">{currentSheet.name}</span>
                <span className="font-mono text-xs text-ink-faint">{currentSheet.baseCurrency}</span>
                <ChevronDown className={`w-3.5 h-3.5 text-ink-faint transition-transform ${switcherOpen ? 'rotate-180' : ''}`} />
              </button>

              {switcherOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => {
                      setSwitcherOpen(false);
                      setNewSheetMode(false);
                      setConfirmDeleteSheet(false);
                    }}
                  />
                  <div className="absolute right-0 mt-2 w-72 bg-card border border-card rounded-md shadow-xl z-20 p-2 animate-fade-in-up">
                    <div className="max-h-64 overflow-y-auto space-y-0.5">
                      {sheetsIndex.map((s) => (
                        <button
                          key={s.id}
                          onClick={() => switchSheet(s.id)}
                          className="w-full flex items-center gap-2.5 rounded px-2.5 py-2 text-left transition-colors hover:bg-paper"
                          style={s.id === currentSheet.id ? { backgroundColor: 'rgba(180,135,46,0.12)' } : undefined}
                        >
                          <span className="text-base leading-none">{s.emoji}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate text-ink">{s.name}</p>
                            <p className="text-xs text-ink-faint">
                              {s.count || 0} entries · {formatCurrency(s.total || 0, s.baseCurrency || 'INR')}
                            </p>
                          </div>
                          {s.id === currentSheet.id && <Check className="w-4 h-4 text-brass flex-shrink-0" />}
                        </button>
                      ))}
                    </div>

                    <div style={{ borderTop: '1px solid var(--card-border)' }} className="mt-2 pt-2">
                      {newSheetMode ? (
                        <div className="px-1 py-1 space-y-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {SHEET_EMOJIS.map((em) => (
                              <button
                                key={em}
                                onClick={() => setNewSheetEmoji(em)}
                                className="w-7 h-7 rounded flex items-center justify-center text-sm transition-colors hover:bg-paper"
                                style={newSheetEmoji === em ? { backgroundColor: 'rgba(180,135,46,0.18)' } : undefined}
                              >
                                {em}
                              </button>
                            ))}
                          </div>
                          <input
                            autoFocus
                            type="text"
                            placeholder="Sheet name"
                            value={newSheetName}
                            maxLength={20}
                            onChange={(e) => setNewSheetName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') addSheet();
                            }}
                            className="w-full rounded border border-card focus:outline-none px-2.5 py-1.5 text-sm text-ink"
                            style={{ borderWidth: 1 }}
                          />
                          <select
                            value={newSheetCurrency}
                            onChange={(e) => setNewSheetCurrency(e.target.value)}
                            className="w-full rounded px-2.5 py-1.5 text-sm text-ink bg-card outline-none"
                            style={{ border: '1px solid var(--card-border)' }}
                          >
                            {CURRENCIES.map((c) => (
                              <option key={c.code} value={c.code}>
                                {c.code} — {c.name}
                              </option>
                            ))}
                          </select>
                          <div className="flex gap-1.5">
                            <button onClick={addSheet} className="flex-1 rounded btn-ink text-xs font-semibold py-1.5 transition-colors">
                              Create
                            </button>
                            <button
                              onClick={() => setNewSheetMode(false)}
                              className="px-3 rounded text-xs font-semibold py-1.5 transition-colors text-ink-soft hover:bg-paper"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 px-1">
                          <button
                            onClick={() => setNewSheetMode(true)}
                            className="flex-1 flex items-center justify-center gap-1.5 rounded border-2 border-dashed py-2 text-xs font-semibold transition-colors text-ink-faint hover:text-ink"
                            style={{ borderColor: 'var(--card-border)' }}
                          >
                            <FolderPlus className="w-3.5 h-3.5" /> New sheet
                          </button>
                          {sheetsIndex.length > 1 &&
                            (confirmDeleteSheet ? (
                              <div className="flex items-center gap-1">
                                <button aria-label="Confirm delete sheet" onClick={deleteCurrentSheet} className="p-2 rounded btn-red transition-colors">
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  aria-label="Cancel delete sheet"
                                  onClick={() => setConfirmDeleteSheet(false)}
                                  className="p-2 rounded text-ink-soft hover:bg-paper transition-colors"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ) : (
                              <button
                                aria-label="Delete current sheet"
                                onClick={() => setConfirmDeleteSheet(true)}
                                className="p-2 rounded text-ink-faint hover:text-red-ink hover:bg-paper transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            <button
              onClick={manualSave}
              disabled={saveStatus === 'saving'}
              className={`relative flex items-center gap-2 rounded-full ${saveStatus === 'error' ? 'btn-red' : 'btn-brass'} disabled:opacity-70 text-sm font-semibold px-4 py-2 transition-colors shadow-sm`}
            >
              {saveStatus === 'saving' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : saveStatus === 'saved' ? (
                <Check className="w-4 h-4" />
              ) : saveStatus === 'error' ? (
                <AlertTriangle className="w-4 h-4" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">
                {saveStatus === 'saving' ? 'Saving…' : saveStatus === 'saved' ? 'Saved' : saveStatus === 'error' ? 'Retry' : 'Save'}
              </span>
              {saveStatus === 'saved' && <span className="seal-ring" />}
            </button>
          </div>
        </div>
      </header>

      <main className="relative max-w-5xl mx-auto px-4 sm:px-6 py-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <StatCard
            icon={TrendingUp}
            label="Total spent"
            value={formatCurrency(animatedTotal, currentSheet.baseCurrency)}
            iconColor="#1B3A36"
            chipColor="rgba(180,135,46,0.22)"
            delay={0}
          />
          <StatCard
            icon={Calendar}
            label="This month"
            value={formatCurrency(monthTotal, currentSheet.baseCurrency)}
            iconColor="#5C7A74"
            chipColor="var(--paper)"
            delay={70}
          />
          <StatCard
            icon={Receipt}
            label="Transactions"
            value={String(currentSheet.expenses.length)}
            iconColor="#5C7A74"
            chipColor="var(--paper)"
            delay={140}
          />
          <StatCard
            icon={Trophy}
            label="Top category"
            value={topCategory ? topCategory.short : '—'}
            iconColor={topCategory ? topCategory.hex : '#5C7A74'}
            chipColor={topCategory ? topCategory.hex + '22' : 'var(--paper)'}
            delay={210}
          />
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2">
            <div className="bg-card border border-card rounded-md shadow-sm p-5 sm:p-6 lg:sticky lg:top-20">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-mono text-sm font-bold text-ink uppercase tracking-wide">{editingId ? 'Edit entry' : 'New entry'}</h2>
                {editingId && (
                  <button onClick={resetForm} className="text-xs text-ink-faint hover:text-ink flex items-center gap-1 transition-colors">
                    <X className="w-3.5 h-3.5" /> Cancel
                  </button>
                )}
              </div>

              <div className="mb-4">
                <label className="block text-xs font-semibold text-ink-soft mb-1.5 uppercase tracking-wide">Amount</label>
                <div
                  className={`flex items-center gap-2 rounded-md px-3 py-3 transition-colors ${amountError ? 'animate-shake' : ''}`}
                  style={{ border: `2px solid ${amountError ? 'var(--red-ink)' : 'var(--card-border)'}` }}
                >
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="bg-transparent font-mono font-bold text-ink text-sm outline-none flex-shrink-0 w-20"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                  <input
                    ref={amountInputRef}
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      setAmountError(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        submitExpense();
                      }
                    }}
                    className="flex-1 min-w-0 text-2xl font-mono font-bold text-ink outline-none bg-transparent text-right"
                  />
                </div>
                {previewBase !== null && (
                  <p className="text-xs text-ink-faint mt-1.5 font-mono">
                    ≈ {formatCurrency(previewBase, currentSheet.baseCurrency)}
                    {ratesStatus === 'fallback' ? ' · approx. rate' : ''}
                  </p>
                )}
              </div>

              <div className="mb-4">
                <label className="block text-xs font-semibold text-ink-soft mb-1.5 uppercase tracking-wide">Category</label>
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                  {CATEGORIES.map((cat) => {
                    const Icon = cat.icon;
                    const active = category === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setCategory(cat.id)}
                        className={`flex flex-col items-center gap-1 rounded-md py-2.5 px-1 transition-all ${active ? 'shadow-sm' : 'hover:bg-paper'}`}
                        style={
                          active
                            ? { backgroundColor: cat.hex + '1f', color: cat.hex, border: `2px solid ${cat.hex}`, transform: 'scale(1.04)' }
                            : { border: '2px solid transparent', color: 'var(--ink-faint)' }
                        }
                      >
                        <Icon className="w-5 h-5" />
                        <span className="text-xs font-medium leading-tight text-center truncate w-full">{cat.short}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-xs font-semibold text-ink-soft mb-1.5 uppercase tracking-wide">Note (optional)</label>
                <input
                  type="text"
                  placeholder="What was it for?"
                  value={note}
                  maxLength={80}
                  onChange={(e) => setNote(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      submitExpense();
                    }
                  }}
                  className="w-full rounded-md outline-none px-4 py-2.5 text-sm text-ink transition-colors"
                  style={{ border: '2px solid var(--card-border)' }}
                />
              </div>

              <div className="mb-5">
                <label className="block text-xs font-semibold text-ink-soft mb-1.5 uppercase tracking-wide">Date</label>
                <input
                  type="date"
                  value={date}
                  max={todayStr()}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-md outline-none px-4 py-2.5 text-sm text-ink transition-colors"
                  style={{ border: '2px solid var(--card-border)' }}
                />
              </div>

              <button
                type="button"
                onClick={submitExpense}
                className="w-full flex items-center justify-center gap-2 rounded-md btn-ink active:scale-95 font-semibold py-3 transition-all shadow-sm"
              >
                {editingId ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                {editingId ? 'Save changes' : 'Add expense'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-6">
            <div className="bg-card border border-card rounded-md shadow-sm p-5 sm:p-6">
              <h2 className="font-mono text-sm font-bold text-ink uppercase tracking-wide mb-4">Where it's going</h2>
              {categoryBreakdown.length === 0 ? (
                <div className="text-center py-8">
                  <PiggyBank className="w-8 h-8 text-ink-faint mx-auto mb-2" />
                  <p className="text-sm text-ink-faint">Add an expense to see the breakdown.</p>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-6 items-center">
                  <div className="relative">
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={categoryBreakdown}
                          dataKey="value"
                          nameKey="label"
                          innerRadius={58}
                          outerRadius={88}
                          paddingAngle={3}
                          strokeWidth={0}
                          animationDuration={600}
                        >
                          {categoryBreakdown.map((entry) => (
                            <Cell key={entry.id} fill={entry.hex} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value) => formatCurrency(value, currentSheet.baseCurrency)}
                          contentStyle={{ borderRadius: 6, border: '1px solid #DDE4D7', fontSize: 12 }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-xs text-ink-faint">Total</span>
                      <span className="text-base font-mono font-bold text-ink">{formatCurrency(total, currentSheet.baseCurrency)}</span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {categoryBreakdown.map((c) => {
                      const pct = total > 0 ? (c.value / total) * 100 : 0;
                      const Icon = c.icon;
                      return (
                        <div key={c.id} className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded flex items-center justify-center flex-shrink-0" style={{ backgroundColor: c.hex + '22', color: c.hex }}>
                            <Icon className="w-3.5 h-3.5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1 gap-2">
                              <span className="text-xs font-medium text-ink-soft truncate">{c.label}</span>
                              <span className="text-xs font-mono font-semibold text-ink flex-shrink-0">{formatCurrency(c.value, currentSheet.baseCurrency)}</span>
                            </div>
                            <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--paper)' }}>
                              <div className="h-full rounded-full transition-all duration-700 ease-out" style={{ width: `${pct}%`, backgroundColor: c.hex }} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-card border border-card rounded-md shadow-sm p-5 sm:p-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-mono text-sm font-bold text-ink uppercase tracking-wide">Recent activity</h2>
                <span className="text-xs text-ink-faint">{currentSheet.expenses.length} total</span>
              </div>
              {currentSheet.expenses.length === 0 ? (
                <div className="text-center py-10">
                  <Receipt className="w-8 h-8 text-ink-faint mx-auto mb-2" />
                  <p className="text-sm text-ink-faint">No entries yet. Add your first expense on the left.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {groupedExpenses.map(([dateStr, items]) => (
                    <div key={dateStr}>
                      <p className="text-xs font-semibold text-ink-faint uppercase tracking-wide mb-1.5 px-1">{formatDateLabel(dateStr)}</p>
                      <div className="space-y-1">
                        {items.map((exp) => (
                          <ExpenseRow
                            key={exp.id}
                            exp={exp}
                            baseCurrency={currentSheet.baseCurrency}
                            isFlash={flashId === exp.id}
                            isConfirmDelete={confirmDeleteId === exp.id}
                            onEdit={() => startEdit(exp)}
                            onDeleteClick={() => setConfirmDeleteId(exp.id)}
                            onConfirmDelete={() => deleteExpense(exp.id)}
                            onCancelDelete={() => setConfirmDeleteId(null)}
                          />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-ink text-white px-4 py-2.5 rounded-full shadow-xl text-sm font-medium animate-fade-in-up">
          {toast}
        </div>
      )}
    </div>
  );
}