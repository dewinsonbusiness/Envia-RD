import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEmail,
  IsEnum,
  IsPhoneNumber,
  IsBoolean,
  IsNumber,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CustomerType } from '../../domain/entities/customer.entity';

export class CreateCustomerDto {
  @ApiProperty({ enum: CustomerType, example: CustomerType.INDIVIDUAL })
  @IsEnum(CustomerType)
  type: CustomerType;

  @ApiProperty({ example: 'María' })
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @ApiPropertyOptional({ example: 'González' })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiPropertyOptional({ example: 'Comercial Ejemplo SRL' })
  @IsOptional()
  @IsString()
  companyName?: string;

  @ApiPropertyOptional({ example: '001-1234567-8' })
  @IsOptional()
  @IsString()
  cedula?: string;

  @ApiPropertyOptional({ example: '130123456-7' })
  @IsOptional()
  @IsString()
  rnc?: string;

  @ApiPropertyOptional({ example: 'maria@ejemplo.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ example: '809-555-0100' })
  @IsString()
  @IsNotEmpty()
  phone: string;

  @ApiPropertyOptional({ example: '809-555-0100' })
  @IsOptional()
  @IsString()
  whatsapp?: string;

  @ApiPropertyOptional({ example: 'Av. Winston Churchill 1099' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: 'Santo Domingo' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ example: 'Distrito Nacional' })
  @IsOptional()
  @IsString()
  province?: string;
}

export class UpdateCustomerDto {
  @ApiPropertyOptional({ example: 'María' })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiPropertyOptional({ example: 'González' })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiPropertyOptional({ example: 'Comercial Ejemplo SRL' })
  @IsOptional()
  @IsString()
  companyName?: string;

  @ApiPropertyOptional({ example: 'maria@ejemplo.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ example: '809-555-0100' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: '809-555-0100' })
  @IsOptional()
  @IsString()
  whatsapp?: string;

  @ApiPropertyOptional({ example: 'Av. Winston Churchill 1099' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: 'Santo Domingo' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ example: 'Distrito Nacional' })
  @IsOptional()
  @IsString()
  province?: string;
}

export class SetCreditLimitDto {
  @ApiProperty({ example: 50000 })
  @IsNumber()
  @Min(0)
  creditLimit: number;
}

export class CustomerResponseDto {
  id: string;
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
  createdAt: Date;
  updatedAt: Date;
}
