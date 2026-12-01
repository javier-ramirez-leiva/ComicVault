import { Component, Input, inject } from '@angular/core';
import { ActivePageService } from 'services';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-bottom-drawer-line',
  imports: [CommonModule, RouterModule],
  templateUrl: './bottom-drawer-line.component.html',
  styleUrl: './bottom-drawer-line.component.less',
})
export class BottomDrawerLineComponent {
  @Input({ required: true }) label!: string;
  @Input({ required: true }) route!: string;
  @Input({ required: true }) activeRoute!: string;
  @Input({ required: false }) queryParams: any = undefined;
  @Input({ required: false }) reloadBrowser = false;

  protected readonly activePageService = inject(ActivePageService);
  private readonly router = inject(Router);

  protected get reloadHref(): string {
    return this.router.serializeUrl(
      this.router.createUrlTree([this.route], { queryParams: this.queryParams }),
    );
  }
}
