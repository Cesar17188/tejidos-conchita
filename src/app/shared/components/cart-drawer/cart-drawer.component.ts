import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { KnitwearStoreService } from '../../../core/services/knitwear-store.service';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cart-drawer.component.html',
})
export class CartDrawerComponent {
  readonly store = inject(KnitwearStoreService);
}

