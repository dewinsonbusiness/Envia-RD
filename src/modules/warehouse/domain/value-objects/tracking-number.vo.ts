export class TrackingNumber {
  private constructor(private readonly value: string) {}

  static create(value: string): TrackingNumber {
    if (!value || value.trim().length === 0) {
      throw new Error('Tracking number cannot be empty');
    }
    return new TrackingNumber(value.trim().toUpperCase());
  }

  getValue(): string {
    return this.value;
  }

  equals(other: TrackingNumber): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
