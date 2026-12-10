export interface ILot {
  lotId: number;
  organizationId: number;
  code: string;
  name: string;
  purpose?: string | null;
  notes?: string | null;
}
