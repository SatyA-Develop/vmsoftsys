# 🚀 VM SoftSys - Enterprise Digital Solution

A state-of-the-art, dual-integrated digital platform featuring a high-performance public website and a robust internal administrative dashboard. Built with **Next.js 14**, **TypeScript**, and **Vanilla CSS**, seamlessly integrated with a **WordPress REST API** backend.

## 🌟 Key Features

### 🌐 Public Frontend

- **Dynamic CMS Integration**: Services, Blog, and Portfolio (Projects) are synced in real-time from WordPress.
- **Multilingual Support**: Fully localized in **English** and **Spanish**.
- **SEO Optimized**: Automated meta management, semantic HTML, and lightning-fast static performance.
- **Advanced Project Showcase**: Unified rendering for custom and standard WordPress project data.

### 📊 Internal Dashboard (Admin & Employee)

- **Intelligent Attendance System**:
  - Precision Clock-In/Out with overnight shift support.
  - Consolidated Monthly Summary with automated "Full Day" logic for Holidays and Leaves.
  - Interactive drill-down logs for every employee.
- **Full HR Lifecycle**: Leave applications, registration approvals, and role management.
- **Operational Control**: Task assignment/tracking, Payslip generation, and Offer Letter automation.

## 🛠️ Technology Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript.
- **Styling**: Pure Vanilla CSS for performance and precision control.
- **Backend**: WordPress REST API (Headless CMS).
- **Authentication**: Secure JWT-based auth for the dashboard.
- **Build Mode**: Optimized for Static Export (`output: export`).

## ⚡ Quick Start

1.  **Clone & Install**:

    ```bash
    git clone https://github.com/your-username/repo-name.git
    cd repo-name
    npm install
    ```

2.  **Environment Setup**:
    Create a `.env.local` and add your backend URL:

    ```env
    NEXT_PUBLIC_WORDPRESS_URL=https://digitalmarketingbengaluru.co.in/vmsoftsys/backend/wp-json
    NEXT_PUBLIC_BASE_PATH=/vmsoftsys
    ```

3.  **Run Development**:

    ```bash
    npm run dev
    ```

4.  **Static Export (Production)**:
    ```bash
    npm run build
    ```
    This creates the `/out` folder ready for static hosting.

## 📁 Repository Structure

- `src/app`: Next.js App Router pages.
- `src/components`: Reusable UI components.
- `src/lib`: Core utilities for WordPress API and general logic.
- `src/translations`: Multi-language JSON files.
- `public`: Static assets (logos, placeholders).

---

_Built by VM SoftSys Development Team_
