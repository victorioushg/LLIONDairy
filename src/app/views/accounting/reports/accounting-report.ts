import { ColumnModel } from '@syncfusion/ej2-grids';
import { AccountType, IAccount } from '@views/accounting/accounts/account';
import {
  IJournalEntry,
  IJournalEntryLine,
} from '@views/accounting/journals/journal-entry';

export type ReportFilterKind =
  | 'dateFrom'
  | 'dateTo'
  | 'codeFrom'
  | 'codeTo'
  | 'level'
  | 'resultOnly';

export interface AccountingReportDefinition {
  id: string;
  text: string;
  filters: ReportFilterKind[];
  columns: ColumnModel[];
}

export interface ReportFilterState {
  dateFrom: Date | null;
  dateTo: Date | null;
  codeFrom: string;
  codeTo: string;
  level: number | null;
  resultOnly: string | null;
}

const money = (headerText: string, field: string): ColumnModel => ({
  field,
  headerText,
  width: 130,
  textAlign: 'Right',
  type: 'number',
  format: 'N2',
});

const BALANCE_SHEET_TYPES: AccountType[] = [
  'Bank',
  'AccountsReceivable',
  'OtherCurrentAsset',
  'FixedAsset',
  'OtherAsset',
  'AccountsPayable',
  'CreditCard',
  'OtherCurrentLiability',
  'LongTermLiability',
  'Equity',
];

const INCOME_STATEMENT_TYPES: AccountType[] = [
  'Income',
  'OtherIncome',
  'CostOfGoodsSold',
  'Expense',
  'OtherExpense',
];

export const ACCOUNTING_REPORTS: AccountingReportDefinition[] = [
  {
    id: 'journal-entries',
    text: 'asientos contables',
    filters: ['dateFrom', 'dateTo', 'codeFrom', 'codeTo'],
    columns: [
      { field: 'journalEntryCode', headerText: 'asiento', width: 110 },
      {
        field: 'journalEntryDate',
        headerText: 'fecha',
        width: 120,
        type: 'date',
        format: 'dd/MM/yyyy',
      },
      { field: 'description', headerText: 'descripción', width: 220 },
      { field: 'accountCode', headerText: 'cuenta', width: 110 },
      { field: 'accountName', headerText: 'nombre', width: 200 },
      { field: 'reference', headerText: 'referencia', width: 120 },
      { field: 'concept', headerText: 'concepto', width: 200 },
      money('débitos', 'debits'),
      money('créditos', 'credits'),
    ],
  },
  {
    id: 'analytical-ledger',
    text: 'mayor analítico',
    filters: ['dateFrom', 'dateTo', 'codeFrom', 'codeTo'],
    columns: [
      { field: 'accountCode', headerText: 'código', width: 110 },
      { field: 'accountName', headerText: 'descripción', width: 220 },
      {
        field: 'journalEntryDate',
        headerText: 'fecha',
        width: 120,
        type: 'date',
        format: 'dd/MM/yyyy',
      },
      { field: 'journalEntryCode', headerText: 'asiento', width: 110 },
      { field: 'reference', headerText: 'referencia', width: 120 },
      { field: 'concept', headerText: 'concepto', width: 200 },
      money('débitos', 'debits'),
      money('créditos', 'credits'),
    ],
  },
  {
    id: 'trial-balance',
    text: 'balance de comprobación – mayor general',
    filters: ['dateFrom', 'dateTo', 'codeFrom', 'codeTo'],
    columns: [
      { field: 'code', headerText: 'código', width: 110 },
      { field: 'name', headerText: 'descripción', width: 260 },
      money('saldo anterior', 'priorBalance'),
      money('débitos', 'debits'),
      money('créditos', 'credits'),
      money('saldo', 'balance'),
    ],
  },
  {
    id: 'day-book',
    text: 'libro diario',
    filters: ['dateFrom', 'dateTo', 'codeFrom', 'codeTo', 'resultOnly'],
    columns: [
      { field: 'code', headerText: 'código', width: 110 },
      { field: 'name', headerText: 'descripción', width: 280 },
      money('débitos', 'debits'),
      money('créditos', 'credits'),
      money('saldo', 'balance'),
    ],
  },
  {
    id: 'balance-sheet',
    text: 'balance general',
    filters: ['codeFrom', 'codeTo', 'level'],
    columns: [
      { field: 'code', headerText: 'código', width: 110 },
      { field: 'name', headerText: 'descripción', width: 280 },
      { field: 'level', headerText: 'nivel', width: 80, textAlign: 'Right' },
      money('saldo', 'balance'),
    ],
  },
  {
    id: 'income-statement',
    text: 'estado general de ganancias y pérdidas',
    filters: ['codeFrom', 'codeTo', 'level'],
    columns: [
      { field: 'code', headerText: 'código', width: 110 },
      { field: 'name', headerText: 'descripción', width: 280 },
      { field: 'level', headerText: 'nivel', width: 80, textAlign: 'Right' },
      money('saldo', 'balance'),
    ],
  },
  {
    id: 'posting-rules',
    text: 'reglas de contabilización',
    filters: ['codeFrom', 'codeTo'],
    columns: [
      { field: 'template', headerText: 'plantilla', width: 140 },
      { field: 'reference', headerText: 'referencia', width: 160 },
      { field: 'comment', headerText: 'comentario', width: 240 },
      { field: 'accountCode', headerText: 'cuenta', width: 140 },
    ],
  },
];

export function emptyReportFilters(): ReportFilterState {
  return {
    dateFrom: null,
    dateTo: null,
    codeFrom: '',
    codeTo: '',
    level: null,
    resultOnly: null,
  };
}

export function buildJournalEntryRows(
  journals: IJournalEntry[],
  filters: ReportFilterState
): Record<string, unknown>[] {
  const rows: Record<string, unknown>[] = [];
  for (const entry of openActualJournals(journals)) {
    if (!inDateRange(entry.journalEntryDate, filters)) {
      continue;
    }
    if (!inCodeRange(entry.journalEntryCode ?? '', filters)) {
      continue;
    }
    const lines = entry.lines ?? [];
    if (!lines.length) {
      rows.push(journalRow(entry, null));
      continue;
    }
    for (const line of lines) {
      rows.push(journalRow(entry, line));
    }
  }
  return rows.sort(byDateThenCode);
}

export function buildAnalyticalLedgerRows(
  journals: IJournalEntry[],
  filters: ReportFilterState
): Record<string, unknown>[] {
  const rows: Record<string, unknown>[] = [];
  for (const entry of openActualJournals(journals)) {
    if (!inDateRange(entry.journalEntryDate, filters)) {
      continue;
    }
    for (const line of entry.lines ?? []) {
      if (!inCodeRange(line.accountCode ?? '', filters)) {
        continue;
      }
      rows.push({
        accountCode: line.accountCode ?? '',
        accountName: line.accountName ?? '',
        journalEntryDate: asDate(entry.journalEntryDate),
        journalEntryCode: entry.journalEntryCode ?? '',
        reference: line.referenceNumber ?? '',
        concept: line.memo ?? entry.description ?? '',
        debits: Number(line.debit) || 0,
        credits: Number(line.credit) || 0,
      });
    }
  }
  return rows.sort((left, right) => {
    const code = String(left['accountCode']).localeCompare(
      String(right['accountCode']),
      'es',
      { numeric: true, sensitivity: 'base' }
    );
    if (code !== 0) {
      return code;
    }
    return byDateThenCode(left, right);
  });
}

export function buildTrialBalanceRows(
  accounts: IAccount[],
  journals: IJournalEntry[],
  filters: ReportFilterState
): Record<string, unknown>[] {
  return accountMovementRows(accounts, journals, filters, false);
}

export function buildDayBookRows(
  accounts: IAccount[],
  journals: IJournalEntry[],
  filters: ReportFilterState
): Record<string, unknown>[] {
  const resultOnly = filters.resultOnly === 'result';
  return accountMovementRows(accounts, journals, filters, resultOnly);
}

export function buildBalanceSheetRows(
  accounts: IAccount[],
  filters: ReportFilterState
): Record<string, unknown>[] {
  return statementRows(accounts, filters, BALANCE_SHEET_TYPES);
}

export function buildIncomeStatementRows(
  accounts: IAccount[],
  filters: ReportFilterState
): Record<string, unknown>[] {
  return statementRows(accounts, filters, INCOME_STATEMENT_TYPES);
}

export function buildPostingRuleRows(): Record<string, unknown>[] {
  return [];
}

function statementRows(
  accounts: IAccount[],
  filters: ReportFilterState,
  types: AccountType[]
): Record<string, unknown>[] {
  return accounts
    .filter((account) => account.accountType !== 'NonPosting')
    .filter((account) => types.includes(account.accountType as AccountType))
    .filter((account) => inCodeRange(account.code ?? '', filters))
    .filter((account) => withinLevel(account, filters.level))
    .map((account) => ({
      code: account.code ?? '',
      name: account.name ?? '',
      level: Number(account.subLevel) || 1,
      balance: storedBalance(account),
    }))
    .sort((left, right) =>
      String(left.code).localeCompare(String(right.code), 'es', {
        numeric: true,
        sensitivity: 'base',
      })
    );
}

function accountMovementRows(
  accounts: IAccount[],
  journals: IJournalEntry[],
  filters: ReportFilterState,
  resultOnly: boolean
): Record<string, unknown>[] {
  const types = resultOnly ? INCOME_STATEMENT_TYPES : null;
  const chart = accounts.filter((account) => account.accountType !== 'NonPosting');
  const byCode = new Map(chart.map((account) => [account.code, account]));
  const totals = new Map<
    string,
    { prior: number; debits: number; credits: number }
  >();
  let anyLine = false;

  for (const entry of openActualJournals(journals)) {
    const entryDate = asDate(entry.journalEntryDate);
    const beforeFrom =
      !!filters.dateFrom &&
      !!entryDate &&
      startOfDay(entryDate).getTime() < startOfDay(filters.dateFrom).getTime();
    const inPeriod = inDateRange(entry.journalEntryDate, filters);
    if (!beforeFrom && !inPeriod) {
      continue;
    }
    for (const line of entry.lines ?? []) {
      anyLine = true;
      const code = line.accountCode ?? '';
      if (!inCodeRange(code, filters)) {
        continue;
      }
      const account = byCode.get(code);
      if (types && account && !types.includes(account.accountType as AccountType)) {
        continue;
      }
      const bucket = totals.get(code) ?? { prior: 0, debits: 0, credits: 0 };
      const debit = Number(line.debit) || 0;
      const credit = Number(line.credit) || 0;
      if (beforeFrom) {
        bucket.prior += debit - credit;
      } else {
        bucket.debits += debit;
        bucket.credits += credit;
      }
      totals.set(code, bucket);
    }
  }

  if (!anyLine) {
    return chart
      .filter((account) => !types || types.includes(account.accountType as AccountType))
      .filter((account) => inCodeRange(account.code ?? '', filters))
      .map((account) => ({
        code: account.code ?? '',
        name: account.name ?? '',
        priorBalance: 0,
        debits: 0,
        credits: 0,
        balance: storedBalance(account),
      }))
      .sort(byAccountCode);
  }

  return [...totals.entries()]
    .map(([code, bucket]) => {
      const account = byCode.get(code);
      const balance = bucket.prior + bucket.debits - bucket.credits;
      if (
        Math.abs(bucket.prior) < 0.009 &&
        Math.abs(bucket.debits) < 0.009 &&
        Math.abs(bucket.credits) < 0.009
      ) {
        return null;
      }
      return {
        code,
        name: account?.name ?? '',
        priorBalance: bucket.prior,
        debits: bucket.debits,
        credits: bucket.credits,
        balance,
      };
    })
    .filter((row): row is NonNullable<typeof row> => row !== null)
    .sort(byAccountCode);
}

function journalRow(
  entry: IJournalEntry,
  line: IJournalEntryLine | null
): Record<string, unknown> {
  if (!line) {
    return {
      journalEntryCode: entry.journalEntryCode ?? '',
      journalEntryDate: asDate(entry.journalEntryDate),
      description: entry.description ?? '',
      accountCode: '',
      accountName: '',
      reference: '',
      concept: '',
      debits: Number(entry.debits) || 0,
      credits: Math.abs(Number(entry.credits) || 0),
    };
  }
  return {
    journalEntryCode: entry.journalEntryCode ?? '',
    journalEntryDate: asDate(entry.journalEntryDate),
    description: entry.description ?? '',
    accountCode: line.accountCode ?? '',
    accountName: line.accountName ?? '',
    reference: line.referenceNumber ?? '',
    concept: line.memo ?? '',
    debits: Number(line.debit) || 0,
    credits: Number(line.credit) || 0,
  };
}

function openActualJournals(journals: IJournalEntry[]): IJournalEntry[] {
  return journals.filter((entry) => {
    if (Number(entry.fiscalPeriod)) {
      return false;
    }
    if (entry.actual === false || entry.entryKind === 'Diferido') {
      return false;
    }
    return true;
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

function withinLevel(account: IAccount, level: number | null): boolean {
  if (!level) {
    return true;
  }
  return (Number(account.subLevel) || 1) <= level;
}

function inCodeRange(code: string, filters: ReportFilterState): boolean {
  const value = (code ?? '').trim();
  const from = (filters.codeFrom ?? '').trim();
  const to = (filters.codeTo ?? '').trim();
  const compare = (left: string, right: string) =>
    left.localeCompare(right, 'es', { numeric: true, sensitivity: 'base' });
  if (from && compare(value, from) < 0) {
    return false;
  }
  if (to && compare(value, to) > 0) {
    return false;
  }
  return true;
}

function inDateRange(
  value: Date | string | null | undefined,
  filters: ReportFilterState
): boolean {
  if (!filters.dateFrom && !filters.dateTo) {
    return true;
  }
  const date = asDate(value);
  if (!date) {
    return false;
  }
  const day = startOfDay(date).getTime();
  if (filters.dateFrom && day < startOfDay(filters.dateFrom).getTime()) {
    return false;
  }
  if (filters.dateTo && day > startOfDay(filters.dateTo).getTime()) {
    return false;
  }
  return true;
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

function startOfDay(value: Date): Date {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate());
}

function byDateThenCode(
  left: Record<string, unknown>,
  right: Record<string, unknown>
): number {
  const leftTime = (left['journalEntryDate'] as Date | null)?.getTime() ?? 0;
  const rightTime = (right['journalEntryDate'] as Date | null)?.getTime() ?? 0;
  if (rightTime !== leftTime) {
    return rightTime - leftTime;
  }
  return String(left['journalEntryCode'] ?? '').localeCompare(
    String(right['journalEntryCode'] ?? ''),
    'es',
    { numeric: true, sensitivity: 'base' }
  );
}

function byAccountCode(
  left: Record<string, unknown>,
  right: Record<string, unknown>
): number {
  return String(left['code']).localeCompare(String(right['code']), 'es', {
    numeric: true,
    sensitivity: 'base',
  });
}
