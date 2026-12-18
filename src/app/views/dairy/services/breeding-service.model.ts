export interface IBreedingService {
  serviceId: number;
  organizationId: number;
  femaleAnimalId: number;
  maleAnimalId?: number | null;
  semenId?: number | null;
  serviceDate: string | Date;
  serviceType: number;
  technician?: string | null;
  notes?: string | null;
  femaleCode?: string | null;
  maleCode?: string | null;
  createdBy?: string | null;
}
