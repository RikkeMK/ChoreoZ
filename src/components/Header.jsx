import { FaArrowLeft } from "react-icons/fa6";
import logo from "../assets/logo.svg";
import InstallAppButton from "./InstallAppButton";

export default function Header({ showLogo = false, title, onBack }) {
  const renderCenterContent = () => {
    if (title) {
      return <h1 className="text-xl font-bold py-2 text-center">{title}</h1>;
    }
    if (showLogo) {
      return <img src={logo} alt="ChoreoZ Logo" className="w-20 h-auto" />;
    }
    return <div />;
  };

  return (
    <header className="py-4 w-full px-4 sm:px-6">
      {onBack ? (
        <div className="relative flex items-center justify-center w-full mx-auto min-h-10">
          <button
            type="button"
            onClick={onBack}
            aria-label="Gå tilbage"
            className="absolute left-0 p-1 text-light hover:text-green transition cursor-pointer"
          >
            <FaArrowLeft size={24} />
          </button>

          {renderCenterContent()}

          <div className="absolute right-0">
            <InstallAppButton />
          </div>
        </div>
      ) : (
        <div className="relative flex items-center justify-center w-full min-h-10">
          {renderCenterContent()}

          <div className="absolute right-0">
            <InstallAppButton />
          </div>
        </div>
      )}
    </header>
  );
}
