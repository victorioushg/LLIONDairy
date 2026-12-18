export interface IVaccine {
  vaccineId: number;
  organizationId: number;
  code: string;
  name: string;
  withdrawalDays?: number | null;
  notes?: string | null;
  createdBy?: string | null;
}
