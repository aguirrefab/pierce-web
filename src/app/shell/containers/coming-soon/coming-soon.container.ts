import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SHELL_COPY } from '../../shell.copy';
import { UiEmptyState } from '../../../shared/ui/empty-state/empty-state';

/**
 * Placeholder route for every `NAV_ITEMS` entry whose feature doesn't exist yet. The title
 * (and optionally a description) come from the route's static `data`, falling back to the
 * generic "Próximamente" copy.
 */
@Component({
  selector: 'app-coming-soon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [UiEmptyState],
  templateUrl: './coming-soon.container.html',
})
export class ComingSoonContainer {
  private readonly route = inject(ActivatedRoute);

  protected readonly copy = SHELL_COPY;
  protected readonly title =
    (this.route.snapshot.data['title'] as string | undefined) ?? this.copy.comingSoonTitle;
  protected readonly description =
    (this.route.snapshot.data['description'] as string | undefined) ??
    this.copy.comingSoonDescription;
}
