import { Component, inject, input } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { ComicsSearch } from 'interfaces';
import {
  combineLatest,
  EMPTY,
  filter,
  map,
  Observable,
  startWith,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import { ComicRequestsService, ModalService, NotifierService } from 'services';
import { CommonModule } from '@angular/common';
import { ModalRequestComponent } from '../modal-request/modal-request.component';
import { notNullOrUndefined } from 'src/app/utils/rsjx-operators';
import { toObservable } from '@angular/core/rxjs-interop';

@UntilDestroy()
@Component({
  selector: 'app-request-button',
  imports: [CommonModule],
  templateUrl: './request-button.component.html',
  styleUrl: './request-button.component.less',
})
export class RequestButtonComponent {
  private readonly triggerDialog$ = new Subject<void>();
  private readonly triggerCompute$ = new Subject<void>();
  private readonly modalService = inject(ModalService);
  private readonly notifierService = inject(NotifierService);
  private readonly requestsService = inject(ComicRequestsService);

  comic = input.required<ComicsSearch>();
  mini = input<boolean>(false);

  isRequested$: Observable<boolean> = combineLatest(
    toObservable(this.comic),
    this.triggerCompute$.pipe(startWith(null)),
  ).pipe(
    switchMap(([comic]) => this.requestsService.getRequestMeByIdGc(comic.idGc)),
    map(notNullOrUndefined()),
    tap(console.log),
  );

  constructor() {
    this.triggerDialog$
      .pipe(
        switchMap(() => {
          return this.modalService
            .open<
              string,
              { comicTitle: string }
            >(ModalRequestComponent, { comicTitle: this.comic().title })
            .pipe(
              filter(notNullOrUndefined()),
              switchMap((message) => {
                const comic = this.comic();
                return this.requestsService.createRequest({
                  idGc: comic.idGc,
                  title: comic.title,
                  category: comic.category,
                  image: comic.image,
                  year: comic.year,
                  size: comic.size,
                  comment: message,
                  link: comic.link,
                });
              }),
              tap((_) => {
                this.notifierService.appendNotification({
                  id: 0,
                  title: `${this.comic().title}`,
                  message: `Comic requested`,
                  type: 'info',
                });
              }),
            );
        }),
        untilDestroyed(this),
      )
      .subscribe(() => this.triggerCompute$.next());
  }

  requestDialog(event: Event) {
    event.stopPropagation();
    this.triggerDialog$.next();
  }
}
