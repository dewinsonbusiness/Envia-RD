export class Dimensions {
  private constructor(
    private readonly lengthCm: number,
    private readonly widthCm: number,
    private readonly heightCm: number,
  ) {}

  static create(lengthCm: number, widthCm: number, heightCm: number): Dimensions {
    if (lengthCm <= 0 || widthCm <= 0 || heightCm <= 0) {
      throw new Error('All dimensions must be greater than zero');
    }
    return new Dimensions(lengthCm, widthCm, heightCm);
  }

  getLength(): number {
    return this.lengthCm;
  }

  getWidth(): number {
    return this.widthCm;
  }

  getHeight(): number {
    return this.heightCm;
  }

  /**
   * Peso volumetrico en libras.
   * Formula estandar: (L x W x H) / 5000 para cm -> kg, luego x 2.20462 para libras.
   * Factor DIM usado en la industria de courier en RD.
   */
  calculateVolumetricWeightLbs(): number {
    const volumetricKg =
      (this.lengthCm * this.widthCm * this.heightCm) / 5000;
    return Math.round(volumetricKg * 2.20462 * 100) / 100;
  }

  toString(): string {
    return `${this.lengthCm}x${this.widthCm}x${this.heightCm} cm`;
  }
}
