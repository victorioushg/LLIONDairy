import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'llion-dairy-coming-soon',
  template: `
    <div class="p-4">
      <h2>Módulo en construcción</h2>
      <p>
        Este módulo Dairy (<strong>{{ moduleId }}</strong>) se implementará a
        continuación, con el mismo patrón Syncfusion de llionPlus.
      </p>
    </div>
  `,
  standalone: false,
})
export class ComingSoonComponent {
  moduleId = '';

  constructor(route: ActivatedRoute) {
    this.moduleId = String(route.snapshot.queryParamMap.get('module') ?? '');
  }
}
