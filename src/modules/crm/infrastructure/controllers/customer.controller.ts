import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
  NotFoundException,
  Inject,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { RegisterCustomerUseCase } from '../../application/use-cases/register-customer.use-case';
import { UpdateCustomerUseCase } from '../../application/use-cases/update-customer.use-case';
import {
  CreateCustomerDto,
  UpdateCustomerDto,
  SetCreditLimitDto,
  CustomerResponseDto,
} from '../../application/dtos/customer.dto';
import { JwtAuthGuard } from '../../../iam/infrastructure/guards/jwt-auth.guard';
import { RolesGuard } from '../../../iam/infrastructure/guards/roles.guard';
import { Roles } from '../../../iam/infrastructure/decorators/roles.decorator';
import { UserRole } from '../../../iam/domain/entities/user.entity';
import type { ICustomerRepository } from '../../domain/repositories/customer-repository.interface';
import { CUSTOMER_REPOSITORY } from '../../domain/repositories/customer-repository.interface';

@ApiTags('CRM - Clientes')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('api/v1/customers')
export class CustomerController {
  constructor(
    private readonly registerCustomerUseCase: RegisterCustomerUseCase,
    private readonly updateCustomerUseCase: UpdateCustomerUseCase,
    @Inject(CUSTOMER_REPOSITORY)
    private readonly customerRepository: ICustomerRepository,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.CUSTOMER_SERVICE, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Registrar un nuevo cliente' })
  @ApiResponse({ status: 201, description: 'Cliente registrado exitosamente' })
  @ApiResponse({ status: 409, description: 'Cédula o RNC ya registrado' })
  async create(@Body() dto: CreateCustomerDto): Promise<CustomerResponseDto> {
    return this.registerCustomerUseCase.execute(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar clientes' })
  @ApiQuery({ name: 'province', required: false })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  async findAll(
    @Query('province') province?: string,
    @Query('isActive') isActive?: string,
  ): Promise<CustomerResponseDto[]> {
    const filters: { province?: string; isActive?: boolean } = {};
    if (province) filters.province = province;
    if (isActive !== undefined) filters.isActive = isActive === 'true';
    return this.customerRepository.findAll(filters) as any;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener cliente por ID' })
  async findById(@Param('id') id: string): Promise<CustomerResponseDto> {
    const customer = await this.customerRepository.findById(id);
    if (!customer) throw new NotFoundException(`Cliente ${id} no encontrado`);
    return customer as any;
  }

  @Get('cedula/:cedula')
  @ApiOperation({ summary: 'Buscar cliente por cédula' })
  async findByCedula(@Param('cedula') cedula: string): Promise<CustomerResponseDto> {
    const customer = await this.customerRepository.findByCedula(cedula);
    if (!customer) throw new NotFoundException(`Cliente con cédula ${cedula} no encontrado`);
    return customer as any;
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.CUSTOMER_SERVICE, UserRole.OPERATOR)
  @ApiOperation({ summary: 'Actualizar datos de un cliente' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateCustomerDto,
  ): Promise<CustomerResponseDto> {
    return this.updateCustomerUseCase.execute(id, dto);
  }

  @Patch(':id/credit-limit')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER, UserRole.ACCOUNTANT)
  @ApiOperation({ summary: 'Establecer límite de crédito (ADMIN/MANAGER/ACCOUNTANT)' })
  async setCreditLimit(
    @Param('id') id: string,
    @Body() dto: SetCreditLimitDto,
  ): Promise<CustomerResponseDto> {
    const customer = await this.customerRepository.findById(id);
    if (!customer) throw new NotFoundException(`Cliente ${id} no encontrado`);
    customer.setCreditLimit(dto.creditLimit);
    const updated = await this.customerRepository.update(customer);
    return updated as any;
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Desactivar cliente (ADMIN/MANAGER)' })
  async deactivate(@Param('id') id: string): Promise<void> {
    const customer = await this.customerRepository.findById(id);
    if (!customer) throw new NotFoundException(`Cliente ${id} no encontrado`);
    customer.deactivate();
    await this.customerRepository.update(customer);
  }
}
