"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Users,
  WalletCards,
  FileText,
  LogOut,
  Mosque,
  ChartCandlestick,
} from "lucide-react";

export default function AdminSidebar() {
  const pathname = usePathname();

  const navigation = [
    {
      name: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
    },
    {
      name: "Employees",
      href: "/admin/employees",
      icon: Users,
    },
    {
      name: "Payroll",
      href: "/admin/payroll",
      icon: WalletCards,
    },
    {
      name: "Payslips",
      href: "/admin/payslips",
      icon: FileText,
    },
    {
      name:"Departments",
      href:"/admin/departments",
      icon:Mosque

    },
    {
      name:"Employee grading",
      href:"/admin/emp-grades",
      icon:ChartCandlestick

    },
  ];

  const handleLogout = () => {
    sessionStorage.removeItem("adminAuthenticated");

    window.location.href = "/admin/login";
  };

  return (
    <aside className="admin-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          P
        </div>

        <div>
          <h1>Payroll</h1>
          <span>Management System</span>
        </div>
      </div>

      <nav className="sidebar-navigation">
        <p className="sidebar-section-title">
          MANAGEMENT
        </p>

        {navigation.map((item) => {
          const Icon = item.icon;

          const isActive =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link ${
                isActive ? "active" : ""
              }`}
            >
              <Icon size={18} strokeWidth={1.8} />

              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <button
          type="button"
          className="sidebar-logout"
          onClick={handleLogout}
        >
          <LogOut size={18} strokeWidth={1.8} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}