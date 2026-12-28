import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ComicsDatabase } from 'interfaces';
import { ConfigURLService } from './configURL.service';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { BehaviorSubject, Observable } from 'rxjs';
import { AuthService } from './auth.service';

@UntilDestroy()
@Injectable({
  providedIn: 'root',
})
export class DownloadService {
  private readonly authService = inject(AuthService);
  private readonly httpClient = inject(HttpClient);
  private readonly configURLService = inject(ConfigURLService);

  private get apiURL(): string {
    return `${this.configURLService.baseURL}/${this.configURLService.apiVersion}`;
  }

  getComicPage(id: string, page: number): Observable<Blob> {
    return this.authService.handleApiCallError(() =>
      this.httpClient.get(`${this.apiURL}/comics/${encodeURIComponent(id)}/pages/${page}`, {
        responseType: 'blob',
      }),
    );
  }

  downloadComic(comic: ComicsDatabase): void {
    this.authService
      .session()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        this.startNativeDownload(`${this.apiURL}/comics/${encodeURIComponent(comic.id)}/download`);
      });
  }

  downloadComicList(comics: ComicsDatabase[]): void {
    if (!comics.length) {
      return;
    }

    const params = new URLSearchParams();

    comics.forEach((comic) => params.append('comicIDs', comic.id));

    this.authService
      .session()
      .pipe(untilDestroyed(this))
      .subscribe(() => {
        this.startNativeDownload(`${this.apiURL}/comicList/download?${params.toString()}`);
      });
  }

  private startNativeDownload(url: string): void {
    const downloadUrl = new URL(url, window.location.origin);
    downloadUrl.searchParams.set('ngsw-bypass', 'true');

    const link = document.createElement('a');

    link.href = downloadUrl.toString();
    link.download = '';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.referrerPolicy = 'no-referrer';
    link.style.display = 'none';

    document.body.appendChild(link);
    link.click();
    link.remove();
  }
}

interface DownloadTokenResponse {
  downloadUrl: string;
}

export type ComicsDatabaseWithDownload = {
  comic: ComicsDatabase;
  progress$: Observable<number>;
};
