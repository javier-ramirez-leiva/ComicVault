import { Component, Input } from '@angular/core';
import { SeriesComponent } from '../series/series.component';
import { Series } from 'interfaces';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-series-grid',
  imports: [SeriesComponent],
  templateUrl: './series-grid.component.html',
  styleUrl: './series-grid.component.less',
})
export class SeriesGridComponent {
  @Input() public series!: Series[];

  trackBySeries(index: number, series: Series): string {
    return series.id;
  }
}
