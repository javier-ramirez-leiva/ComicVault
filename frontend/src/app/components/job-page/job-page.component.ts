import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Job, Log } from 'interfaces';
import { map, Observable, shareReplay, switchMap } from 'rxjs';
import { JobsTableComponent } from '../jobs-table/jobs-table.component';
import { LogHistoryTableComponent } from '../log-history-table/log-history-table.component';
import { JobsService, LogsService } from 'services';
import { PageTitleComponent } from '../page-title/page-title.component';

@Component({
  selector: 'app-job-page',
  imports: [CommonModule, JobsTableComponent, LogHistoryTableComponent, PageTitleComponent],
  templateUrl: './job-page.component.html',
  styleUrl: './job-page.component.less',
})
export class JobPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly jobsService = inject(JobsService);
  private readonly logsService = inject(LogsService);

  protected readonly job$: Observable<Job>;
  protected readonly logs$: Observable<Log[]>;

  constructor() {
    const id$: Observable<string> = this.route.params.pipe(
      map((params) => params['id']),
      shareReplay({ bufferSize: 1, refCount: true }),
    );

    this.job$ = id$.pipe(switchMap((jobId) => this.jobsService.getJob(Number(jobId))));

    this.logs$ = id$.pipe(switchMap((jobId) => this.logsService.getLogsForJobId(Number(jobId))));
  }
}
