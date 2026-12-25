import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { KnitwearStoreService } from '../../core/services/knitwear-store.service';
import { ProductCategory } from '../../models/knitwear.model';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './hero.component.html',
})
export class HeroComponent {
  readonly store = inject(KnitwearStoreService);

  selectCategory(cat: ProductCategory): void {
    this.store.selectCategory(cat);
  }
}

