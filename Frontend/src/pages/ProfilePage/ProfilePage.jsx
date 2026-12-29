import React, { useState } from "react";
import Header from "../../components/Layout/Header.jsx";
import Footer from "../../components/Layout/Footer.jsx";
import styles from "../../styles/styles.js";
import ProfileSidebar from "../../components/Profile/ProfileSidebar.jsx";
import ProfileContent from "../../components/Profile/ProfileContent.jsx";

const ProfilePage = () => {
  const [active, setActive] = useState(1);

  return (
    <div className="min-h-screen flex flex-col bg-ink-50">
      <Header />

      <main className={`${styles.section} flex-1 py-6 md:py-10`}>
        <h1 className="text-2xl md:text-3xl font-semibold font-display text-ink-900 tracking-tight mb-5 md:mb-7">
          My account
        </h1>

        {/*
          A fixed `h-screen` row used to clip every panel. This is a grid that
          stacks on mobile (tab strip above the panel) and becomes a rail +
          content pair from `md` up, with no height cap.
        */}
        <div className="grid grid-cols-1 md:grid-cols-[260px_minmax(0,1fr)] gap-5 lg:gap-7 items-start">
          <div className="md:sticky md:top-24">
            <ProfileSidebar setActive={setActive} active={active} />
          </div>
          <ProfileContent active={active} />
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ProfilePage;
