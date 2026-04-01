import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { PackageReceivedEvent } from '../../../warehouse/domain/events/package-received.event';

/**
 * Listener del contexto Finance que reacciona a eventos de otros contextos.
 * Ejemplo: cuando Warehouse emite PackageReceivedEvent,
 * Finance genera automaticamente una cotizacion.
 */
@Injectable()
export class FinanceEventsListener {
  private readonly logger = new Logger(FinanceEventsListener.name);

  @OnEvent('warehouse.package.received')
  async handlePackageReceived(event: PackageReceivedEvent): Promise<void> {
    this.logger.log(
      `[Finance] Paquete recibido detectado: ${event.trackingNumber} - Generando cotizacion automatica...`,
    );

    // TODO: Inyectar CalculateQuotationUseCase y generar cotizacion automatica
    // Se necesita obtener zona del cliente y calcular peso volumetrico
  }
}
