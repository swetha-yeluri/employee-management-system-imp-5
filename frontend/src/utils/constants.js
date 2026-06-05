
export const NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard", path: "/dashboard", icon: "LayoutDashboard" },
  { key: "employees", label: "Employees", path: "/employees", icon: "Users" },
  { key: "departments", label: "Departments", path: "/departments", icon: "Building2", adminOnly: true },
  { key: "attendance", label: "Attendance", path: "/attendance", icon: "CalendarCheck", adminOnly: true },
  { key: "requests", label: "Requests", path: "/requests", icon: "Inbox", adminOnly: true },
  { key: "audit", label: "Audit Logs", path: "/audit-logs", icon: "ScrollText", adminOnly: true },
  { key: "settings", label: "Settings", path: "/settings", icon: "Settings", userOnly: true },
];

export const EMPLOYEE_STATUSES = ["Active", "Inactive", "On Leave"];
