import { BsLightningCharge, BsLightningChargeFill } from "react-icons/bs";
import {
  IoCloudUpload,
  IoCloudUploadOutline,
  IoHeart,
  IoHeartOutline,
} from "react-icons/io5";
import { PiUserCircle, PiUserCircleFill } from "react-icons/pi";
import { NavLink } from "react-router-dom";

const navItems = [
  {
    to: "/",
    label: "Dans",
    activeIcon: BsLightningChargeFill,
    inactiveIcon: BsLightningCharge,
  },
  {
    to: "/favorites",
    label: "Favoritter",
    activeIcon: IoHeart,
    inactiveIcon: IoHeartOutline,
  },
  {
    to: "/upload",
    label: "Upload",
    activeIcon: IoCloudUpload,
    inactiveIcon: IoCloudUploadOutline,
  },
  {
    to: "/profile",
    label: "Profil",
    activeIcon: PiUserCircleFill,
    inactiveIcon: PiUserCircle,
  },
];

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-10 pb-[calc(safe-area-inset-bottom)]">
      <ul className="flex justify-around items-center w-full h-20 bg-dark2 border-t border-dark3">
        {navItems.map(
          ({
            to,
            label,
            activeIcon: ActiveIcon,
            inactiveIcon: InactiveIcon,
          }) => (
            <li key={to}>
              <NavLink to={to} end={to === "/"}>
                {({ isActive }) => (
                  <div className="flex flex-col justify-center items-center">
                    {isActive ? (
                      <ActiveIcon size={32} className="text-green" />
                    ) : (
                      <InactiveIcon size={32} className="text-gray " />
                    )}
                    <span
                      className={`${isActive ? " text-green" : "text-gray"}`}
                    >
                      {label}
                    </span>
                  </div>
                )}
              </NavLink>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}
