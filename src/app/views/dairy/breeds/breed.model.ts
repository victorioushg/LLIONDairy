export interface IBreed {
  breedId: number;
  organizationId: number;
  code: string;
  name: string;
  species?: string | null;
}
