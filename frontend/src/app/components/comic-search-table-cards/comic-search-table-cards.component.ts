import { CommonModule } from '@angular/common';
import { Component, inject, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Category, ComicsSearch, DownloadStatus, Role } from 'interfaces';
import { AuthService, ComicRequestsService, ComicsService, ConfigURLService } from 'services';
import { catchError, combineLatest, distinctUntilChanged, map, Observable, of, startWith, switchMap } from 'rxjs';
import { DownloadButtonComponent } from '../download-button/download-button.component';
import { RequestButtonComponent } from '../request-button/request-button.component';
import { PublisherCellComponent } from '../publisher-cell/publisher-cell.component';

@Component({
  selector: 'app-comic-search-table-cards',
  imports: [CommonModule, RouterLink, PublisherCellComponent, DownloadButtonComponent, RequestButtonComponent],
  templateUrl: './comic-search-table-cards.component.html',
  styleUrl: './comic-search-table-cards.component.less',
})
export class ComicSearchTableCardsComponent {
  private readonly comicsService = inject(ComicsService);
  private readonly configURLService = inject(ConfigURLService);
  private readonly requestsService = inject(ComicRequestsService);
  private readonly authService = inject(AuthService);
  protected readonly role$ = this.authService.role$.pipe(startWith(Role.Viewer));
  protected readonly Role = Role;
  protected rows: { id: string; comic$: Observable<SearchCard> }[] = [];
  @Input() displayAddButton = true;

  @Input({ required: true }) set comics(value: ComicsSearch[]) {
    this.rows = value.map((comic) => ({ id: comic.idGc, comic$: this.buildRow(comic) }));
  }

  protected canDownload(role: Role): boolean {
    return role === Role.Admin || role === Role.Owner || role === Role.Contributor;
  }

  protected canRequest(role: Role): boolean {
    return this.canDownload(role) || role === Role.Requester;
  }

  private buildRow(original: ComicsSearch): Observable<SearchCard> {
    // Only fetch fresh metadata on transitions, not every polling tick.
    let lastComic = original;
    let databaseRow: SearchCard | undefined;
    const searchRow = (comic: ComicsSearch): SearchCard => ({
      title: comic.title,
      image: comic.image,
      url: ['/comics-search', comic.idGc, 'details'],
      category: comic.category,
      year: comic.year,
      size: comic.size,
      status: comic.downloadingStatus,
      progress: comic.totalBytes > 0 && Number.isFinite(comic.currentBytes / comic.totalBytes)
        ? Math.max(0, Math.min(100, 100 * comic.currentBytes / comic.totalBytes))
        : null,
      original: comic,
      requested: false,
    });
    const resolveRow = (comic: ComicsSearch): Observable<SearchCard> => {
      if (comic.downloadingStatus !== 'downloaded') return of(searchRow(comic));
      if (databaseRow) return of(databaseRow);
      return this.comicsService.getComicByidGc(comic.idGc).pipe(
        map((db) => {
          if (!db) return searchRow(comic);
          databaseRow = {
            ...searchRow(comic),
            title: db.title,
            image: `${this.configURLService.baseURL}/${this.configURLService.apiVersion}/comics/${db.id}/cover/small`,
            url: ['/comics', db.id, 'details'],
            category: db.category,
            year: db.year,
            size: db.size,
          };
          return databaseRow;
        }),
        catchError(() => of(searchRow(comic))),
      );
    };
    const downloadRow$ = this.comicsService.downloadingList$.pipe(
      map((list) => list.find((item) => item.idGc === original.idGc)),
      distinctUntilChanged((a, b) => !a && !b),
      switchMap((active) => {
        if (active) {
          databaseRow = undefined;
          lastComic = { ...active, downloadingStatus: 'downloading' };
          return of(searchRow(lastComic));
        }
        if (lastComic.downloadingStatus === 'downloading') {
          return this.comicsService.getComicSearchByidGc(original.idGc).pipe(
            switchMap((updated) => {
              lastComic = updated;
              return resolveRow(updated);
            }),
            catchError(() => of(searchRow(lastComic))),
          );
        }
        return resolveRow(lastComic);
      }),
      startWith(searchRow(original)),
    );
    return combineLatest([downloadRow$, this.requestsService.requests$]).pipe(
      map(([row, requests]) => ({
        ...row,
        requested: requests.some((request) => request.comicRequest.idGc === original.idGc),
      })),
    );
  }
}

type SearchCard = {
  title: string;
  image: string;
  url: string[];
  category: Category;
  year: string;
  size: string;
  status: DownloadStatus;
  progress: number | null;
  original: ComicsSearch;
  requested: boolean;
};
