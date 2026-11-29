import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import { CoverCardClickCollectorService, ModalService, TopBarService } from 'services';
import { MultiSelectService } from 'services';
import { ComicsService } from 'services';
import { NotifierService } from 'services';
import { HideRolesDirective } from 'directives';
import { Role } from 'interfaces';
import { DownloadService } from 'services';
import { notNullOrUndefined } from 'src/app/utils/rsjx-operators';
import { resetRouteCache } from 'src/app/strategy_providers/custom-reuse-strategy';
import { NavigationEnd, Router } from '@angular/router';
import { ModalMessageComponent } from '../modal-message/modal-message.component';
import { combineLatest, filter, map, Observable, switchMap, tap, withLatestFrom } from 'rxjs';
import { ModalMessageListComponent } from '../modal-message-list/modal-message-list.component';

@Component({
  selector: 'app-multi-select',
  imports: [CommonModule, HideRolesDirective],
  templateUrl: './multi-select.component.html',
  styleUrl: './multi-select.component.less',
})
@UntilDestroy()
export class MultiSelectComponent implements OnInit {
  protected readonly coverCardClickCollectorService = inject(CoverCardClickCollectorService);
  protected readonly multiSelectService = inject(MultiSelectService);
  private readonly comicService = inject(ComicsService);
  private readonly downloadService = inject(DownloadService);
  private readonly notifier = inject(NotifierService);
  private readonly router = inject(Router);
  private readonly modalService = inject(ModalService);
  private readonly topBarService = inject(TopBarService);

  protected activated: boolean = false;
  protected displayDropdown = signal<boolean>(false);

  protected displayed$: Observable<boolean>;

  Role = Role;

  constructor() {
    this.displayed$ = combineLatest([
      this.router.events.pipe(filter((event) => event instanceof NavigationEnd)),
      this.topBarService.drawerOpen$,
    ]).pipe(
      map(([event, isDrawerOpen]) => {
        if (!isDrawerOpen && event instanceof NavigationEnd) {
          const routeString = event.urlAfterRedirects;
          return (
            routeString.startsWith('/series') ||
            routeString.startsWith('/library/issues') ||
            routeString.startsWith('/advanceLibrary/issues')
          );
        }
        return false;
      }),
    );
  }

  ngOnInit(): void {
    this.displayed$.pipe(untilDestroyed(this)).subscribe((displayed) => {
      if (!displayed) {
        this.displayDropdown.set(false);
        this.coverCardClickCollectorService.clearActiveHovers();
        this.activated = false;
        this.coverCardClickCollectorService.setMultiSelect(false);
      }
    });
  }

  protected toggleActivation(): void {
    if (!this.activated) {
      this.activated = true;
      this.displayDropdown.set(true);
      this.coverCardClickCollectorService.setMultiSelect(true);
    } else {
      this.activated = false;
      this.displayDropdown.set(false);
      this.coverCardClickCollectorService.setMultiSelect(false);
    }
  }

  selectAll(value: boolean): void {
    this.coverCardClickCollectorService.selectAll(value);
  }

  markAsRead(value: boolean): void {
    const comicIDs = this.coverCardClickCollectorService
      .getActiveCards()
      .map((card) => card.getComic().id);
    const listTitles = this.coverCardClickCollectorService
      .getActiveCards()
      .map((card) => card.getComic().title);
    if (comicIDs.length === 0) {
      this.notifier.appendNotification({
        id: 0,
        title: 'No comics selected',
        message: 'Please select at least one comic to mark as read/not read',
        type: 'error',
      });
    } else {
      const message = `Are you sure you want to mark ${comicIDs.length} comics as ${value ? 'read' : 'not read'}?`;
      this.toggleActivation();
      this.modalService
        .open<boolean, { message: string; list: string[] }>(ModalMessageListComponent, {
          message: message,
          list: listTitles,
        })
        .pipe(
          filter((response) => response === true),
          switchMap((_) => this.comicService.setComicListReadStatus(comicIDs, value)),
        )
        .pipe(untilDestroyed(this))
        .subscribe(() => {
          this.notifier.appendNotification({
            id: 0,
            title: 'Comics updated',
            message: `${comicIDs.length} comics marked as ${value ? 'read' : 'not read'}`,
            type: 'success',
          });
          this.multiSelectService.refresh();
        });
      this.coverCardClickCollectorService.setMultiSelect(false);
      resetRouteCache();
    }
  }

  delete(): void {
    const comicIDs = this.coverCardClickCollectorService
      .getActiveCards()
      .map((card) => card.getComic().id);
    const listTitles = this.coverCardClickCollectorService
      .getActiveCards()
      .map((card) => card.getComic().title);
    if (comicIDs.length === 0) {
      this.notifier.appendNotification({
        id: 0,
        title: 'No comics selected',
        message: 'Please select at least one comic to delete',
        type: 'error',
      });
    } else {
      const message = `Are you sure you want to delete ${comicIDs.length} comics?`;
      this.toggleActivation();
      this.modalService
        .open<boolean, { message: string; list: string[] }>(ModalMessageListComponent, {
          message: message,
          list: listTitles,
        })
        .pipe(
          filter((response) => response === true),
          switchMap((_) => this.comicService.deleteComicList(comicIDs)),
          untilDestroyed(this),
        )
        .pipe(untilDestroyed(this))
        .subscribe(() => {
          this.notifier.appendNotification({
            id: 0,
            title: 'Comics deleted',
            message: `${comicIDs.length} comics deleted`,
            type: 'warning',
          });
          this.multiSelectService.refresh();
          resetRouteCache();
        });
    }
  }

  download(): void {
    const comics = this.coverCardClickCollectorService
      .getActiveCards()
      .map((card) => card.getComic())
      .filter(notNullOrUndefined());
    if (comics.length === 0) {
      this.notifier.appendNotification({
        id: 0,
        title: 'No comics selected',
        message: 'Please select at least one comic to download',
        type: 'error',
      });
    } else {
      this.notifier.appendNotification({
        id: 0,
        title: 'Download on device launched',
        message: `${comics.length} comics downloading`,
        type: 'info',
      });
      this.downloadService.downloadComicList(comics);
      this.coverCardClickCollectorService.setMultiSelect(false);
      this.multiSelectService.refresh();
      this.toggleActivation();
    }
  }
}
