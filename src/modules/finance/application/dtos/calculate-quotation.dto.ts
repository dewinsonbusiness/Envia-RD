import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  IsPositive,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  Zone,
  CargoTypePricing,
} from '../../domain/services/pricing-calculator.domain-service';

export class CalculateQuotationDto {
  @ApiProperty({ description: 'ID del paquete a cotizar' })
  @IsString()
  packageId: string;

  @ApiProperty({ description: 'ID del cliente' })
  @IsString()
  customerId: string;

  @ApiProperty({ description: 'Peso real en libras' })
  @IsNumber()
  @IsPositive()
  realWeightLbs: number;

  @ApiProperty({ description: 'Peso volumetrico en libras' })
  @IsNumber()
  @IsPositive()
  volumetricWeightLbs: number;

  @ApiProperty({ enum: Zone, description: 'Zona de destino en RD' })
  @IsEnum(Zone)
  zone: Zone;

  @ApiProperty({ enum: CargoTypePricing, description: 'Tipo de carga' })
  @IsEnum(CargoTypePricing)
  cargoType: CargoTypePricing;

  @ApiPropertyOptional({ description: 'Porcentaje de recargo por combustible (default 0.08)' })
  @IsOptional()
  @IsNumber()
  fuelSurchargePercent?: number;
}

export class QuotationResponseDto {
  id: string;
  packageId: string;
  customerId: string;
  chargeableWeightLbs: number;
  ratePerLb: string;
  baseFreight: string;
  cargoSurcharge: string;
  fuelSurcharge: string;
  subtotal: string;
  itbis: string;
  total: string;
  status: string;
  expiresAt: Date;
  createdAt: Date;
}
