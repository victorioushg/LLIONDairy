export interface ISector {
  sectorId: number;
  organizationId: number;
  farmId?: number | null;
  farmCode?: string | null;
  code: string;
  name: string;
  notes?: string | null;
  createdOn?: string | null;
  createdBy?: string | null;
  deactivated?: boolean;
}
