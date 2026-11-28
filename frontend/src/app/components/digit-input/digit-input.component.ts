import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-digit-input',
  imports: [FormsModule, CommonModule],
  templateUrl: './digit-input.component.html',
  styleUrl: './digit-input.component.less',
})
export class DigitInputComponent {
  @Input({ required: true }) value: number = 0;
  @Output() valueChange = new EventEmitter<number>();
  @Input({ required: true }) id: string = '';
  @Input({ required: false }) large = false;
  @Input() accessibleLabel: string | undefined;

  onNgModelChange(value: any) {
    this.value = Number(value); // convert to number safely
    this.valueChange.emit(this.value);
  }
}
