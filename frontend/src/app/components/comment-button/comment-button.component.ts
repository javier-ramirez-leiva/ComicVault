import { Component, inject, input } from '@angular/core';
import { ComicRequest } from 'interfaces';
import { ModalService } from 'services';
import { ModalCommentComponent } from '../modal-comment/modal-comment.component';

@Component({
  selector: 'app-comment-button',
  imports: [],
  templateUrl: './comment-button.component.html',
  styleUrl: './comment-button.component.less',
})
export class CommentButtonComponent {
  readonly comic = input.required<ComicRequest>();
  private readonly modalService = inject(ModalService);

  displayComment(event: Event): void {
    event.stopPropagation();
    const request = this.comic();
    const date = new Date(request.createdAt);
    this.modalService.open<undefined, { comment: string; username: string; date: string }>(
      ModalCommentComponent,
      {
        comment: request.comment ?? '',
        username: request.username,
        date: Number.isNaN(date.getTime()) ? '' : date.toISOString(),
      },
    );
  }
}
