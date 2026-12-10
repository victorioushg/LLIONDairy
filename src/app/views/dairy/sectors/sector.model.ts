export interface ISector {
  sectorId: number;
  organizationId: number;
  code: string;
  name: string;
  notes?: string | null;
  createdOn?: string | null;
  createdBy?: string | null;
  deactivated?: boolean;
}
