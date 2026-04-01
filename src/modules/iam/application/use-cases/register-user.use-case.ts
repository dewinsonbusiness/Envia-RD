import { Injectable, Inject, ConflictException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import type { IUserRepository } from '../../domain/repositories/user-repository.interface';
import { USER_REPOSITORY } from '../../domain/repositories/user-repository.interface';
import { User } from '../../domain/entities/user.entity';
import { DomainEventBus } from '../../../../shared/infrastructure/event-bus/event-emitter.bus';
import { RegisterUserDto, UserResponseDto } from '../dtos/auth.dto';

@Injectable()
export class RegisterUserUseCase {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepository: IUserRepository,
    private readonly eventBus: DomainEventBus,
  ) {}

  async execute(dto: RegisterUserDto): Promise<UserResponseDto> {
    const existing = await this.userRepository.findByUsername(dto.username);
    if (existing) {
      throw new ConflictException(`El usuario '${dto.username}' ya existe`);
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const user = User.create({
      username: dto.username,
      hashedPassword,
      firstName: dto.firstName,
      lastName: dto.lastName,
      email: dto.email,
      role: dto.role,
      branchId: dto.branchId,
    });

    const saved = await this.userRepository.save(user);
    this.eventBus.publishAll(user.clearEvents());

    return this.toResponse(saved);
  }

  private toResponse(user: User): UserResponseDto {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
    };
  }
}
