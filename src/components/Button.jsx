export default function Button({
  children,
  type = "button",
  onClick,
  disabled = false,
  variant = "primary",
  className = "",
}) {
  const variants = {
    primary:
      "bg-green text-dark1 text-lg py-3 font-semibold hover:opacity-90 shadow-md",
    ghost:
      "bg-transparent border border-dark3 text-md py-3 text-gray font-medium hover:text-light hover:border-gray",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`w-full rounded-sm transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2 ${variants[variant]}  ${className}`}
    >
      {children}
    </button>
  );
}
