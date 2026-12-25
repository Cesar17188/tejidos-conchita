import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { KnitwearStoreService } from '../../core/services/knitwear-store.service';
import { ProductCategory } from '../../models/knitwear.model';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html',
})
export class HeaderComponent {
  readonly store = inject(KnitwearStoreService);

  navigateCategory(cat: ProductCategory): void {
    this.store.selectCategory(cat);
  }
}

