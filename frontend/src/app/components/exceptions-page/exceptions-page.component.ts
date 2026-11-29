import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { combineLatest, filter, Observable, startWith, Subject, switchMap } from 'rxjs';
import { Exception } from 'src/app/interfaces/exception';
import { ExceptionService } from 'src/app/services/exception.service';
import { PageNavigatorComponent } from '../page-navigator/page-navigator.component';
import { ExceptionsTableComponent } from '../exceptions-table/exceptions-table.component';
import { CommonModule } from '@angular/common';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { ModalService } from 'services';
import { ModalMessageComponent } from '../modal-message/modal-message.component';
import { PageTitleComponent } from '../page-title/page-title.component';

@UntilDestroy()
@Component({
  selector: 'app-exceptions-page',
  imports: [PageNavigatorComponent, ExceptionsTableComponent, CommonModule, PageTitleComponent],
  templateUrl: './exceptions-page.component.html',
  styleUrl: './exceptions-page.component.less',
})
export class ExceptionsPageComponent {
  private readonly modalService = inject(ModalService);
  private readonly exceptionService = inject(ExceptionService);
  private readonly route: ActivatedRoute = inject(ActivatedRoute);
  private readonly router: Router = inject(Router);

  exceptions$: Observable<Exception[]>;
  private readonly triggerReload$ = new Subject<void>();
  page: number = 1;

  constructor() {
    this.exceptions$ = combineLatest([
      this.route.queryParams,
      this.triggerReload$.pipe(startWith(null)),
    ]).pipe(
      switchMap(([params, _]) => {
        this.page = params['page'] ? params['page'] : 1;
        return this.exceptionService.getExceptions(this.page);
      }),
    );
  }

  onPageChange(page: number) {
    this.page = page;
    this.navigate();
  }

  deleteAllExceptions() {
    this.modalService
      .open<boolean, { message: string | undefined }>(ModalMessageComponent, {
        message: 'Delete all recorded exceptions? This action cannot be undone.',
      })
      .pipe(
        filter((response) => response === true),
        switchMap(() => this.exceptionService.deleteAll()),
        untilDestroyed(this),
      )
      .subscribe(() => {
        this.triggerReload$.next();
      });
  }

  private navigate() {
    this.router.navigate(['/settings/exceptions'], { queryParams: { page: this.page } });
  }
}
