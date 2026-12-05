import { AsyncPipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ComicRequestAndComic, Role } from 'interfaces';
import { AuthService, ComicRequestsService, ModalService, NotifierService } from 'services';
import {
  catchError,
  defer,
  EMPTY,
  filter,
  finalize,
  map,
  Observable,
  of,
  startWith,
  Subject,
  switchMap,
  take,
  tap,
} from 'rxjs';
import { ComicRequestsTableCardComponent } from '../comic-requests-table-card/comic-requests-table-card.component';
import { LoadingSpinnerPageComponent } from '../loading-spinner-page/loading-spinner-page.component';
import { NoResultsComponent } from '../no-results/no-results.component';
import { PageTitleComponent } from '../page-title/page-title.component';

import { ModalMessageComponent } from '../modal-message/modal-message.component';

type RequestsState =
  | { kind: 'loading' }
  | { kind: 'loaded'; requests: ComicRequestAndComic[] }
  | { kind: 'error' };

@Component({
  selector: 'app-requests-page',
  imports: [
    AsyncPipe,
    ComicRequestsTableCardComponent,
    LoadingSpinnerPageComponent,
    NoResultsComponent,
    PageTitleComponent,
  ],
  templateUrl: './requests-page.component.html',
  styleUrl: './requests-page.component.less',
})
export class RequestsPageComponent {
  private readonly comicRequestsService = inject(ComicRequestsService);
  private readonly modalService = inject(ModalService);
  private readonly notifierService = inject(NotifierService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly canClean = toSignal(
    inject(AuthService).role$.pipe(map((role) => role === Role.Admin || role === Role.Owner)),
    { initialValue: false },
  );
  protected readonly cleaning = signal(false);
  private readonly retry$ = new Subject<void>();

  protected readonly requestsState$: Observable<RequestsState> = this.retry$.pipe(
    startWith(undefined),
    tap(() => this.comicRequestsService.refreshRequests()),
    switchMap(() =>
      this.comicRequestsService.requests$.pipe(
        map((requests): RequestsState => ({ kind: 'loaded', requests })),
        catchError(() => of<RequestsState>({ kind: 'error' })),
      ),
    ),
    startWith({ kind: 'loading' } as RequestsState),
  );

  protected cleanRequests(): void {
    if (!this.canClean() || this.cleaning()) return;
    this.cleaning.set(true);
    defer(() =>
      this.modalService.open<boolean, { message: string | undefined }>(ModalMessageComponent, {
        message: 'Clean comic requests? This will remove requests already available.',
      }),
    )
      .pipe(
        take(1),
        filter((confirmed) => confirmed === true && this.canClean()),
        switchMap(() => this.comicRequestsService.cleanRequests()),
        tap(() =>
          this.notifierService.appendNotification({
            id: 0,
            title: 'Requests cleaned',
            message: 'Request cleanup completed.',
            type: 'success',
          }),
        ),
        catchError(() => {
          this.notifierService.appendNotification({
            id: 0,
            title: 'Unable to clean requests',
            message: 'Please try again.',
            type: 'error',
          });
          return EMPTY;
        }),
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.cleaning.set(false)),
      )
      .subscribe();
  }

  protected retryRequests(): void {
    this.retry$.next();
  }
}
