import { Component, HostListener, inject, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ComicsDatabase } from 'interfaces';
import {
  ComicsService,
  DownloadService,
  OrientationService,
  ReaderSettingsService,
  WindowService,
  ZoomService,
} from 'services';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  BehaviorSubject,
  combineLatest,
  catchError,
  shareReplay,
  forkJoin,
  Observable,
  of,
  Subject,
  Subscription,
  timer,
} from 'rxjs';
import {
  debounceTime,
  distinctUntilChanged,
  filter,
  map,
  startWith,
  skip,
  switchMap,
} from 'rxjs/operators';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { BackButtonComponent } from '../back-button/back-button.component';
import { Location } from '@angular/common';
import { SwipeDirective } from 'directives';
import { resetRouteCache } from 'src/app/strategy_providers/custom-reuse-strategy';
import {
  computeDoublePages,
  MinipagesCarouselComponent,
} from '../minipages-carousel/minipages-carousel.component';
import { ReaderSettingsButtonComponent } from '../reader-settings-button/reader-settings-button.component';
import { LoadingSpinnerPageComponent } from '../loading-spinner-page/loading-spinner-page.component';

@UntilDestroy()
@Component({
  selector: 'app-reader-page',
  imports: [
    CommonModule,
    FormsModule,
    BackButtonComponent,
    SwipeDirective,
    MinipagesCarouselComponent,
    ReaderSettingsButtonComponent,
    LoadingSpinnerPageComponent,
  ],
  templateUrl: './reader-page.component.html',
  styleUrl: './reader-page.component.less',
})
export class ReaderPageComponent implements OnDestroy {
  comicId!: string;
  protected page!: number;
  route: ActivatedRoute = inject(ActivatedRoute);
  private readonly comicsService = inject(ComicsService);
  private readonly downloadService = inject(DownloadService);
  private readonly location = inject(Location);
  private readonly windowService = inject(WindowService);
  private readonly zoomService = inject(ZoomService);
  protected readonly readerSettingsService = inject(ReaderSettingsService);
  protected readonly orientationService = inject(OrientationService);
  protected readonly comic$: Observable<ComicsDatabase>;
  comic: ComicsDatabase | null = null;
  navigationDisplay: boolean = false;
  protected _isPageLoading$ = new BehaviorSubject(true);
  protected displayLoader$ = this._isPageLoading$.asObservable().pipe(
    distinctUntilChanged(),
    switchMap((isLoading) => timer(0).pipe(map(() => isLoading))),
    untilDestroyed(this),
  );
  private debouncer: Subject<number> = new Subject();
  private incognito = false;
  readonly doublePage$: Observable<'single' | 'double'>;
  private rangePages: number[][] = [];
  private readonly pageCache = new Map<number, Observable<Blob>>();
  private activeLoad?: Subscription;
  private prefetch?: Subscription;
  private cacheComicId?: string;
  private displayedKey = '';
  private loadingKey = '';
  protected spread: ReaderImage[] = [];
  protected spreadRatio = 1;
  protected spreadHeight = 1;
  protected loadError = false;
  private finishing = false;
  private lastQueryPage?: string;

  constructor() {
    this.route.url.pipe(untilDestroyed(this)).subscribe((segments) => {
      this.incognito = segments[segments.length - 1]?.path === 'incognito';
    });
    this.comic$ = this.route.params.pipe(
      map((params) => params['id'] as string),
      distinctUntilChanged(),
      switchMap((id) => this.comicsService.getComic(id)),
      shareReplay({ bufferSize: 1, refCount: true }),
    );

    const orientation$ = this.orientationService.orientationChange$.pipe(
      startWith(this.orientationService.getOrientation()),
      distinctUntilChanged(),
      shareReplay({ bufferSize: 1, refCount: true }),
    );
    this.doublePage$ = combineLatest([
      this.readerSettingsService.doublePageConfiguration$,
      orientation$,
    ]).pipe(
      map(([configuration, orientation]): 'single' | 'double' =>
        configuration === 'double' || (configuration === 'auto' && orientation === 'landscape')
          ? 'double' : 'single',
      ),
      distinctUntilChanged(),
      shareReplay({ bufferSize: 1, refCount: true }),
    );

    combineLatest([this.comic$, this.route.queryParams, this.doublePage$])
      .pipe(untilDestroyed(this))
      .subscribe(([comic, queryParams, mode]) => {
        const changedComic = this.comicId !== comic.id;
        this.comic = comic;
        this.comicId = comic.id;
        if (changedComic || this.page == null || this.lastQueryPage !== queryParams['page']) {
          const requested = Number(queryParams['page'] ?? comic.pageStatus ?? 0);
          this.page = Number.isFinite(requested) ? Math.trunc(requested) : 0;
        }
        this.lastQueryPage = queryParams['page'];
        this.rangePages = computeDoublePages(comic, mode === 'double');
        this.loadPage();
      });

    this.debouncer.pipe(debounceTime(300), untilDestroyed(this)).subscribe((page) => {
      this.page = page;
      this.loadPage();
    });

    orientation$.pipe(
      distinctUntilChanged(),
      // Do not reload on initial subscription or ordinary resize events.
      skip(1),
      filter(() => this.readerSettingsService.getValue('resetZoom')),
      untilDestroyed(this),
    ).subscribe(() => this.resetZoomWithReload());

    this.zoomService.setZoomEnabled(true);
  }

  ngOnDestroy(): void {
    this.activeLoad?.unsubscribe();
    this.prefetch?.unsubscribe();
    this.releaseImages(this.spread);
    this.pageCache.clear();
    this.zoomService.setZoomEnabled(false);
  }

  private releaseImages(images: ReaderImage[]): void {
    images.forEach(({ url }) => URL.revokeObjectURL(url));
  }

  private getPageBlob(page: number): Observable<Blob> {
    let cached = this.pageCache.get(page);
    if (!cached) {
      cached = this.downloadService.getComicPage(this.comicId, page).pipe(
        shareReplay({ bufferSize: 1, refCount: true }),
      );
      this.pageCache.set(page, cached);
    }
    return cached;
  }

  // Decode the original files without re-encoding them. The URLs are retained
  // only for the displayed spread; cancelled or failed loads release their URLs.
  private prepareSpread(pages: number[]): Observable<ReaderImage[]> {
    return forkJoin(pages.map((page) => this.getPageBlob(page))).pipe(
      switchMap((blobs) => new Observable<ReaderImage[]>((observer) => {
        const images = blobs.map((blob) => {
          const url = URL.createObjectURL(blob);
          const image = new Image();
          image.src = url;
          return { url, image };
        });
        let transferred = false;
        Promise.all(images.map(({ image }) => image.decode())).then(() => {
          if (observer.closed) return;
          transferred = true;
          observer.next(images.map(({ url, image }) => ({
            url, width: image.naturalWidth, height: image.naturalHeight,
          })));
          observer.complete();
        }).catch((error) => {
          if (!observer.closed) observer.error(error);
        });
        return () => {
          if (!transferred) images.forEach(({ url }) => URL.revokeObjectURL(url));
        };
      })),
    );
  }

  loadPage(): void {
    if (!this.comic || !this.rangePages.length || this.page == null) return;
    if (this.cacheComicId !== this.comicId) {
      this.activeLoad?.unsubscribe();
      this.prefetch?.unsubscribe();
      this.pageCache.clear();
      this.cacheComicId = this.comicId;
      this.displayedKey = '';
      this.loadingKey = '';
      this.releaseImages(this.spread);
      this.spread = [];
      this.finishing = false;
    }
    this.page = Math.max(0, Math.min(this.comic.pages - 1, this.page));
    const index = this.rangePages.findIndex((pair) => pair.includes(this.page));
    if (index < 0) return;
    const pages = this.rangePages[index];
    this.page = pages[0];
    const key = `${this.comicId}:${pages.join(',')}`;
    if (key === this.loadingKey || (key === this.displayedKey && !this.loadingKey && !this.loadError)) return;

    // Subscribe to the new foreground load before releasing old prefetches,
    // so an in-flight HTTP request for the selected page can be reused.
    const previousLoad = this.activeLoad;
    const previousPrefetch = this.prefetch;
    this.loadingKey = key;
    this.loadError = false;
    this._isPageLoading$.next(true);
    this.activeLoad = this.prepareSpread(pages).pipe(untilDestroyed(this)).subscribe({
      next: (images) => {
        const old = this.spread;
        const width = images.reduce((sum, image) => sum + image.width, 0);
        const height = Math.max(...images.map((image) => image.height));
        this.spreadHeight = height;
        this.spreadRatio = width / height;
        this.spread = images;
        this.displayedKey = key;
        this.loadingKey = '';
        this.releaseImages(old);
        this._isPageLoading$.next(false);
        this.setComicPage();
      },
      error: () => {
        this.loadingKey = '';
        this.loadError = true;
        this._isPageLoading$.next(false);
      },
    });
    previousLoad?.unsubscribe();

    const neighbors = [this.rangePages[index + 1], this.rangePages[index - 1]]
      .filter((pair): pair is number[] => !!pair).flat();
    const retained = new Set([...pages, ...neighbors]);
    this.prefetch = forkJoin(neighbors.map((page) =>
      this.getPageBlob(page).pipe(catchError(() => of(undefined))),
    )).pipe(untilDestroyed(this)).subscribe();
    previousPrefetch?.unsubscribe();
    for (const page of this.pageCache.keys()) {
      if (!retained.has(page)) this.pageCache.delete(page);
    }
  }

  setComicPage() {
    if (!this.incognito) {
      this.comicsService
        .setComicPageStatus(this.comicId, this.page)
        .pipe(untilDestroyed(this))
        .subscribe();
    }
    const newParams = new URLSearchParams(window.location.search);
    newParams.set('page', String(this.page));
    // Push new query params without triggering Angular navigation
    this.location.replaceState(window.location.pathname, newParams.toString());
  }

  nextPage(force: boolean): void {
    if (!this.comic || this.finishing || (!force && (this.windowService.isZoomed() || this.navigationDisplay))) return;
    const index = this.rangePages.findIndex((pair) => pair.includes(this.page));
    if (index < 0) return;
    if (index === this.rangePages.length - 1) {
      if (this.loadingKey || this.loadError) return;
      this.finishing = true;
      if (!this.incognito) {
        this.comicsService.setComicListReadStatus([this.comic.id], true)
          .pipe(untilDestroyed(this)).subscribe({
            next: () => this.backToDetails(),
            error: () => { this.finishing = false; },
          });
      } else {
        this.backToDetails();
      }
    } else {
      this.page = this.rangePages[index + 1][0];
      this.loadPage();
    }
    resetRouteCache();
  }

  previousPage(force: boolean): void {
    if (this.finishing || (!force && (this.windowService.isZoomed() || this.navigationDisplay))) return;
    const index = this.rangePages.findIndex((pair) => pair.includes(this.page));
    if (index > 0) {
      this.page = this.rangePages[index - 1][0];
      this.loadPage();
    }
    resetRouteCache();
  }

  toggleNavigation() {
    const lockZoom =
      this.windowService.isZoomed() && this.readerSettingsService.getValue('noMenuZoom');
    if (!lockZoom) {
      this.navigationDisplay = !this.navigationDisplay;
    }
  }

  backToDetails() {
    this.location.back();
  }

  onStepChange(event: number) {
    this.debouncer.next(event);
  }

  swipeNext() {
    if (this.readerSettingsService.getValue('gestures')) {
      this.nextPage(false);
    }
  }

  swipePrevious() {
    if (this.readerSettingsService.getValue('gestures')) {
      this.previousPage(false);
    }
  }

  resetZoomWithReload() {
    this.zoomService.setZoomEnabled(true);
    setTimeout(() => {
      window.location.replace(window.location.href);
    }, 50);
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (event.key === 'ArrowLeft') {
      this.previousPage(true);
    } else if (event.key === 'ArrowRight') {
      this.nextPage(true);
    } else if (event.key === 'Escape') {
      this.backToDetails();
    }
  }
}

type ReaderImage = { url: string; width: number; height: number };
