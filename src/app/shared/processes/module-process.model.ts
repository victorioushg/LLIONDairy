import { ColumnModel } from '@syncfusion/ej2-grids';

export type ModuleProcessKey =
  | 'accounting'
  | 'treasury'
  | 'hr'
  | 'providers'
  | 'customers'
  | 'pos'
  | 'merchandise'
  | 'production'
  | 'administration';

export interface ModuleProcessDefinition {
  id: string;
  text: string;
  columns: ColumnModel[];
}

export interface ModuleProcessesCatalog {
  key: ModuleProcessKey;
  title: string;
  processes: ModuleProcessDefinition[];
}

export interface ModuleProcessFilterState {
  dateFrom: Date | null;
  dateTo: Date | null;
}

const DEFAULT_COLUMNS: ColumnModel[] = [
  { field: 'date', headerText: 'fecha', width: 140, type: 'date', format: 'dd/MM/yyyy' },
  { field: 'description', headerText: 'descripción', width: 420 },
  { field: 'result', headerText: 'resultado', width: 220 },
];

export function emptyModuleProcessFilters(): ModuleProcessFilterState {
  return {
    dateFrom: null,
    dateTo: null,
  };
}

export function moduleProcess(
  id: string,
  text: string,
  columns: ColumnModel[] = DEFAULT_COLUMNS
): ModuleProcessDefinition {
  return {
    id,
    text,
    columns: columns.map((column) => ({ ...column })),
  };
}
