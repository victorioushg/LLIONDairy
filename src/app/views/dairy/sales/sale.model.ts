export interface ISale {
  saleId: number;
  organizationId: number;
  animalId: number;
  saleDate: string | Date;
  buyerName?: string | null;
  weightKg?: number | null;
  price?: number | null;
  currency?: string | null;
  reason?: string | null;
  notes?: string | null;
  llionCustomerId?: number | null;
  llionInvoiceId?: number | null;
  animalCode?: string | null;
  createdBy?: string | null;
}
