import { ColumnModel } from '@syncfusion/ej2-grids';

export type ModuleReportFilterKind =
  | 'dateFrom'
  | 'dateTo'
  | 'codeFrom'
  | 'codeTo';

export type ModuleReportKey =
  | 'treasury'
  | 'hr'
  | 'providers'
  | 'customers'
  | 'pos'
  | 'merchandise'
  | 'production';

export interface ModuleReportDefinition {
  id: string;
  text: string;
  filters: ModuleReportFilterKind[];
  columns: ColumnModel[];
}

export interface ModuleReportsCatalog {
  key: ModuleReportKey;
  title: string;
  reports: ModuleReportDefinition[];
}

export interface ModuleReportFilterState {
  dateFrom: Date | null;
  dateTo: Date | null;
  codeFrom: string;
  codeTo: string;
}

const DEFAULT_COLUMNS: ColumnModel[] = [
  { field: 'code', headerText: 'código', width: 140 },
  { field: 'name', headerText: 'nombre', width: 280 },
  {
    field: 'amount',
    headerText: 'importe',
    width: 140,
    textAlign: 'Right',
    type: 'number',
    format: 'N2',
  },
];

export function emptyModuleReportFilters(): ModuleReportFilterState {
  return {
    dateFrom: null,
    dateTo: null,
    codeFrom: '',
    codeTo: '',
  };
}

export function moduleReport(
  id: string,
  text: string,
  filters: ModuleReportFilterKind[] = ['dateFrom', 'dateTo'],
  columns: ColumnModel[] = DEFAULT_COLUMNS
): ModuleReportDefinition {
  return {
    id,
    text,
    filters,
    columns: columns.map((column) => ({ ...column })),
  };
}
