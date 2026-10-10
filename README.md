# Envia RD

API backend para una empresa de courier y envíos internacionales en República Dominicana: casilleros virtuales, recepción y consolidación de paquetes, tracking en tiempo real, cotización, facturación con NCF y aduanas.

> **Estado:** en desarrollo. La arquitectura completa está definida en [ARCHITECTURE.md](./ARCHITECTURE.md); los flujos de **Warehouse** (recepción de paquetes) y **Finance** (cotización) están implementados de punta a punta como referencia.

## Arquitectura

**NestJS · DDD · Clean Architecture · Monolito modular**

- **7 bounded contexts:** IAM, CRM, Warehouse, Shipping, Finance, Support y Operations, más un shared kernel.
- **Capas por contexto:** `domain` (entidades, value objects, eventos, puertos) → `application` (casos de uso, DTOs) → `infrastructure` (controllers, repositorios Prisma, adaptadores).
- **Comunicación por eventos de dominio:** los contextos nunca se llaman directamente (`PaqueteRecibido` → inicia tracking y genera cotización).
- **Puertos y adaptadores** para integraciones externas (DGII, DGA, pasarelas Azul y CardNet, WhatsApp): cambiar de proveedor no toca la lógica de negocio.

```
Infrastructure  ->  Application  ->  Domain (sin dependencias)
```

## Stack

| Capa | Tecnología |
|---|---|
| Framework | NestJS 11 + TypeScript |
| Datos | PostgreSQL + Prisma |
| Cache y colas | Redis + BullMQ |
| Tiempo real | Socket.IO |
| Auth | Passport + JWT + bcrypt, roles y permisos |
| Validación | class-validator / class-transformer |
| Documentación | Swagger (OpenAPI) |
| Testing | Jest + Supertest |

## Cómo ejecutarlo

```bash
pnpm install
cp .env.example .env      # configura DATABASE_URL
pnpm prisma migrate dev
pnpm run start:dev
```

Pruebas:

```bash
pnpm run test
pnpm run test:e2e
```

## Autor

**Dewinson Cruz**, desarrollador Full Stack (Angular · NestJS) · [GitHub](https://github.com/dewinsonbusiness) · [dewinson.dev](https://dewinson.dev)
