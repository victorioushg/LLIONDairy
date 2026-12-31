import { DairyRole, IWorkingFarm, IWorkingOrganization } from './farm';

export class User {
  username!: string;
  password!: string;
  token!: string;
  userId?: number;
  fullName?: string;
  role?: DairyRole;
  /** Empresas y fincas asignadas (SystemAdmin: todas). */
  organizations?: IWorkingOrganization[];
  farms?: IWorkingFarm[];
  defaultOrganizationId?: number;
  defaultFarmId?: number;
  workingOrganizationId?: number;
  workingOrganizationName?: string;
  workingFarmId?: number;
  sessionId?: number;
  machineName?: string;
  fiscalPrinterId?: number;
  fiscalPrinterCode?: string;
  fiscalPrinterLabel?: string;
}
