import React, { useState, useEffect } from "react";
import MicrofrontendContainer from "./components/MicrofrontendContainer";
import { AuthService } from "./services/authService";
import "./App.css";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    // Check if user is already authenticated on app load
    const token = AuthService.getCurrentToken();
    if (token && AuthService.isValidToken(token)) {
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  const handleFormLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Use AuthService for credential validation
    const result = await AuthService.login({ username, password });
    if (result) {
      setIsAuthenticated(true);
    } else {
      setError("Invalid credentials. Use admin/admin");
    }
  };

  const handleLogout = () => {
    console.log("🔄 Host app logout initiated");
    AuthService.logout();
    setIsAuthenticated(false);
    // Clear form fields for clean state
    setUsername("");
    setPassword("");
    setError("");
    console.log("✅ Host app logged out - returning to main signin screen");
  };

  if (loading) {
    return (
      <div className="App">
        <div className="loading-container">
          <div className="loading-text">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      {isAuthenticated ? (
        <MicrofrontendContainer onLogout={handleLogout} />
      ) : (
        <div className="login-container">
          <form onSubmit={handleFormLogin} className="login-form">
            <h2>Host App Login - Scenario 2</h2>
            <p className="scenario-info">Independent Authentication</p>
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
            <p className="demo-hint">Demo: admin/admin</p>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
