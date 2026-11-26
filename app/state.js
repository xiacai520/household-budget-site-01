// state.js — the household ledger store: loads the seed data on first run,
// keeps every change in localStorage, and answers every figure the views need.
// No network calls anywhere; the whole ledger lives in the browser.

import {
  CATEGORIES, MONTHLY_BUDGETS, MONTHLY_INCOME_PLAN, SEED_BILLS,
  SEED_GOALS, SEED_TRANSACTIONS, SEED_PAID_BILLS_NOV, MONTHLY_HISTORY,
  categoryById,
} from './data.js';

export const STORAGE_KEY = 'hearth-ledger-v1';
export const CURRENT_MONTH = '2026-11';

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function monthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

export function shortMonthLabel(ym) {
  const [y, m] = ym.split('-').map(Number);
  return `${MONTH_NAMES[m - 1].slice(0, 3)} ${String(y).slice(2)}`;
}

export function shiftMonth(ym, delta) {
  let [y, m] = ym.split('-').map(Number);
  m += delta;
  while (m < 1) { m += 12; y -= 1; }
  while (m > 12) { m -= 12; y += 1; }
  return `${y}-${String(m).padStart(2, '0')}`;
}

export function monthOf(dateStr) {
  return dateStr.slice(0, 7);
}

export function money(n) {
  const sign = n < 0 ? '−' : '';
  return `${sign}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function moneyShort(n) {
  return `$${Math.round(Math.abs(n)).toLocaleString('en-US')}`;
}

export function pct(n) {
  return `${Math.round(n * 100)}%`;
}

function freshState() {
  return {
    month: CURRENT_MONTH,
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...MONTHLY_BUDGETS },
    incomePlan: MONTHLY_INCOME_PLAN,
    bills: SEED_BILLS.map((b) => ({ ...b })),
    paidBills: { '2026-11': [...SEED_PAID_BILLS_NOV] },
    goals: SEED_GOALS.map((g) => ({ ...g })),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !parsed.budgets) return freshState();
    return { ...freshState(), ...parsed };
  } catch {
    return freshState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  return freshState();
}

// ---- Ledger calculations ----

export function monthTransactions(state, ym) {
  return state.transactions
    .filter((t) => monthOf(t.date) === ym)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export function monthIncome(state, ym) {
  return monthTransactions(state, ym)
    .filter((t) => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);
}

export function monthExpenses(state, ym) {
  return monthTransactions(state, ym)
    .filter((t) => t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
}

export function spendingByCategory(state, ym) {
  const totals = {};
  for (const c of CATEGORIES) totals[c.id] = 0;
  for (const t of monthTransactions(state, ym)) {
    if (t.amount < 0) totals[t.category] = (totals[t.category] || 0) + Math.abs(t.amount);
  }
  return CATEGORIES.map((c) => ({
    ...c, spent: totals[c.id] || 0, budget: state.budgets[c.id] || 0,
  })).sort((a, b) => b.spent - a.spent);
}

export function totalBudget(state) {
  return Object.values(state.budgets).reduce((s, v) => s + v, 0);
}

export function monthSummary(state, ym) {
  const income = monthIncome(state, ym);
  const expenses = monthExpenses(state, ym);
  const saved = income - expenses;
  const rate = income > 0 ? saved / income : 0;
  const budget = totalBudget(state);
  return { income, expenses, saved, rate, budget, remaining: budget - expenses };
}

export function billsForMonth(state, ym) {
  const paid = new Set(state.paidBills[ym] || []);
  return state.bills.map((b) => ({ ...b, paid: paid.has(b.id) }));
}

export function billsTotals(state, ym) {
  const bills = billsForMonth(state, ym);
  const total = bills.reduce((s, b) => s + b.amount, 0);
  const paidTotal = bills.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const upcoming = bills.filter((b) => !b.paid);
  const nextDue = upcoming.length
    ? upcoming.reduce((a, b) => (b.day < a.day ? b : a))
    : null;
  return { total, paidTotal, remaining: total - paidTotal, count: bills.length, paidCount: bills.length - upcoming.length, nextDue };
}

export function goalsTotals(state) {
  const saved = state.goals.reduce((s, g) => s + g.saved, 0);
  const target = state.goals.reduce((s, g) => s + g.target, 0);
  return { saved, target, rate: target > 0 ? saved / target : 0 };
}

// Monthly history, recomputed from real transactions where the month has them.
export function historySeries(state) {
  return MONTHLY_HISTORY.map((h) => {
    const txs = state.transactions.filter((t) => monthOf(t.date) === h.month);
    if (txs.length === 0) return h;
    return {
      month: h.month,
      income: monthIncome(state, h.month) || h.income,
      expenses: monthExpenses(state, h.month) || h.expenses,
    };
  });
}

export function monthInsights(state, ym) {
  const s = monthSummary(state, ym);
  const byCat = spendingByCategory(state, ym);
  const top = byCat[0];
  const over = byCat.filter((c) => c.spent > c.budget);
  const under = byCat.filter((c) => c.spent < c.budget * 0.6 && c.budget > 0);
  const insights = [];
  if (top) {
    insights.push({
      title: `Biggest spend: ${top.label}`,
      text: `${money(top.spent)} so far — ${pct(top.spent / Math.max(s.expenses, 1))} of all spending. ${top.spent > top.budget ? `That is ${money(top.spent - top.budget)} over its ${money(top.budget)} budget.` : `Still ${money(top.budget - top.spent)} inside its ${money(top.budget)} budget.`}`,
    });
  }
  if (over.length) {
    insights.push({
      title: `${over.length} categor${over.length === 1 ? 'y' : 'ies'} over budget`,
      text: `${over.map((c) => `${c.label} (+${money(c.spent - c.budget)})`).join(', ')}. Move money from a quiet category or trim next week.`,
    });
  } else {
    insights.push({
      title: 'Every category is inside budget',
      text: `Nothing is over its monthly limit. The tightest is ${byCat.filter((c) => c.budget > 0).sort((a, b) => (b.spent / b.budget) - (a.spent / a.budget))[0].label}.`,
    });
  }
  if (under.length) {
    insights.push({
      title: `Room to move: ${under.map((c) => c.label).join(', ')}`,
      text: `These are well under budget. Shifting ${money(under.reduce((sum, c) => sum + (c.budget - c.spent), 0))} to savings or an over-budget category costs nothing.`,
    });
  }
  insights.push({
    title: s.rate >= 0.2 ? 'Savings rate is healthy' : 'Savings rate needs attention',
    text: `You kept ${pct(s.rate)} of income this month (${money(s.saved)}). The household target is 20% — ${s.rate >= 0.2 ? 'you are beating it.' : `about ${money(s.income * 0.2 - s.saved)} short of it.`}`,
  });
  return insights;
}

export { categoryById, CATEGORIES };
