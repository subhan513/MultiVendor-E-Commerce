import React from "react";
import AdminHeader from "../../Layout/AdminHeader";
import AdminSideBar from "./AdminSideBar";
import { SectionHeading } from "../../../../components/ui";

/**
 * Admin shell — same language as the seller dashboard: sticky top bar, fixed
 * sidebar that becomes an overlay drawer on mobile, one content container.
 */
const AdminLayout = ({ active, title, subtitle, action, children }) => (
  <div className="min-h-screen bg-ink-50">
    <AdminHeader />
    <div className="flex items-start">
      <AdminSideBar active={active} />
      <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
        <div className="max-w-[1200px] mx-auto">
          {title && (
            <SectionHeading title={title} subtitle={subtitle} action={action} />
          )}
          {children}
        </div>
      </main>
    </div>
  </div>
);

export default AdminLayout;
