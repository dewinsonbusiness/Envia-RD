import { Quotation } from '../entities/quotation.entity';

export const QUOTATION_REPOSITORY = Symbol('QUOTATION_REPOSITORY');

export interface IQuotationRepository {
  findById(id: string): Promise<Quotation | null>;
  findByPackageId(packageId: string): Promise<Quotation | null>;
  findByCustomerId(customerId: string): Promise<Quotation[]>;
  save(quotation: Quotation): Promise<Quotation>;
  update(quotation: Quotation): Promise<Quotation>;
}
