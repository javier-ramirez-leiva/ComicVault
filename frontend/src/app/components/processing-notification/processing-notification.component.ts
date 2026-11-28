import { Component, Input } from '@angular/core';
import { ProcessingNotifications } from 'interfaces';

@Component({
  selector: 'app-processing-notification',
  imports: [],
  templateUrl: './processing-notification.component.html',
  styleUrl: './processing-notification.component.less',
})
export class ProcessingNotificationComponent {
  @Input() processingNotification!: ProcessingNotifications;
}
