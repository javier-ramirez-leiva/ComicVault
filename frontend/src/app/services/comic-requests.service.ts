import { inject, Injectable } from '@angular/core';
import { HttpService } from './http.service';
import { Observable } from 'rxjs';
import { ComicRequest, ComicRequestAndComic, ComicRequestQuery } from 'interfaces';

@Injectable({
  providedIn: 'root',
})
export class ComicRequestsService {
  private readonly httpService = inject(HttpService);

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
