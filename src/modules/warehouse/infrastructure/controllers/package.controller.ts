import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Query,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ReceivePackageUseCase } from '../../application/use-cases/receive-package.use-case';
import {
  ReceivePackageDto,
  PackageResponseDto,
} from '../../application/dtos/receive-package.dto';
import { Inject } from '@nestjs/common';
import type { IPackageRepository } from '../../domain/repositories/package-repository.interface';
import { PACKAGE_REPOSITORY } from '../../domain/repositories/package-repository.interface';

@ApiTags('Warehouse - Paquetes')
@Controller('api/v1/packages')
export class PackageController {
  constructor(
    private readonly receivePackageUseCase: ReceivePackageUseCase,
    @Inject(PACKAGE_REPOSITORY)
    private readonly packageRepository: IPackageRepository,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Registrar un nuevo paquete recibido en almacen' })
  @ApiResponse({ status: 201, description: 'Paquete registrado exitosamente' })
  async receivePackage(
    @Body() dto: ReceivePackageDto,
  ): Promise<PackageResponseDto> {
    return this.receivePackageUseCase.execute(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener paquete por ID' })
  async findById(@Param('id') id: string) {
    const pkg = await this.packageRepository.findById(id);
    if (!pkg) {
      throw new Error(`Package with id ${id} not found`);
    }
    return pkg;
  }

  @Get('tracking/:trackingNumber')
  @ApiOperation({ summary: 'Buscar paquete por numero de tracking' })
  async findByTracking(@Param('trackingNumber') trackingNumber: string) {
    const pkg =
      await this.packageRepository.findByTrackingNumber(trackingNumber);
    if (!pkg) {
      throw new Error(
        `Package with tracking ${trackingNumber} not found`,
      );
    }
    return pkg;
  }

  @Get()
  @ApiOperation({ summary: 'Listar paquetes por cliente' })
  async findByCustomer(@Query('customerId') customerId: string) {
    return this.packageRepository.findByCustomerId(customerId);
  }
}
