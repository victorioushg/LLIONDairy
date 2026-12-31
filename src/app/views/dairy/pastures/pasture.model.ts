export interface IPasture {
  pastureId: number;
  organizationId: number;
  farmId?: number | null;
  farmCode?: string | null;
  sectorId: number;
  code: string;
  name: string;
  areaHa?: number | null;
  capacity?: number | null;
  isFictitious?: boolean;
  notes?: string | null;
  sectorName?: string | null;
}
