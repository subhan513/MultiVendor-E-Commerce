import React from "react";
import DashboardHeader from "./DashboardHeader";
import DashboardSidebar from "./DashboardSidebar";
import { SectionHeading } from "../ui";

/**
 * The seller dashboard shell: sticky top bar, fixed sidebar (overlay drawer on
 * mobile) and one content container every page shares, so padding and max
 * width never drift between screens.
 *
 * `active` is forwarded to the sidebar unchanged for backwards compatibility.
 */
const DashboardLayout = ({ active, title, subtitle, action, children }) => (
  <div className="min-h-screen bg-ink-50">
    <DashboardHeader />
    <div className="flex items-start">
      <DashboardSidebar active={active} />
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

export default DashboardLayout;
