import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/infrastructure/database/prisma.service';
import { IUserRepository } from '../../domain/repositories/user-repository.interface';
import { User, UserRole } from '../../domain/entities/user.entity';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<User | null> {
    const record = await this.prisma.user.findUnique({ where: { id } });
    if (!record) return null;
    return this.toDomain(record);
  }

  async findByUsername(username: string): Promise<User | null> {
    const record = await this.prisma.user.findUnique({ where: { username } });
    if (!record) return null;
    return this.toDomain(record);
  }

  async findAll(): Promise<User[]> {
    const records = await this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return records.map((r) => this.toDomain(r));
  }

  async save(user: User): Promise<User> {
    const record = await this.prisma.user.create({
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        password: user.password,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        isActive: user.isActive,
        branchId: user.branchId,
      },
    });
    return this.toDomain(record);
  }

  async update(user: User): Promise<User> {
    const record = await this.prisma.user.update({
      where: { id: user.id },
      data: {
        role: user.role,
        isActive: user.isActive,
        email: user.email,
        branchId: user.branchId,
        updatedAt: new Date(),
      },
    });
    return this.toDomain(record);
  }

  private toDomain(record: any): User {
    return User.reconstitute({
      id: record.id,
      username: record.username,
      hashedPassword: record.password,
      email: record.email,
      firstName: record.firstName,
      lastName: record.lastName,
      role: record.role as UserRole,
      isActive: record.isActive,
      branchId: record.branchId,
    });
  }
}
