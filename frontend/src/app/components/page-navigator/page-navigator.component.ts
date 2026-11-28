import { Component, EventEmitter, Input, Output, input } from '@angular/core';

@Component({
  selector: 'app-page-navigator',
  imports: [],
  templateUrl: './page-navigator.component.html',
  styleUrl: './page-navigator.component.less',
})
export class PageNavigatorComponent {
  @Output() pageChange = new EventEmitter<number>();
  @Input() page: number = 1;
  @Input() onlyBack: boolean = false;

  previousPage() {
    if (this.page > 1) this.page--;
    this.pageChange.emit(this.page);
  }

  nextPage() {
    this.page++;
    this.pageChange.emit(this.page);
  }
}
