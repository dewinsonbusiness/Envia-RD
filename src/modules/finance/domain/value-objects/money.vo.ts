export enum Currency {
  DOP = 'DOP', // Peso Dominicano
  USD = 'USD', // Dolar Americano
}

export class Money {
  private constructor(
    private readonly amount: number,
    private readonly currency: Currency,
  ) {}

  static create(amount: number, currency: Currency = Currency.DOP): Money {
    if (amount < 0) {
      throw new Error('Money amount cannot be negative');
    }
    return new Money(Math.round(amount * 100) / 100, currency);
  }

  static zero(currency: Currency = Currency.DOP): Money {
    return new Money(0, currency);
  }

  getAmount(): number {
    return this.amount;
  }

  getCurrency(): Currency {
    return this.currency;
  }

  add(other: Money): Money {
    this.assertSameCurrency(other);
    return Money.create(this.amount + other.amount, this.currency);
  }

  multiply(factor: number): Money {
    return Money.create(this.amount * factor, this.currency);
  }

  private assertSameCurrency(other: Money): void {
    if (this.currency !== other.currency) {
      throw new Error(
        `Cannot operate on different currencies: ${this.currency} vs ${other.currency}`,
      );
    }
  }

  toString(): string {
    return `${this.currency} ${this.amount.toFixed(2)}`;
  }
}
