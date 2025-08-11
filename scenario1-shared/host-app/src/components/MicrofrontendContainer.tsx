import React, { useRef, useEffect, useState } from "react";
import { AuthService } from "../services/authService";
import { AUTH_CONFIG } from "../config/auth";
import "./MicrofrontendContainer.css";

interface MicrofrontendContainerProps {
  onLogout: () => void;
}

const MicrofrontendContainer: React.FC<MicrofrontendContainerProps> = ({
  onLogout,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [loading, setLoading] = useState(true);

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
          "http://localhost:3001"
        ); // Microfrontend URL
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
      if (event.origin !== "http://localhost:3001") return;

      switch (event.data.type) {
        case "REQUEST_TOKEN":
          sendTokenToMicrofrontend();
          break;
        case "LOGOUT":
        case "TOKEN_INVALID":
          AuthService.logout();
          onLogout();
          break;
        default:
          break;
      }
    };

    const iframe = iframeRef.current;
    if (iframe) {
      iframe.addEventListener("load", handleIframeLoad);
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
  }, [onLogout]);

  const handleLogout = () => {
    AuthService.logout();
    onLogout();
  };

  const currentUser = AuthService.getCurrentToken()?.user;

  return (
    <div className="microfrontend-container">
      <header className="container-header">
        <div className="header-content">
          <h1>Host Application</h1>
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

      <main className="main-content">
        {loading && (
          <div className="loading-container">
            <div className="loading-text">Loading...</div>
          </div>
        )}
        <iframe
          ref={iframeRef}
          src="http://localhost:3001"
          title="Microfrontend Application"
          className="microfrontend-iframe"
          sandbox="allow-scripts allow-same-origin allow-forms"
        />
      </main>
    </div>
  );
};

export default MicrofrontendContainer;
