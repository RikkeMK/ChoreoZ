import { useState, useEffect } from "react";
import Header from "../components/Header";
import Button from "../components/Button";
import { supabase } from "../lib/supabaseClient"; // tjek at stien matcher dit projekt

export default function AccessGate({ children, onUnlock }) {
  const [hasTeamAccess, setHasTeamAccess] = useState(false);
  const [teamCodeInput, setTeamCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    const savedAccess = localStorage.getItem("choreoz_team_access");
    if (savedAccess === "true") {
      setHasTeamAccess(true);
    }
  }, []);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!teamCodeInput.trim()) {
      setCodeError("Indtast venligst en holdkode.");
      return;
    }

    setIsVerifying(true);
    setCodeError("");

    try {
      const { data, error } = await supabase.functions.invoke(
        "verify-team-code",
        {
          body: { code: teamCodeInput },
        },
      );

      if (error) {
        setCodeError("Kunne ikke tjekke holdkoden lige nu. Prøv igen.");
        return;
      }

      if (data?.valid) {
        localStorage.setItem("choreoz_team_access", "true");
        setHasTeamAccess(true);
        setCodeError("");
        setTeamCodeInput("");

        if (onUnlock) onUnlock();
      } else {
        setCodeError("Forkert holdkode. Spørg din instruktør!");
      }
    } catch {
      setCodeError("Der opstod en netværksfejl. Prøv igen.");
    } finally {
      setIsVerifying(false);
    }
  };

  if (!hasTeamAccess) {
    return (
      <div className="min-h-screen bg-dark1 text-light flex flex-col">
        <Header showLogo={true} />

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
                disabled={isVerifying}
                className="w-full bg-dark3 border border-dark3 rounded-sm px-4 py-3 text-light placeholder-gray focus:outline-none focus:border-green transition"
              />

              <Button type="submit" variant="primary" disabled={isVerifying}>
                {isVerifying ? "Tjekker..." : "Lås op"}
              </Button>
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
