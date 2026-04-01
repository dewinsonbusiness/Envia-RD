import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/database/prisma.service';
import { ICustomerRepository } from '../../domain/repositories/customer-repository.interface';
import { Customer, CustomerType } from '../../domain/entities/customer.entity';

@Injectable()
export class PrismaCustomerRepository implements ICustomerRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Customer | null> {
    const record = await this.prisma.customer.findUnique({ where: { id } });
    if (!record) return null;
    return this.toDomain(record);
  }

  async findByCedula(cedula: string): Promise<Customer | null> {
    const record = await this.prisma.customer.findUnique({ where: { cedula } });
    if (!record) return null;
    return this.toDomain(record);
  }

  async findByRnc(rnc: string): Promise<Customer | null> {
    const record = await this.prisma.customer.findUnique({ where: { rnc } });
    if (!record) return null;
    return this.toDomain(record);
  }

  async findAll(filters?: { province?: string; isActive?: boolean }): Promise<Customer[]> {
    const records = await this.prisma.customer.findMany({
      where: {
        ...(filters?.province && { province: filters.province }),
        ...(filters?.isActive !== undefined && { isActive: filters.isActive }),
      },
      orderBy: { createdAt: 'desc' },
    });
    return records.map((r) => this.toDomain(r));
  }

  async save(customer: Customer): Promise<Customer> {
    const record = await this.prisma.customer.create({
      data: {
        id: customer.id,
        type: customer.type,
        firstName: customer.firstName,
        lastName: customer.lastName,
        companyName: customer.companyName,
        cedula: customer.cedula,
        rnc: customer.rnc,
        email: customer.email,
        phone: customer.phone,
        whatsapp: customer.whatsapp,
        address: customer.address,
        city: customer.city,
        province: customer.province,
        creditLimit: customer.creditLimit,
        currentBalance: customer.currentBalance,
        mailboxCode: customer.mailboxCode,
        mailboxAddress: customer.mailboxAddress,
        isActive: customer.isActive,
      },
    });
    return this.toDomain(record);
  }

  async update(customer: Customer): Promise<Customer> {
    const record = await this.prisma.customer.update({
      where: { id: customer.id },
      data: {
        firstName: customer.firstName,
        lastName: customer.lastName,
        companyName: customer.companyName,
        email: customer.email,
        phone: customer.phone,
        whatsapp: customer.whatsapp,
        address: customer.address,
        city: customer.city,
        province: customer.province,
        creditLimit: customer.creditLimit,
        currentBalance: customer.currentBalance,
        mailboxCode: customer.mailboxCode,
        mailboxAddress: customer.mailboxAddress,
        isActive: customer.isActive,
        updatedAt: new Date(),
      },
    });
    return this.toDomain(record);
  }

  private toDomain(record: any): Customer {
    return Customer.reconstitute({
      id: record.id,
      type: record.type as CustomerType,
      firstName: record.firstName,
      lastName: record.lastName,
      companyName: record.companyName,
      cedula: record.cedula,
      rnc: record.rnc,
      email: record.email,
      phone: record.phone,
      whatsapp: record.whatsapp,
      address: record.address,
      city: record.city,
      province: record.province,
      creditLimit: Number(record.creditLimit),
      currentBalance: Number(record.currentBalance),
      mailboxCode: record.mailboxCode,
      mailboxAddress: record.mailboxAddress,
      isActive: record.isActive,
    });
  }
}
