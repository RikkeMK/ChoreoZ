import { useState } from "react";
import { FaChevronDown } from "react-icons/fa6";
import { IoClose } from "react-icons/io5";

export default function SelectField({
  label,
  value,
  onChange,
  options = [],
  placeholder = "Vælg...",
  hasError = false,
  multiple = false,
}) {
  const [isOpen, setIsOpen] = useState(false);

  let selectedValues = placeholder;
  if (multiple) {
    if (Array.isArray(value) && value.length > 0) {
      const selectedLabels = options
        .filter((opt) => value.includes(opt.value))
        .map((opt) => opt.label);
      selectedValues = selectedLabels.join(", ");
    }
  } else {
    const selectedOption = options.find((option) => option.value === value);
    if (selectedOption) {
      selectedValues = selectedOption.label;
    }
  }

  const handleSelect = (optionValue) => {
    if (multiple) {
      if (value.includes(optionValue)) {
        onChange(value.filter((v) => v !== optionValue));
      } else {
        onChange([...value, optionValue]);
      }
    } else {
      onChange(optionValue);
      setIsOpen(false);
    }
  };

  const hasSelection = multiple ? value.length > 0 : Boolean(value);

  return (
    <div className="flex flex-col w-full relative">
      {label && (
        <label className="text-light text-lg font-medium pb-2">{label}</label>
      )}

      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`w-full rounded-sm px-4 py-4 text-lg text-light flex items-center justify-between cursor-pointer focus:outline-none text-left overflow-hidden border transition-colors ${
          hasError
            ? "bg-red-500/10 border-red-500 ring-2 ring-red-500/30"
            : "bg-dark2 border-dark3 focus:border-green"
        }`}
      >
        <span
          className={`truncate ${selectedValues ? "text-light" : "text-gray"}`}
        >
          {selectedValues}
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
              {options.map((option) => {
                const isSelected = multiple
                  ? value.includes(option.value)
                  : value === option.value;

                return (
                  <li key={option.value}>
                    <button
                      type="button"
                      onClick={() => handleSelect(option.value)}
                      className={`w-full py-4 px-3 text-lg transition flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? "bg-dark3 text-green font-semibold"
                          : "text-light font-medium hover:bg-dark3/60"
                      }`}
                    >
                      <span className="truncate">{option.label}</span>
                      {multiple && isSelected && (
                        <span className="text-green text-lg">✓</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
