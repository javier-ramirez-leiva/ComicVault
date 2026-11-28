import { Component, Input } from '@angular/core';
import { ComicsDatabase } from 'interfaces';

@Component({
  selector: 'app-status-cell',
  imports: [],
  templateUrl: './status-cell.component.html',
  styleUrl: './status-cell.component.less',
})
export class StatusCellComponent {
  @Input({ required: true }) comic!: ComicsDatabase;
}
