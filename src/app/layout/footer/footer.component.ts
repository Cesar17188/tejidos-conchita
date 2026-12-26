import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { KnitwearStoreService } from '../../core/services/knitwear-store.service';
import { ProductCategory } from '../../models/knitwear.model';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './footer.component.html',
})
export class FooterComponent {
  readonly store = inject(KnitwearStoreService);
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  async selectCategory(cat: ProductCategory): Promise<void> {
    this.store.selectCategory(cat);
    await this.router.navigate(['/'], { fragment: 'coleccion' });
  }
}
