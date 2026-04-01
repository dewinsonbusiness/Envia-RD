import { Injectable, Inject, ConflictException } from '@nestjs/common';
import type { ICustomerRepository } from '../../domain/repositories/customer-repository.interface';
import { CUSTOMER_REPOSITORY } from '../../domain/repositories/customer-repository.interface';
import { Customer } from '../../domain/entities/customer.entity';
import { DomainEventBus } from '../../../../shared/infrastructure/event-bus/event-emitter.bus';
import { CreateCustomerDto, CustomerResponseDto } from '../dtos/customer.dto';

@Injectable()
export class RegisterCustomerUseCase {
  constructor(
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: ICustomerRepository,
    private readonly eventBus: DomainEventBus,
  ) {}

  async execute(dto: CreateCustomerDto): Promise<CustomerResponseDto> {
    if (dto.cedula) {
      const existing = await this.customerRepository.findByCedula(dto.cedula);
      if (existing) {
        throw new ConflictException(`Ya existe un cliente con la cédula ${dto.cedula}`);
      }
    }

    if (dto.rnc) {
      const existing = await this.customerRepository.findByRnc(dto.rnc);
      if (existing) {
        throw new ConflictException(`Ya existe un cliente con el RNC ${dto.rnc}`);
      }
    }

    const customer = Customer.create(dto);
    const saved = await this.customerRepository.save(customer);
    this.eventBus.publishAll(customer.clearEvents());

    return this.toResponse(saved);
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
