import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { KnitwearStoreService } from '../../core/services/knitwear-store.service';
import { ProductCategory } from '../../models/knitwear.model';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './header.component.html',
})
export class HeaderComponent {
  readonly store = inject(KnitwearStoreService);
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  async navigateCategory(cat: ProductCategory): Promise<void> {
    this.store.selectCategory(cat);
    await this.router.navigate(['/'], { fragment: 'coleccion' });
  }
}
