import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/database/prisma.service';
import { IPackageRepository } from '../../domain/repositories/package-repository.interface';
import {
  Package,
  PackageStatus,
  CourierOrigin,
  CargoType,
} from '../../domain/entities/package.entity';

/**
 * Adaptador (Adapter) - Implementacion concreta del repositorio usando Prisma.
 * Esta clase convierte entre entidades de dominio y el modelo de Prisma.
 * La logica de negocio NUNCA sabe que Prisma existe.
 */
@Injectable()
export class PrismaPackageRepository implements IPackageRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Package | null> {
    const record = await this.prisma.package.findUnique({ where: { id } });
    if (!record) return null;
    return this.toDomain(record);
  }

  async findByTrackingNumber(trackingNumber: string): Promise<Package | null> {
    const record = await this.prisma.package.findUnique({
      where: { trackingNumber },
    });
    if (!record) return null;
    return this.toDomain(record);
  }

  async findByCustomerId(customerId: string): Promise<Package[]> {
    const records = await this.prisma.package.findMany({
      where: { customerId },
      orderBy: { createdAt: 'desc' },
    });
    return records.map((r) => this.toDomain(r));
  }

  async findByStatus(status: string): Promise<Package[]> {
    const records = await this.prisma.package.findMany({
      where: { status },
      orderBy: { createdAt: 'desc' },
    });
    return records.map((r) => this.toDomain(r));
  }

  async save(pkg: Package): Promise<Package> {
    const record = await this.prisma.package.create({
      data: {
        id: pkg.id,
        customerId: pkg.customerId,
        trackingNumber: pkg.trackingNumber.getValue(),
        courierOrigin: pkg.courierOrigin,
        description: pkg.description,
        declaredContent: pkg.declaredContent,
        weightLbs: pkg.weight.getValue(),
        lengthCm: pkg.dimensions.getLength(),
        widthCm: pkg.dimensions.getWidth(),
        heightCm: pkg.dimensions.getHeight(),
        cargoType: pkg.cargoType,
        status: pkg.status,
        warehouseLocationId: pkg.warehouseLocationId,
        consolidationId: pkg.consolidationId,
        photoUrls: pkg.photoUrls,
      },
    });
    return this.toDomain(record);
  }

  async update(pkg: Package): Promise<Package> {
    const record = await this.prisma.package.update({
      where: { id: pkg.id },
      data: {
        status: pkg.status,
        warehouseLocationId: pkg.warehouseLocationId,
        consolidationId: pkg.consolidationId,
        updatedAt: new Date(),
      },
    });
    return this.toDomain(record);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.package.delete({ where: { id } });
  }

  private toDomain(record: any): Package {
    return Package.reconstitute({
      id: record.id,
      customerId: record.customerId,
      trackingNumber: record.trackingNumber,
      courierOrigin: record.courierOrigin as CourierOrigin,
      description: record.description,
      declaredContent: record.declaredContent,
      weightLbs: record.weightLbs,
      lengthCm: record.lengthCm,
      widthCm: record.widthCm,
      heightCm: record.heightCm,
      cargoType: record.cargoType as CargoType,
      status: record.status as PackageStatus,
      photoUrls: record.photoUrls ?? [],
    });
  }
}
