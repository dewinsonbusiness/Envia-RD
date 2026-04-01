import { AggregateRoot } from '../../../../shared/domain/aggregate-root';
import { UserRegisteredEvent } from '../events/user-registered.event';

export enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  OPERATOR = 'OPERATOR',
  WAREHOUSE_STAFF = 'WAREHOUSE_STAFF',
  DRIVER = 'DRIVER',
  ACCOUNTANT = 'ACCOUNTANT',
  CUSTOMER_SERVICE = 'CUSTOMER_SERVICE',
}

export interface CreateUserProps {
  username: string;
  hashedPassword: string;
  firstName: string;
  lastName: string;
  role?: UserRole;
  email?: string;
  branchId?: string;
}

export class User extends AggregateRoot {
  username: string;
  email: string | null;
  password: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  isActive: boolean;
  branchId: string | null;

  private constructor(props: CreateUserProps, id?: string) {
    super(id);
    this.username = props.username;
    this.email = props.email ?? null;
    this.password = props.hashedPassword;
    this.firstName = props.firstName;
    this.lastName = props.lastName;
    this.role = props.role ?? UserRole.OPERATOR;
    this.isActive = true;
    this.branchId = props.branchId ?? null;
  }

  static create(props: CreateUserProps): User {
    const user = new User(props);
    user.addDomainEvent(new UserRegisteredEvent(user.id, user.username, user.role));
    return user;
  }

  static reconstitute(
    props: CreateUserProps & { id: string; isActive: boolean },
  ): User {
    const user = new User(props, props.id);
    user.isActive = props.isActive;
    return user;
  }

  deactivate(): void {
    this.isActive = false;
    this.updatedAt = new Date();
  }

  changeRole(role: UserRole): void {
    this.role = role;
    this.updatedAt = new Date();
  }
}
