import { Component, inject, input } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { ComicsSearch } from 'interfaces';
import { combineLatest, filter, map, Observable, Subject, switchMap, tap } from 'rxjs';
import { ComicRequestsService, ModalService, NotifierService } from 'services';
import { CommonModule } from '@angular/common';
import { ModalRequestComponent } from '../modal-request/modal-request.component';
import { notNullOrUndefined } from 'src/app/utils/rsjx-operators';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';

@UntilDestroy()
@Component({
  selector: 'app-request-button',
  imports: [CommonModule],
  templateUrl: './request-button.component.html',
  styleUrl: './request-button.component.less',
})
export class RequestButtonComponent {
  private readonly triggerDialog$ = new Subject<void>();
  private readonly modalService = inject(ModalService);
  private readonly notifierService = inject(NotifierService);
  private readonly requestsService = inject(ComicRequestsService);

  comic = input.required<ComicsSearch>();
  mini = input<boolean>(false);

  isRequested$: Observable<boolean> = combineLatest([
    toObservable(this.comic),
    this.requestsService.requests$,
  ]).pipe(
    map(([comic, requests]) =>
      requests.some((request) => request.comicRequest.idGc === comic.idGc),
    ),
  );

  // Optional signal alternative if you prefer `isRequested()` over `isRequested$ | async` in the template:
  readonly isRequested = toSignal(this.isRequested$, { initialValue: false });

  constructor() {
    this.triggerDialog$
      .pipe(
        switchMap(() => {
          const comic = this.comic();
          return this.modalService
            .open<string, { comicTitle: string }>(ModalRequestComponent, {
              comicTitle: comic.title,
            })
            .pipe(
              filter(notNullOrUndefined()),
              switchMap((message) =>
                this.requestsService.createRequest({
                  idGc: comic.idGc,
                  title: comic.title,
                  category: comic.category,
                  image: comic.image,
                  year: comic.year,
                  size: comic.size,
                  comment: message,
                  link: comic.link,
                }),
              ),
              tap(() => {
                this.requestsService.refreshRequests();
                this.notifierService.appendNotification({
                  id: 0,
                  title: comic.title,
                  message: 'Comic requested',
                  type: 'info',
                });
              }),
            );
        }),
        untilDestroyed(this),
      )
      .subscribe();
  }

  requestDialog(event: Event): void {
    event.stopPropagation();
    this.triggerDialog$.next();
  }
}
