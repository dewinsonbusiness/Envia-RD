import { Customer } from '../entities/customer.entity';

export const CUSTOMER_REPOSITORY = 'CUSTOMER_REPOSITORY';

export interface ICustomerRepository {
  findById(id: string): Promise<Customer | null>;
  findByCedula(cedula: string): Promise<Customer | null>;
  findByRnc(rnc: string): Promise<Customer | null>;
  findAll(filters?: { province?: string; isActive?: boolean }): Promise<Customer[]>;
  save(customer: Customer): Promise<Customer>;
  update(customer: Customer): Promise<Customer>;
}
