export interface IVaccination {
  vaccinationId: number;
  organizationId: number;
  animalId: number;
  vaccineId: number;
  vaccinationDate: string | Date;
  dose?: string | null;
  lotNumber?: string | null;
  technician?: string | null;
  notes?: string | null;
  animalCode?: string | null;
  vaccineName?: string | null;
  createdBy?: string | null;
}
