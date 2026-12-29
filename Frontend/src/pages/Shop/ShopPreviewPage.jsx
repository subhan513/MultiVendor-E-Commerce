import React from "react";
import ShopInfo from "../../components/ShopInfo/ShopInfo.jsx";
import ShopProfileData from "../../components/ShopProfileData/ShopProfileData.jsx";

const ShopPreviewPage = () => (
  <div className="bg-ink-50 min-h-screen">
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <aside className="w-full lg:w-[320px] lg:shrink-0 bg-white rounded-2xl border border-ink-200/70 shadow-card lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:overflow-y-auto scrollbar-none">
          <ShopInfo isOwner={false} />
        </aside>
        <main className="flex-1 min-w-0">
          <ShopProfileData isOwner={false} />
        </main>
      </div>
    </div>
  </div>
);

export default ShopPreviewPage;
