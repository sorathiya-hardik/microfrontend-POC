import React, { useState } from "react";
import { AUTH_CONFIG } from "../config/auth";
import { User } from "../types/auth";
import "./UnauthorizedView.css";

interface UnauthorizedViewProps {
  onLogin: (token: string, user: User) => void;
  authMode: "shared" | "independent";
}

const UnauthorizedView: React.FC<UnauthorizedViewProps> = ({
  onLogin,
  authMode,
}) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const isValid =
      authMode === "shared"
        ? AUTH_CONFIG.isValidCredentials(username, password)
        : AUTH_CONFIG.isValidIframeCredentials(username, password);

    if (isValid) {
      const user: User = {
        id: "1",
        username: username,
        email: `${username}@example.com`,
      };
      const token = AUTH_CONFIG.generateToken("mock_token");
      console.log("🔐 Generated token:", token);
      console.log("👤 Generated user:", user);
      console.log("📞 Calling onLogin callback");
      onLogin(token, user);
    } else {
      const expectedCreds =
        authMode === "shared" ? "admin/admin" : "iframe_user/iframe_pass";
      setError(`Invalid credentials. Expected: ${expectedCreds}`);
    }
  };

  return (
    <div className="signin-container">
      <form onSubmit={handleLogin} className="signin-form">
        <h3>Microfrontend Sign In</h3>
        {authMode === "independent" && (
          <div className="auth-hint">
            <small>🔐 Independent Auth - Use: iframe_user / iframe_pass</small>
          </div>
        )}
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <div className="error">{error}</div>}
        <button type="submit">Sign In</button>
        <div className="info-note">
          <small>ℹ️ This signin is for microfrontend only</small>
        </div>
      </form>
    </div>
  );
};

export default UnauthorizedView;
