export interface IMilk {
  milkProductionId: number;
  organizationId: number;
  animalId: number;
  productionDate: string | Date;
  morningLiters: number;
  eveningLiters: number;
  totalLiters: number;
  fatPercent?: number | null;
  proteinPercent?: number | null;
  lactationNumber?: number | null;
  daysInMilk?: number | null;
  notes?: string | null;
  animalCode?: string | null;
  createdBy?: string | null;
}
