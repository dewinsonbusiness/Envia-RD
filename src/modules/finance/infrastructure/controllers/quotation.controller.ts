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
import { CalculateQuotationUseCase } from '../../application/use-cases/calculate-quotation.use-case';
import {
  CalculateQuotationDto,
  QuotationResponseDto,
} from '../../application/dtos/calculate-quotation.dto';
import { Inject } from '@nestjs/common';
import type { IQuotationRepository } from '../../domain/repositories/quotation-repository.interface';
import { QUOTATION_REPOSITORY } from '../../domain/repositories/quotation-repository.interface';

@ApiTags('Finance - Cotizaciones')
@Controller('api/v1/quotations')
export class QuotationController {
  constructor(
    private readonly calculateQuotationUseCase: CalculateQuotationUseCase,
    @Inject(QUOTATION_REPOSITORY)
    private readonly quotationRepository: IQuotationRepository,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Calcular cotizacion para un paquete' })
  @ApiResponse({
    status: 201,
    description: 'Cotizacion calculada con desglose completo (flete + recargos + ITBIS)',
  })
  async calculate(
    @Body() dto: CalculateQuotationDto,
  ): Promise<QuotationResponseDto> {
    return this.calculateQuotationUseCase.execute(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener cotizacion por ID' })
  async findById(@Param('id') id: string) {
    const quotation = await this.quotationRepository.findById(id);
    if (!quotation) {
      throw new Error(`Quotation with id ${id} not found`);
    }
    return quotation;
  }

  @Get()
  @ApiOperation({ summary: 'Listar cotizaciones por cliente' })
  async findByCustomer(@Query('customerId') customerId: string) {
    return this.quotationRepository.findByCustomerId(customerId);
  }
}
