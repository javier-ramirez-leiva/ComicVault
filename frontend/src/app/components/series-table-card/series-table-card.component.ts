import { Component, inject, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Series } from 'interfaces';
import { ConfigURLService } from 'services';
import { PublisherCellComponent } from '../publisher-cell/publisher-cell.component';

@Component({
  selector: 'app-series-table-card',
  imports: [RouterLink, PublisherCellComponent, DatePipe],
  templateUrl: './series-table-card.component.html',
  styleUrl: './series-table-card.component.less',
})
export class SeriesTableCardComponent {
  @Input({ required: true }) series!: Series[];

  private readonly configURLService = inject(ConfigURLService);

  protected coverUrl(series: Series): string {
    return `${this.configURLService.baseURL}/${this.configURLService.apiVersion}/series/${series.id}/cover/small`;
  }

  protected readingProgress(series: Series): number {
    if (series.totalIssues <= 0) return 0;
    return Math.max(0, Math.min(100, (series.readIssues / series.totalIssues) * 100));
  }
}
