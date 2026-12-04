import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';

/** Placeholder shown when a list has no items yet, or a route has no feature yet. Action
 *  button/content is projected. */
@Component({
  selector: 'ui-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatCardModule, MatIconModule],
  templateUrl: './empty-state.html',
  styleUrl: './empty-state.scss',
})
export class UiEmptyState {
  readonly icon = input('inventory_2');
  readonly title = input.required<string>();
  readonly description = input<string>('');
}
