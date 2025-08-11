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
      onLogin(token, user);
    } else {
      setError("Invalid credentials");
    }
  };

  return (
    <div className="signin-container">
      <form onSubmit={handleLogin} className="signin-form">
        <h3>Sign In</h3>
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
        <button type="submit">Login</button>
      </form>
    </div>
  );
};

export default UnauthorizedView;
