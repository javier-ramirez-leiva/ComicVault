import { Component, Input } from '@angular/core';
import { ModalComponent } from 'interfaces';
import { CrossModalComponent } from '../cross-modal/cross-modal.component';

@Component({
  selector: 'app-modal-help',
  imports: [CrossModalComponent],
  templateUrl: './modal-help.component.html',
  styleUrl: './modal-help.component.less',
})
export class ModalHelpComponent implements ModalComponent<undefined, { message: string }> {
  @Input({ required: true }) data?: { message: string };

  close!: (response?: boolean) => void;

  cancel() {
    this.close(undefined);
  }
}
