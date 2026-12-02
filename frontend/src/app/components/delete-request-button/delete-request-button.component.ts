import { Component, inject, input, signal } from '@angular/core';
import { ComicRequest } from 'interfaces';
import {
  catchError,
  defer,
  EMPTY,
  exhaustMap,
  filter,
  finalize,
  map,
  Subject,
  switchMap,
  take,
  tap,
} from 'rxjs';
import { ComicRequestsService, ModalService, NotifierService } from 'services';
import { ModalMessageComponent } from '../modal-message/modal-message.component';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';

@UntilDestroy()
@Component({
  selector: 'app-delete-request-button',
  imports: [],
  templateUrl: './delete-request-button.component.html',
  styleUrl: './delete-request-button.component.less',
})
export class DeleteRequestButtonComponent {
  private readonly triggerDialog$ = new Subject<void>();
  private readonly modalService = inject(ModalService);
  private readonly notifierService = inject(NotifierService);
  private readonly requestsService = inject(ComicRequestsService);

  readonly comic = input.required<ComicRequest>();
  protected readonly deleting = signal(false);

  constructor() {
    this.triggerDialog$
      .pipe(
        switchMap(() => {
          const comic = this.comic();
          return defer(() =>
            this.modalService.open<boolean, { message: string | undefined }>(
              ModalMessageComponent,
              {
                message: `Remove the request for “${comic.title}”? This will not delete the comic from the library.`,
              },
            ),
          ).pipe(
            take(1),
            filter((confirmed) => confirmed === true),
            map(() => comic),
            catchError(() => {
              this.notifyError(comic);
              return EMPTY;
            }),
          );
        }),
        exhaustMap((comic) => {
          this.deleting.set(true);
          return this.requestsService.deleteRequest(comic.idGc).pipe(
            tap(() => {
              this.notifierService.appendNotification({
                id: 0,
                title: 'Request removed',
                message: comic.title,
                type: 'success',
              });
            }),
            catchError(() => {
              this.notifyError(comic);
              return EMPTY;
            }),
            finalize(() => this.deleting.set(false)),
          );
        }),
        untilDestroyed(this),
      )
      .subscribe();
  }

  requestDialog(event: Event): void {
    event.stopPropagation();
    if (!this.deleting()) this.triggerDialog$.next();
  }

  private notifyError(comic: ComicRequest): void {
    this.notifierService.appendNotification({
      id: 0,
      title: 'Unable to remove request',
      message: `Could not remove the request for ${comic.title}. Please try again.`,
      type: 'error',
    });
  }
}
