export interface IWorkingOrganization {
  organizationId: number;
  code: string;
  name: string;
}

export interface IWorkingFarm {
  farmId: number;
  organizationId: number;
  code: string;
  name: string;
}

/** Empresas y fincas asignadas al usuario, con su empresa y finca por defecto. */
export interface IUserContext {
  organizations: IWorkingOrganization[];
  farms: IWorkingFarm[];
  defaultOrganizationId: number;
  defaultFarmId: number;
}

export type DairyRole = 'SystemAdmin' | 'User';
