import { Component, inject, input, signal } from '@angular/core';
import { ComicRequest, Role } from 'interfaces';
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
  withLatestFrom,
} from 'rxjs';
import { ComicRequestsService, ModalService, NotifierService, UsersService } from 'services';
import { ModalMessageComponent } from '../modal-message/modal-message.component';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { toSignal } from '@angular/core/rxjs-interop';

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
  private readonly userService = inject(UsersService);

  readonly comic = input.required<ComicRequest>();
  protected readonly deleting = signal(false);

  protected displayButton = toSignal(
    this.userService
      .getMeUser()
      .pipe(map((user) => user.role !== Role.Requester || user.username === this.comic().username)),
  );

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
        withLatestFrom(this.userService.getMeUser()),
        exhaustMap(([comic, user]) => {
          this.deleting.set(true);
          const delete$ =
            user.role === Role.Requester
              ? this.requestsService.deleteMeRequest(comic.idGc)
              : this.requestsService.deleteRequest(comic.idGc);
          return delete$.pipe(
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
