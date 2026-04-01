import { Money, Currency } from '../value-objects/money.vo';

/**
 * Servicio de Dominio - Calculo de tarifas.
 * Logica de negocio PURA, sin dependencias de infraestructura.
 *
 * Reglas de negocio para embarques en RD:
 * - Se cobra por el MAYOR entre peso real y peso volumetrico
 * - Tarifa base por libra segun zona/provincia
 * - Recargo por tipo de carga (fragil, peligrosa, sobredimensionada)
 * - Recargo por combustible (porcentaje variable)
 * - ITBIS 18% sobre el servicio
 */

export enum Zone {
  SANTO_DOMINGO = 'SANTO_DOMINGO',
  DISTRITO_NACIONAL = 'DISTRITO_NACIONAL',
  SANTIAGO = 'SANTIAGO',
  ZONA_NORTE = 'ZONA_NORTE',
  ZONA_SUR = 'ZONA_SUR',
  ZONA_ESTE = 'ZONA_ESTE',
  PUNTA_CANA = 'PUNTA_CANA',
}

export enum CargoTypePricing {
  GENERAL = 'GENERAL',
  FRAGILE = 'FRAGILE',
  HAZARDOUS = 'HAZARDOUS',
  OVERSIZED = 'OVERSIZED',
}

export interface PricingInput {
  realWeightLbs: number;
  volumetricWeightLbs: number;
  zone: Zone;
  cargoType: CargoTypePricing;
  fuelSurchargePercent?: number;
}

export interface PricingBreakdown {
  chargeableWeightLbs: number;
  ratePerLb: Money;
  baseFreight: Money;
  cargoSurcharge: Money;
  fuelSurcharge: Money;
  subtotal: Money;
  itbis: Money;       // ITBIS 18%
  total: Money;
}

// Tarifas base por libra segun zona (en DOP)
const ZONE_RATES: Record<Zone, number> = {
  [Zone.SANTO_DOMINGO]: 85,
  [Zone.DISTRITO_NACIONAL]: 85,
  [Zone.SANTIAGO]: 95,
  [Zone.ZONA_NORTE]: 110,
  [Zone.ZONA_SUR]: 115,
  [Zone.ZONA_ESTE]: 105,
  [Zone.PUNTA_CANA]: 120,
};

// Recargos por tipo de carga (porcentaje sobre flete base)
const CARGO_SURCHARGE: Record<CargoTypePricing, number> = {
  [CargoTypePricing.GENERAL]: 0,
  [CargoTypePricing.FRAGILE]: 0.15,     // +15%
  [CargoTypePricing.HAZARDOUS]: 0.30,   // +30%
  [CargoTypePricing.OVERSIZED]: 0.25,   // +25%
};

const ITBIS_RATE = 0.18; // 18% impuesto dominicano

export class PricingCalculator {
  static calculate(input: PricingInput): PricingBreakdown {
    // 1. Peso cobrable = el MAYOR entre real y volumetrico
    const chargeableWeightLbs = Math.max(
      input.realWeightLbs,
      input.volumetricWeightLbs,
    );

    // 2. Tarifa base por libra segun zona
    const ratePerLb = Money.create(ZONE_RATES[input.zone], Currency.DOP);

    // 3. Flete base = peso cobrable x tarifa por libra
    const baseFreight = ratePerLb.multiply(chargeableWeightLbs);

    // 4. Recargo por tipo de carga
    const cargoSurchargePercent = CARGO_SURCHARGE[input.cargoType];
    const cargoSurcharge = baseFreight.multiply(cargoSurchargePercent);

    // 5. Recargo por combustible (default 8%)
    const fuelPercent = input.fuelSurchargePercent ?? 0.08;
    const fuelSurcharge = baseFreight.multiply(fuelPercent);

    // 6. Subtotal antes de impuestos
    const subtotal = baseFreight.add(cargoSurcharge).add(fuelSurcharge);

    // 7. ITBIS 18%
    const itbis = subtotal.multiply(ITBIS_RATE);

    // 8. Total
    const total = subtotal.add(itbis);

    return {
      chargeableWeightLbs,
      ratePerLb,
      baseFreight,
      cargoSurcharge,
      fuelSurcharge,
      subtotal,
      itbis,
      total,
    };
  }
}
