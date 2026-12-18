export interface IBirth {
  birthId: number;
  organizationId: number;
  motherId: number;
  fatherId?: number | null;
  calfAnimalId?: number | null;
  birthDate: string | Date;
  calvesCount: number;
  ease?: string | null;
  notes?: string | null;
  motherCode?: string | null;
  calfCode?: string | null;
  createdBy?: string | null;
}
