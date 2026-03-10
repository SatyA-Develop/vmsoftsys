"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LuLayoutDashboard,
  LuClipboardList,
  LuSquareCheck,
  LuFolderKanban,
  LuSettings,
  LuLogOut,
  LuChevronLeft,
  LuChevronRight,
  LuCircleUser,
  LuUsers,
  LuFileText,
  LuBriefcase,
  LuLayers,
  LuImage as LuImageIcon,
  LuPlus,
  LuTreePalm,
  LuUserCheck,
  LuAward,
  LuCalendarCheck,
  LuCalendarRange,
  LuClock,
  LuActivity,
  LuCreditCard,
  LuMenu,
  LuX,
  LuMessageSquare,
  LuFolderPlus,
} from "react-icons/lu";
import { logout } from "@/lib/wordpress";
import { useUser } from "@/context/UserContext";
import { useLanguage } from "@/context/LanguageContext";
import styles from "./dashboard.module.css";

const menuItems = [
  {
    name: "Overview",
    translationKey: "dashboard.overview",
    href: "/dashboard",
    icon: <LuLayoutDashboard size={20} />,
  },
  {
    name: "Worksheet",
    translationKey: "dashboard.worksheet",
    href: "/dashboard/worksheet",
    icon: <LuClipboardList size={20} />,
  },
  {
    name: "Tasks",
    translationKey: "dashboard.tasks",
    href: "/dashboard/tasks",
    icon: <LuSquareCheck size={20} />,
  },
  {
    name: "My Leaves",
    translationKey: "dashboard.leaves",
    href: "/dashboard/leaves",
    icon: <LuCalendarCheck size={20} />,
  },
  {
    name: "My Payslips",
    translationKey: "dashboard.payslips",
    href: "/dashboard/employee/payslips",
    icon: <LuCreditCard size={20} />,
  },

  // Contributor / Admin Features
  {
    name: "Manage Blog",
    translationKey: "dashboard.admin.blog", // Note: I should update en.json if needed, or use blog
    href: "/dashboard/content/blog",
    icon: <LuFileText size={20} />,
    contributorOnly: true,
  },
  {
    name: "Manage Categories",
    translationKey: "dashboard.admin.categories",
    href: "/dashboard/content/categories",
    icon: <LuFolderPlus size={20} />,
    contributorOnly: true,
  },
  {
    name: "Manage Services",
    translationKey: "dashboard.admin.services",
    href: "/dashboard/content/services",
    icon: <LuBriefcase size={20} />,
    contributorOnly: true,
  },
  {
    name: "Manage Team",
    translationKey: "dashboard.admin.team",
    href: "/dashboard/content/team",
    icon: <LuUsers size={20} />,
    contributorOnly: true,
  },
  {
    name: "Manage Projects",
    translationKey: "dashboard.admin.projects",
    href: "/dashboard/content/projects",
    icon: <LuFolderKanban size={20} />,
    contributorOnly: true,
  },

  // Admin / HR Management
  {
    name: "Admin Overview",
    translationKey: "dashboard.admin.overview",
    href: "/dashboard/admin/overview",
    icon: <LuActivity size={20} />,
    adminOnly: true,
    hrAllowed: true,
  },
  {
    name: "User Management",
    translationKey: "dashboard.admin.users",
    href: "/dashboard/admin/users",
    icon: <LuUsers size={20} />,
    adminOnly: true,
  },
  {
    name: "Registration Requests",
    translationKey: "dashboard.admin.approvals",
    href: "/dashboard/admin/approvals",
    icon: <LuUserCheck size={20} />,
    adminOnly: true,
  },
  {
    name: "Leave Management",
    translationKey: "dashboard.admin.leaves",
    href: "/dashboard/admin/leaves",
    icon: <LuCalendarRange size={20} />,
    adminOnly: true,
    hrAllowed: true,
  },
  {
    name: "Admin Tasks",
    translationKey: "dashboard.admin.tasks",
    href: "/dashboard/admin/tasks",
    icon: <LuFolderKanban size={20} />,
    adminOnly: true,
  },
  {
    name: "Attendance Sheet",
    translationKey: "dashboard.admin.attendance",
    href: "/dashboard/admin/attendance",
    icon: <LuClipboardList size={20} />,
    adminOnly: true,
    hrAllowed: true,
  },
  {
    name: "Attendance Summary",
    translationKey: "dashboard.admin.attendance_summary",
    href: "/dashboard/admin/attendance-summary",
    icon: <LuActivity size={20} />,
    adminOnly: true,
    hrAllowed: true,
  },
  {
    name: "Holiday Management",
    translationKey: "dashboard.admin.holidays",
    href: "/dashboard/admin/holidays",
    icon: <LuTreePalm size={20} />,
    adminOnly: true,
    hrAllowed: true,
  },
  {
    name: "Task History",
    translationKey: "dashboard.admin.task-history",
    href: "/dashboard/admin/task-history",
    icon: <LuClock size={20} />,
    adminOnly: true,
    hrAllowed: true,
  },
  {
    name: "HR Management",
    translationKey: "dashboard.admin.hr",
    href: "/dashboard/admin/hr",
    icon: <LuUsers size={20} />,
    adminOnly: true,
    hrAllowed: true,
  },
  {
    name: "All Employees",
    translationKey: "dashboard.admin.employees",
    href: "/dashboard/admin/employees",
    icon: <LuUsers size={20} />,
    adminOnly: true,
    hrAllowed: true,
  },
  {
    name: "Payroll & Payslips",
    translationKey: "dashboard.admin.payroll",
    href: "/dashboard/admin/payslips",
    icon: <LuCreditCard size={20} />,
    adminOnly: true,
    hrAllowed: true,
  },
  {
    name: "Contact Inquiries",
    translationKey: "dashboard.admin.inquiries",
    href: "/dashboard/admin/inquiries",
    icon: <LuMessageSquare size={20} />,
    adminOnly: true,
  },

  {
    name: "Offer Letters",
    translationKey: "dashboard.admin.offers",
    href: "/dashboard/admin/offer-letter",
    icon: <LuFileText size={20} />,
    adminOnly: true,
    hrAllowed: true,
  },
  {
    name: "Job Openings",
    translationKey: "dashboard.admin.jobs",
    href: "/dashboard/admin/jobs",
    icon: <LuBriefcase size={20} />,
    adminOnly: true,
    hrAllowed: true,
  },
  {
    name: "Manage Achievements",
    translationKey: "dashboard.admin.achievements",
    href: "/dashboard/admin/achievements",
    icon: <LuAward size={20} />,
    adminOnly: true,
  },

  {
    name: "My Profile",
    translationKey: "dashboard.profile",
    href: "/dashboard/employee/profile?id=1",
    icon: <LuCircleUser size={20} />,
  },
  {
    name: "Settings",
    translationKey: "dashboard.settings",
    href: "/dashboard/settings",
    icon: <LuSettings size={20} />,
  },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, refreshUser, logout: logoutUser } = useUser();
  const { t } = useLanguage();
  const [approvalsCount, setApprovalsCount] = useState(0);
  const [inquiriesCount, setInquiriesCount] = useState(0);
  const pathname = usePathname();
  const router = useRouter();
  const [clickedHref, setClickedHref] = useState<string | null>(null);

  const isAdmin = user?.role === "administrator";
  const isHR = user?.role === "hr_management";
  const isContributor = user?.role === "contributor" || isAdmin || isHR;

  useEffect(() => {
    setClickedHref(null);
  }, [pathname]);

  useEffect(() => {
    if (!isAdmin && !isHR) return;

    const fetchCounts = async () => {
      try {
        const token = localStorage.getItem("token") || undefined;
        // Fetch approvals (they naturally deplete when approved/rejected, OR when explicitly acknowledged)
        const { getApprovals } = await import("@/lib/wordpress");
        const pending = await getApprovals(token);
        const unseenApprovals = pending.filter((a: any) => !a.is_acknowledged);
        setApprovalsCount(unseenApprovals.length);

        // Fetch inquiries
        const { WP_URL } = await import("@/lib/wordpress");
        const res = await fetch(`${WP_URL}/vmsoftsys/v1/contact/submissions`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (res.ok) {
          const inquiries = await res.json();
          const unseen = inquiries.filter((i: any) => !i.is_acknowledged);
          setInquiriesCount(unseen.length);
        }
      } catch (err) {
        console.error("Failed to sync notification counts:", err);
      }
    };

    fetchCounts();
    // Re-verify routinely to give true live cart badge feeling
    const interval = setInterval(fetchCounts, 15000);
    return () => clearInterval(interval);
  }, [isAdmin, isHR, pathname]); // Re-fetch appropriately when pathname changes because of depletion

  // Removed legacy localStorage inquiry tracking

  useEffect(() => {
    setIsMobileMenuOpen(false); // Close mobile menu on route change
  }, [pathname]);

  useEffect(() => {
    if (!user) {
      const storedUser = localStorage.getItem("user");
      if (!storedUser) router.push("/login");
    }
  }, [user, router]);

  const currentMenuItems = menuItems.map((item) => {
    if (item.name === "My Profile") {
      return {
        ...item,
        href: `/dashboard/employee/profile?id=${user?.id || 1}`,
      };
    }
    return item;
  });

  const filteredItems = currentMenuItems.filter((item) => {
    if ((item as any).adminOnly) {
      if (isAdmin) return true;
      if (isHR && (item as any).hrAllowed) return true;
      return false;
    }
    if ((item as any).contributorOnly) return isContributor;
    return true;
  });

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("token") || undefined;
      await logout(token);
    } catch (error) {
      console.error("Logout error:", error);
    }
    logoutUser();
    router.push("/login");
  };

  return (
    <div className={styles.dashboardContainer}>
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div
          className={styles.overlay}
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ""} ${isMobileMenuOpen ? styles.mobileOpen : ""}`}
      >
        <div className={styles.sidebarHeader}>
          <Link href="/" className={styles.logo} prefetch={false}>
            {!isCollapsed && <span className="gradient-text">VM</span>}{" "}
            {!isCollapsed && "SoftSys"}
            {isCollapsed && <span className="gradient-text">VM</span>}
          </Link>
          <div className={styles.headerActions}>
            <button
              className={`${styles.collapseBtn} ${styles.hideOnMobile}`}
              onClick={() => setIsCollapsed(!isCollapsed)}
            >
              {isCollapsed ? (
                <LuChevronRight size={16} />
              ) : (
                <LuChevronLeft size={16} />
              )}
            </button>
            <button
              className={`${styles.closeBtn} ${styles.showOnMobile}`}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <LuX size={20} />
            </button>
          </div>
        </div>

        <nav className={styles.nav}>
          {filteredItems.map((item) => {
            const isMatch =
              pathname === item.href ||
              pathname === `${item.href}/` ||
              (item.href !== "/dashboard" &&
                pathname?.startsWith(`${item.href}`));
                
            const isActive = clickedHref === item.href || (!clickedHref && isMatch);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`${styles.navItem} ${isActive ? styles.active : ""}`}
                onClick={() => {
                  setClickedHref(item.href);
                  setIsMobileMenuOpen(false);
                }}
                prefetch={false}
              >
                <span className={styles.icon}>{item.icon}</span>
                <span className={styles.name}>{t((item as any).translationKey || item.name)}</span>
                {item.name === "Registration Requests" &&
                  approvalsCount > 0 && (
                    <span
                      style={{
                        background: "#f6a74b",
                        color: "white",
                        borderRadius: "12px",
                        padding: "2px 8px",
                        fontSize: "0.75rem",
                        marginLeft: "auto",
                        fontWeight: "bold",
                      }}
                    >
                      {approvalsCount}
                    </span>
                  )}
                {item.name === "Contact Inquiries" && inquiriesCount > 0 && (
                  <span
                    style={{
                      background: "#ef4444",
                      color: "white",
                      borderRadius: "12px",
                      padding: "2px 8px",
                      fontSize: "0.75rem",
                      marginLeft: "auto",
                      fontWeight: "bold",
                    }}
                  >
                    {inquiriesCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className={styles.sidebarFooter}>
          <div className={styles.userProfile}>
            <div className={styles.avatarMini}>
              {user?.profile_image_url || user?.avatar_url ? (
                <img
                  src={user.profile_image_url || user.avatar_url}
                  alt=""
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                />
              ) : (
                user?.name?.charAt(0) || "U"
              )}
            </div>
            {(!isCollapsed || isMobileMenuOpen) && (
              <div className={styles.userInfo}>
                <span className={styles.userName}>{user?.name || "User"}</span>
                <span className={styles.userRole}>
                  {user?.role || "Member"}
                </span>
              </div>
            )}
          </div>
          <button className={styles.logoutBtn} onClick={handleLogout}>
            <LuLogOut size={20} />
            {(!isCollapsed || isMobileMenuOpen) && <span>{t('nav.logout')}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={styles.mainContent}>
        <header className={styles.topBar}>
          <div className={styles.topBarLeft}>
            <button
              className={styles.mobileMenuBtn}
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <LuMenu size={24} />
            </button>
            <div className={styles.pageTitle}>
              {(() => {
                const item = currentMenuItems.find(
                  (item) => pathname === item.href || pathname === `${item.href}/`
                );
                return item ? t((item as any).translationKey || item.name) : t("dashboard.overview");
              })()}
            </div>
          </div>
          <div className={styles.topActions}>
            <div className={styles.date}>
              {new Date().toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
              })}
            </div>
            <div className={styles.avatarTop}>
              {user?.profile_image_url || user?.avatar_url ? (
                <img
                  src={user.profile_image_url || user.avatar_url}
                  alt=""
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: "50%",
                    objectFit: "cover",
                  }}
                />
              ) : (
                user?.name?.charAt(0) || "U"
              )}
            </div>
          </div>
        </header>
        <div className={styles.pageBody}>{children}</div>
      </main>
    </div>
  );
}
