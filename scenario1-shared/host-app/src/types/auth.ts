export interface User {
  id: string;
  username: string;
  email: string;
}

export interface AuthToken {
  token: string;
  expiresAt: number;
  user: User;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthMessage {
  type:
    | "AUTH_TOKEN"
    | "REQUEST_TOKEN"
    | "LOGOUT"
    | "TOKEN_INVALID"
    | "NAVIGATION_CHANGE";
  token?: string;
  user?: User;
  activeTab?: "dashboard" | "profile" | "settings";
  authMode?: "shared" | "independent";
}
