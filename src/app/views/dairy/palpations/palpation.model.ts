export interface IPalpation {
  palpationId: number;
  organizationId: number;
  animalId: number;
  serviceId?: number | null;
  palpationDate: string | Date;
  result: number;
  daysPregnant?: number | null;
  expectedCalvingDate?: string | Date | null;
  technician?: string | null;
  notes?: string | null;
  animalCode?: string | null;
  createdBy?: string | null;
}
