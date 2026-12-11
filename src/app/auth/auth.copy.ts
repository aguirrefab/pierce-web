/** UI copy for the auth feature (login, user menu, change password), kept in one place for i18n. */
export const AUTH_COPY = {
  appTitle: 'PIERCE',
  loginTitle: 'Iniciar sesión',
  usernameLabel: 'Usuario',
  passwordLabel: 'Contraseña',
  showPassword: 'Mostrar contraseña',
  hidePassword: 'Ocultar contraseña',
  loginAction: 'Ingresar',
  loginPending: 'Ingresando…',
  invalidCredentials: 'Usuario o contraseña incorrectos',
  tooManyAttempts: 'Demasiados intentos, probá de nuevo en unos minutos',
  genericLoginError: 'No se pudo iniciar sesión. Intentá de nuevo.',
  usernameRequired: 'Ingresá tu usuario.',
  passwordRequired: 'Ingresá tu contraseña.',

  changePassword: 'Cambiar contraseña',
  logout: 'Cerrar sesión',
  logoutSuccess: 'Sesión cerrada.',

  changePasswordTitle: 'Cambiar contraseña',
  changePasswordForcedNotice:
    'Tu contraseña es temporal: tenés que cambiarla para seguir usando PIERCE.',
  currentPasswordLabel: 'Contraseña actual',
  newPasswordLabel: 'Contraseña nueva',
  passwordMinLength: 'Debe tener al menos 10 caracteres.',
  changePasswordAction: 'Guardar',
  changePasswordSuccess: 'Contraseña actualizada.',
  wrongCurrentPassword: 'La contraseña actual no es correcta.',
  cancel: 'Cancelar',
} as const;
