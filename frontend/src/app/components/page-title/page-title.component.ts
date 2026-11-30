import { CommonModule } from '@angular/common';
import { Component, computed, inject, input, Signal } from '@angular/core';
import { LocalStorageService } from 'src/app/services/local-storage.service';

@Component({
  selector: 'app-page-title',
  imports: [CommonModule],
  templateUrl: './page-title.component.html',
  styleUrl: './page-title.component.less',
})
export class PageTitleComponent {
  title = input.required<string>();
  subtitle = input<string>('');
  forceVisible = input<boolean>(false);

  private readonly localStorageService = inject(LocalStorageService);

  displayTitle: Signal<boolean> = computed(
    () => this.localStorageService.getItem('displayTitle') ?? true,
  );
}
