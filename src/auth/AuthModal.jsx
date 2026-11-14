import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import { IoClose } from "react-icons/io5";

export default function AuthModal({ initialOpen = false, onClose }) {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [message, setMessage] = useState("");
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [prevInitialOpen, setPrevInitialOpen] = useState(initialOpen);

  if (initialOpen !== prevInitialOpen) {
    setPrevInitialOpen(initialOpen);
    setIsOpen(initialOpen);
  }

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

  const handleAuthAction = async (e) => {
    e.preventDefault();
    setMessage("");

    if (isSignUp) {
      // Opret ny bruger
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setMessage(error.message);
      } else {
        setMessage("Konto oprettet! Tjek evt. din mail for bekræftelse.");
      }
    } else {
      // Log ind
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setMessage(error.message);
      } else {
        setMessage("Du er logget ind!");
        setIsOpen(false);
      }
    }
  };

  // Hvis brugeren er logget ind
  if (user) {
    return null;
  }

  // Hvis brugeren ikke er logget ind (viser KUN overlayet, når isOpen er true)
  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-50 min-h-screen bg-black/60 backdrop-blur-xs text-light flex flex-col">
          {/* <Header showLogo={true} /> */}

          {/* Centreret indhold tilpasset mobile-first*/}
          <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
            <div className="relative w-full max-w-sm bg-dark2 border border-dark3 rounded-xl p-6 shadow-xl">
              {/* Luk-knap øverst til højre */}
              {/* <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Luk"
                className="absolute top-4 right-4 text-gray hover:text-light text-lg leading-none p-1 transition cursor-pointer"
              >
                <IoClose size={24} />
              </button> */}

              <h1 className="text-xl font-bold text-light text-center mb-2">
                {isSignUp ? "Opret personlig profil" : "Log ind"}
              </h1>
              <p className="text-gray text-md text-center mb-6">
                Log ind eller opret en profil for at uploade videoer og gemme
                favoritter.
              </p>

              <form onSubmit={handleAuthAction} className="flex flex-col gap-4">
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-dark3 border border-dark3 rounded-sm px-4 py-3 text-light placeholder-gray focus:outline-none focus:border-green transition"
                />
                <input
                  type="password"
                  placeholder="Adgangskode"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-dark3 border border-dark3 rounded-sm px-4 py-3 text-light placeholder-gray focus:outline-none focus:border-green transition"
                />
                <button
                  type="submit"
                  className="w-full bg-green text-dark1 font-bold py-3 rounded-sm hover:opacity-90 transition shadow-md cursor-pointer"
                >
                  {isSignUp ? "Opret profil" : "Log ind"}
                </button>
              </form>

              <div className="mt-6 flex flex-col gap-4 text-center">
                <button
                  type="button"
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="text-green text-sm font-medium hover:underline transition cursor-pointer"
                >
                  {isSignUp
                    ? "Har du allerede en profil? Log ind her"
                    : "Ingen profil endnu? Opret en her"}
                </button>

                <button
                  type="button"
                          onClick={() => {
                            setIsOpen(false);
                            onClose?.();
                          }}
                  className="w-full bg-transparent border border-dark3 text-gray text-sm font-medium py-2.5 rounded-sm hover:text-light hover:border-gray transition cursor-pointer"
                >
                  Fortsæt som gæst
                </button>
              </div>

              {message && (
                <p className="text-red-400 text-sm text-center mt-4 font-medium">
                  {message}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
