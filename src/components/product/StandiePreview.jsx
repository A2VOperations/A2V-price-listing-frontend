import React from "react";
import { FiMaximize2 } from "react-icons/fi";

export default function StandiePreview({
 totalHeight,
 width = 3,
 legClearance = 1,
 flexHeight = 5,
 flexWidth = 3,
 flexArea = 15,
 isDoubleSided = true,
 mediaName = "Star Flex",
 flexRate = 25,
 ironRunningFt = 18,
 ironRate = 35,
 angleBaseFt = 2,
 angleRate = 50,
 supportCount = 4,
 supportRate = 80,
 totalPrice = 1580,
}) {
 const numLeg = parseFloat(legClearance) || 0;
 const numFlexH = parseFloat(flexHeight) || 5;
 const numHeight = parseFloat(totalHeight) || parseFloat((numFlexH + numLeg).toFixed(2));
 const numWidth = parseFloat(width) || parseFloat(flexWidth) || 3;

  // Aspect ratio scaling for visual container
 const ratio = Math.max(0.35, Math.min(0.85, numWidth / numHeight));
 const containerWidthPx = Math.round(Math.max(220, Math.min(320, 250 * (ratio / 0.6))));

 const flexPercentage = Math.max(40, Math.min(92, (numFlexH / numHeight) * 100));
 const legPercentage = Math.max(0, 100 - flexPercentage);

 const flexCost = Math.round(flexArea * (isDoubleSided ? 2 : 1) * flexRate);
 const ironCost = Math.round(ironRunningFt * ironRate);
 const angleCost = Math.round(angleBaseFt * angleRate);
 const supportCost = Math.round(supportCount * supportRate);

 return (
    <div className="bg-neutral-900 text-white rounded-2xl p-6 border border-neutral-800 shadow-xs flex flex-col items-center justify-between select-none">
      {/* Header Info */}
      <div className="w-full flex items-center justify-between pb-2 border-b border-neutral-800 text-xs">
        <div className="flex items-center space-x-2">
          <span className="p-2 rounded-lg bg-neutral-800 text-neutral-300 font-medium border border-neutral-700">
            <FiMaximize2 className="w-3.5 h-3.5" />
          </span>
          <div>
            <span className="font-medium text-neutral-100 flex items-center gap-2">
 Iron Frame Standee Specification
              <span className="px-2 py-1 bg-neutral-800 text-neutral-300 text-xs rounded font-mono font-medium border border-neutral-700">
 STD-002
              </span>
            </span>
            <span className="text-xs text-neutral-500 block font-mono">
 Total: {numHeight} ft H × {numWidth} ft W • {numLeg} ft Ground Clearance
            </span>
          </div>
        </div>

        <div>
          <span className="px-2 py-1 rounded-full text-xs font-medium tracking-wider  bg-neutral-800 text-neutral-300 border border-neutral-700">
            {isDoubleSided ? "Double-Sided Flex" : "Single-Sided Flex"}
          </span>
        </div>
      </div>

      {/* Main Schematic Stage */}
      <div className="relative py-8 flex flex-col items-center justify-center w-full min-h-[410px]">
        {/* Left Height Dimension Line */}
        <div className="absolute left-2 sm:left-4 top-8 bottom-12 flex flex-col items-center justify-between text-xs text-neutral-500">
          <div className="w-2.5 h-0.5 bg-neutral-500" />
          <div className="h-full border-l border-dashed border-neutral-600 relative flex items-center justify-center">
            <span className="bg-neutral-900 px-2 py-1 rounded text-xs text-neutral-300 font-mono whitespace-nowrap rotate-[-90deg] border border-neutral-700">
 Total Height: {numHeight} ft
            </span>
          </div>
          <div className="w-2.5 h-0.5 bg-neutral-500" />
        </div>

        {/* Physical Iron Frame & Flex Standee Rig */}
        <div
 className="relative flex flex-col items-center transition-all duration-300"
 style={{ width: `${containerWidthPx}px` }}
        >
          {/* Top Iron Crossbar */}
          <div className="w-full h-3 bg-neutral-700 rounded-t-xs border border-neutral-600 flex items-center justify-center px-1 relative z-20">
            <span className="text-xs font-mono text-neutral-300  tracking-widest">
 Top Rail • {numWidth} ft
            </span>
          </div>

          {/* Frame Body with Left & Right Vertical Iron Pipes */}
          <div className="w-full relative flex justify-between" style={{ height: "300px" }}>
            {/* Left Vertical Iron Pipe */}
            <div className="w-3 h-full bg-neutral-700 border-x border-neutral-600 relative z-20 shrink-0" />

            {/* Inner Content Area: Flex Board Area + Leg Clearance */}
            <div className="flex-1 flex flex-col relative px-1">
              {/* Flex Banner Board */}
              <div
 className="w-full relative bg-neutral-950 border border-neutral-700 shadow-inner overflow-hidden transition-all duration-300 flex flex-col justify-between p-4"
 style={{ height: `${flexPercentage}%` }}
              >
                <div className="text-center my-auto">
                  <span className="text-xs font-medium text-neutral-300 font-mono block">
                    {numWidth} ft × {numFlexH} ft Flex
                  </span>
                  <span className="text-xs text-teal-400 font-medium block mt-1">
                    {flexArea} sq.ft ({isDoubleSided ? "2 Sides" : "1 Side"})
                  </span>
                  <span className="inline-block mt-2 px-2 py-1 rounded bg-neutral-800 text-xs font-mono text-neutral-300 border border-neutral-700">
                    {mediaName}
                  </span>
                </div>

                <div className="text-right text-xs text-neutral-500 font-mono">
 Flex: {numFlexH} ft
                </div>
              </div>

              {/* Lower Horizontal Crossbar */}
              <div className="w-full h-2.5 bg-neutral-700 border-y border-neutral-600 flex items-center justify-center relative z-20">
                <span className="text-xs font-mono text-neutral-500">
 Cross Pipe {numWidth} ft
                </span>
              </div>

              {/* Bottom Legs Clearance */}
              <div
 className="w-full relative flex items-center justify-center bg-neutral-900/40"
 style={{ height: `${legPercentage}%` }}
              >
                <span className="text-xs font-mono text-neutral-500">
                  ↕ {numLeg} ft Ground Clearance
                </span>
              </div>
            </div>

            {/* Right Vertical Iron Pipe */}
            <div className="w-3 h-full bg-neutral-700 border-x border-neutral-600 relative z-20 shrink-0" />
          </div>

          {/* Angle Iron Base Feet & Triangular Supports */}
          <div className="w-full relative flex justify-between items-end -mt-1 z-30">
            {/* Left Foot Assembly */}
            <div className="flex flex-col items-center relative" style={{ width: "64px", marginLeft: "-26px" }}>
              <svg className="w-full h-8 overflow-visible" viewBox="0 0 64 32">
                <line x1="32" y1="0" x2="32" y2="32" stroke="#475569" strokeWidth="3" />
                <line x1="32" y1="4" x2="4" y2="30" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />
                <line x1="32" y1="4" x2="60" y2="30" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <div className="w-full h-2 bg-neutral-700 rounded-xs border border-neutral-600 text-center">
                <span className="text-xs text-neutral-300 font-mono block">Angle 1 ft</span>
              </div>
            </div>

            <div className="flex-1 text-center pb-1">
              <span className="text-xs text-neutral-500 font-mono  tracking-wider">
 Welded Angle Iron Base
              </span>
            </div>

            {/* Right Foot Assembly */}
            <div className="flex flex-col items-center relative" style={{ width: "64px", marginRight: "-26px" }}>
              <svg className="w-full h-8 overflow-visible" viewBox="0 0 64 32">
                <line x1="32" y1="0" x2="32" y2="32" stroke="#475569" strokeWidth="3" />
                <line x1="32" y1="4" x2="4" y2="30" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />
                <line x1="32" y1="4" x2="60" y2="30" stroke="#64748b" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <div className="w-full h-2 bg-neutral-700 rounded-xs border border-neutral-600 text-center">
                <span className="text-xs text-neutral-300 font-mono block">Angle 1 ft</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Width Dimension Line */}
        <div className="w-48 mt-4 flex items-center justify-between text-xs text-neutral-500">
          <div className="h-2.5 w-0.5 bg-neutral-500" />
          <div className="w-full border-t border-dashed border-neutral-600 relative text-center">
            <span className="bg-neutral-900 px-2 text-xs text-neutral-300 font-mono">
 Width: {numWidth} ft ({Math.round(numWidth * 12)}")
            </span>
          </div>
          <div className="h-2.5 w-0.5 bg-neutral-500" />
        </div>
      </div>

      {/* Rate Breakdown */}
      <div className="w-full bg-neutral-800/80 rounded-xl p-4 border border-neutral-700 text-xs space-y-2 mt-2">
        <div className="flex items-center justify-between font-medium text-neutral-200 border-b border-neutral-700/80 pb-1">
          <span>Itemized Material Cost:</span>
          <span className="font-mono text-teal-400 font-medium">₹{totalPrice.toLocaleString("en-IN")}</span>
        </div>
        <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-neutral-300 text-xs font-mono">
          <div>
            • Iron Frame ({ironRunningFt} ft × ₹{ironRate}): <span className="font-medium text-white">₹{ironCost}</span>
          </div>
          <div>
            • Angle Rod ({angleBaseFt} ft × ₹{angleRate}): <span className="font-medium text-white">₹{angleCost}</span>
          </div>
          <div>
            • Support Rods ({supportCount} × ₹{supportRate}): <span className="font-medium text-white">₹{supportCost}</span>
          </div>
          <div>
            • Flex Print ({flexArea} sqft × {isDoubleSided ? "2" : "1"} × ₹{flexRate}):{" "}
            <span className="font-medium text-white">₹{flexCost}</span>
          </div>
        </div>
      </div>

      {/* Specifications Footer */}
      <div className="w-full grid grid-cols-3 gap-2 pt-2 border-t border-neutral-800 text-xs text-center mt-2 font-mono">
        <div>
          <span className="text-neutral-200 font-medium block">{ironRunningFt} Running Ft</span>
          <span className="text-neutral-500 text-xs">MS Iron Pipe</span>
        </div>
        <div className="border-x border-neutral-800">
          <span className="text-neutral-200 font-medium block">{supportCount} Support Rods</span>
          <span className="text-neutral-500 text-xs">Welded Braces</span>
        </div>
        <div>
          <span className="text-neutral-200 font-medium block">{isDoubleSided ? "Double Sided" : "Single Sided"}</span>
          <span className="text-neutral-500 text-xs">{mediaName}</span>
        </div>
      </div>
    </div>
  );
}
