import { useEffect, useState } from "react";
import { Route, Routes, useNavigate } from "react-router-dom";
import AccessGate from "./auth/AccessGate";
import AuthModal from "./auth/AuthModal";
import { supabase } from "./lib/supabaseClient";
import HomePage from "./pages/HomePage";
import ProfilePage from "./pages/ProfilePage";
import UploadPage from "./pages/UploadPage";
import VideoPage from "./pages/VideoPage";
import BottomNav from "./components/BottomNav";

export default function App() {
  const [openAuthOnStart, setOpenAuthOnStart] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <div className="min-h-dvh pb-[calc(6rem+env(safe-area-inset-bottom))] bg-dark1 font-sans text-light">
      <AccessGate onUnlock={() => setOpenAuthOnStart(true)}>
        <div>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route
              path="/video/:id"
              element={<VideoPage onBack={() => navigate("/")} />}
            />
            <Route
              path="/upload"
              element={
                <UploadPage
                  user={user}
                  onBack={() => navigate("/")}
                  onOpenAuth={() => setOpenAuthOnStart(true)}
                  onUploadSuccess={() => navigate("/")}
                />
              }
            />
            <Route
              path="/profile"
              element={
                <ProfilePage
                  user={user}
                  onBack={() => navigate("/")}
                  onOpenAuth={() => setOpenAuthOnStart(true)}
                />
              }
            />
          </Routes>

          <AuthModal
            initialOpen={openAuthOnStart}
            onClose={() => setOpenAuthOnStart(false)}
          />
        </div>
        <BottomNav />
      </AccessGate>
    </div>
  );
}
