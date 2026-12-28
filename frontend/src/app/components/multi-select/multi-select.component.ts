import { CommonModule } from '@angular/common';
import {
  Component,
  inject,
  Input,
  OnChanges,
  OnDestroy,
  OnInit,
  SimpleChanges,
} from '@angular/core';
import { UntilDestroy, untilDestroyed } from '@ngneat/until-destroy';
import {
  ComicsService,
  CoverCardClickCollectorService,
  DownloadService,
  ModalService,
  MultiSelectService,
  NotifierService,
} from 'services';
import { HideRolesDirective } from 'directives';
import { ComicsDatabase, Role } from 'interfaces';
import { resetRouteCache } from 'src/app/strategy_providers/custom-reuse-strategy';
import { NavigationStart, Router } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { ModalMessageListComponent } from '../modal-message-list/modal-message-list.component';

@Component({
  selector: 'app-multi-select',
  imports: [CommonModule, HideRolesDirective],
  templateUrl: './multi-select.component.html',
  styleUrl: './multi-select.component.less',
})
@UntilDestroy()
export class MultiSelectComponent implements OnInit, OnChanges, OnDestroy {
  protected readonly coverCardClickCollectorService = inject(CoverCardClickCollectorService);
  protected readonly multiSelectService = inject(MultiSelectService);
  private readonly comicService = inject(ComicsService);
  private readonly downloadService = inject(DownloadService);
  private readonly notifier = inject(NotifierService);
  private readonly router = inject(Router);
  private readonly modalService = inject(ModalService);
  @Input({ required: true }) comics: ComicsDatabase[] = [];
  @Input() gridView = false;

  private collectionIds = new Set<string>();

  protected activated = false;
  protected readonly Role = Role;

  protected get selectedCount(): number {
    return this.getSelectedComics().length;
  }

  ngOnInit(): void {
    // Library routes can be detached rather than destroyed by CustomReuseStrategy.
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationStart),
        untilDestroyed(this),
      )
      .subscribe(() => this.deactivate());
  }

  ngOnChanges(changes: SimpleChanges): void {
    // Do not keep selections from a previous filter, result set or view.
    if (changes['comics']) {
      this.collectionIds = new Set(this.comics.map((comic) => comic.id));
    }
    if (changes['comics'] || changes['gridView']) {
      this.deactivate();
    }
  }

  ngOnDestroy(): void {
    this.deactivate();
  }

  protected toggleActivation(): void {
    if (this.activated) {
      this.deactivate();
    } else if (this.comics.length > 0) {
      this.coverCardClickCollectorService.setMultiSelect(true);
      this.activated = true;
    }
  }

  private getSelectedComics(): ComicsDatabase[] {
    // Limit bulk operations to the currently displayed collection.
    return this.coverCardClickCollectorService
      .getActiveCards()
      .map((card) => card.getComic())
      .filter((comic) => this.collectionIds.has(comic.id));
  }

  private deactivate(): void {
    if (!this.activated) return;
    this.activated = false;
    this.coverCardClickCollectorService.setMultiSelect(false);
  }

  selectAll(value: boolean): void {
    if (this.activated) this.coverCardClickCollectorService.selectAll(value);
  }

  markAsRead(value: boolean): void {
    const comics = this.getSelectedComics();
    const comicIDs = comics.map((comic) => comic.id);
    const listTitles = comics.map((comic) => comic.title);
    if (comicIDs.length === 0) {
      this.notifier.appendNotification({
        id: 0,
        title: 'No comics selected',
        message: 'Please select at least one comic to mark as read/not read',
        type: 'error',
      });
    } else {
      const message = `Are you sure you want to mark ${comicIDs.length} comics as ${value ? 'read' : 'not read'}?`;
      this.deactivate();
      this.modalService
        .open<boolean, { message: string; list: string[] }>(ModalMessageListComponent, {
          message,
          list: listTitles,
        })
        .pipe(
          filter((response) => response === true),
          switchMap(() => this.comicService.setComicListReadStatus(comicIDs, value)),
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
      resetRouteCache();
    }
  }

  delete(): void {
    const comics = this.getSelectedComics();
    const comicIDs = comics.map((comic) => comic.id);
    const listTitles = comics.map((comic) => comic.title);
    if (comicIDs.length === 0) {
      this.notifier.appendNotification({
        id: 0,
        title: 'No comics selected',
        message: 'Please select at least one comic to delete',
        type: 'error',
      });
    } else {
      const message = `Are you sure you want to delete ${comicIDs.length} comics?`;
      this.deactivate();
      this.modalService
        .open<boolean, { message: string; list: string[] }>(ModalMessageListComponent, {
          message,
          list: listTitles,
        })
        .pipe(
          filter((response) => response === true),
          switchMap(() => this.comicService.deleteComicList(comicIDs)),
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
    const comics = this.getSelectedComics();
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
      this.deactivate();
      this.multiSelectService.refresh();
    }
  }
}
