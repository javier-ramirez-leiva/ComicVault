import { Component, Input } from '@angular/core';
import { ModalComponent } from 'interfaces';
import { CrossModalComponent } from '../cross-modal/cross-modal.component';
import { InputTextFormComponent } from '../input-text-form/input-text-form.component';
import { InputTextComponent } from '../input-text/input-text.component';

@Component({
  selector: 'app-modal-request',
  imports: [CrossModalComponent, InputTextComponent],
  templateUrl: './modal-request.component.html',
  styleUrl: './modal-request.component.less',
})
export class ModalRequestComponent implements ModalComponent<string, { comicTitle: string }> {
  @Input({ required: true }) data?: { comicTitle: string };

  protected message: string = '';

  close!: (response?: string) => void;

  confirm() {
    this.close(this.message);
  }

  cancel() {
    this.close(undefined);
  }
}
