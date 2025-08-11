import React from "react";
import { User } from "../types/auth";
import "./MicrofrontendContent.css";

interface MicrofrontendContentProps {
  user: User;
}

const MicrofrontendContent: React.FC<MicrofrontendContentProps> = ({
  user,
}) => {
  return (
    <div className="microfrontend-content">
      <div className="simple-content">
        <h2>Microfrontend App</h2>
        <p>Hello, {user.username}! This is the microfrontend content.</p>
        <div className="user-badge">
          Authenticated User: <strong>{user.username}</strong>
        </div>
      </div>
    </div>
  );
};

export default MicrofrontendContent;
