export interface ILot {
  lotId: number;
  organizationId: number;
  farmId?: number | null;
  farmCode?: string | null;
  code: string;
  name: string;
  purpose?: string | null;
  notes?: string | null;
}
