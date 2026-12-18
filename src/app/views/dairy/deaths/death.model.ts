export interface IDeath {
  deathId: number;
  organizationId: number;
  animalId: number;
  deathDate: string | Date;
  reason?: string | null;
  notes?: string | null;
  animalCode?: string | null;
  createdBy?: string | null;
}
