export interface IBreed {
  breedId: number;
  organizationId: number;
  farmId?: number | null;
  farmCode?: string | null;
  code: string;
  name: string;
  species?: string | null;
}
