import React, { useState, useEffect } from "react";
import UnauthorizedView from "./components/UnauthorizedView";
import MicrofrontendContent from "./components/MicrofrontendContent";
import { User, AuthMessage } from "./types/auth";
import { AUTH_CONFIG } from "./config/auth";
import "./App.css";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [user, setUser] = useState<User | null>(null);
  const [authMode] = useState<"shared" | "independent">("independent");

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
            localStorage.removeItem(
              AUTH_CONFIG.STORAGE_KEYS.MICROFRONTEND_TOKEN
            );
            localStorage.removeItem(
              AUTH_CONFIG.STORAGE_KEYS.MICROFRONTEND_USER
            );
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
      if (event.origin !== "http://localhost:3002") return;

      switch (event.data.type) {
        case "AUTH_TOKEN":
          if (event.data.token && event.data.user) {
            console.log("📨 Received auth message from parent host app");
            // In independent mode, we ignore parent tokens and show our own signin
            console.log("🔒 INDEPENDENT AUTH MODE: Showing signin form");
            setIsAuthenticated(false);
          }
          break;
        case "HOST_LOGOUT":
          console.log("📨 Received host logout message - clearing iframe auth");
          console.log("🔍 Current iframe state before logout:", {
            isAuthenticated,
            user,
          });

          // Clear iframe authentication when host logs out
          localStorage.removeItem(AUTH_CONFIG.STORAGE_KEYS.MICROFRONTEND_TOKEN);
          localStorage.removeItem(AUTH_CONFIG.STORAGE_KEYS.MICROFRONTEND_USER);

          // Reset iframe authentication state immediately
          setUser(null);
          setIsAuthenticated(false);

          console.log("✅ Iframe authentication cleared due to host logout");
          console.log("🔍 Iframe will now show signin form");
          break;
        default:
          break;
      }
    };

    window.addEventListener("message", handleParentMessage);

    return () => {
      window.removeEventListener("message", handleParentMessage);
    };
  }, [isAuthenticated, user]); // Added dependencies for console logging

  const handleLogin = (loginToken: string, loginUser: User) => {
    console.log("✅ App.tsx handleLogin called with:", {
      loginToken,
      loginUser,
    });
    console.log(
      "🔍 Before setting state - isAuthenticated:",
      isAuthenticated,
      "user:",
      user
    );

    setUser(loginUser);
    setIsAuthenticated(true);

    console.log(
      "🔍 After setting state calls (may not be immediately updated due to async)"
    );

    // Store authentication data
    localStorage.setItem(
      AUTH_CONFIG.STORAGE_KEYS.MICROFRONTEND_TOKEN,
      loginToken
    );
    localStorage.setItem(
      AUTH_CONFIG.STORAGE_KEYS.MICROFRONTEND_USER,
      JSON.stringify(loginUser)
    );

    console.log("💾 Stored in localStorage:", {
      token: localStorage.getItem(AUTH_CONFIG.STORAGE_KEYS.MICROFRONTEND_TOKEN),
      user: localStorage.getItem(AUTH_CONFIG.STORAGE_KEYS.MICROFRONTEND_USER),
    });

    // Send auth update to parent window (if running in iframe)
    if (window.parent && window.parent !== window) {
      console.log("📤 Sending auth message to parent window");
      const message: AuthMessage = {
        type: "AUTH_TOKEN",
        token: loginToken,
        user: loginUser,
        authMode: authMode,
      };
      window.parent.postMessage(message, "http://localhost:3002");
    }
  };

  console.log(
    "🔍 Rendering App - isAuthenticated:",
    isAuthenticated,
    "user:",
    user
  );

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
