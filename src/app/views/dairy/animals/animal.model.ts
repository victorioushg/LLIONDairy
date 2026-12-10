export interface IAnimal {
  animalId: number;
  organizationId: number;
  code: string;
  name?: string | null;
  sex: number;
  birthDate?: string | Date | null;
  entryType: number;
  entryDate?: string | Date | null;
  breedId?: number | null;
  pastureId: number;
  lotId?: number | null;
  reproductiveStatus?: number;
  color?: string | null;
  notes?: string | null;
  breedName?: string | null;
  pastureName?: string | null;
  createdBy?: string | null;
}
