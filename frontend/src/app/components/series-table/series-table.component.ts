import { Component, inject, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Series } from 'interfaces';
import { ConfigURLService } from 'services';
import { PublisherCellComponent } from '../publisher-cell/publisher-cell.component';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-series-table',
  imports: [RouterLink, PublisherCellComponent, CommonModule],
  templateUrl: './series-table.component.html',
  styleUrl: './series-table.component.less',
})
export class SeriesTableComponent {
  @Input({ required: true }) series!: Series[];

  protected readonly configURLService = inject(ConfigURLService);

  getSeriesImgUrl(series: Series): string {
    const comicID = series.comics[0].id;
    return `${this.configURLService.baseURL}/${this.configURLService.apiVersion}/comics/${comicID}/cover/small`;
  }
}
