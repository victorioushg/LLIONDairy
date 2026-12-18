export interface IRelocation {
  relocationId: number;
  organizationId: number;
  animalId: number;
  relocationDate: string | Date;
  fromPastureId?: number | null;
  toPastureId: number;
  fromLotId?: number | null;
  toLotId?: number | null;
  reason?: string | null;
  notes?: string | null;
  animalCode?: string | null;
  fromPastureName?: string | null;
  toPastureName?: string | null;
  fromLotName?: string | null;
  toLotName?: string | null;
  createdBy?: string | null;
}
