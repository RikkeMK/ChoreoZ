import Header from "../components/Header";
import { supabase } from "../lib/supabaseClient";

export default function ProfilePage({ user, onBack }) {
  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div>
      <Header onBack={onBack} title={"Min Profil"} />

      <main>
        {user ? (
          <div className="bg-dark2 border border-dark3 rounded-xl p-6 flex flex-col gap-4">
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
          <p className="text-gray text-md">Du er logget ind som gæst.</p>
        )}
      </main>
    </div>
  );
}
