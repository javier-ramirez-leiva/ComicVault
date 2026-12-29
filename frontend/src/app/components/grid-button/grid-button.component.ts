import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { GridService } from 'services';

@Component({
  selector: 'app-grid-button',
  imports: [CommonModule],
  templateUrl: './grid-button.component.html',
  styleUrl: './grid-button.component.less',
})
export class GridButtonComponent {
  protected readonly gridService = inject(GridService);

  setGrid(value: boolean) {
    this.gridService.setGrid(value);
  }
}
