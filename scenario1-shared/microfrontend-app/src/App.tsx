import React, { useState, useEffect } from "react";
import UnauthorizedView from "./components/UnauthorizedView";
import MicrofrontendContent from "./components/MicrofrontendContent";
import { User, AuthMessage } from "./types/auth";
import { AUTH_CONFIG } from "./config/auth";
import "./App.css";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [authMode] = useState<"shared" | "independent">("shared");

  useEffect(() => {
    // Check for existing valid authentication on startup
    const validateAndLoadToken = () => {
      const existingToken = localStorage.getItem(
        AUTH_CONFIG.STORAGE_KEYS.MICROFRONTEND_TOKEN
      );
      const existingUser = localStorage.getItem(
        AUTH_CONFIG.STORAGE_KEYS.MICROFRONTEND_USER
      );

      if (existingToken && existingUser) {
        try {
          const parsedUser = JSON.parse(existingUser);

          // Validate token format and expiry
          if (!AUTH_CONFIG.isTokenExpired(existingToken)) {
            console.log("✅ Valid token found - Authenticating user");
            setUser(parsedUser);
            setIsAuthenticated(true);
            return true;
          } else {
            console.log("❌ Token expired - Clearing invalid token");
            // Clear expired token
            localStorage.removeItem(AUTH_CONFIG.STORAGE_KEYS.MICROFRONTEND_TOKEN);
            localStorage.removeItem(AUTH_CONFIG.STORAGE_KEYS.MICROFRONTEND_USER);
          }
        } catch (error) {
          console.error("❌ Error parsing stored user:", error);
          // Clear corrupted data
          localStorage.removeItem(AUTH_CONFIG.STORAGE_KEYS.MICROFRONTEND_TOKEN);
          localStorage.removeItem(AUTH_CONFIG.STORAGE_KEYS.MICROFRONTEND_USER);
        }
      }
      return false;
    };

    // First validate existing credentials
    if (validateAndLoadToken()) {
      console.log("🔄 Using existing authentication");
      return;
    }

    // Listen for authentication messages from parent window
    const handleParentMessage = (event: MessageEvent) => {
      if (event.origin !== "http://localhost:3000") return;

      if (event.data.type === "AUTH_TOKEN") {
        if (event.data.token && event.data.user) {
          console.log("📨 Received auth message from parent host app");
          
          // In shared mode, we accept parent tokens
          console.log("🔄 SHARED AUTH MODE: Using parent token");
          setUser(event.data.user);
          setIsAuthenticated(true);

          // Store the shared authentication
          localStorage.setItem(
            AUTH_CONFIG.STORAGE_KEYS.MICROFRONTEND_TOKEN,
            event.data.token
          );
          localStorage.setItem(
            AUTH_CONFIG.STORAGE_KEYS.MICROFRONTEND_USER,
            JSON.stringify(event.data.user)
          );
        }
      }
    };

    window.addEventListener("message", handleParentMessage);

    // Request token from parent on load
    if (window.parent && window.parent !== window) {
      console.log("🔄 Requesting auth token from parent");
      window.parent.postMessage({ type: "REQUEST_TOKEN" }, "http://localhost:3000");
    }

    return () => {
      window.removeEventListener("message", handleParentMessage);
    };
  }, []);

  const handleLogin = (loginToken: string, loginUser: User) => {
    console.log("✅ Login successful");
    setUser(loginUser);
    setIsAuthenticated(true);

    // Store authentication data
    localStorage.setItem(
      AUTH_CONFIG.STORAGE_KEYS.MICROFRONTEND_TOKEN,
      loginToken
    );
    localStorage.setItem(
      AUTH_CONFIG.STORAGE_KEYS.MICROFRONTEND_USER,
      JSON.stringify(loginUser)
    );

    // Send auth update to parent window (if running in iframe)
    if (window.parent && window.parent !== window) {
      console.log("📤 Sending auth message to parent window");
      const message: AuthMessage = {
        type: 'AUTH_TOKEN',
        token: loginToken,
        user: loginUser,
        authMode: authMode
      };
      window.parent.postMessage(message, 'http://localhost:3000');
    }
  };

  return (
    <div className="App">
      {isAuthenticated && user ? (
        <MicrofrontendContent user={user} />
      ) : (
        <UnauthorizedView onLogin={handleLogin} authMode={authMode} />
      )}
    </div>
  );
}

export default App;
