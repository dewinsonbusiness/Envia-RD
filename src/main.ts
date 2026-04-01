import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { PrismaExceptionFilter } from './shared/infrastructure/filters/prisma-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Filtro global de errores de Prisma
  app.useGlobalFilters(new PrismaExceptionFilter());

  // Validacion global de DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // CORS
  app.enableCors();

  // Swagger / OpenAPI
  const config = new DocumentBuilder()
    .setTitle('Envia RD - API')
    .setDescription('Sistema de Gestion de Embarques y Logistica para Republica Dominicana')
    .setVersion('1.0')
    .addOAuth2(
      {
        type: 'oauth2',
        flows: {
          password: {
            tokenUrl: '/api/v1/auth/token',
            scopes: {},
          },
        },
      },
      'access-token',
    )
    .addTag('IAM - Autenticación', 'Registro, login y gestión de usuarios del sistema')
    .addTag('CRM - Clientes', 'Gestión de clientes (persona física y jurídica)')
    .addTag('Warehouse - Paquetes', 'Recepcion, registro y gestion de paquetes')
    .addTag('Finance - Cotizaciones', 'Calculo de tarifas, cotizaciones e ITBIS')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      initOAuth: {
        clientId: '',
        usePkceWithAuthorizationCodeGrant: false,
      },
      persistAuthorization: true,
    },
  });

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  console.log(`
  =========================================
   Envia RD API running on port ${port}
   Swagger: http://localhost:${port}/api/docs
  =========================================
  `);
}

bootstrap();
