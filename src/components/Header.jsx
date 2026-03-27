/**
 * src/components/Header.jsx
 * Header with user greeting and logout button when authenticated
 */
import React from "react";
import HighlightIcon from "@mui/icons-material/Highlight";
import LogoutIcon from "@mui/icons-material/Logout";

function Header({ user, onLogout }) {
  return (
    <header>
      <h1>
        <HighlightIcon /> Keeper
      </h1>
      {user && (
        <div className="header-user">
          <span>Hi, {user.name}</span>
          <button onClick={onLogout} title="Logout">
            <LogoutIcon fontSize="small" /> Logout
          </button>
        </div>
      )}
    </header>
  );
}

export default Header;
