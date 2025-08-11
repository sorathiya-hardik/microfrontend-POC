import { AuthToken, LoginCredentials } from "../types/auth";
import { AUTH_CONFIG } from "../config/auth";

export class AuthService {
  private static readonly TOKEN_KEY = AUTH_CONFIG.STORAGE_KEYS.HOST_AUTH_TOKEN;

  // Mock login function using shared config
  static async login(credentials: LoginCredentials): Promise<AuthToken | null> {
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    if (
      AUTH_CONFIG.isValidCredentials(credentials.username, credentials.password)
    ) {
      const token: AuthToken = {
        token: this.generateToken(),
        expiresAt: Date.now() + AUTH_CONFIG.TOKEN.EXPIRY_MS,
        user: AUTH_CONFIG.DEMO_USER,
      };

      localStorage.setItem(this.TOKEN_KEY, JSON.stringify(token));
      return token;
    }

    return null;
  }

  // Get current token from localStorage
  static getCurrentToken(): AuthToken | null {
    try {
      const tokenData = localStorage.getItem(this.TOKEN_KEY);
      if (!tokenData) return null;

      const token: AuthToken = JSON.parse(tokenData);

      // Check if token is expired
      if (Date.now() > token.expiresAt) {
        this.logout();
        return null;
      }

      return token;
    } catch {
      return null;
    }
  }

  // Validate token
  static isValidToken(token?: AuthToken): boolean {
    const currentToken = token || this.getCurrentToken();
    return currentToken !== null && Date.now() < currentToken.expiresAt;
  }

  // Logout function
  static logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  // Generate a mock JWT-like token
  private static generateToken(): string {
    const header = btoa(JSON.stringify({ typ: "JWT", alg: "HS256" }));
    const payload = btoa(
      JSON.stringify({
        sub: AUTH_CONFIG.DEMO_USER.id,
        username: AUTH_CONFIG.DEMO_USER.username,
        exp: Math.floor(Date.now() / 1000) + 3600,
      })
    );
    const signature = btoa("mock-signature");

    return `${header}.${payload}.${signature}`;
  }
}
