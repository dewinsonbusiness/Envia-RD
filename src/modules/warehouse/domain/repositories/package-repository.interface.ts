import { Package } from '../entities/package.entity';

/**
 * Puerto (Port) - Contrato del repositorio de paquetes.
 * La implementacion concreta vive en infrastructure/.
 * El dominio y la aplicacion solo conocen esta interfaz.
 */
export const PACKAGE_REPOSITORY = Symbol('PACKAGE_REPOSITORY');

export interface IPackageRepository {
  findById(id: string): Promise<Package | null>;
  findByTrackingNumber(trackingNumber: string): Promise<Package | null>;
  findByCustomerId(customerId: string): Promise<Package[]>;
  findByStatus(status: string): Promise<Package[]>;
  save(pkg: Package): Promise<Package>;
  update(pkg: Package): Promise<Package>;
  delete(id: string): Promise<void>;
}
