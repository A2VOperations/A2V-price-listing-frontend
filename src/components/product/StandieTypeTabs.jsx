import React from "react";
import { FiTv, FiBox, FiLayers, FiCheck } from "react-icons/fi";

export default function StandieTypeTabs({ activeType = "rollup", onSelectType }) {
 const standeeTypes = [
    {
 id: "rollup",
 name: "Roll-Up Standee",
 code: "STD-001",
 subtitle: "Aluminium Cassette Base",
 tag: "2.5 & 3 Ft Width",
 badgeColor: "bg-teal-50 text-teal-700 border-teal-200",
 description:
        "Portable aluminium cassette with spring roller mechanism, custom height banner, and carry bag.",
 icon: FiTv,
 themeColor: "blue",
    },
    {
 id: "iron-frame",
 name: "Iron Frame Standee",
 code: "STD-002",
 subtitle: "Heavy-Duty Welded MS Pipe",
 tag: "Custom Height & Width",
 badgeColor: "bg-teal-50 text-teal-700 border-teal-200",
 description:
        "Welded square MS iron rod frame with angle legs base, support rods, and double-sided Star Flex.",
 icon: FiBox,
 themeColor: "orange",
    },
    {
 id: "hut",
 name: "Standee Hut (A-Frame)",
 code: "STD-003",
 subtitle: "Dual-Sided Tent / Easel",
 tag: "Iron 3kg / 5kg / Wood",
 badgeColor: "bg-teal-50 text-teal-700 border-teal-200",
 description:
        "Triangular A-board tent display with top hinges, heavy-duty wind resistance, and double-sided flex.",
 icon: FiLayers,
 themeColor: "purple",
    },
  ];

 return (
    <div className="bg-white rounded-2xl border border-neutral-200 p-4 sm:p-6 shadow-xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-neutral-100">
        <div>
          <span className="text-xs font-medium tracking-wider  text-neutral-500">
 Select Standee Model
          </span>
          <h3 className="text-sm sm:text-sm font-medium text-neutral-900">
 Choose Standee Structure &amp; Hardware
          </h3>
        </div>
        <span className="text-xs text-neutral-500 font-medium hidden sm:inline-block">
 Switch between portable roll-up, welded iron frame, and A-frame tent models
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {standeeTypes.map((item) => {
 const Icon = item.icon;
 const isActive = activeType === item.id;

 let activeClasses = "border-neutral-200 hover:border-neutral-300 bg-neutral-50/50 hover:bg-neutral-50 text-neutral-700";
 if (isActive) {
 if (item.themeColor === "blue") {
 activeClasses = "border-teal-600 bg-teal-50/60 ring-2 ring-teal-500/20 text-teal-900 shadow-xs";
            } else if (item.themeColor === "orange") {
 activeClasses = "border-teal-600 bg-teal-50/60 ring-2 ring-teal-500/20 text-teal-900 shadow-xs";
            } else if (item.themeColor === "purple") {
 activeClasses = "border-teal-600 bg-teal-50/60 ring-2 ring-teal-500/20 text-teal-900 shadow-xs";
            }
          }

 return (
            <button
 key={item.id}
 type="button"
 onClick={() => onSelectType && onSelectType(item.id)}
 className={`p-4 sm:p-4 rounded-xl border text-left transition-all relative flex flex-col justify-between group cursor-pointer ${activeClasses}`}
            >
              {isActive && (
                <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-neutral-900 text-white flex items-center justify-center text-xs shadow-xs">
                  <FiCheck className="w-3 h-3" />
                </span>
              )}

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span
 className={`p-2 rounded-lg ${
 isActive
                        ? "bg-white text-neutral-900 shadow-xs"
 : "bg-white text-neutral-500 border border-neutral-200 group-hover:text-neutral-800"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span
 className={`text-xs font-mono font-medium px-2 py-1 rounded border ${item.badgeColor}`}
                  >
                    #{item.code}
                  </span>
                </div>

                <h4 className="font-medium text-sm text-neutral-900 leading-snug">
                  {item.name}
                </h4>
                <p className="text-xs font-medium text-neutral-500 mt-1">
                  {item.subtitle}
                </p>
                <p className="text-xs text-neutral-500 mt-2 leading-relaxed line-clamp-2">
                  {item.description}
                </p>
              </div>

              <div className="mt-2 pt-2 border-t border-neutral-200/60 flex items-center justify-between text-xs">
                <span className="font-medium text-neutral-600">{item.tag}</span>
                <span
 className={`font-medium ${
 isActive ? "text-teal-700" : "text-neutral-500 group-hover:text-neutral-600"
                  }`}
                >
                  {isActive ? "Selected" : "Select →"}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
