import {
  ModuleProcessKey,
  ModuleProcessesCatalog,
  moduleProcess,
} from './module-process.model';

/** Catálogos alineados al menú Procesos de Datum (scrMain). */
export const MODULE_PROCESSES_CATALOGS: Record<
  ModuleProcessKey,
  ModuleProcessesCatalog
> = {
  accounting: {
    key: 'accounting',
    title: 'contabilidad - procesos',
    processes: [
      moduleProcess('accounting-1', 'procesar asientos diferidos'),
      moduleProcess('accounting-2', 'reversar asientos actuales'),
      moduleProcess('accounting-3', 'contabilizar desde plantillas'),
      moduleProcess('accounting-4', 'recalcular saldos de cuentas contables'),
      moduleProcess('accounting-5', 'generar asiento apertura ejercicio'),
    ],
  },
  treasury: {
    key: 'treasury',
    title: 'bancos y cajas - procesos',
    processes: [
      moduleProcess('treasury-1', 'conciliar cuentas bancarias'),
      moduleProcess('treasury-2', 'impuesto al débito bancario - procesar'),
      moduleProcess('treasury-3', 'impuesto al débito bancario - reversar'),
      moduleProcess('treasury-4', 'transferencias'),
      moduleProcess('treasury-5', 'devolución de cheques'),
      moduleProcess('treasury-6', 'devolución de cheques de alimentación'),
      moduleProcess('treasury-7', 'cheques de alimentación falsificados'),
      moduleProcess('treasury-8', 'anulación de cancelaciones a partir de un cheque de alimentación'),
      moduleProcess('treasury-9', 'actualización de número para depósitos temporales'),
    ],
  },
  hr: {
    key: 'hr',
    title: 'recursos humanos - procesos',
    processes: [
      moduleProcess('hr-1', 'procesar contrato de nómina'),
      moduleProcess('hr-2', 'reversar contrato nómina'),
      moduleProcess('hr-3', 'reprocesar conceptos a trabajadores'),
      moduleProcess('hr-4', 'pagar contrato de nómina'),
    ],
  },
  providers: {
    key: 'providers',
    title: 'proveedores - procesos',
    processes: [
      moduleProcess('providers-1', 'histórico de cxp - procesar movimientos cancelados a histórico'),
      moduleProcess('providers-2', 'histórico de cxp - reversar movimientos de histórico'),
      moduleProcess('providers-3', 'reconstrucción de movimientos de mercancías y saldos de proveedores'),
      moduleProcess('providers-4', 'programación de pagos'),
      moduleProcess('providers-5', 'retenciones iva para el seniat (archivo txt)'),
      moduleProcess('providers-6', 'retenciones islr para el seniat (archivo xml)'),
      moduleProcess('providers-7', 'asignar y/o modificar números de control compras y/o gastos'),
      moduleProcess('providers-8', 'compras a/de inventario - procesar compras a inventario'),
      moduleProcess('providers-9', 'compras a/de inventario - reversar compras de inventario'),
    ],
  },
  customers: {
    key: 'customers',
    title: 'clientes - procesos',
    processes: [
      moduleProcess('customers-1', 'reconstrucción de movimientos de mercancías y saldos de clientes'),
      moduleProcess('customers-2', 'cambio, verificación y bloqueo de estatus de clientes'),
      moduleProcess('customers-3', 'pre-pedidos a pedidos'),
      moduleProcess('customers-4', 'pre-cancelaciones a cancelaciones'),
      moduleProcess('customers-5', 'pedidos a facturación'),
      moduleProcess('customers-6', 'guías de carga/despacho'),
      moduleProcess('customers-7', 'relación de facturas'),
      moduleProcess('customers-8', 'relación de notas de crédito'),
      moduleProcess('customers-9', 'cierres - cierre diario de ventas'),
      moduleProcess('customers-10', 'cierres - cierre mensual de ventas'),
      moduleProcess('customers-11', 'cierres - reporte x'),
      moduleProcess('customers-12', 'cierres - reporte z'),
      moduleProcess('customers-13', 'cancelar cxc a partir de guía de despacho'),
      moduleProcess('customers-14', 'asignación de cuotas anuales para asesores comerciales'),
      moduleProcess('customers-15', 'reconstrucción de límites de crédito de clientes'),
      moduleProcess('customers-16', 'anulación de facturas'),
      moduleProcess('customers-17', 'asignar y/o modificar números de control fiscal'),
      moduleProcess('customers-18', 'verificación de consecutivos'),
      moduleProcess('customers-19', 'mercancias de pedidos por asesor'),
      moduleProcess('customers-20', 'relación guia pedidos'),
    ],
  },
  pos: {
    key: 'pos',
    title: 'puntos de ventas - procesos',
    processes: [
      moduleProcess('pos-1', 'reprocesar mercancías'),
      moduleProcess('pos-2', 'números de control'),
      moduleProcess('pos-3', 'reprocesar cierre de caja'),
    ],
  },
  merchandise: {
    key: 'merchandise',
    title: 'mercancías - procesos',
    processes: [
      moduleProcess('merchandise-1', 'conteos de mercancías - procesar conteo físico de mercancías'),
      moduleProcess('merchandise-2', 'conteos de mercancías - reversar conteo físico de mercancías'),
      moduleProcess('merchandise-3', 'combos de mercancías - construcción de combos de mercancías'),
      moduleProcess('merchandise-4', 'combos de mercancías - reverso de combos de mercancías'),
      moduleProcess('merchandise-5', 'reconstrucción de movimientos, existencias y costos de mercancías'),
      moduleProcess('merchandise-6', 'reconstrucción de precios de mercancías'),
      moduleProcess('merchandise-7', 'reconstrucción de ganancias de mercancías'),
      moduleProcess('merchandise-8', 'mercancías para almacenistas'),
      moduleProcess('merchandise-9', 'mercancías detallistas'),
      moduleProcess('merchandise-10', 'construcción de cuotas anuales de mercancías'),
      moduleProcess('merchandise-11', 'construcción de cuotas a partir de una compra'),
    ],
  },
  production: {
    key: 'production',
    title: 'producción - procesos',
    processes: [],
  },
  administration: {
    key: 'administration',
    title: 'administración - procesos',
    processes: [
      moduleProcess('administration-1', 'verificar base de datos'),
      moduleProcess('administration-2', 'cierre de ejercicio'),
      moduleProcess('administration-3', 'transferencia de datos a históricos'),
      moduleProcess('administration-4', 'verificación de consecutivos'),
      moduleProcess('administration-5', 'bloquear módulos por período'),
      moduleProcess('administration-6', 'desbloquear módulos por períodos'),
      moduleProcess('administration-7', 'reconversión monetaria'),
    ],
  },
};

export function getModuleProcessesCatalog(
  key: string | null | undefined
): ModuleProcessesCatalog | null {
  if (!key) { return null; }
  return MODULE_PROCESSES_CATALOGS[key as ModuleProcessKey] ?? null;
}
