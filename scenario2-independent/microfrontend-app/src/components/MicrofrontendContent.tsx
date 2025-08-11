import React from "react";
import { User } from "../types/auth";
import { AUTH_CONFIG } from "../config/auth";
import "./MicrofrontendContent.css";

interface MicrofrontendContentProps {
  user: User;
}

const MicrofrontendContent: React.FC<MicrofrontendContentProps> = ({
  user,
}) => {
  const handleLogout = () => {
    console.log(
      "🔄 Microfrontend logout initiated - clearing iframe auth only"
    );

    // Clear only microfrontend authentication data
    localStorage.removeItem(AUTH_CONFIG.STORAGE_KEYS.MICROFRONTEND_TOKEN);
    localStorage.removeItem(AUTH_CONFIG.STORAGE_KEYS.MICROFRONTEND_USER);

    // Notify parent about iframe logout (but don't request host logout)
    if (window.parent && window.parent !== window) {
      console.log("📤 Notifying parent about iframe logout");
      window.parent.postMessage(
        {
          type: "IFRAME_LOGOUT",
          source: "microfrontend",
          action: "show_iframe_signin_only",
        },
        "http://localhost:3002"
      );
    }

    // Reload only the microfrontend iframe to show signin form
    window.location.reload();
  };
  return (
    <div className="microfrontend-content">
      <header className="content-header">
        <h1>Microfrontend Application</h1>
        <div className="user-info">
          <span>Welcome, {user.username}!</span>
          <button onClick={handleLogout} className="logout-button">
            Logout
          </button>
        </div>
      </header>

      <main className="content-main">
        <div className="content-card">
          <h2>User Information</h2>
          <div className="user-details">
            <p>
              <strong>Username:</strong> {user.username}
            </p>
            <p>
              <strong>Email:</strong> {user.email}
            </p>
            <p>
              <strong>User ID:</strong> {user.id}
            </p>
          </div>
        </div>

        <div className="content-card">
          <h2>Application Status</h2>
          <div className="status-info">
            <p className="status-item">
              <span className="status-label">Authentication:</span>
              <span className="status-value success">✅ Authenticated</span>
            </p>
            <p className="status-item">
              <span className="status-label">Session:</span>
              <span className="status-value success">✅ Active</span>
            </p>
            <p className="status-item">
              <span className="status-label">Mode:</span>
              <span className="status-value">Microfrontend</span>
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};

export default MicrofrontendContent;
