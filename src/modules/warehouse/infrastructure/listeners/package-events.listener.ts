import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { PackageReceivedEvent } from '../../domain/events/package-received.event';

/**
 * Listener que reacciona a eventos del contexto Warehouse.
 * Aqui se orquestan las acciones cross-context:
 * - Notificar al cliente (CRM/WhatsApp)
 * - Generar cotizacion automatica (Finance)
 * - Iniciar tracking (Shipping)
 */
@Injectable()
export class PackageEventsListener {
  private readonly logger = new Logger(PackageEventsListener.name);

  @OnEvent('warehouse.package.received')
  async handlePackageReceived(event: PackageReceivedEvent): Promise<void> {
    this.logger.log(
      `Paquete recibido: ${event.trackingNumber} | Cliente: ${event.customerId} | Peso: ${event.weightLbs} lbs`,
    );

    // TODO: Llamar al modulo Finance para generar cotizacion automatica
    // TODO: Llamar al modulo Shipping para iniciar tracking
    // TODO: Llamar al modulo CRM para notificar al cliente via WhatsApp
  }
}
