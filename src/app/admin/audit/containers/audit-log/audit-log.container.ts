import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  resource,
  viewChild,
} from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { MatCardModule } from '@angular/material/card';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { AuditService } from '../../data-access/audit.service';
import { AuditEntry } from '../../data-access/audit.model';
import { AUDIT_COPY } from '../../audit.copy';
import { UiEmptyState } from '../../../../shared/ui/empty-state/empty-state';

const DISPLAYED_COLUMNS = ['created_at', 'username', 'action', 'object_type', 'object_id'] as const;
const PAGE_SIZE_OPTIONS = [10, 25, 50] as const;

/** Route-level container for `/admin/audit` (superadmin-only): a client-side paginated table. */
@Component({
  selector: 'app-audit-log',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatCardModule, MatPaginatorModule, MatProgressSpinnerModule, MatTableModule, UiEmptyState],
  templateUrl: './audit-log.container.html',
  styleUrl: './audit-log.container.scss',
})
export class AuditLogContainer implements AfterViewInit {
  private readonly auditService = inject(AuditService);
  private readonly paginator = viewChild(MatPaginator);

  protected readonly copy = AUDIT_COPY;
  protected readonly displayedColumns = DISPLAYED_COLUMNS;
  protected readonly pageSizeOptions = PAGE_SIZE_OPTIONS;
  protected readonly dataSource = new MatTableDataSource<AuditEntry>([]);

  protected readonly auditResource = resource({
    loader: () => firstValueFrom(this.auditService.list()),
  });

  constructor() {
    // Keeps the table's data source in sync as `resource()` settles (and on any future reload).
    effect(() => {
      this.dataSource.data = this.auditResource.value() ?? [];
    });
  }

  ngAfterViewInit(): void {
    const paginator = this.paginator();
    if (paginator) {
      this.dataSource.paginator = paginator;
    }
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' });
  }
}
