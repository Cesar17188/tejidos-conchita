import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { KnitwearStoreService } from '../../core/services/knitwear-store.service';

@Component({
  selector: 'app-bespoke-atelier',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './bespoke-atelier.component.html',
})
export class BespokeAtelierComponent {
  readonly store = inject(KnitwearStoreService);
}

