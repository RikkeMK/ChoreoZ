import { FaArrowLeft } from "react-icons/fa6";
import { NavLink } from "react-router-dom";
import logo from "../assets/logo.svg";

export default function Header({ showLogo = false, title, onBack }) {
  return (
    <header className="py-6">
      {/* Hvis der er en tilbage-knap eller titel på en underside */}
      {onBack ? (
        <div className="relative flex items-center justify-center w-full max-w-sm mx-auto">
          <button onClick={onBack} className="absolute left-0">
            <FaArrowLeft size={24} />
          </button>
          {/* Titel hvis det er en underside, ellers tom plads */}
          {title ? (
            <h1 className="text-xl font-bold truncate px-20">{title}</h1>
          ) : (
            <div />
          )}
        </div>
      ) : (
        <div />
      )}

      {/* Logoet vises kun, hvis showLogo prop er sat til true */}
      {showLogo && (
        <div className="flex items-center justify-center">
          <img src={logo} alt="ChoreoZ Logo" className="w-22.5 h-auto" />
        </div>
      )}

      {showLogo && (
        <nav className="flex justify-center gap-4 mt-4" aria-label="Hovedmenu">
          <NavLink to="/">Videoarkiv</NavLink>
          <NavLink to="/upload">Upload</NavLink>
          <NavLink to="/profile">Profil</NavLink>
        </nav>
      )}
    </header>
  );
}
