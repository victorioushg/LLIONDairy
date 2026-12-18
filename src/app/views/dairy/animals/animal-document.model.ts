export interface IAnimalDocument {
  documentId: number;
  organizationId: number;
  animalId: number;
  documentName: string;
  commentary?: string | null;
  fileName?: string | null;
  contentType?: string | null;
  fileSize?: number | null;
  blobBase64?: string | null;
  createdBy?: string | null;
}
