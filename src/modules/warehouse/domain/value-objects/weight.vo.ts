export class Weight {
  private constructor(private readonly valueLbs: number) {}

  static create(valueLbs: number): Weight {
    if (valueLbs <= 0) {
      throw new Error('Weight must be greater than zero');
    }
    return new Weight(Math.round(valueLbs * 100) / 100);
  }

  getValue(): number {
    return this.valueLbs;
  }

  toKg(): number {
    return Math.round(this.valueLbs * 0.453592 * 100) / 100;
  }

  /**
   * Retorna el mayor entre peso real y peso volumetrico.
   * En la industria de embarques en RD, se cobra por el mayor de los dos.
   */
  static chargeableWeight(realWeight: Weight, volumetricWeightLbs: number): number {
    return Math.max(realWeight.getValue(), volumetricWeightLbs);
  }

  toString(): string {
    return `${this.valueLbs} lbs`;
  }
}
