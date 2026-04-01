import { IsString, IsNumber, IsEnum, IsOptional, IsArray, IsPositive, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CargoType, CourierOrigin } from '../../domain/entities/package.entity';

export class ReceivePackageDto {
  @ApiProperty({ description: 'ID del cliente propietario del paquete' })
  @IsString()
  customerId: string;

  @ApiProperty({ description: 'Numero de tracking del courier original (USPS, FedEx, etc.)' })
  @IsString()
  trackingNumber: string;

  @ApiProperty({ enum: CourierOrigin, description: 'Courier de origen' })
  @IsEnum(CourierOrigin)
  courierOrigin: CourierOrigin;

  @ApiProperty({ description: 'Descripcion del paquete' })
  @IsString()
  description: string;

  @ApiProperty({ description: 'Contenido declarado por el cliente' })
  @IsString()
  declaredContent: string;

  @ApiProperty({ description: 'Peso real en libras' })
  @IsNumber()
  @IsPositive()
  weightLbs: number;

  @ApiProperty({ description: 'Largo en centimetros' })
  @IsNumber()
  @Min(1)
  lengthCm: number;

  @ApiProperty({ description: 'Ancho en centimetros' })
  @IsNumber()
  @Min(1)
  widthCm: number;

  @ApiProperty({ description: 'Alto en centimetros' })
  @IsNumber()
  @Min(1)
  heightCm: number;

  @ApiPropertyOptional({ enum: CargoType, description: 'Tipo de carga' })
  @IsOptional()
  @IsEnum(CargoType)
  cargoType?: CargoType;

  @ApiPropertyOptional({ description: 'URLs de fotos del paquete', type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  photoUrls?: string[];
}

export class PackageResponseDto {
  id: string;
  customerId: string;
  trackingNumber: string;
  courierOrigin: string;
  description: string;
  declaredContent: string;
  weightLbs: number;
  dimensions: string;
  chargeableWeightLbs: number;
  cargoType: string;
  status: string;
  warehouseLocationId: string | null;
  createdAt: Date;
}
