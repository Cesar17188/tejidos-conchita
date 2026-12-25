import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { KnitwearStoreService } from '../../../core/services/knitwear-store.service';

@Component({
  selector: 'app-quick-view-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './quick-view-modal.component.html',
})
export class QuickViewModalComponent {
  readonly store = inject(KnitwearStoreService);
}

