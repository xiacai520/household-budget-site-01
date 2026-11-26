// main.js — router and controls: mounts the current page, keeps the nav in
// sync, and handles every button and form on the site. All state changes go
// through state.js and are saved to localStorage before re-rendering.

import {
  loadState, saveState, resetState, shiftMonth, monthLabel,
} from './state.js';
import {
  renderDashboard, renderTransactions, renderBudgets,
  renderBills, renderGoals, renderReports,
} from './views.js';

const ROUTES = {
  '': { render: renderDashboard, label: 'Dashboard' },
  transactions: { render: renderTransactions, label: 'Transactions' },
  budgets: { render: renderBudgets, label: 'Budgets' },
  bills: { render: renderBills, label: 'Bills' },
  goals: { render: renderGoals, label: 'Goals' },
  reports: { render: renderReports, label: 'Reports' },
};

const state = loadState();
state.filter = { q: '', category: 'all' };
state.editingId = null;

const viewEl = document.getElementById('view');
const navEl = document.getElementById('main-nav');

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  return ROUTES[hash] ? hash : '';
}

function render() {
  const route = currentRoute();
  const page = ROUTES[route];
  viewEl.innerHTML = page.render(state, state.filter);
  document.title = `${page.label} — Hearth & Ledger`;
  navEl.querySelectorAll('a').forEach((a) => {
    const isCurrent = a.getAttribute('href') === `#/${route}`;
    a.classList.toggle('active', isCurrent);
    if (isCurrent) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  const monthName = document.getElementById('current-month');
  if (monthName) monthName.textContent = monthLabel(state.month);
  window.scrollTo(0, 0);
}

function rerenderAndSave() {
  saveState(state);
  render();
}

function nextTxId() {
  const n = state.transactions.length + 1;
  return `t-user-${Date.now().toString(36)}-${n}`;
}

function handleTxSubmit(form) {
  const data = new FormData(form);
  const date = String(data.get('date') || '').slice(0, 10);
  const description = String(data.get('description') || '').trim();
  const category = String(data.get('category') || 'other');
  const amount = Math.abs(parseFloat(String(data.get('amount') || '0')));
  const kind = String(data.get('kind') || 'expense');
  const note = String(data.get('note') || '').trim();
  const msg = document.getElementById('tx-form-msg');
  if (!date || !description || !Number.isFinite(amount) || amount <= 0) {
    if (msg) msg.textContent = 'Please fill in a date, a description and an amount over $0.';
    return;
  }
  const signed = kind === 'income' ? amount : -amount;
  const editingId = form.dataset.editing;
  if (editingId) {
    const tx = state.transactions.find((t) => t.id === editingId);
    if (tx) Object.assign(tx, { date, description, category, amount: signed, note });
    state.editingId = null;
    if (msg) msg.textContent = 'Transaction updated.';
  } else {
    state.transactions.push({ id: nextTxId(), date, description, category, amount: signed, note });
    if (msg) msg.textContent = `Added “${description}” — ${kind === 'income' ? '+' : '−'}$${amount.toFixed(2)}.`;
  }
  rerenderAndSave();
  const fresh = document.getElementById('tx-form-msg');
  if (fresh && msg) fresh.textContent = msg.textContent;
}

function handleBudgetSubmit(form) {
  const category = form.dataset.category;
  const value = parseFloat(String(new FormData(form).get('budget') || '0'));
  if (category && Number.isFinite(value) && value >= 0) {
    state.budgets[category] = Math.round(value);
    rerenderAndSave();
  }
}

function handleGoalSubmit(form) {
  const goal = state.goals.find((g) => g.id === form.dataset.goal);
  const amount = parseFloat(String(new FormData(form).get('amount') || '0'));
  if (goal && Number.isFinite(amount) && amount > 0) {
    goal.saved = Math.round((goal.saved + amount) * 100) / 100;
    rerenderAndSave();
  }
}

document.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'prev-month') {
    state.month = shiftMonth(state.month, -1);
    state.editingId = null;
    rerenderAndSave();
  } else if (action === 'next-month') {
    state.month = shiftMonth(state.month, 1);
    state.editingId = null;
    rerenderAndSave();
  } else if (action === 'edit-tx') {
    state.editingId = el.dataset.id;
    render();
    const form = document.getElementById('tx-form');
    if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } else if (action === 'cancel-edit') {
    state.editingId = null;
    render();
  } else if (action === 'delete-tx') {
    const tx = state.transactions.find((t) => t.id === el.dataset.id);
    if (tx && window.confirm(`Delete “${tx.description}”?`)) {
      state.transactions = state.transactions.filter((t) => t.id !== tx.id);
      if (state.editingId === tx.id) state.editingId = null;
      rerenderAndSave();
    }
  } else if (action === 'clear-filter') {
    state.filter = { q: '', category: 'all' };
    render();
  } else if (action === 'reset-demo') {
    if (window.confirm('Reset all data back to the Rivera household seed figures?')) {
      const fresh = resetState();
      Object.assign(state, fresh, { filter: { q: '', category: 'all' }, editingId: null });
      state.month = fresh.month;
      rerenderAndSave();
    }
  }
});

document.addEventListener('change', (event) => {
  const el = event.target.closest('[data-action="toggle-bill"]');
  if (!el) return;
  const ym = state.month;
  const paid = state.paidBills[ym] || [];
  if (el.checked) {
    if (!paid.includes(el.dataset.id)) paid.push(el.dataset.id);
  } else {
    state.paidBills[ym] = paid.filter((id) => id !== el.dataset.id);
    render();
    return;
  }
  state.paidBills[ym] = paid;
  rerenderAndSave();
});

document.addEventListener('submit', (event) => {
  const form = event.target;
  event.preventDefault();
  if (form.id === 'tx-form') handleTxSubmit(form);
  else if (form.id === 'tx-filter') {
    const data = new FormData(form);
    state.filter = {
      q: String(data.get('q') || ''),
      category: String(data.get('category') || 'all'),
    };
    render();
  } else if (form.classList.contains('budget-edit')) handleBudgetSubmit(form);
  else if (form.classList.contains('goal-add')) handleGoalSubmit(form);
});

window.addEventListener('hashchange', render);

render();
