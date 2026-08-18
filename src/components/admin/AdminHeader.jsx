"use client";

import { Bell, UserCircle } from "lucide-react";

export default function AdminHeader() {
  return (
    <header className="admin-header">
      <div>
        <h2>Administration</h2>
        <p>Manage employees and payroll</p>
      </div>

      <div className="header-actions">
        <button
          type="button"
          className="header-icon-button"
          aria-label="Notifications"
        >
          <Bell size={19} strokeWidth={1.8} />
        </button>

        <div className="admin-profile">
          <UserCircle size={32} strokeWidth={1.6} />

          <div>
            <strong>Administrator</strong>
            <span>Admin</span>
          </div>
        </div>
      </div>
    </header>
  );
}