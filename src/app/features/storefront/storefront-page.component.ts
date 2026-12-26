import { Component } from '@angular/core';
import { BespokeAtelierComponent } from '../bespoke-atelier/bespoke-atelier.component';
import { CatalogComponent } from '../catalog/catalog.component';
import { HeritageComponent } from '../heritage/heritage.component';
import { HeroComponent } from '../hero/hero.component';

@Component({
  selector: 'app-storefront-page',
  standalone: true,
  imports: [HeroComponent, CatalogComponent, BespokeAtelierComponent, HeritageComponent],
  template: `
    <app-hero />
    <app-catalog />
    <app-bespoke-atelier />
    <app-heritage />
  `,
})
export class StorefrontPageComponent {}
