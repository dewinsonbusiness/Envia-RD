import {
  Controller,
  Post,
  Get,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiConsumes, ApiBody } from '@nestjs/swagger';
import { RegisterUserUseCase } from '../../application/use-cases/register-user.use-case';
import { LoginUseCase } from '../../application/use-cases/login.use-case';
import { RegisterUserDto, LoginDto, LoginResponseDto, UserResponseDto } from '../../application/dtos/auth.dto';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { RolesGuard } from '../guards/roles.guard';
import { Roles } from '../decorators/roles.decorator';
import { CurrentUser } from '../decorators/current-user.decorator';
import { UserRole } from '../../domain/entities/user.entity';

@ApiTags('IAM - Autenticación')
@Controller('api/v1/auth')
export class AuthController {
  constructor(
    private readonly registerUserUseCase: RegisterUserUseCase,
    private readonly loginUseCase: LoginUseCase,
  ) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Registrar un nuevo usuario del sistema' })
  @ApiResponse({ status: 201, description: 'Usuario registrado exitosamente' })
  @ApiResponse({ status: 409, description: 'El nombre de usuario ya existe' })
  async register(@Body() dto: RegisterUserDto): Promise<UserResponseDto> {
    return this.registerUserUseCase.execute(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Iniciar sesión' })
  @ApiResponse({ status: 200, description: 'Login exitoso, retorna JWT' })
  @ApiResponse({ status: 401, description: 'Credenciales inválidas' })
  async login(@Body() dto: LoginDto): Promise<LoginResponseDto> {
    return this.loginUseCase.execute(dto);
  }

  /**
   * Endpoint OAuth2 Password Flow para Swagger UI.
   * Acepta username/password como form-data y retorna access_token en formato estándar.
   */
  @Post('token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'OAuth2 token endpoint (usado por Swagger Authorize)' })
  @ApiConsumes('application/x-www-form-urlencoded', 'application/json')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['username', 'password'],
      properties: {
        username: { type: 'string', example: 'admin' },
        password: { type: 'string', example: 'Contraseña123' },
        grant_type: { type: 'string', example: 'password' },
      },
    },
  })
  async token(@Body() body: { username: string; password: string }): Promise<{ access_token: string; token_type: string }> {
    const result = await this.loginUseCase.execute({
      username: body.username,
      password: body.password,
    });
    return { access_token: result.accessToken, token_type: 'bearer' };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Obtener perfil del usuario autenticado' })
  async me(@CurrentUser() user: any) {
    return user;
  }

  @Get('users')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Listar todos los usuarios (ADMIN/MANAGER)' })
  async listUsers() {
    // Acceso directo al repositorio se hace mediante use case en producción real,
    // pero para este endpoint simple lo delegamos al use case de registro.
    // Este endpoint puede expandirse con un ListUsersUseCase.
    return { message: 'Endpoint disponible para expansión con ListUsersUseCase' };
  }
}
