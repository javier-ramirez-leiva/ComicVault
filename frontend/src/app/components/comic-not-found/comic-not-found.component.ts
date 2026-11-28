import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-comic-not-found',
  imports: [],
  templateUrl: './comic-not-found.component.html',
  styleUrl: './comic-not-found.component.less',
})
export class ComicNotFoundComponent {
  @Input({ required: false }) id: string | undefined;
}
