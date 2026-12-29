import { GridButtonComponent } from '../grid-button/grid-button.component';
import { Component, inject } from '@angular/core';
import { ComicsSearch } from 'interfaces';
import { Observable, combineLatest, interval, map, of, shareReplay, switchMap } from 'rxjs';
import { ComicsService, GridService } from 'services';
import { CommonModule } from '@angular/common';
import { ComicsDownloadGridComponent } from '../comics-download-grid/comics-download-grid.component';
import { ComicsDatabaseWithDownload, DownloadService } from 'services';
import { NoResultsComponent } from '../no-results/no-results.component';
import { ComicSearchTableCardsComponent } from '../comic-search-table-cards/comic-search-table-cards.component';
import { PageTitleComponent } from '../page-title/page-title.component';

@Component({
  selector: 'app-downloads-page',
  imports: [
    GridButtonComponent,
    ComicsDownloadGridComponent,
    CommonModule,
    NoResultsComponent,
    ComicSearchTableCardsComponent,
    PageTitleComponent,
  ],
  templateUrl: './downloads-page.component.html',
  styleUrl: './downloads-page.component.less',
})
export class DownloadsPageComponent {
  public comics$: Observable<ComicsSearch[]>;
  private readonly comicsService = inject(ComicsService);
  private readonly downloadsService = inject(DownloadService);
  protected readonly gridService = inject(GridService);
  protected emptyResult$: Observable<boolean>;

  constructor() {
    this.comics$ = this.comicsService.downloadingList$.pipe(
      //
      shareReplay({ bufferSize: 1, refCount: true }),
    );

    this.emptyResult$ = this.comics$.pipe(map((comics) => comics.length === 0));
  }
}
