/** One row of the admin audit log (`GET /admin/audit`, superadmin only). */
export interface AuditEntry {
  id: string;
  at: string;
  actor: string;
  action: string;
  object_type: string;
  object_id: string;
  detail?: Record<string, unknown> | null;
}
