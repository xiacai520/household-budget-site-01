// data.js — the Rivera household's seed figures: categories, monthly budgets,
// recurring bills, savings goals and three months of real transactions.
// Every number below is fixed seed data; nothing here is fetched or generated
// at random, so the first load always shows the same household picture.

export const HOUSEHOLD_NAME = 'The Rivera Household';
export const CURRENCY = 'USD';

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2f6b4f', icon: '⌂' },
  { id: 'food', label: 'Food & Groceries', color: '#c2703d', icon: '◉' },
  { id: 'transport', label: 'Transport', color: '#3d6ea5', icon: '➤' },
  { id: 'utilities', label: 'Utilities', color: '#7a5ea3', icon: '⚡' },
  { id: 'entertainment', label: 'Entertainment', color: '#b0486e', icon: '♪' },
  { id: 'health', label: 'Health', color: '#3d8f7a', icon: '+' },
  { id: 'shopping', label: 'Shopping', color: '#8a6d3b', icon: '▣' },
  { id: 'kids', label: 'Kids & School', color: '#4f7d8a', icon: '✎' },
  { id: 'other', label: 'Other', color: '#6b7280', icon: '•' },
];

export function categoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

// Monthly budget per category (November 2026 plan).
export const MONTHLY_BUDGETS = {
  housing: 1850, food: 820, transport: 420, utilities: 310,
  entertainment: 180, health: 240, shopping: 260, kids: 300, other: 120,
};

export const MONTHLY_INCOME_PLAN = 6800;

// Recurring bills: amount, day of month, category, autopay flag.
export const SEED_BILLS = [
  { id: 'bill-mortgage', name: 'Mortgage — First Community Bank', amount: 1640, day: 1, category: 'housing', autopay: true, note: 'Fixed 30-yr, 5.9%' },
  { id: 'bill-electric', name: 'City Power & Light', amount: 148, day: 8, category: 'utilities', autopay: true, note: 'Varies with season' },
  { id: 'bill-water', name: 'Water & Sewer — City Utilities', amount: 62, day: 10, category: 'utilities', autopay: true, note: '' },
  { id: 'bill-internet', name: 'Fiber Internet 500 Mbps', amount: 79, day: 12, category: 'utilities', autopay: true, note: 'Promo rate until Mar 2027' },
  { id: 'bill-phone', name: 'Mobile — 2 lines, Rivera family plan', amount: 96, day: 15, category: 'utilities', autopay: true, note: '' },
  { id: 'bill-insurance', name: 'Home + Auto Insurance', amount: 214, day: 18, category: 'housing', autopay: true, note: 'Bundled, paid monthly' },
  { id: 'bill-gym', name: 'Neighborhood Gym — family', amount: 54, day: 3, category: 'health', autopay: true, note: '' },
  { id: 'bill-streaming', name: 'Streaming bundle (2 services)', amount: 27, day: 21, category: 'entertainment', autopay: true, note: 'Review in January' },
  { id: 'bill-piano', name: 'Piano lessons — Sofia', amount: 160, day: 5, category: 'kids', autopay: false, note: 'Pay by check to Ms. Alvarez' },
  { id: 'bill-car', name: 'Car payment — 2023 SUV', amount: 385, day: 25, category: 'transport', autopay: true, note: '14 payments left' },
];

// Savings goals with current saved amounts.
export const SEED_GOALS = [
  { id: 'goal-emergency', name: 'Emergency fund', target: 12000, saved: 8450, note: '6 months of essentials — the safety net first.' },
  { id: 'goal-vacation', name: 'Summer road trip — Oregon coast', target: 2600, saved: 1475, note: 'Gas, motels, food for 10 days in July.' },
  { id: 'goal-roof', name: 'New roof fund', target: 9000, saved: 2310, note: 'Quotes came in at $8,400–$9,600. Aim for spring.' },
  { id: 'goal-college', name: "Sofia's college fund", target: 20000, saved: 5230, note: '$150 a month, plus birthday money from grandparents.' },
];

// Income vs expenses history for the 6-month trend chart (fixed figures).
export const MONTHLY_HISTORY = [
  { month: '2026-06', income: 6800, expenses: 4712 },
  { month: '2026-07', income: 6800, expenses: 5128 },
  { month: '2026-08', income: 7050, expenses: 5390 },
  { month: '2026-09', income: 6800, expenses: 4655 },
  { month: '2026-10', income: 6800, expenses: 4883 },
  { month: '2026-11', income: 6800, expenses: 4026 },
];

// Transactions: id, date, description, category, amount (positive = income,
// negative = spending), and a short note. November is the live month.
export const SEED_TRANSACTIONS = [
  // ---- November 2026 ----
  { id: 't-nov-01', date: '2026-11-01', description: 'Paycheck — Mara Rivera (City Schools)', category: 'other', amount: 3400, note: 'Direct deposit' },
  { id: 't-nov-02', date: '2026-11-01', description: 'Mortgage — First Community Bank', category: 'housing', amount: -1640, note: 'Autopay' },
  { id: 't-nov-03', date: '2026-11-02', description: 'GreenMart weekly shop', category: 'food', amount: -186.42, note: 'Groceries + cleaning' },
  { id: 't-nov-04', date: '2026-11-03', description: 'Neighborhood Gym — family', category: 'health', amount: -54, note: 'Autopay' },
  { id: 't-nov-05', date: '2026-11-04', description: 'Shell — fuel, SUV', category: 'transport', amount: -52.3, note: '38 litres' },
  { id: 't-nov-06', date: '2026-11-05', description: 'Piano lessons — Sofia', category: 'kids', amount: -160, note: 'Ms. Alvarez' },
  { id: 't-nov-07', date: '2026-11-06', description: 'Farmers market — Saturday', category: 'food', amount: -48.9, note: 'Vegetables, eggs, bread' },
  { id: 't-nov-08', date: '2026-11-08', description: 'City Power & Light', category: 'utilities', amount: -148, note: 'October usage' },
  { id: 't-nov-09', date: '2026-11-09', description: 'GreenMart weekly shop', category: 'food', amount: -172.15, note: '' },
  { id: 't-nov-10', date: '2026-11-10', description: 'Water & Sewer', category: 'utilities', amount: -62, note: 'Autopay' },
  { id: 't-nov-11', date: '2026-11-11', description: 'Kids haircuts — both', category: 'kids', amount: -46, note: 'Clip Joint' },
  { id: 't-nov-12', date: '2026-11-12', description: 'Fiber Internet 500 Mbps', category: 'utilities', amount: -79, note: 'Autopay' },
  { id: 't-nov-13', date: '2026-11-13', description: 'Movie night — family of four', category: 'entertainment', amount: -58, note: 'Tickets + popcorn' },
  { id: 't-nov-14', date: '2026-11-14', description: 'Pharmacy — prescriptions', category: 'health', amount: -32.5, note: 'Luis inhaler refill' },
  { id: 't-nov-15', date: '2026-11-15', description: 'Paycheck — Luis Rivera (Transit Co.)', category: 'other', amount: 3400, note: 'Direct deposit' },
  { id: 't-nov-16', date: '2026-11-15', description: 'Mobile — family plan', category: 'utilities', amount: -96, note: 'Autopay' },
  { id: 't-nov-17', date: '2026-11-16', description: 'GreenMart weekly shop', category: 'food', amount: -198.6, note: 'Thanksgiving prep started' },
  { id: 't-nov-18', date: '2026-11-17', description: 'Bus passes — Sofia & Mateo', category: 'transport', amount: -64, note: 'Monthly student passes' },
  { id: 't-nov-19', date: '2026-11-18', description: 'Home + Auto Insurance', category: 'housing', amount: -214, note: 'Bundled monthly' },
  { id: 't-nov-20', date: '2026-11-19', description: 'Dentist — Sofia checkup', category: 'health', amount: -85, note: 'Copay' },
  { id: 't-nov-21', date: '2026-11-20', description: 'Thanksgiving turkey + sides', category: 'food', amount: -94.75, note: 'GreenMart' },
  { id: 't-nov-22', date: '2026-11-21', description: 'Streaming bundle', category: 'entertainment', amount: -27, note: 'Autopay' },
  { id: 't-nov-23', date: '2026-11-22', description: 'Winter coats — Mateo', category: 'shopping', amount: -89.99, note: 'Outlet sale' },
  { id: 't-nov-24', date: '2026-11-23', description: 'GreenMart weekly shop', category: 'food', amount: -164.3, note: '' },
  { id: 't-nov-25', date: '2026-11-24', description: 'Shell — fuel, SUV', category: 'transport', amount: -47.8, note: '' },
  { id: 't-nov-26', date: '2026-11-25', description: 'Car payment — 2023 SUV', category: 'transport', amount: -385, note: 'Autopay, 14 left' },
  { id: 't-nov-27', date: '2026-11-26', description: 'Thanksgiving dinner — hosting', category: 'food', amount: -112.4, note: 'Extra guests, 8 people' },
  // ---- October 2026 ----
  { id: 't-oct-01', date: '2026-10-01', description: 'Paycheck — Mara Rivera', category: 'other', amount: 3400, note: '' },
  { id: 't-oct-02', date: '2026-10-01', description: 'Mortgage — First Community Bank', category: 'housing', amount: -1640, note: '' },
  { id: 't-oct-03', date: '2026-10-03', description: 'GreenMart weekly shop', category: 'food', amount: -178.2, note: '' },
  { id: 't-oct-04', date: '2026-10-05', description: 'Piano lessons — Sofia', category: 'kids', amount: -160, note: '' },
  { id: 't-oct-05', date: '2026-10-07', description: 'School supplies — fall term', category: 'kids', amount: -132.5, note: 'Notebooks, backpack' },
  { id: 't-oct-06', date: '2026-10-08', description: 'City Power & Light', category: 'utilities', amount: -161, note: '' },
  { id: 't-oct-07', date: '2026-10-10', description: 'GreenMart weekly shop', category: 'food', amount: -191.45, note: '' },
  { id: 't-oct-08', date: '2026-10-12', description: 'Fiber Internet', category: 'utilities', amount: -79, note: '' },
  { id: 't-oct-09', date: '2026-10-14', description: 'Halloween costumes — kids', category: 'shopping', amount: -76.4, note: '' },
  { id: 't-oct-10', date: '2026-10-15', description: 'Paycheck — Luis Rivera', category: 'other', amount: 3400, note: '' },
  { id: 't-oct-11', date: '2026-10-15', description: 'Mobile — family plan', category: 'utilities', amount: -96, note: '' },
  { id: 't-oct-12', date: '2026-10-17', description: 'GreenMart weekly shop', category: 'food', amount: -184.9, note: '' },
  { id: 't-oct-13', date: '2026-10-18', description: 'Home + Auto Insurance', category: 'housing', amount: -214, note: '' },
  { id: 't-oct-14', date: '2026-10-20', description: 'Concert tickets — Mara & Luis', category: 'entertainment', amount: -120, note: 'Date night' },
  { id: 't-oct-15', date: '2026-10-22', description: 'Pharmacy + flu shots', category: 'health', amount: -68, note: '' },
  { id: 't-oct-16', date: '2026-10-24', description: 'GreenMart weekly shop', category: 'food', amount: -169.75, note: '' },
  { id: 't-oct-17', date: '2026-10-25', description: 'Car payment — 2023 SUV', category: 'transport', amount: -385, note: '' },
  { id: 't-oct-18', date: '2026-10-27', description: 'Fuel + car wash', category: 'transport', amount: -61.2, note: '' },
  { id: 't-oct-19', date: '2026-10-29', description: 'Pumpkin patch + hayride', category: 'entertainment', amount: -42, note: 'Family outing' },
  { id: 't-oct-20', date: '2026-10-31', description: 'GreenMart weekly shop', category: 'food', amount: -152.3, note: '' },
  // ---- September 2026 ----
  { id: 't-sep-01', date: '2026-09-01', description: 'Paycheck — Mara Rivera', category: 'other', amount: 3400, note: '' },
  { id: 't-sep-02', date: '2026-09-01', description: 'Mortgage — First Community Bank', category: 'housing', amount: -1640, note: '' },
  { id: 't-sep-03', date: '2026-09-05', description: 'GreenMart weekly shop', category: 'food', amount: -176.8, note: '' },
  { id: 't-sep-04', date: '2026-09-08', description: 'City Power & Light', category: 'utilities', amount: -174, note: 'Summer AC' },
  { id: 't-sep-05', date: '2026-09-10', description: 'Back-to-school clothes', category: 'shopping', amount: -214.6, note: 'Both kids' },
  { id: 't-sep-06', date: '2026-09-12', description: 'GreenMart weekly shop', category: 'food', amount: -183.25, note: '' },
  { id: 't-sep-07', date: '2026-09-15', description: 'Paycheck — Luis Rivera', category: 'other', amount: 3400, note: '' },
  { id: 't-sep-08', date: '2026-09-15', description: 'Mobile — family plan', category: 'utilities', amount: -96, note: '' },
  { id: 't-sep-09', date: '2026-09-18', description: 'Home + Auto Insurance', category: 'housing', amount: -214, note: '' },
  { id: 't-sep-10', date: '2026-09-19', description: 'GreenMart weekly shop', category: 'food', amount: -171.4, note: '' },
  { id: 't-sep-11', date: '2026-09-21', description: 'Soccer fees — Mateo', category: 'kids', amount: -110, note: 'Fall season' },
  { id: 't-sep-12', date: '2026-09-25', description: 'Car payment — 2023 SUV', category: 'transport', amount: -385, note: '' },
  { id: 't-sep-13', date: '2026-09-26', description: 'GreenMart weekly shop', category: 'food', amount: -168.9, note: '' },
  { id: 't-sep-14', date: '2026-09-28', description: 'Dentist — Luis', category: 'health', amount: -120, note: 'Copay + cleaning' },
];

// Which bills are already paid in the live month (by bill id).
export const SEED_PAID_BILLS_NOV = [
  'bill-mortgage', 'bill-electric', 'bill-water', 'bill-internet',
  'bill-phone', 'bill-insurance', 'bill-gym', 'bill-streaming', 'bill-piano',
];
