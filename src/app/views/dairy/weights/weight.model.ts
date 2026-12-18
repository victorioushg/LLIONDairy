export interface IWeight {
  weightId: number;
  organizationId: number;
  animalId: number;
  weightDate: string | Date;
  weightKg: number;
  notes?: string | null;
  animalCode?: string | null;
  createdBy?: string | null;
}
