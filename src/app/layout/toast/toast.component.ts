import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { KnitwearStoreService } from '../../core/services/knitwear-store.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (store.toastMessage()) {
      <div
        class="fixed inset-x-4 bottom-16 md:bottom-6 md:left-auto md:right-6 z-50 md:max-w-md bg-aubergine text-white px-4 py-3.5 rounded-2xl shadow-wool-lg border border-lilac/40 flex items-center gap-3 transition-all duration-300"
      >
        <span
          class="w-7 h-7 rounded-full bg-lavender/30 border border-lilac flex items-center justify-center shrink-0"
        >
          <svg
            class="w-4 h-4 text-primary-fixed"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2.5"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </span>
        <p class="typo-body-sm font-medium text-vanilla">{{ store.toastMessage() }}</p>
      </div>
    }
  `,
})
export class ToastComponent {
  readonly store = inject(KnitwearStoreService);
}
