import { formatLastLogin, roleLabel } from './user-presentation';

describe('roleLabel', () => {
  it('labels editor', () => {
    expect(roleLabel('editor')).toBe('Editor/a');
  });

  it('labels admin', () => {
    expect(roleLabel('admin')).toBe('Administrador/a');
  });

  it('labels superadmin', () => {
    expect(roleLabel('superadmin')).toBe('Superadministrador/a');
  });
});

describe('formatLastLogin', () => {
  it('returns the "never" copy for null', () => {
    expect(formatLastLogin(null)).toBe('Nunca');
  });

  it('formats a timestamp', () => {
    expect(formatLastLogin('2026-01-01T12:00:00Z')).not.toBe('Nunca');
  });
});
