import { useState } from "react";
import Button from "../components/Button";
import DanceStats from "../components/DanceStats";
import Header from "../components/Header";
import { supabase } from "../lib/supabaseClient";
import ProfileTabs from "../components/ProfileTabs";
import MyVideos from "../components/MyVideos";

export default function ProfilePage({ user, onBack, onOpenAuth }) {
  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const [activeTab, setActiveTab] = useState("overview");

  const profileTabs = [
    { id: "overview", label: "Overblik" },
    { id: "videos", label: "Videoer" },
    { id: "playlists", label: "Playlister" },
  ];

  if (!user) {
    return (
      <div>
        <Header onBack={onBack} title={"Min Profil"} />
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
          <div className="relative w-full max-w-sm bg-dark2 border border-dark3 rounded-xl p-6 shadow-xl">
            <h2 className="text-xl font-bold text-light text-center mb-2">
              Log ind for at se din profil
            </h2>
            <p className="text-gray text-md text-center mb-6">
              Du er i øjeblikket logget ind som gæst. Opret en profil eller log
              ind for at se dine dansestatistikker og oprette playlister.
            </p>
            <Button variant="primary" onClick={onOpenAuth}>
              Log ind / Opret profil
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Header onBack={onBack} title={"Min Profil"} />

      <main className="flex-1 px-4 md:px-6 flex flex-col gap-3 mx-auto w-full">
        <ProfileTabs
          tabs={profileTabs}
          activeTab={activeTab}
          onChange={setActiveTab}
        />

        {activeTab === "overview" && <DanceStats user={user} />}
        {activeTab === "videos" && <MyVideos user={user} />}

        {user ? (
          <div className="bg-dark2 border border-dark3 rounded-sm p-4 flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-sm text-gray">Logget ind som</span>
              <strong className="text-md text-light font-semibold">
                {user.email}
              </strong>
            </div>

            <button
              onClick={handleLogout}
              className="w-full py-3 bg-dark3 text-red-400 rounded-sm text-md font-medium hover:bg-red-500 hover:text-light transition cursor-pointer"
            >
              Log ud
            </button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
            <div className="relative w-full max-w-sm bg-dark2 border border-dark3 rounded-xl p-6 shadow-xl">
              <h2 className="text-xl font-bold text-light text-center mb-2">
                Log ind for at se profil
              </h2>
              <p className="text-gray text-md text-center mb-6">
                Du er i øjeblikket logget ind som gæst. Opret en profil eller
                log ind for at få adgang til mere indhold.
              </p>
              <Button variant="primary" onClick={onOpenAuth}>
                Log ind / Opret profil
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
