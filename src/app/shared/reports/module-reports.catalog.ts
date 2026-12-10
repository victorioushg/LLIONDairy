import {
  ModuleReportKey,
  ModuleReportsCatalog,
  moduleReport,
} from './module-report.model';

/** Catálogos alineados al menú Reportes de Datum (scrMain). */
export const MODULE_REPORTS_CATALOGS: Record<
  ModuleReportKey,
  ModuleReportsCatalog
> = {
  treasury: {
    key: 'treasury',
    title: 'bancos y cajas - reportes',
    reports: [
      moduleReport('bank-availability', 'cuentas bancarias y disponibilidad'),
      moduleReport('bank-reconciliation', 'conciliación bancaria'),
      moduleReport('bank-monthly-balances', 'saldos de bancos mes a mes'),
      moduleReport('bank-statement', 'estado de cuenta bancario'),
      moduleReport('bank-idb', 'impuesto al débito bancario'),
      moduleReport('bank-idb-month', 'impuesto al débito bancario mes a mes'),
      moduleReport('cash-deposits', 'depósitos de caja'),
      moduleReport('cash-audits', 'arqueos de cajas'),
      moduleReport('bank-list', 'listado de bancos', ['codeFrom', 'codeTo']),
      moduleReport('returned-checks', 'cheques devueltos'),
      moduleReport('food-check-remittances', 'remesas/sobres de cheques de alimentación'),
      moduleReport('undeposited-cash', 'movimientos de caja no depositados'),
      moduleReport('cash-balance-replenishment', 'resumen reposición de saldo en caja'),
    ],
  },
  hr: {
    key: 'hr',
    title: 'recursos humanos - reportes',
    reports: [
      moduleReport('workers', 'trabajadores', ['codeFrom', 'codeTo']),
      moduleReport('worker-register', 'planilla registro de trabajador', [
        'codeFrom',
        'codeTo',
      ]),
      moduleReport('concepts-by-workers', 'conceptos y trabajadores'),
      moduleReport('pre-payroll', 'pre-nómina'),
      moduleReport('payroll-summary-by-concept', 'resumen de nómina por concepto'),
      moduleReport('payroll', 'nómina'),
      moduleReport('payroll-receipts', 'recibos de nómina'),
      moduleReport('payroll-signatures', 'listado de firmas de nómina'),
      moduleReport('accum-by-concept', 'acumulados por concepto'),
      moduleReport('concepts-by-worker-month', 'conceptos por trabajador mes a mes'),
      moduleReport('concepts-month', 'conceptos mes a mes'),
    ],
  },
  providers: {
    key: 'providers',
    title: 'proveedores - reportes',
    reports: [
      moduleReport('providers', 'proveedores', ['codeFrom', 'codeTo']),
      moduleReport('provider-movements', 'movimientos proveedores'),
      moduleReport('provider-statements', 'estado de cuentas de proveedores'),
      moduleReport('provider-balances', 'saldos de proveedores'),
      moduleReport('provider-audits', 'auditorías de proveedores'),
      moduleReport('provider-due-dates', 'vencimientos a una fecha', [
        'dateFrom',
        'dateTo',
      ]),
      moduleReport('provider-due-dates-summary', 'vencimientos a una fecha (resumen)'),
      moduleReport('purchase-vat-book', 'libro de compras - impuesto al valor agregado'),
      moduleReport('vat-retentions', 'listado de retenciones de iva'),
      moduleReport('islr-retentions', 'listado de retenciones de islr'),
      moduleReport('purchase-orders', 'órdenes de compra'),
      moduleReport('goods-receipts', 'recepciones de mercancías'),
      moduleReport('purchases', 'compras'),
      moduleReport('provider-credit-notes', 'notas de crédito'),
      moduleReport('provider-debit-notes', 'notas débito'),
      moduleReport('expenses', 'gastos'),
      moduleReport(
        'docs-without-vat-retention',
        'compras/gastos/notas crédito sin retención iva'
      ),
    ],
  },
  customers: {
    key: 'customers',
    title: 'clientes - reportes',
    reports: [
      moduleReport('customer', 'cliente', ['codeFrom', 'codeTo']),
      moduleReport('customer-form', 'planilla para cliente', ['codeFrom', 'codeTo']),
      moduleReport('customer-movements', 'movimientos de clientes'),
      moduleReport('ar-document-movements', 'movimientos de documentos cxc'),
      moduleReport('customer-statements', 'estado de cuentas'),
      moduleReport('customer-balances', 'saldos a una fecha'),
      moduleReport('customer-audits', 'auditorías de clientes'),
      moduleReport('customer-due-dates', 'vencimientos a una fecha'),
      moduleReport('sales-vat-book', 'libro de ventas - impuesto al valor agregado'),
      moduleReport('customer-vat-retentions', 'retenciones de iva clientes'),
      moduleReport('customer-due-dates-summary', 'vencimientos a una fecha (resumen)'),
      moduleReport('quotes', 'presupuestos'),
      moduleReport('pre-orders', 'pre-pedidos'),
      moduleReport('orders', 'pedidos'),
      moduleReport('delivery-notes', 'notas de entrega'),
      moduleReport('invoicing', 'facturación'),
      moduleReport('customer-credit-notes', 'notas de crédito'),
      moduleReport('customer-debit-notes', 'notas débito'),
      moduleReport('unbilled-orders', 'pedidos sin facturar'),
      moduleReport('returned-checks', 'cheques devueltos'),
      moduleReport('returned-checks-month', 'cheques devueltos mes a mes'),
      moduleReport('customer-merch-activation', 'activación de clientes y mercancías'),
      moduleReport('customer-activations', 'activaciones clientes'),
      moduleReport('sales-by-customer', 'ventas por clientes y activación de clientes'),
      moduleReport(
        'sales-by-customer-summary',
        'ventas clientes y activación (resumen)'
      ),
      moduleReport('sales-by-customer-division', 'ventas por clientes y división'),
      moduleReport('sales-by-customer-month', 'ventas por clientes mes a mes'),
      moduleReport(
        'collections-prior-months',
        'cobranza ocurrida en el mes sobre meses anteriores'
      ),
      moduleReport(
        'collections-current-month',
        'cobranza ocurrida en el mes sobre el mes actual'
      ),
      moduleReport('daily-close-credit', 'cierre financiero por asesor (crédito)'),
      moduleReport('daily-close-cash', 'cierre financiero por asesor (contado)'),
      moduleReport(
        'daily-close-food-tickets',
        'cierre diario por cesta tickets y por asesor'
      ),
      moduleReport('quotes-month', 'presupuestos mes a mes'),
      moduleReport('pre-orders-month', 'prepedidos mes a mes'),
      moduleReport('orders-month', 'pedidos mes a mes'),
      moduleReport('delivery-notes-month', 'notas de entrega mes a mes'),
      moduleReport('invoices-month', 'factura mes a mes'),
      moduleReport('credit-notes-month', 'notas de crédito mes a mes'),
      moduleReport('debit-notes-month', 'notas débito mes a mes'),
      moduleReport('order-weights', 'pesos a pedidos'),
      moduleReport('backorders', 'pedidos en backorders'),
      moduleReport('orders-vs-status', 'pedidos vs. estatus de clientes (semáforo)'),
      moduleReport(
        'orders-vs-status-preorders',
        'pedidos vs. estatus de clientes (semáforo con prepedidos)'
      ),
      moduleReport('sales-ranking', 'ranking de ventas'),
      moduleReport(
        'order-load-guide',
        'relación de mercancías para carga de pedidos'
      ),
      moduleReport('collection-time', 'tiempo de cobranza'),
      moduleReport('hierarchy-commissions', 'comisiones por jerarquía'),
      moduleReport(
        'invoice-hierarchy-commissions',
        'comisiones por jerarquía y facturas'
      ),
      moduleReport(
        'collection-days-commissions',
        'comisiones por cobranza a partir de su emisión'
      ),
      moduleReport(
        'collection-days-hierarchy-commissions',
        'comisiones por cobranza a partir de su emisión y jerarquías'
      ),
    ],
  },
  pos: {
    key: 'pos',
    title: 'puntos de ventas - reportes',
    reports: [
      moduleReport('report-xz', 'reporte xz puntos de ventas'),
      moduleReport('pos-invoicing', 'facturación puntos de ventas'),
    ],
  },
  merchandise: {
    key: 'merchandise',
    title: 'mercancías - reportes',
    reports: [
      moduleReport('catalog', 'catálogo de mercancías', ['codeFrom', 'codeTo']),
      moduleReport('stock-at-date', 'existencias de mercancías a una fecha'),
      moduleReport('legal-inventory', 'inventarios y costos'),
      moduleReport('equivalences', 'equivalencias de mercancías'),
      moduleReport('merchandise-movements', 'movimientos de mercancías'),
      moduleReport('service-movements', 'movimientos de servicios'),
      moduleReport('merchandise-movements-summary', 'movimientos de mercancías (resumen)'),
      moduleReport('obsolescence', 'obsolescencias de mercancías'),
      moduleReport('net-merchandise-sales', 'ventas netas de mercancías'),
      moduleReport('transfers', 'listado de transferencias'),
      moduleReport('prices-with-vat', 'precios de mercancías con iva'),
      moduleReport('prices-without-vat', 'precios de mercancías sin iva'),
      moduleReport('prices-and-equivalences', 'precios y equivalencias de mercancías'),
      moduleReport(
        'prices-and-equivalences-no-vat',
        'precios y equivalencias de mercancías sin iva'
      ),
      moduleReport('sales-by-customer', 'ventas de mercancías por clientes'),
      moduleReport(
        'sales-by-customer-activation',
        'ventas de mercancías por clientes y activación'
      ),
      moduleReport(
        'sales-by-customer-activation-month',
        'ventas de mercancías por clientes y activación mes a mes'
      ),
      moduleReport('merchandise-purchases', 'compras de mercancías'),
      moduleReport('sales-by-hierarchy', 'ventas por jerarquía'),
      moduleReport(
        'merchandise-purchases-activation',
        'compras de mercancías y activación'
      ),
      moduleReport('cost-structure', 'estructura de costos y ganancias'),
    ],
  },
  production: {
    key: 'production',
    title: 'producción - reportes',
    reports: [
      moduleReport('lines', 'líneas de producción', ['codeFrom', 'codeTo']),
      moduleReport('resources', 'recursos de producción', ['codeFrom', 'codeTo']),
      moduleReport('formulations', 'formulaciones', ['codeFrom', 'codeTo']),
      moduleReport('production-orders', 'órdenes de producción'),
      moduleReport('production-tracking', 'seguimiento de producción'),
    ],
  },
};

export function getModuleReportsCatalog(
  key: string | null | undefined
): ModuleReportsCatalog | null {
  if (!key) {
    return null;
  }
  return MODULE_REPORTS_CATALOGS[key as ModuleReportKey] ?? null;
}
