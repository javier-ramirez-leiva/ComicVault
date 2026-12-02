import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ComicRequestAndComic } from 'interfaces';
import { ComicRequestsService } from 'services';
import { catchError, map, merge, Observable, of, startWith, Subject, switchMap } from 'rxjs';
import { ComicRequestsTableCardComponent } from '../comic-requests-table-card/comic-requests-table-card.component';
import { LoadingSpinnerPageComponent } from '../loading-spinner-page/loading-spinner-page.component';
import { NoResultsComponent } from '../no-results/no-results.component';
import { PageTitleComponent } from '../page-title/page-title.component';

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
  private readonly retry$ = new Subject<void>();

  protected readonly requestsState$: Observable<RequestsState> = merge(
    this.comicRequestsService.requestsChanged$,
    this.retry$,
  ).pipe(
    startWith(undefined),
    switchMap(() =>
      this.comicRequestsService.allRequests().pipe(
        map((requests): RequestsState => ({ kind: 'loaded', requests })),
        catchError(() => of<RequestsState>({ kind: 'error' })),
      ),
    ),
    startWith({ kind: 'loading' } as RequestsState),
  );

  protected retryRequests(): void {
    this.retry$.next();
  }
}
