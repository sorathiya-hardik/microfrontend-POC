import React, { useRef, useEffect, useState } from "react";
import { AuthService } from "../services/authService";
import { AUTH_CONFIG } from "../config/auth";
import "./MicrofrontendContainer.css";

type NavSection = "dashboard" | "microfrontend" | "profile";

interface MicrofrontendContainerProps {
  onLogout: () => void;
}

const MicrofrontendContainer: React.FC<MicrofrontendContainerProps> = ({
  onLogout,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<NavSection>("dashboard");

  // Reset loading when switching to microfrontend section
  useEffect(() => {
    if (activeSection === "microfrontend") {
      setLoading(true);
    }
  }, [activeSection]);

  useEffect(() => {
    const token = AuthService.getCurrentToken();
    if (!token) {
      onLogout();
      return;
    }

    // Send token to microfrontend via postMessage
    const sendTokenToMicrofrontend = () => {
      if (iframeRef.current?.contentWindow) {
        iframeRef.current.contentWindow.postMessage(
          {
            type: "AUTH_TOKEN",
            token: token.token,
            user: token.user,
            authMode: AUTH_CONFIG.AUTH_MODE, // Pass authentication mode
          },
          "http://localhost:3003"
        ); // Scenario 2 Microfrontend URL
      }
    };

    // Listen for iframe load
    const handleIframeLoad = () => {
      setLoading(false);
      // Send token after iframe loads
      setTimeout(sendTokenToMicrofrontend, 100);
    };

    // Listen for messages from microfrontend
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== "http://localhost:3003") return;

      switch (event.data.type) {
        case "REQUEST_TOKEN":
          sendTokenToMicrofrontend();
          break;
        case "IFRAME_LOGOUT":
          console.log("📨 Received iframe logout message:", event.data);
          console.log("ℹ️ Iframe logged out - host app remains authenticated");
          // Do nothing - just let the iframe show its signin form
          // Host app stays authenticated and logged in
          break;
        case "LOGOUT":
        case "TOKEN_INVALID":
          console.log(
            "📨 Received full logout message from microfrontend:",
            event.data
          );
          // Clear host authentication
          AuthService.logout();
          // Redirect to main signin screen
          onLogout();
          break;
        default:
          break;
      }
    };

    // Only set up iframe listeners when microfrontend section is active
    let iframe: HTMLIFrameElement | null = null;
    if (activeSection === "microfrontend") {
      iframe = iframeRef.current;
      if (iframe) {
        iframe.addEventListener("load", handleIframeLoad);
      }
    }

    window.addEventListener("message", handleMessage);

    // Periodically check if token is still valid
    const tokenCheckInterval = setInterval(() => {
      if (!AuthService.isValidToken()) {
        AuthService.logout();
        onLogout();
      }
    }, 30000); // Check every 30 seconds

    return () => {
      window.removeEventListener("message", handleMessage);
      if (iframe) {
        iframe.removeEventListener("load", handleIframeLoad);
      }
      clearInterval(tokenCheckInterval);
    };
  }, [onLogout, activeSection]);

  const handleLogout = () => {
    console.log(
      "🔄 Host app logout initiated - clearing both host and iframe tokens"
    );

    // Clear host authentication
    AuthService.logout();

    // Also clear iframe authentication tokens from localStorage
    localStorage.removeItem("microfrontend_token");
    localStorage.removeItem("microfrontend_user");

    // Notify iframe about host logout
    if (iframeRef.current?.contentWindow) {
      console.log("📤 Notifying iframe about host logout");
      iframeRef.current.contentWindow.postMessage(
        {
          type: "HOST_LOGOUT",
          source: "host_app",
          action: "clear_iframe_auth",
        },
        "http://localhost:3003"
      );

      // Give iframe a moment to process the logout message
      setTimeout(() => {
        console.log("✅ Cleared both host and iframe authentication tokens");
        onLogout();
      }, 50);
    } else {
      console.log("✅ Cleared both host and iframe authentication tokens");
      onLogout();
    }
  };

  const currentUser = AuthService.getCurrentToken()?.user;

  const renderContent = () => {
    switch (activeSection) {
      case "dashboard":
        return (
          <div className="dashboard-content">
            <h2>Dashboard</h2>
            <div className="dashboard-cards">
              <div className="card">
                <h3>Welcome</h3>
                <p>Hello, {currentUser?.username}! This is your dashboard.</p>
              </div>
              <div className="card">
                <h3>Statistics</h3>
                <p>Application statistics and metrics would go here.</p>
              </div>
              <div className="card">
                <h3>Recent Activity</h3>
                <p>Recent user activities and logs.</p>
              </div>
            </div>
          </div>
        );
      case "microfrontend":
        return (
          <div className="microfrontend-content">
            {loading && (
              <div className="loading-container">
                <div className="loading-text">Loading Microfrontend...</div>
              </div>
            )}
            <iframe
              ref={iframeRef}
              src="http://localhost:3003"
              title="Microfrontend Application"
              className="microfrontend-iframe"
              sandbox="allow-scripts allow-same-origin allow-forms"
            />
          </div>
        );
      case "profile":
        return (
          <div className="profile-content">
            <h2>Profile</h2>
            <div className="profile-card">
              <div className="profile-info">
                <h3>User Information</h3>
                <p>
                  <strong>Username:</strong> {currentUser?.username}
                </p>
                <p>
                  <strong>Email:</strong> {currentUser?.email}
                </p>
                <p>
                  <strong>ID:</strong> {currentUser?.id}
                </p>
              </div>
            </div>
          </div>
        );
      default:
        return <div>Page not found</div>;
    }
  };

  return (
    <div className="microfrontend-container">
      <header className="container-header">
        <div className="header-content">
          <h1>Host Application</h1>
          <nav className="main-nav">
            <button
              className={`nav-button ${
                activeSection === "dashboard" ? "active" : ""
              }`}
              onClick={() => setActiveSection("dashboard")}
            >
              Dashboard
            </button>
            <button
              className={`nav-button ${
                activeSection === "microfrontend" ? "active" : ""
              }`}
              onClick={() => setActiveSection("microfrontend")}
            >
              Microfrontend
            </button>
            <button
              className={`nav-button ${
                activeSection === "profile" ? "active" : ""
              }`}
              onClick={() => setActiveSection("profile")}
            >
              Profile
            </button>
          </nav>
          <div className="user-info">
            {currentUser && (
              <>
                <span>Hello, {currentUser.username}</span>
                <button onClick={handleLogout} className="logout-button">
                  Sign Out
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="main-content">{renderContent()}</main>
    </div>
  );
};

export default MicrofrontendContainer;
