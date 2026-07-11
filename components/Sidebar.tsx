const mainNav = [
    { label: "Dashboard", icon: "▦" },
    { label: "Generate Leads", icon: "⚡" },
    { label: "Manage Leads", icon: "▤" },
    { label: "Engage Leads", icon: "▢" },
  ];
  
  const controlNav = [
    { label: "Team Members", icon: "◔" },
    { label: "Lead Sources", icon: "⇄", active: true },
    { label: "Ad Accounts", icon: "◎" },
    { label: "WhatsApp Account", icon: "◈" },
    { label: "Tele Calling", icon: "☎" },
    { label: "CRM Fields", icon: "▥" },
    { label: "API Center", icon: "⌁" },
  ];
  
  export default function Sidebar() {
    return (
      <aside className="hidden h-screen w-64 flex-col border-r border-gray-200 bg-white md:flex">
        <div className="flex items-center gap-2 px-5 py-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#294744] text-white">
            ⌁
          </div>
          <span className="text-lg font-semibold text-gray-900">GrowEasy</span>
        </div>
  
        <div className="mx-4 mb-4 flex items-center gap-3 rounded-xl bg-gray-50 px-3 py-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#294744] text-sm font-medium text-white">
            VK
          </div>
          <div>
            <p className="text-sm font-medium text-gray-800">VK Test</p>
            <p className="text-xs text-gray-400">Owner</p>
          </div>
        </div>
  
        <nav className="flex-1 overflow-y-auto px-3">
          <p className="px-2 pb-2 text-xs font-medium tracking-wide text-gray-400">
            MAIN
          </p>
          {mainNav.map((item) => (
            <div
              key={item.label}
              className="mb-1 flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-50"
            >
              <span className="w-4 text-center">{item.icon}</span>
              {item.label}
            </div>
          ))}
  
          <p className="mt-4 px-2 pb-2 text-xs font-medium tracking-wide text-gray-400">
            CONTROL CENTER
          </p>
          {controlNav.map((item) => (
            <div
              key={item.label}
              className={`mb-1 flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm ${
                item.active
                  ? "bg-[#294744]/10 font-medium text-[#294744]"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <span className="w-4 text-center">{item.icon}</span>
              {item.label}
            </div>
          ))}
        </nav>
  
        <div className="border-t border-gray-100 px-5 py-4 text-sm text-gray-500">
          ⌂ Business Center
        </div>
      </aside>
    );
  }