import { AggregateRoot } from '../../../../shared/domain/aggregate-root';
import { CustomerRegisteredEvent } from '../events/customer-registered.event';

export enum CustomerType {
  INDIVIDUAL = 'INDIVIDUAL',
  BUSINESS = 'BUSINESS',
}

export interface CreateCustomerProps {
  type: CustomerType;
  firstName: string;
  lastName?: string;
  companyName?: string;
  cedula?: string;
  rnc?: string;
  email?: string;
  phone: string;
  whatsapp?: string;
  address?: string;
  city?: string;
  province?: string;
}

export class Customer extends AggregateRoot {
  type: CustomerType;
  firstName: string;
  lastName: string | null;
  companyName: string | null;
  cedula: string | null;
  rnc: string | null;
  email: string | null;
  phone: string;
  whatsapp: string | null;
  address: string | null;
  city: string | null;
  province: string | null;
  creditLimit: number;
  currentBalance: number;
  mailboxCode: string | null;
  mailboxAddress: string | null;
  isActive: boolean;

  private constructor(props: CreateCustomerProps, id?: string) {
    super(id);
    this.type = props.type;
    this.firstName = props.firstName;
    this.lastName = props.lastName ?? null;
    this.companyName = props.companyName ?? null;
    this.cedula = props.cedula ?? null;
    this.rnc = props.rnc ?? null;
    this.email = props.email ?? null;
    this.phone = props.phone;
    this.whatsapp = props.whatsapp ?? null;
    this.address = props.address ?? null;
    this.city = props.city ?? null;
    this.province = props.province ?? null;
    this.creditLimit = 0;
    this.currentBalance = 0;
    this.mailboxCode = null;
    this.mailboxAddress = null;
    this.isActive = true;
  }

  static create(props: CreateCustomerProps): Customer {
    const customer = new Customer(props);
    customer.addDomainEvent(
      new CustomerRegisteredEvent(customer.id, customer.type, customer.phone),
    );
    return customer;
  }

  static reconstitute(
    props: CreateCustomerProps & {
      id: string;
      creditLimit: number;
      currentBalance: number;
      mailboxCode: string | null;
      mailboxAddress: string | null;
      isActive: boolean;
    },
  ): Customer {
    const customer = new Customer(props, props.id);
    customer.creditLimit = props.creditLimit;
    customer.currentBalance = props.currentBalance;
    customer.mailboxCode = props.mailboxCode;
    customer.mailboxAddress = props.mailboxAddress;
    customer.isActive = props.isActive;
    return customer;
  }

  update(props: Partial<CreateCustomerProps>): void {
    if (props.firstName !== undefined) this.firstName = props.firstName;
    if (props.lastName !== undefined) this.lastName = props.lastName ?? null;
    if (props.companyName !== undefined) this.companyName = props.companyName ?? null;
    if (props.email !== undefined) this.email = props.email ?? null;
    if (props.phone !== undefined) this.phone = props.phone;
    if (props.whatsapp !== undefined) this.whatsapp = props.whatsapp ?? null;
    if (props.address !== undefined) this.address = props.address ?? null;
    if (props.city !== undefined) this.city = props.city ?? null;
    if (props.province !== undefined) this.province = props.province ?? null;
    this.updatedAt = new Date();
  }

  assignMailbox(code: string, address: string): void {
    this.mailboxCode = code;
    this.mailboxAddress = address;
    this.updatedAt = new Date();
  }

  setCreditLimit(limit: number): void {
    this.creditLimit = limit;
    this.updatedAt = new Date();
  }

  deactivate(): void {
    this.isActive = false;
    this.updatedAt = new Date();
  }
}
