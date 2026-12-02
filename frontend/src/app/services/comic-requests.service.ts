import { inject, Injectable } from '@angular/core';
import { HttpService } from './http.service';
import {
  BehaviorSubject,
  catchError,
  EMPTY,
  filter,
  Observable,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import { ComicRequestAndComic, ComicRequestQuery, Role } from 'interfaces';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { UsersService } from './users.service';

@UntilDestroy()
@Injectable({
  providedIn: 'root',
})
export class ComicRequestsService {
  private readonly httpService = inject(HttpService);
  private readonly usersService = inject(UsersService);

  private readonly requestsCache$ = new BehaviorSubject<ComicRequestAndComic[]>([]);
  private readonly refreshTrigger$ = new Subject<void>();

  public readonly requests$: Observable<ComicRequestAndComic[]> =
    this.requestsCache$.asObservable();

  /** Refresh notifications for views that load all requests. */
  public readonly requestsChanged$ = this.refreshTrigger$.asObservable();

  constructor() {
    this.refreshTrigger$
      .pipe(
        switchMap(() =>
          this.usersService.getMeUser().pipe(
            filter((user) => user.role !== Role.Viewer),
            switchMap(() => this.requestsMe()),
            tap((requests) => this.requestsCache$.next(requests)),
            catchError(() => EMPTY),
          ),
        ),
        untilDestroyed(this),
      )
      .subscribe();

    this.refreshRequests();
  }

  refreshRequests(): void {
    this.refreshTrigger$.next();
  }

  allRequests(): Observable<ComicRequestAndComic[]> {
    return this.httpService.request<ComicRequestAndComic[]>('POST', `/requests/all`);
  }

  private requestsMe(): Observable<ComicRequestAndComic[]> {
    return this.httpService.request<ComicRequestAndComic[]>('POST', `/requests/me/all`);
  }

  createRequest(requestQuery: ComicRequestQuery): Observable<void> {
    return this.httpService.request<void>('POST', `/requests/create`, requestQuery);
  }

  cleanRequests(): Observable<void> {
    return this.httpService.request<void>('POST', `/requests/clean`).pipe(
      tap(() => this.refreshRequests()),
    );
  }

  getRequest(idGc: string): Observable<ComicRequestAndComic> {
    return this.httpService.request<ComicRequestAndComic>('GET', `/requests/get?idGc=${idGc}`);
  }

  deleteRequest(idGc: string): Observable<void> {
    return this.httpService
      .request<void>('DELETE', `/requests/delete?idGc=${encodeURIComponent(idGc)}`)
      .pipe(
        // The API identifies requests by idGc, not by requester. Reload the
        // authoritative lists rather than guessing which rows were removed.
        tap(() => this.refreshRequests()),
      );
  }
}
