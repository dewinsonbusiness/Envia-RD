# Arquitectura del Sistema - Envia RD

## Stack Tecnologico NestJS + DDD + Clean Architecture + Monolito Modular

---

## 1. Bounded Contexts (Contextos Delimitados)

Los 19 modulos se agrupan en **7 Bounded Contexts** + 1 capa de infraestructura compartida:

```
+------------------------------------------------------------------+
|                        ENVIA RD - SISTEMA                        |
+------------------------------------------------------------------+
|                                                                  |
|  [IAM]          [CRM]           [WAREHOUSE]      [SHIPPING]     |
|  Seguridad      Clientes        Paquetes         Logistica      |
|  Auditoria      Casillero       Almacen          Tracking       |
|  Roles          Portal          Consolidacion    Ultima Milla   |
|                                 Compras Asist.   Carga Mar/Aer  |
|                                                                  |
|  [FINANCE]      [SUPPORT]       [OPERATIONS]                    |
|  Cotizacion     Reclamos        Sucursales                      |
|  Facturacion    Incidencias     RRHH                            |
|  Aduanas        Seguros         Reportes/BI                     |
|  Contabilidad                                                    |
|                                                                  |
+------------------------------------------------------------------+
|              SHARED KERNEL / INFRAESTRUCTURA                     |
|  Integraciones: DGA, DGII, Azul, CardNet, WhatsApp, Couriers   |
|  Event Bus, Database, Cache, File Storage, Guards               |
+------------------------------------------------------------------+
```

### Mapeo de Modulos a Bounded Contexts:

| Bounded Context | Modulos del Plan | Responsabilidad |
|---|---|---|
| **IAM** (Identity & Access) | #19 Seguridad y Auditoria | Autenticacion, autorizacion, roles, permisos, audit log, Ley 172-13 |
| **CRM** (Customer) | #1 Gestion de Clientes, #10 Casillero Virtual, #15 Portal Cliente | Clientes, casilleros, cuentas corporativas, autoservicio |
| **Warehouse** (Almacen) | #2 Recepcion Paquetes, #3 Consolidacion/Almacen, #11 Compras Asistidas | Ingreso de paquetes, bodega, consolidacion, compras por encargo |
| **Shipping** (Envios) | #7 Tracking, #8 Ultima Milla, #9 Carga Maritima/Aerea | Tracking real-time, rutas, contenedores, B/L, AWB, entregas |
| **Finance** (Finanzas) | #4 Cotizacion, #5 Facturacion, #6 Aduanas, #13 Contabilidad | Tarifas, NCF/DGII, DUA/DGA, ITBIS, aranceles, 606/607/608 |
| **Support** (Soporte) | #12 Reclamos e Incidencias | Tickets, seguros, reembolsos, compensaciones |
| **Operations** (Operaciones) | #14 Reportes/BI, #16 Sucursales, #17 RRHH | KPIs, dashboards, multi-sucursal, personal, comisiones |

### Comunicacion entre Contextos:

```
CRM ──(ClienteCreado)──> WAREHOUSE (asigna casillero)
WAREHOUSE ──(PaqueteRecibido)──> SHIPPING (inicia tracking)
WAREHOUSE ──(PaqueteRecibido)──> FINANCE (genera cotizacion)
SHIPPING ──(PaqueteEnAduana)──> FINANCE (calcula impuestos)
FINANCE ──(FacturaGenerada)──> CRM (notifica al cliente)
SHIPPING ──(PaqueteEntregado)──> SUPPORT (cierra caso si existe)
SHIPPING ──(EstadoCambiado)──> CRM (notificacion via WhatsApp/SMS)
```

Los contextos se comunican **exclusivamente** mediante eventos de dominio (Event Bus),
nunca por llamadas directas entre modulos. Esto garantiza bajo acoplamiento.

---

## 2. Stack Tecnologico Complementario

| Capa | Tecnologia | Justificacion |
|---|---|---|
| **Framework** | NestJS 11 + TypeScript | Arquitectura modular, DI nativa, decoradores |
| **ORM** | Prisma | Type-safe, migraciones, excelente DX |
| **Base de Datos** | PostgreSQL 16 | ACID, PostGIS (rutas), JSONB (docs aduanales) |
| **Cache** | Redis | Sesiones, cache de tarifas, rate limiting |
| **Colas** | BullMQ + Redis | Notificaciones, calculos aduanales, reportes async |
| **Tiempo Real** | Socket.IO (@nestjs/websockets) | Tracking en vivo de paquetes |
| **Eventos** | @nestjs/event-emitter | Eventos de dominio dentro del monolito |
| **Auth** | Passport + JWT + bcrypt | Autenticacion stateless, roles/permisos |
| **Validacion** | class-validator + class-transformer | DTOs validados automaticamente |
| **Documentacion** | @nestjs/swagger (OpenAPI) | Auto-generada desde decoradores |
| **Storage** | MinIO (S3 compatible) | Fotos paquetes, documentos aduanales, facturas PDF |
| **Notificaciones** | WhatsApp Business API, Twilio (SMS), Nodemailer | Multi-canal |
| **Monitoreo** | Pino (logger) + Prometheus + Grafana | Observabilidad |
| **Testing** | Jest + Supertest | Unit + Integration + E2E |

---

## 3. Estructura de Carpetas (Clean Architecture + DDD)

```
envia-rd/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── src/
│   ├── main.ts
│   ├── app.module.ts
│   │
│   ├── config/                              # Configuracion centralizada
│   │   ├── database.config.ts
│   │   ├── redis.config.ts
│   │   ├── queue.config.ts
│   │   └── app.config.ts
│   │
│   ├── shared/                              # SHARED KERNEL
│   │   ├── shared.module.ts
│   │   ├── domain/
│   │   │   ├── base.entity.ts               # Entidad base con id, timestamps
│   │   │   ├── aggregate-root.ts            # Aggregate root con eventos
│   │   │   ├── value-objects/
│   │   │   │   └── ...                      # VOs compartidos (Money, etc.)
│   │   │   ├── events/
│   │   │   │   └── domain-event.interface.ts
│   │   │   └── interfaces/
│   │   │       ├── repository.interface.ts  # Contrato base de repositorio
│   │   │       └── use-case.interface.ts    # Contrato base de caso de uso
│   │   └── infrastructure/
│   │       ├── database/
│   │       │   └── prisma.service.ts
│   │       ├── event-bus/
│   │       │   └── event-emitter.bus.ts     # Implementacion del bus de eventos
│   │       ├── interceptors/
│   │       │   └── logging.interceptor.ts
│   │       ├── filters/
│   │       │   └── http-exception.filter.ts
│   │       └── guards/
│   │           └── roles.guard.ts
│   │
│   └── modules/                             # BOUNDED CONTEXTS
│       │
│       ├── iam/                             # --- IAM Context ---
│       │   ├── iam.module.ts
│       │   ├── domain/
│       │   │   ├── entities/
│       │   │   │   ├── user.entity.ts
│       │   │   │   └── role.entity.ts
│       │   │   ├── value-objects/
│       │   │   │   └── email.vo.ts
│       │   │   ├── events/
│       │   │   │   └── user-created.event.ts
│       │   │   └── repositories/
│       │   │       └── user-repository.interface.ts
│       │   ├── application/
│       │   │   ├── use-cases/
│       │   │   │   ├── register-user.use-case.ts
│       │   │   │   └── login.use-case.ts
│       │   │   └── dtos/
│       │   │       ├── register-user.dto.ts
│       │   │       └── login.dto.ts
│       │   └── infrastructure/
│       │       ├── controllers/
│       │       │   └── auth.controller.ts
│       │       ├── repositories/
│       │       │   └── prisma-user.repository.ts
│       │       └── strategies/
│       │           └── jwt.strategy.ts
│       │
│       ├── crm/                             # --- CRM Context ---
│       │   ├── crm.module.ts
│       │   ├── domain/
│       │   │   ├── entities/
│       │   │   │   ├── customer.entity.ts
│       │   │   │   └── mailbox.entity.ts
│       │   │   ├── value-objects/
│       │   │   │   ├── rnc.vo.ts            # RNC (Registro Nacional Contribuyente)
│       │   │   │   └── cedula.vo.ts
│       │   │   ├── events/
│       │   │   │   └── customer-registered.event.ts
│       │   │   └── repositories/
│       │   │       └── customer-repository.interface.ts
│       │   ├── application/
│       │   │   ├── use-cases/
│       │   │   │   ├── register-customer.use-case.ts
│       │   │   │   └── assign-mailbox.use-case.ts
│       │   │   └── dtos/
│       │   └── infrastructure/
│       │       ├── controllers/
│       │       │   ├── customer.controller.ts
│       │       │   └── mailbox.controller.ts
│       │       └── repositories/
│       │
│       ├── warehouse/                       # --- WAREHOUSE Context ---
│       │   ├── warehouse.module.ts
│       │   ├── domain/
│       │   │   ├── entities/
│       │   │   │   ├── package.entity.ts
│       │   │   │   ├── warehouse-location.entity.ts
│       │   │   │   └── consolidation.entity.ts
│       │   │   ├── value-objects/
│       │   │   │   ├── tracking-number.vo.ts
│       │   │   │   ├── dimensions.vo.ts
│       │   │   │   └── weight.vo.ts
│       │   │   ├── events/
│       │   │   │   ├── package-received.event.ts
│       │   │   │   └── package-consolidated.event.ts
│       │   │   └── repositories/
│       │   │       └── package-repository.interface.ts
│       │   ├── application/
│       │   │   ├── use-cases/
│       │   │   │   ├── receive-package.use-case.ts
│       │   │   │   ├── consolidate-packages.use-case.ts
│       │   │   │   └── assign-location.use-case.ts
│       │   │   └── dtos/
│       │   │       ├── receive-package.dto.ts
│       │   │       └── consolidate-packages.dto.ts
│       │   └── infrastructure/
│       │       ├── controllers/
│       │       │   └── package.controller.ts
│       │       ├── repositories/
│       │       │   └── prisma-package.repository.ts
│       │       └── listeners/
│       │           └── package-events.listener.ts
│       │
│       ├── shipping/                        # --- SHIPPING Context ---
│       │   ├── shipping.module.ts
│       │   ├── domain/
│       │   │   ├── entities/
│       │   │   │   ├── shipment.entity.ts
│       │   │   │   ├── route.entity.ts
│       │   │   │   ├── container.entity.ts
│       │   │   │   └── delivery.entity.ts
│       │   │   ├── value-objects/
│       │   │   │   ├── bill-of-lading.vo.ts
│       │   │   │   └── airway-bill.vo.ts
│       │   │   ├── events/
│       │   │   │   ├── shipment-status-changed.event.ts
│       │   │   │   └── delivery-completed.event.ts
│       │   │   └── repositories/
│       │   ├── application/
│       │   │   ├── use-cases/
│       │   │   └── dtos/
│       │   └── infrastructure/
│       │       ├── controllers/
│       │       ├── repositories/
│       │       ├── gateways/
│       │       │   └── tracking.gateway.ts  # WebSocket para tracking real-time
│       │       └── listeners/
│       │
│       ├── finance/                         # --- FINANCE Context ---
│       │   ├── finance.module.ts
│       │   ├── domain/
│       │   │   ├── entities/
│       │   │   │   ├── quotation.entity.ts
│       │   │   │   ├── invoice.entity.ts
│       │   │   │   └── customs-declaration.entity.ts
│       │   │   ├── value-objects/
│       │   │   │   ├── money.vo.ts
│       │   │   │   └── ncf.vo.ts            # Numero Comprobante Fiscal
│       │   │   ├── services/
│       │   │   │   ├── pricing-calculator.domain-service.ts
│       │   │   │   └── tax-calculator.domain-service.ts
│       │   │   ├── events/
│       │   │   │   ├── quotation-created.event.ts
│       │   │   │   └── invoice-generated.event.ts
│       │   │   └── repositories/
│       │   ├── application/
│       │   │   ├── use-cases/
│       │   │   │   ├── calculate-quotation.use-case.ts
│       │   │   │   └── generate-invoice.use-case.ts
│       │   │   └── dtos/
│       │   └── infrastructure/
│       │       ├── controllers/
│       │       │   ├── quotation.controller.ts
│       │       │   └── invoice.controller.ts
│       │       ├── repositories/
│       │       ├── adapters/
│       │       │   ├── dga.adapter.ts       # Direccion General de Aduanas
│       │       │   ├── dgii.adapter.ts      # Impuestos Internos
│       │       │   ├── azul-payment.adapter.ts
│       │       │   └── cardnet-payment.adapter.ts
│       │       └── listeners/
│       │
│       ├── support/                         # --- SUPPORT Context ---
│       │   ├── support.module.ts
│       │   ├── domain/
│       │   ├── application/
│       │   └── infrastructure/
│       │
│       └── operations/                      # --- OPERATIONS Context ---
│           ├── operations.module.ts
│           ├── domain/
│           ├── application/
│           └── infrastructure/
│
├── test/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── docker-compose.yml
├── .env.example
└── ARCHITECTURE.md
```

### Patron Clean Architecture dentro de cada Bounded Context:

```
bounded-context/
├── domain/           # CAPA DE DOMINIO (sin dependencias externas)
│   ├── entities/     # Entidades y Aggregate Roots
│   ├── value-objects/# Objetos de valor inmutables
│   ├── events/       # Eventos de dominio
│   ├── services/     # Servicios de dominio (logica pura)
│   └── repositories/ # INTERFACES (contratos, no implementaciones)
│
├── application/      # CAPA DE APLICACION (orquesta el dominio)
│   ├── use-cases/    # Casos de uso (1 clase = 1 operacion)
│   └── dtos/         # Data Transfer Objects (entrada/salida)
│
└── infrastructure/   # CAPA DE INFRAESTRUCTURA (implementaciones)
    ├── controllers/  # HTTP Controllers (REST API)
    ├── repositories/ # Implementaciones concretas (Prisma, etc.)
    ├── adapters/     # Adaptadores a servicios externos
    ├── gateways/     # WebSocket gateways
    └── listeners/    # Event listeners (reaccionan a eventos de dominio)
```

**Regla de Dependencia (Dependency Rule):**
```
Infrastructure -> Application -> Domain
     ↓                ↓            ↓
  (Prisma,         (Use Cases,   (Entities,
   Controllers,     DTOs)         VOs, Events)
   Adapters)                      SIN dependencias
```

La capa de Dominio NUNCA importa nada de Application o Infrastructure.
La capa de Application NUNCA importa nada de Infrastructure.

---

## 4. Ejemplo Practico de Codigo

Ver archivos scaffold en:
- `src/shared/` - Kernel compartido
- `src/modules/warehouse/` - Recepcion y Registro de Paquetes (flujo completo)
- `src/modules/finance/` - Calculo de Cotizacion (flujo completo)

---

## 5. Estrategia de Integraciones y Eventos

### Eventos de Dominio (Comunicacion Interna)

Los bounded contexts se comunican mediante un Event Bus basado en `@nestjs/event-emitter`.
Cada Aggregate Root acumula eventos y el Use Case los publica al finalizar.

```
[Warehouse]                    [Finance]                    [Shipping]
    |                              |                            |
 ReceivePackage                    |                            |
    |                              |                            |
 emit(PackageReceived) -----> onPackageReceived() -------> onPackageReceived()
                              calcularCotizacion()         iniciarTracking()
```

### Integraciones Externas (Puertos y Adaptadores)

Las integraciones externas NUNCA se llaman directamente desde la logica de negocio.
Se usan interfaces (Puertos) en la capa de dominio e implementaciones (Adaptadores)
en la capa de infraestructura, inyectadas via DI de NestJS.

```typescript
// PUERTO (dominio) - define QUE necesito
interface PaymentGateway {
  charge(amount: Money, method: PaymentMethod): Promise<PaymentResult>;
}

// ADAPTADOR (infraestructura) - define COMO lo hago
class AzulPaymentAdapter implements PaymentGateway {
  charge(amount: Money, method: PaymentMethod): Promise<PaymentResult> {
    // Llamada real a la API de Azul
  }
}

class CardNetPaymentAdapter implements PaymentGateway {
  charge(amount: Money, method: PaymentMethod): Promise<PaymentResult> {
    // Llamada real a la API de CardNet
  }
}
```

Cambiar de Azul a CardNet = cambiar UNA linea en el modulo, sin tocar logica de negocio.

### Integraciones externas como Jobs Async (BullMQ):

Operaciones pesadas como reportes DGII (606/607/608), consultas DGA,
y envio masivo de notificaciones se procesan en colas:

```
[Use Case] -> emit(InvoiceGenerated) -> [Listener] -> addJob(queue) -> [Processor]
                                                                           |
                                                                    DGII API (async)
                                                                    WhatsApp API
                                                                    Email service
```
