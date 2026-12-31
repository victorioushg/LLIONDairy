export interface IDairyOrganization {
  organizationId: number;
  code: string;
  name: string;
  legalName?: string | null;
  taxId?: string | null;
  address?: string | null;
  city?: string | null;
  province?: string | null;
  country?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  legalRepresentative?: string | null;
  notes?: string | null;
}

export interface IFarm {
  farmId: number;
  organizationId: number;
  code: string;
  name: string;
  location?: string | null;
  province?: string | null;
  areaHa?: number | null;
  manager?: string | null;
  phone?: string | null;
  email?: string | null;
  notes?: string | null;
  organizationCode?: string | null;
  organizationName?: string | null;
}

/** 1 = SystemAdmin, 2 = User (enum numérico del API). */
export type DairyUserRoleId = 1 | 2;

export interface IDairyUser {
  userId: number;
  /** Empresa por defecto. */
  organizationId: number;
  /** Finca por defecto. */
  defaultFarmId?: number | null;
  defaultOrganizationName?: string | null;
  defaultFarmName?: string | null;
  userName: string;
  fullName: string;
  email?: string | null;
  phone?: string | null;
  jobTitle?: string | null;
  role: DairyUserRoleId;
  isActive: boolean;
  lastLoginOn?: string | Date | null;
  notes?: string | null;
  hasPassword?: boolean;
  farmIds?: string | null;
  farmCodes?: string | null;
  /** Solo al crear: la API guarda el hash. */
  password?: string;
}

export interface IAccountProfile {
  userId: number;
  userName: string;
  fullName: string;
  email?: string | null;
  phone?: string | null;
  jobTitle?: string | null;
  role: DairyUserRoleId;
  defaultOrganizationName?: string | null;
  defaultFarmName?: string | null;
}
