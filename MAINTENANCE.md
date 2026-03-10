# 🛠️ Future Development & Maintenance Guide

This guide explains how to add, modify, or delete features in the **VM SoftSys** platform.

---

## 🏗️ 1. Project Architecture

- **Frontend**: Next.js 14 (App Router) in `src/app`.
- **Styling**: Vanilla CSS in `*.module.css` files.
- **Backend**: Headless WordPress REST API (Data source).
- **Translations**: `src/translations/en.json` and `es.json`.

---

## ✨ 2. Adding a New Feature (Step-by-Step)

### **Step A: Create the Page**

1.  Create a new directory in `src/app/dashboard/` (or `src/app/` for public pages).
2.  Inside it, create `page.tsx` for the main logic and `page.module.css` for styling.

### **Step B: Add Translation Keys**

1.  Open `src/translations/en.json` and `es.json`.
2.  Add a unique key for your feature name:
    ```json
    "dashboard": {
      "admin": {
        "new_feature": "My New Feature"
      }
    }
    ```

### **Step C: Update Sidebar Navigation**

1.  Open `src/app/dashboard/layout.tsx`.
2.  Find the `menuItems` array.
3.  Add your new item:
    ```javascript
    {
      name: "New Feature",
      translationKey: "dashboard.admin.new_feature",
      href: "/dashboard/admin/new-feature",
      icon: <LuPlusCircle size={20} />,
      adminOnly: true,
    }
    ```

### **Step D: Connect to Data (If Needed)**

1.  If the feature needs WordPress data, add a new function in `src/lib/wordpress.ts`.
2.  Fetch and use the data in your `page.tsx`.

---

## 🗑️ 3. Deleting a Feature

1.  **Remove Files**: Delete the directory from `src/app/`.
2.  **Remove Navigation**: Delete the entry from the `menuItems` array in `src/app/dashboard/layout.tsx`.
3.  **Clean Up Translations**: Remove the unused keys from `en.json` and `es.json`.

---

## 🚀 4. Pushing Changes to Live

Every time a feature is added or removed, follow this "Produce & Push" workflow:

1.  **Test Locally**: Run `npm run dev` and verify.
2.  **Build Production Site**:
    ```bash
    npm run build
    ```
3.  **Deploy**:
    - Upload the newly generated `out/` folder to your live server.
4.  **Sync Code**:
    ```bash
    git add .
    git commit -m "Added/Deleted [Feature Name]"
    git push origin main
    ```

---

_Developed with Scalability in Mind_
