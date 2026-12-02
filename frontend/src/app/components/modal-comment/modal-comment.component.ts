import { Component, Input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ModalComponent } from 'interfaces';
import { CrossModalComponent } from '../cross-modal/cross-modal.component';

@Component({
  selector: 'app-modal-comment',
  imports: [CrossModalComponent, DatePipe],
  templateUrl: './modal-comment.component.html',
  styleUrl: './modal-comment.component.less',
})
export class ModalCommentComponent implements ModalComponent<
  undefined,
  { comment: string; username: string; date: string }
> {
  @Input({ required: true }) data?: { comment: string; username: string; date: string };

  close!: (response?: undefined) => void;

  cancel() {
    this.close(undefined);
  }
}
