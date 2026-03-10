# 🚀 VM SoftSys - Enterprise Digital Solution

A state-of-the-art, dual-integrated digital platform featuring a high-performance public website and a robust internal administrative dashboard. Built with **Next.js 14**, **TypeScript**, and **Vanilla CSS**, seamlessly integrated with a **WordPress REST API** backend.

---

## 🌟 1. Public Frontend Features

The public-facing site is built for high conversion and brand authority, fully integrated with WordPress for dynamic content.

- **Premium Homepage**: Dynamic hero sections, service highlights, and professional aesthetics.
- **Dynamic Services**: All service pages (e.g., SEO, Social Media) are fetched directly from WordPress.
- **Unified Portfolio (Projects)**:
  - Renders projects from both custom JSON data and standard WordPress Project posts.
  - Full Case Study pages with Challenge, Solution, and Results.
- **Expert Blog**: Fully featured blog with categories, search, recently published widgets, and reading time estimation.
- **Career Portal**: Dynamic job listings with a streamlined application process.
- **SEO Optimized**: Automated meta-tags, clean heading structures, and semantic HTML for every page.
- **Multilingual Support**: Switch seamlessly between **English** and **Spanish**.

---

## 📊 2. Administrative & Employee Dashboard

A robust, role-based internal system for company management.

### **🏢 Attendance & Workforce Tracking**

- **Smart Clock-In/Out**: Precision time tracking with support for overnight shifts.
- **Attendance Summary**:
  - Consolidated monthly view for all employees.
  - Categorization: **Full Day** (8.5h+), **Half Day** (<8.5h), and **Absent**.
  - **Drill-down**: Click any employee to see their exact login/logout history for the month.
- **Smart Logic**: Automatically marks **Holidays, Weekly Offs, and Approved Leaves** as "Full Days" in the summary.
- **Personnel Attendance Sheet**: Admin view for raw daily logs with employee name lookup.

### **📅 HR & Leave Management**

- **Leave Workflow**: Employees apply for leaves; Admins approve/reject with automated status updates.
- **Holiday Management**: Centralized calendar to manage company-wide holidays.
- **Weekend Config**: Set global weekly offs (e.g., Saturday/Sunday) through the dashboard.
- **User Management**: Full control over user roles (Admin, HR, Employee) and registration approvals.

### **💼 Operations & Payroll**

- **Task Management**: Admin-to-Employee task assignment with a full "Task History" archive.
- **Payroll System**: Secure generation and management of employee **Payslips**.
- **Offer Letters**: Create and send professional offer letters directly from the portal.

---

## 🛠️ 3. Technology Stack & Architecture

- **Frontend**: Next.js 14 (App Router), React, TypeScript.
- **Styling**: Pure Vanilla CSS for performance and precision control.
- **Backend**: Headless WordPress REST API.
- **Authentication**: Secure JWT-based auth for the dashboard.
- **Build Mode**: Optimized for Static Export (`output: export`).

---

## 🚀 4. Deployment & Maintenance Guide

### **🔧 Global Configuration**

Before building, update `.env.local`:

```env
NEXT_PUBLIC_WORDPRESS_URL=https://digitalmarketingbengaluru.co.in/vmsoftsys/backend/wp-json
NEXT_PUBLIC_BASE_PATH=/vmsoftsys
```

### **📦 Static Export (Production)**

```bash
npm run build
```

This generates the `/out` folder. Upload the contents of `/out` to your server's root subdirectory.

### **✨ Adding/Deleting Features**

1.  **Add Page**: Create folder in `src/app/` with `page.tsx`.
2.  **Translate**: Add keys to `src/translations/en.json` and `es.json`.
3.  **Sidebar**: Register the new route in `src/app/dashboard/layout.tsx`.
4.  **Delete**: Remove folders and unregister from `layout.tsx`.

---

## 💾 5. Database Backup

Always back up your WordPress database before major updates:

```bash
mysqldump -u root -p YOUR_DATABASE_NAME > db_backup.sql
```

Or use the **Export** tab in **phpMyAdmin**.

---

_Built by VM SoftSys Development Team | Last Updated: March 2026_
