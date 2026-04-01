import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import type { ICustomerRepository } from '../../domain/repositories/customer-repository.interface';
import { CUSTOMER_REPOSITORY } from '../../domain/repositories/customer-repository.interface';
import { CustomerResponseDto, UpdateCustomerDto } from '../dtos/customer.dto';
import { Customer } from '../../domain/entities/customer.entity';

@Injectable()
export class UpdateCustomerUseCase {
  constructor(
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: ICustomerRepository,
  ) {}

  async execute(id: string, dto: UpdateCustomerDto): Promise<CustomerResponseDto> {
    const customer = await this.customerRepository.findById(id);
    if (!customer) {
      throw new NotFoundException(`Cliente con id ${id} no encontrado`);
    }

    customer.update(dto);
    const updated = await this.customerRepository.update(customer);
    return this.toResponse(updated);
  }

  private toResponse(c: Customer): CustomerResponseDto {
    return {
      id: c.id,
      type: c.type,
      firstName: c.firstName,
      lastName: c.lastName,
      companyName: c.companyName,
      cedula: c.cedula,
      rnc: c.rnc,
      email: c.email,
      phone: c.phone,
      whatsapp: c.whatsapp,
      address: c.address,
      city: c.city,
      province: c.province,
      creditLimit: c.creditLimit,
      currentBalance: c.currentBalance,
      mailboxCode: c.mailboxCode,
      mailboxAddress: c.mailboxAddress,
      isActive: c.isActive,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
    };
  }
}
