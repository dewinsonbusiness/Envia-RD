import { AggregateRoot } from '../../../../shared/domain/aggregate-root';
import { TrackingNumber } from '../value-objects/tracking-number.vo';
import { Dimensions } from '../value-objects/dimensions.vo';
import { Weight } from '../value-objects/weight.vo';
import { PackageReceivedEvent } from '../events/package-received.event';

export enum PackageStatus {
  RECEIVED = 'RECEIVED',
  IN_WAREHOUSE = 'IN_WAREHOUSE',
  CONSOLIDATED = 'CONSOLIDATED',
  IN_TRANSIT = 'IN_TRANSIT',
  IN_CUSTOMS = 'IN_CUSTOMS',
  IN_LOCAL_WAREHOUSE = 'IN_LOCAL_WAREHOUSE',
  OUT_FOR_DELIVERY = 'OUT_FOR_DELIVERY',
  DELIVERED = 'DELIVERED',
}

export enum CourierOrigin {
  USPS = 'USPS',
  FEDEX = 'FEDEX',
  UPS = 'UPS',
  DHL = 'DHL',
  AMAZON = 'AMAZON',
  OTHER = 'OTHER',
}

export enum CargoType {
  GENERAL = 'GENERAL',
  FRAGILE = 'FRAGILE',
  HAZARDOUS = 'HAZARDOUS',
  OVERSIZED = 'OVERSIZED',
}

export interface CreatePackageProps {
  customerId: string;
  trackingNumber: string;
  courierOrigin: CourierOrigin;
  description: string;
  declaredContent: string;
  weightLbs: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  cargoType?: CargoType;
  photoUrls?: string[];
}

export class Package extends AggregateRoot {
  customerId: string;
  trackingNumber: TrackingNumber;
  courierOrigin: CourierOrigin;
  description: string;
  declaredContent: string;
  weight: Weight;
  dimensions: Dimensions;
  cargoType: CargoType;
  status: PackageStatus;
  warehouseLocationId: string | null;
  consolidationId: string | null;
  photoUrls: string[];

  private constructor(props: CreatePackageProps, id?: string) {
    super(id);
    this.customerId = props.customerId;
    this.trackingNumber = TrackingNumber.create(props.trackingNumber);
    this.courierOrigin = props.courierOrigin;
    this.description = props.description;
    this.declaredContent = props.declaredContent;
    this.weight = Weight.create(props.weightLbs);
    this.dimensions = Dimensions.create(props.lengthCm, props.widthCm, props.heightCm);
    this.cargoType = props.cargoType ?? CargoType.GENERAL;
    this.status = PackageStatus.RECEIVED;
    this.warehouseLocationId = null;
    this.consolidationId = null;
    this.photoUrls = props.photoUrls ?? [];
  }

  static create(props: CreatePackageProps): Package {
    const pkg = new Package(props);

    pkg.addDomainEvent(
      new PackageReceivedEvent(
        pkg.id,
        pkg.customerId,
        pkg.trackingNumber.getValue(),
        pkg.weight.getValue(),
      ),
    );

    return pkg;
  }

  /**
   * Reconstituir desde la base de datos (sin disparar eventos).
   */
  static reconstitute(props: CreatePackageProps & { id: string; status: PackageStatus }): Package {
    const pkg = new Package(props, props.id);
    pkg.status = props.status;
    return pkg;
  }

  getChargeableWeightLbs(): number {
    const volumetric = this.dimensions.calculateVolumetricWeightLbs();
    return Weight.chargeableWeight(this.weight, volumetric);
  }

  assignToLocation(locationId: string): void {
    this.warehouseLocationId = locationId;
    this.status = PackageStatus.IN_WAREHOUSE;
    this.updatedAt = new Date();
  }

  markAsConsolidated(consolidationId: string): void {
    this.consolidationId = consolidationId;
    this.status = PackageStatus.CONSOLIDATED;
    this.updatedAt = new Date();
  }

  changeStatus(newStatus: PackageStatus): void {
    this.status = newStatus;
    this.updatedAt = new Date();
  }
}
