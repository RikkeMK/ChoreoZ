import { useState } from "react";
import { FaChevronDown } from "react-icons/fa6";
import { IoClose } from "react-icons/io5";

export default function SelectField({
  label,
  value,
  onChange,
  options = [],
  placeholder = "Vælg...",
}) {
  const [isOpen, setIsOpen] = useState(false);

  // Find den option der passer til den valgte værdi
  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <div className="flex flex-col w-full relative">
      {label && (
        <label className="text-light text-lg font-medium py-2">{label}</label>
      )}

      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="w-full bg-dark2 border border-dark3 rounded-sm px-4 py-4 text-lg text-light flex items-center justify-between cursor-pointer focus:outline-none focus:border-green text-left overflow-hidden"
      >
        <span
          className={`truncate ${selectedOption ? "text-light" : "text-gray"}`}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>

        <span className="text-gray shrink-0 ml-2">
          <FaChevronDown />
        </span>
      </button>

      {/* Options modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="absolute inset-0" onClick={() => setIsOpen(false)} />

          <div className="relative w-full max-w-lg bg-dark2 border-t border-dark3 rounded-t-xl p-6 shadow-2xl max-h-[60vh] flex flex-col z-10">
            {/* Modal header */}
            <div className="flex items-center justify-between pb-4 border-b border-dark3">
              <h3 className="text-xl font-semibold text-light">
                {label || "Vælg en mulighed"}
              </h3>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-2 text-gray hover:text-light transition cursor-pointer"
                aria-label="Luk"
              >
                <IoClose size={32} />
              </button>
            </div>

            {/* Options */}
            <ul className="overflow-y-auto divide-y divide-dark3 scrollbar-none">
              {options.map((option) => (
                <li key={option.value}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(option.value);
                      setIsOpen(false);
                    }}
                    className={`w-full py-4 px-3 text-lg transition flex items-center justify-between ${
                      value === option.value
                        ? "bg-dark3 text-green font-medium"
                        : "text-light hover:bg-dark3/60"
                    }`}
                  >
                    <span className="truncate">{option.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
