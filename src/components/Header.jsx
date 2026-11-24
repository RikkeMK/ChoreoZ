import { FaArrowLeft } from "react-icons/fa6";
import logo from "../assets/logo.svg";

export default function Header({ showLogo = false, title, onBack }) {
  return (
    <header className="py-4 w-full px-4 sm:px-6">
      {/* Hvis der er en tilbage-knap eller titel på en underside */}
      {onBack ? (
        <div className="relative flex items-center justify-center w-full mx-auto">
          <button onClick={onBack} className="absolute left-0">
            <FaArrowLeft size={24} />
          </button>
          {/* Titel hvis det er en underside, ellers tom plads */}
          {title ? (
            <h1 className="text-xl font-bold py-2">{title}</h1>
          ) : showLogo ? (
            <img src={logo} alt="ChoreoZ Logo" className="w-20 h-auto" />
          ) : (
            <div />
          )}
        </div>
      ) : (
        <div />
      )}

      {/* Logoet vises kun, hvis showLogo prop er sat til true */}
      {showLogo && !onBack && (
        <div className="flex items-center justify-center">
          <img src={logo} alt="ChoreoZ Logo" className="w-20 h-auto" />
        </div>
      )}
    </header>
  );
}
