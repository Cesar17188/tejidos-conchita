import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { KnitwearStoreService } from '../../core/services/knitwear-store.service';
import { ProductCategory } from '../../models/knitwear.model';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './footer.component.html',
})
export class FooterComponent {
  readonly store = inject(KnitwearStoreService);

  selectCategory(cat: ProductCategory): void {
    this.store.selectCategory(cat);
  }
}

