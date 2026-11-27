export default function ProfileTabs({ tabs = [], activeTab, onChange }) {
  return (
    <div className="flex gap-1 bg-dark2 border border-dark3 p-1 rounded-sm">
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;

        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-sm text-md font-medium transition cursor-pointer ${
              isActive
                ? "bg-green text-dark1 font-semibold"
                : "text-gray hover:text-light"
            }`}
          >
            {tab.icon && <span>{tab.icon}</span>}
            <span>{tab.label}</span>
            {typeof tab.count === "number" && <span>{tab.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
