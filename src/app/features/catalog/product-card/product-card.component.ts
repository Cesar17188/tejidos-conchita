import { CommonModule } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { KnitwearStoreService } from '../../../core/services/knitwear-store.service';
import { KnitProduct } from '../../../models/knitwear.model';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './product-card.component.html',
})
export class ProductCardComponent {
  readonly product = input.required<KnitProduct>();
  readonly store = inject(KnitwearStoreService);
}

