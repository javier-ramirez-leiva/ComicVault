import { Component, Input, inject, signal } from '@angular/core';
import { ComicsSearch, ComicSearchDetailsLinks, isHttpResponseError } from 'interfaces';
import { ComicsService, ModalService, NotifierService } from 'services';
import { catchError, switchMap, tap } from 'rxjs/operators';
import { Subject, of } from 'rxjs';
import { CommonModule } from '@angular/common';
import { resetRouteCache } from 'src/app/strategy_providers/custom-reuse-strategy';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { LoadingSpinnerPageComponent } from '../loading-spinner-page/loading-spinner-page.component';
@UntilDestroy()
@Component({
  selector: 'app-download-button',
  imports: [CommonModule, LoadingSpinnerPageComponent],
  templateUrl: './download-button.component.html',
  styleUrl: './download-button.component.less',
})
export class DownloadButtonComponent {
  private readonly comicsService: ComicsService = inject(ComicsService);
  private readonly triggerDialog$ = new Subject<void>();
  private readonly modalService = inject(ModalService);
  private readonly notifierService = inject(NotifierService);

  @Input({ required: true }) comic!: ComicsSearch;
  @Input({ required: false }) comicSearchDetailsLinks: ComicSearchDetailsLinks | undefined;
  @Input({ required: false }) mini: boolean = false;

  isLoading = signal(false);

  constructor() {
    this.triggerDialog$
      .pipe(
        tap(() => this.isLoading.set(true)),
        switchMap(() => {
          if (this.comicSearchDetailsLinks) {
            return of(this.comicSearchDetailsLinks);
          } else {
            return this.comicsService.getComicSearchDetailsLinks(this.comic.idGc);
          }
        }),
        catchError((catchError) => {
          const error = catchError.error;
          if (
            isHttpResponseError(error) &&
            (error.errorCode === 'SCRAPER_GATEWAY_ERROR' ||
              error.errorCode === 'SCRAPER_PARSING_ERROR')
          ) {
            this.notifierService.appendNotification({
              id: 0,
              title: 'Error',
              message: catchError.error.message as string,
              type: 'error',
            });
          }
          return of(undefined);
        }),
        untilDestroyed(this),
      )
      .subscribe((comicSearchDetailsLinks) => {
        this.isLoading.set(false);
        if (comicSearchDetailsLinks) {
          resetRouteCache();
          this.comicsService.downloadWithNotification(this.comic, comicSearchDetailsLinks);
        }
      });
  }

  downloadDialog(event: Event) {
    event.stopPropagation();
    this.triggerDialog$.next();
  }
}
