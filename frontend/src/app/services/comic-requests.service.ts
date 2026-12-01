import { inject, Injectable } from '@angular/core';
import { HttpService } from './http.service';
import {
  BehaviorSubject,
  catchError,
  EMPTY,
  exhaustMap,
  filter,
  Observable,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import { ComicRequestAndComic, ComicRequestQuery, Role, UserInfoResponse } from 'interfaces';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { UsersService } from 'services';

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

  constructor() {
    this.refreshTrigger$
      .pipe(
        switchMap(() => this.usersService.getMeUser()),
        filter((user) => user.role !== Role.Viewer),
        exhaustMap(() =>
          this.requestsMe().pipe(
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

  requestsMe(): Observable<ComicRequestAndComic[]> {
    return this.httpService.request<ComicRequestAndComic[]>('POST', `/requests/me/all`);
  }

  createRequest(requestQuery: ComicRequestQuery): Observable<void> {
    return this.httpService.request<void>('POST', `/requests/create`, requestQuery);
  }

  cleanRequests(): Observable<void> {
    return this.httpService.request<void>('POST', `/requests/clean`);
  }

  getRequest(requestId: number): Observable<ComicRequestAndComic> {
    return this.httpService.request<ComicRequestAndComic>('GET', `/requests/get?id=${requestId}`);
  }

  getRequestMeById(requestId: number): Observable<ComicRequestAndComic | undefined> {
    return this.httpService.request<ComicRequestAndComic>(
      'GET',
      `/requests/me/getById?id=${requestId}`,
    );
  }

  getRequestMeByIdGc(idGc: string): Observable<ComicRequestAndComic | undefined> {
    return this.httpService.request<ComicRequestAndComic>(
      'GET',
      `/requests/me/getByIdGc?idGc=${idGc}`,
    );
  }
}
