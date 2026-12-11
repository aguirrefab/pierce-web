import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatChipsModule } from '@angular/material/chips';

export type BadgeTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

/** Small pill (Material chip) used for roles, status, and counts. */
@Component({
  selector: 'ui-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatChipsModule],
  templateUrl: './badge.html',
  styleUrl: './badge.scss',
})
export class UiBadge {
  readonly tone = input<BadgeTone>('neutral');
}
