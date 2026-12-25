import { Component } from '@angular/core';
import { BespokeAtelierComponent } from './features/bespoke-atelier/bespoke-atelier.component';
import { CatalogComponent } from './features/catalog/catalog.component';
import { HeritageComponent } from './features/heritage/heritage.component';
import { HeroComponent } from './features/hero/hero.component';
import { FooterComponent } from './layout/footer/footer.component';
import { HeaderComponent } from './layout/header/header.component';
import { ToastComponent } from './layout/toast/toast.component';
import { CartDrawerComponent } from './shared/components/cart-drawer/cart-drawer.component';
import { QuickViewModalComponent } from './shared/components/quick-view-modal/quick-view-modal.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    HeaderComponent,
    HeroComponent,
    CatalogComponent,
    BespokeAtelierComponent,
    HeritageComponent,
    FooterComponent,
    QuickViewModalComponent,
    CartDrawerComponent,
    ToastComponent,
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
