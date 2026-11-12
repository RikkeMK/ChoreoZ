import { useState, useEffect } from "react";
import Header from "../components/Header";

export default function AccessGate({ children, onUnlock }) {
  const [hasTeamAccess, setHasTeamAccess] = useState(false);
  const [teamCodeInput, setTeamCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");

  // Henter holdkoden fra .env.local
  const CORRECT_TEAM_CODE = import.meta.env.VITE_TEAM_CODE;

  //   useEffect(() => {
  //     const savedAccess = localStorage.getItem("choreoz_team_access");
  //     if (savedAccess === "true") {
  //       setHasTeamAccess(true);
  //     }
  //   }, []);

  const handleVerify = (e) => {
    e.preventDefault();
    if (teamCodeInput === CORRECT_TEAM_CODE) {
      localStorage.setItem("choreoz_team_access", "true");
      setHasTeamAccess(true);
      setCodeError("");

      if (onUnlock) onUnlock();
    } else {
      setCodeError("Forkert holdkode. Spørg din instruktør!");
    }
  };

  if (!hasTeamAccess) {
    return (
      <div className="min-h-screen bg-dark1 text-light flex flex-col">
        <Header showLogo={true} />

        {/* Centreret indhold tilpasset mobile-first */}
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
          <div className="w-full max-w-sm bg-dark2 border border-dark3 rounded-xl p-6 shadow-xl">
            <h1 className="text-xl font-bold text-light text-center mb-2">
              Holdadgang
            </h1>
            <p className="text-gray text-md text-center mb-6">
              Indtast holdkoden for at få adgang til holdets videoarkiv.
            </p>

            <form onSubmit={handleVerify} className="flex flex-col gap-4">
              <input
                type="password"
                placeholder="Holdkode"
                value={teamCodeInput}
                onChange={(e) => setTeamCodeInput(e.target.value)}
                className="w-full bg-dark3 border border-dark3 rounded-sm px-4 py-3 text-light placeholder-gray focus:outline-none focus:border-green transition"
              />

              <button
                type="submit"
                className="w-full bg-green text-dark1 font-bold py-3 rounded-sm hover:opacity-90 transition shadow-md"
              >
                Lås op
              </button>
            </form>

            {codeError && (
              <p className="text-red-400 text-sm text-center mt-4 font-medium">
                {codeError}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return children;
}
