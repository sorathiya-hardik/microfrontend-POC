// Shared authentication configuration for all applications
export const AUTH_CONFIG = {
  // Authentication Mode - FIXED to independent for this scenario
  AUTH_MODE: "independent" as const,

  // Host App Credentials (for both modes)
  HOST_CREDENTIALS: {
    username: "admin",
    password: "admin",
  },

  // Iframe App Credentials (only used in independent mode)
  IFRAME_CREDENTIALS: {
    username: "iframe_user",
    password: "iframe_pass",
  },

  // Standardized credentials (for backward compatibility)
  DEMO_CREDENTIALS: {
    username: "admin",
    password: "admin",
  },

  // User data template for host app
  DEMO_USER: {
    id: "1",
    username: "admin",
    email: "admin@example.com",
  },

  // User data template for iframe app
  IFRAME_USER: {
    id: "2",
    username: "iframe_user",
    email: "iframe_user@example.com",
  },

  // Token configuration
  TOKEN: {
    PREFIX: "mock_token_",
    EXPIRY_HOURS: 1,
    EXPIRY_MS: 60 * 60 * 1000, // 1 hour in milliseconds
  },

  // Storage keys
  STORAGE_KEYS: {
    MICROFRONTEND_TOKEN: "microfrontend_token",
    MICROFRONTEND_USER: "microfrontend_user",
    HOST_AUTH_TOKEN: "auth_token",
  },

  // App URLs for postMessage communication
  URLS: {
    HOST_APP: "http://localhost:3000",
    MICROFRONTEND_APP: "http://localhost:3001",
  },

  // Validation helpers
  isValidCredentials: (username: string, password: string): boolean => {
    return (
      username === AUTH_CONFIG.HOST_CREDENTIALS.username &&
      password === AUTH_CONFIG.HOST_CREDENTIALS.password
    );
  },

  // Validate iframe-specific credentials (for independent mode)
  isValidIframeCredentials: (username: string, password: string): boolean => {
    return (
      username === AUTH_CONFIG.IFRAME_CREDENTIALS.username &&
      password === AUTH_CONFIG.IFRAME_CREDENTIALS.password
    );
  },

  // Get appropriate user based on auth mode and credentials
  getUserForCredentials: (username: string, password: string) => {
    // For host app authentication
    if (
      username === AUTH_CONFIG.HOST_CREDENTIALS.username &&
      password === AUTH_CONFIG.HOST_CREDENTIALS.password
    ) {
      return AUTH_CONFIG.DEMO_USER;
    }

    // For iframe app authentication (independent mode)
    if (
      username === AUTH_CONFIG.IFRAME_CREDENTIALS.username &&
      password === AUTH_CONFIG.IFRAME_CREDENTIALS.password
    ) {
      return AUTH_CONFIG.IFRAME_USER;
    }

    return null;
  },

  generateToken: (prefix: string = "mock_token"): string => {
    return `${AUTH_CONFIG.TOKEN.PREFIX}${Date.now()}`;
  },

  isTokenExpired: (token: string): boolean => {
    if (!token.startsWith(AUTH_CONFIG.TOKEN.PREFIX)) return true;

    const timestamp = parseInt(token.replace(AUTH_CONFIG.TOKEN.PREFIX, ""));
    if (isNaN(timestamp)) return true;

    const now = Date.now();
    return now - timestamp >= AUTH_CONFIG.TOKEN.EXPIRY_MS;
  },
};

export default AUTH_CONFIG;
