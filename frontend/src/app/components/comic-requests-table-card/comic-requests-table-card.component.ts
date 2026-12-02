import { Component, inject, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Category, ComicRequestAndComic, isCategory } from 'interfaces';
import { ConfigURLService } from 'services';
import { CommentButtonComponent } from '../comment-button/comment-button.component';
import { DeleteRequestButtonComponent } from '../delete-request-button/delete-request-button.component';
import { PublisherCellComponent } from '../publisher-cell/publisher-cell.component';

@Component({
  selector: 'app-comic-requests-table-card',
  imports: [RouterLink, PublisherCellComponent, CommentButtonComponent, DeleteRequestButtonComponent],
  templateUrl: './comic-requests-table-card.component.html',
  styleUrl: './comic-requests-table-card.component.less',
})
export class ComicRequestsTableCardComponent {
  private readonly configURLService = inject(ConfigURLService);
  @Input({ required: true }) requests: ComicRequestAndComic[] = [];

  protected publisherCategory(request: ComicRequestAndComic): Category {
    const category = request.comic?.category ?? request.comicRequest.category;
    return isCategory(category) && category !== 'all' ? category : 'other-comics';
  }

  protected detailsLink(request: ComicRequestAndComic): string[] {
    return request.comic
      ? ['/comics', request.comic.id, 'details']
      : ['/comics-search', request.comicRequest.idGc, 'details'];
  }

  protected coverUrl(request: ComicRequestAndComic): string {
    return request.comic
      ? `${this.configURLService.baseURL}/${this.configURLService.apiVersion}/comics/${request.comic.id}/cover/small`
      : request.comicRequest.image;
  }
}
