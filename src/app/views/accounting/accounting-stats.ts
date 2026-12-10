import {
  AccountType,
  CashFlowClassification,
  IAccount,
  IAccountMonthlyBalance,
  IAccountMovement,
} from './accounts/account';
import { IJournalEntry, isJournalEntryLocked } from './journals/journal-entry';

export interface NamedValue {
  label: string;
  value: number;
}

export interface AccountingSnapshot {
  hasAccounts: boolean;
  cash: number;
  receivables: number;
  payables: number;
  equity: number;
  result: number;
  balanceBars: NamedValue[];
  incomeBars: NamedValue[];
  topAccounts: NamedValue[];
  cashFlow: NamedValue[];
  currencies: NamedValue[];
}

export interface JournalSnapshot {
  total: number;
  actual: number;
  deferred: number;
  locked: number;
  unbalanced: number;
  byMonth: NamedValue[];
}

export interface DashboardView {
  accounts: AccountingSnapshot;
  journals: JournalSnapshot;
}

export interface AccountYearStats {
  year: number;
  debits: number;
  credits: number;
  balance: number;
  labels: string[];
  debitValues: number[];
  creditValues: number[];
  balanceValues: number[];
}

export const ACCOUNTING_COLORS = {
  asset: '#c5b4e3',
  liability: '#f0c4d0',
  equity: '#a9c7e8',
  income: '#b7dcc4',
  otherIncome: '#d4e8c8',
  cogs: '#f6d2a8',
  expense: '#f3c0b0',
  otherExpense: '#e8c4b8',
  debit: '#c5b4e3',
  credit: '#f0c4d0',
  balance: '#8fb4d9',
  journal: '#c5b4e3',
  cashFlow: ['#a9c7e8', '#c5b4e3', '#f6d2a8'],
};

const ASSET_TYPES = new Set<AccountType>([
  'Bank',
  'AccountsReceivable',
  'OtherCurrentAsset',
  'FixedAsset',
  'OtherAsset',
]);

const LIABILITY_TYPES = new Set<AccountType>([
  'AccountsPayable',
  'CreditCard',
  'OtherCurrentLiability',
  'LongTermLiability',
]);

const MONTHS = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

const CASH_FLOW_LABELS: Record<string, string> = {
  Operating: 'operación',
  Investing: 'inversión',
  Financing: 'financiamiento',
};

export function buildDashboard(
  accounts: IAccount[] | null | undefined,
  journals: IJournalEntry[] | null | undefined
): DashboardView {
  const open = (journals ?? []).filter((entry) => !Number(entry.fiscalPeriod));
  return {
    accounts: buildAccountingSnapshot(accounts ?? []),
    journals: buildJournalSnapshot(open),
  };
}

export function fiscalYears(rows: IAccountMonthlyBalance[]): number[] {
  return [...new Set(rows.map((row) => Number(row.fiscalYear) || 0))]
    .filter((year) => year > 0)
    .sort((a, b) => b - a);
}

export function accountYearStats(
  rows: IAccountMonthlyBalance[],
  year: number
): AccountYearStats {
  const months = rows
    .filter((row) => row.fiscalYear === year)
    .sort((a, b) => a.monthNumber - b.monthNumber);
  let debits = 0;
  let credits = 0;
  for (const row of months) {
    debits += Number(row.debits) || 0;
    credits += Number(row.credits) || 0;
  }
  const last = months[months.length - 1];
  return {
    year,
    debits: round2(debits),
    credits: round2(credits),
    balance: round2(Number(last?.balance) || 0),
    labels: months.map((row) => shortMonth(row.monthName, row.monthNumber)),
    debitValues: months.map((row) => Number(row.debits) || 0),
    creditValues: months.map((row) => Number(row.credits) || 0),
    balanceValues: months.map((row) => Number(row.balance) || 0),
  };
}

export function movementsToMonthlyBalances(
  movements: IAccountMovement[] | null | undefined
): IAccountMonthlyBalance[] {
  const buckets = new Map<
    string,
    { year: number; month: number; debits: number; credits: number }
  >();

  for (const movement of movements ?? []) {
    const date = asDate(movement.movementDate);
    if (!date) {
      continue;
    }
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const key = `${year}-${month}`;
    const bucket = buckets.get(key) ?? { year, month, debits: 0, credits: 0 };
    const amount = Math.abs(Number(movement.amount) || 0);
    const isCredit =
      movement.movementType === false ||
      (movement.movementType == null && Number(movement.amount) < 0);
    if (isCredit) {
      bucket.credits += amount;
    } else {
      bucket.debits += amount;
    }
    buckets.set(key, bucket);
  }

  const rows = [...buckets.values()].sort(
    (a, b) => a.year - b.year || a.month - b.month
  );
  let running = 0;
  let year = 0;
  return rows.map((row) => {
    if (row.year !== year) {
      running = 0;
      year = row.year;
    }
    running += row.debits - row.credits;
    return {
      monthNumber: row.month,
      monthName: MONTHS[row.month - 1] ?? String(row.month),
      fiscalYear: row.year,
      debits: round2(row.debits),
      credits: round2(row.credits),
      balance: round2(running),
    };
  });
}

function buildAccountingSnapshot(accounts: IAccount[]): AccountingSnapshot {
  const leaves = detailAccounts(accounts);
  const income = sumType(leaves, 'Income');
  const otherIncome = sumType(leaves, 'OtherIncome');
  const cogs = sumType(leaves, 'CostOfGoodsSold');
  const expense = sumType(leaves, 'Expense');
  const otherExpense = sumType(leaves, 'OtherExpense');
  const assets = sumTypes(leaves, ASSET_TYPES);
  const liabilities = sumTypes(leaves, LIABILITY_TYPES);
  const equity = sumType(leaves, 'Equity');

  return {
    hasAccounts: leaves.length > 0,
    cash: round2(sumWhere(leaves, isCash)),
    receivables: round2(sumWhere(leaves, isReceivable)),
    payables: round2(sumWhere(leaves, isPayable)),
    equity,
    result: round2(income + otherIncome - cogs - expense - otherExpense),
    balanceBars: [
      { label: 'activo', value: assets },
      { label: 'pasivo', value: liabilities },
      { label: 'patrimonio', value: equity },
    ],
    incomeBars: [
      { label: 'ingresos', value: income },
      { label: 'otros ingresos', value: otherIncome },
      { label: 'costo de ventas', value: cogs },
      { label: 'gastos', value: expense },
      { label: 'otros gastos', value: otherExpense },
    ],
    topAccounts: topAccounts(leaves),
    cashFlow: cashFlowBars(leaves),
    currencies: currencyBars(leaves),
  };
}

function buildJournalSnapshot(journals: IJournalEntry[]): JournalSnapshot {
  const open = journals.filter((entry) => !Number(entry.fiscalPeriod));
  let actual = 0;
  let deferred = 0;
  let locked = 0;
  let unbalanced = 0;
  const counts = new Map<string, number>();

  for (const entry of open) {
    if (entry.actual) {
      actual += 1;
    } else {
      deferred += 1;
    }
    if (isJournalEntryLocked(entry)) {
      locked += 1;
    }
    if (isUnbalanced(entry)) {
      unbalanced += 1;
    }
    const date = asDate(entry.journalEntryDate);
    if (!date) {
      continue;
    }
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  const keys = [...counts.keys()].sort().slice(-12);
  const multiYear =
    new Set(keys.map((key) => key.split('-')[0])).size > 1;

  return {
    total: open.length,
    actual,
    deferred,
    locked,
    unbalanced,
    byMonth: keys.map((key) => {
      const [yearText, monthText] = key.split('-');
      const month = Number(monthText);
      const label = multiYear
        ? `${MONTHS[month]} ${yearText.slice(2)}`
        : MONTHS[month];
      return { label, value: counts.get(key) ?? 0 };
    }),
  };
}

function detailAccounts(accounts: IAccount[]): IAccount[] {
  const parentIds = new Set<number>();
  for (const account of accounts) {
    const parentId = Number(account.parentId) || 0;
    if (parentId > 0) {
      parentIds.add(parentId);
    }
  }
  return accounts.filter((account) => {
    if (parentIds.has(account.accountId)) {
      return false;
    }
    return account.accountType !== 'NonPosting';
  });
}

function storedBalance(account: IAccount): number {
  if (account.balance !== null && account.balance !== undefined) {
    const balance = Number(account.balance);
    if (Number.isFinite(balance)) {
      return balance;
    }
  }
  const total = Number(account.totalBalance);
  return Number.isFinite(total) ? total : 0;
}

function sumType(accounts: IAccount[], type: AccountType): number {
  return round2(sumWhere(accounts, (account) => account.accountType === type));
}

function sumTypes(accounts: IAccount[], types: Set<AccountType>): number {
  return round2(
    sumWhere(
      accounts,
      (account) => !!account.accountType && types.has(account.accountType)
    )
  );
}

function sumWhere(
  accounts: IAccount[],
  predicate: (account: IAccount) => boolean
): number {
  let total = 0;
  for (const account of accounts) {
    if (predicate(account)) {
      total += storedBalance(account);
    }
  }
  return total;
}

function isCash(account: IAccount): boolean {
  return (
    account.accountType === 'Bank' ||
    account.specialAccountType === 'PettyCash' ||
    account.specialAccountType === 'UndepositedFunds'
  );
}

function isReceivable(account: IAccount): boolean {
  return (
    account.accountType === 'AccountsReceivable' ||
    account.specialAccountType === 'AccountsReceivable'
  );
}

function isPayable(account: IAccount): boolean {
  return (
    account.accountType === 'AccountsPayable' ||
    account.specialAccountType === 'AccountsPayable'
  );
}

function topAccounts(accounts: IAccount[]): NamedValue[] {
  return accounts
    .map((account) => ({
      label: [account.code, account.name].filter((part) => !!part?.trim()).join(' '),
      value: round2(storedBalance(account)),
    }))
    .filter((row) => row.label && row.value !== 0)
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
    .slice(0, 8);
}

function cashFlowBars(accounts: IAccount[]): NamedValue[] {
  const kinds: CashFlowClassification[] = ['Operating', 'Investing', 'Financing'];
  const bars = kinds.map((kind) => ({
    label: CASH_FLOW_LABELS[kind],
    value: round2(
      sumWhere(accounts, (account) => account.cashFlowClassification === kind)
    ),
  }));
  return bars.some((bar) => bar.value !== 0) ? bars : [];
}

function currencyBars(accounts: IAccount[]): NamedValue[] {
  const totals = new Map<string, number>();
  for (const account of accounts) {
    const label = (account.currencyFullName ?? '').trim();
    if (!label) {
      continue;
    }
    totals.set(label, (totals.get(label) ?? 0) + Math.abs(storedBalance(account)));
  }
  const bars = [...totals.entries()]
    .filter(([, value]) => value !== 0)
    .map(([label, value]) => ({ label, value: round2(value) }));
  return bars.length > 1 ? bars : [];
}

function isUnbalanced(entry: IJournalEntry): boolean {
  const debits = Math.abs(Number(entry.debits) || 0);
  const credits = Math.abs(Number(entry.credits) || 0);
  if (debits === 0 && credits === 0) {
    return false;
  }
  return Math.abs(debits - credits) > 0.009;
}

function asDate(value: Date | string | null | undefined): Date | null {
  if (!value) {
    return null;
  }
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function shortMonth(name: string, monthNumber: number): string {
  const text = (name ?? '').trim();
  if (text.length > 0 && text.length <= 4) {
    return text.toLowerCase();
  }
  if (text.length > 4) {
    return text.slice(0, 3).toLowerCase();
  }
  const index = monthNumber - 1;
  return MONTHS[index] ?? String(monthNumber);
}

function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function valuesOf(rows: NamedValue[]): number[] {
  return rows.map((row) => row.value);
}

export function labelsOf(rows: NamedValue[]): string[] {
  return rows.map((row) => row.label);
}
