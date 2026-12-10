import { Component } from '@angular/core';

@Component({
  selector: 'llion-home',
  template: `
    <div class="p-4">
      <h2>LLION Dairy</h2>
      <p>
        Gestión del ganado lechero: finca, hato, reproducción, sanidad,
        producción y movimientos.
      </p>
      <p class="text-muted">
        Empieza por <strong>Finca → Sectores / Potreros</strong> y luego registra
        animales (flujo ProGan).
      </p>
    </div>
  `,
  standalone: false,
})
export class HomeComponent {}
