import { Component, Input, OnInit } from '@angular/core';
import { Category } from 'interfaces';

@Component({
  selector: 'app-publisher-cell',
  imports: [],
  templateUrl: './publisher-cell.component.html',
  styleUrl: './publisher-cell.component.less',
})
export class PublisherCellComponent {
  @Input({ required: true }) category!: Category;
}
