export type ModuleParameterKey =
  | 'accounting'
  | 'treasury'
  | 'hr'
  | 'providers'
  | 'customers'
  | 'pos'
  | 'merchandise'
  | 'production'
  | 'administration';

export interface ModuleParameterItem {
  code: string;
  description: string;
  value: string;
  type: string;
}

export interface ModuleParameterGroup {
  id: string;
  text: string;
  items: ModuleParameterItem[];
}

export interface ModuleParametersCatalog {
  key: ModuleParameterKey;
  title: string;
  groups: ModuleParameterGroup[];
}
