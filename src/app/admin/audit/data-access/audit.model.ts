/** One row of the admin audit log (`GET /admin/audit`, superadmin only). */
export interface AuditEntry {
  id: string;
  created_at: string;
  username: string;
  action: string;
  object_type: string;
  object_id: string;
  details?: Record<string, unknown> | null;
}
