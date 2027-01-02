import React from "react";
import {
 FiMaximize2,
 FiLayers,
 FiPackage,
} from "react-icons/fi";

export default function RollUpStandiePreview({
 machineWidth = 2.5,
 customHeight = 6,
 machineType = "standard", // "standard" | "luxury"
 includeMachine = true,
 includeBanner = true,
 mediaName = "Star Flex",
 flexRate = 30,
 machineCost = 1250,
 flexCost = 450,
 totalAreaSqFt = 15.0,
 totalPrice = 1700,
}) {
 const numWidth = parseFloat(machineWidth) || 2.5;
 const numHeight = Math.min(6, Math.max(1, parseFloat(customHeight) || 6));

  // Visual proportions
 const visualBannerWidth = Math.round(
 Math.max(180, Math.min(260, 200 * (numWidth / 2.5)))
  );
 const visualBannerHeight = 290;
 const isLuxury = machineType === "luxury";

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
 Roll-Up Standee Specification
              <span className="px-2 py-1 bg-neutral-800 text-neutral-300 text-xs rounded font-mono font-medium border border-neutral-700">
 STD-001
              </span>
            </span>
            <span className="text-xs text-neutral-500 block font-mono">
              {numWidth} ft W × {numHeight} ft H • {totalAreaSqFt} sq.ft
            </span>
          </div>
        </div>

        <div>
          <span className="px-2 py-1 rounded-full text-xs font-medium tracking-wider  bg-neutral-800 text-neutral-300 border border-neutral-700">
            {includeMachine && includeBanner
              ? "Base + Banner"
 : includeMachine
              ? "Base Only"
 : "Banner Only"}
          </span>
        </div>
      </div>

      {/* Main Schematic Stage */}
      <div className="relative py-8 flex flex-col items-center justify-center w-full min-h-[420px]">
        {/* Left Height Dimension Line */}
        <div className="absolute left-2 sm:left-4 top-10 bottom-16 flex flex-col items-center justify-between text-xs text-neutral-500">
          <div className="w-2.5 h-0.5 bg-neutral-500" />
          <div className="h-full border-l border-dashed border-neutral-600 relative flex items-center justify-center">
            <span className="bg-neutral-900 px-2 py-1 rounded text-xs text-neutral-300 font-mono whitespace-nowrap rotate-[-90deg] border border-neutral-700">
 Height: {numHeight} ft ({Math.round(numHeight * 12)}")
            </span>
          </div>
          <div className="w-2.5 h-0.5 bg-neutral-500" />
        </div>

        {/* Physical Aluminium Roll-Up Standee Structure */}
        <div
 className="relative flex flex-col items-center transition-all duration-300"
 style={{ width: `${visualBannerWidth}px` }}
        >
          {/* Top Aluminium Snap Rail Profile */}
          <div className="w-full flex flex-col items-center relative z-20">
            <div className="w-full h-3 bg-neutral-700 rounded-t-xs border border-neutral-600 shadow-sm flex items-center justify-center px-2">
              <span className="text-xs font-mono font-medium text-neutral-300  tracking-widest">
 Snap Rail • {numWidth} ft
              </span>
            </div>
          </div>

          {/* Banner Graphic Canvas & Rear Support Pole */}
          <div
 className="w-full relative flex items-center justify-center overflow-hidden"
 style={{ height: `${visualBannerHeight}px` }}
          >
            {/* Rear Aluminium Support Pole */}
            <div className="absolute top-0 bottom-0 w-2 bg-neutral-700 border-x border-neutral-600 z-0" />

            {/* Banner Canvas */}
            {includeBanner ? (
              <div className="w-full h-full relative z-10 bg-neutral-950 border-x border-neutral-700 shadow-xs flex flex-col justify-between p-4 transition-all duration-300">
                {/* Subtle Grid Accent */}
                <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:16px_16px]" />

                {/* Top Banner Content */}
                <div className="relative z-10 text-center pt-2">
                  <div className="inline-flex items-center gap-1 px-2 py-1 rounded bg-neutral-800 text-xs font-mono font-medium text-neutral-300 border border-neutral-700">
                    <FiLayers className="w-3 h-3 text-teal-400" />
                    <span>A2V PRINTS</span>
                  </div>
                  <h4 className="text-xs font-medium text-neutral-100 tracking-wide mt-2 ">
 Roll-Up Display
                  </h4>
                  <p className="text-xs text-neutral-500 font-mono mt-1">
 1440 DPI • Anti-Curl Edge
                  </p>
                </div>

                {/* Center Banner Graphic: Dimensions Callout */}
                <div className="relative z-10 flex flex-col items-center justify-center my-auto py-2">
                  <div className="border border-neutral-700 bg-neutral-900/80 rounded-lg p-4 text-center w-32 shadow-xs">
                    <span className="text-sm font-medium text-white font-mono block">
                      {numWidth}' × {numHeight}'
                    </span>
                    <span className="text-xs text-teal-400 font-medium block mt-1">
                      {totalAreaSqFt} Sq.Ft.
                    </span>
                    <span className="text-xs text-neutral-500 font-medium block mt-1">
                      {mediaName}
                    </span>
                  </div>
                </div>

                {/* Bottom Banner Content */}
                <div className="relative z-10 pt-2 border-t border-neutral-800 flex items-center justify-between text-xs text-neutral-500 font-mono">
                  <span>Width: {numWidth} ft</span>
                  <span>Height: {numHeight} ft</span>
                </div>
              </div>
            ) : (
              /* Hardware Only Mode */
              <div className="w-full h-full relative z-10 border border-dashed border-neutral-700 bg-neutral-800/40 flex flex-col items-center justify-center p-4 text-center rounded">
                <FiPackage className="w-8 h-8 text-neutral-500 mb-2" />
                <span className="text-xs font-medium text-neutral-300">
 Hardware Only
                </span>
                <span className="text-xs text-neutral-500 mt-1 max-w-[140px]">
 Roll-Up cassette ready for {numWidth} ft banner mounting
                </span>
              </div>
            )}
          </div>

          {/* Aluminium Base Cassette */}
          {includeMachine ? (
            <div className="w-full flex flex-col items-center relative z-20">
              {/* Main Machine Cassette Body */}
              <div
 className={`w-full rounded-sm border flex items-center justify-between px-4 py-2 transition-all ${
 isLuxury
                    ? "h-8 bg-neutral-700 border-neutral-600"
 : "h-7 bg-neutral-800 border-neutral-700"
                }`}
              >
                <div className="w-1.5 h-3 bg-neutral-600 rounded-xs" />
                <div className="text-center">
                  <span className="font-mono font-medium text-xs text-neutral-300  tracking-wider block">
                    {isLuxury
                      ? `Luxury Teardrop Base • ${numWidth} ft`
 : `Standard Cassette • ${numWidth} ft`}
                  </span>
                </div>
                <div className="w-1.5 h-3 bg-neutral-600 rounded-xs" />
              </div>

              {/* Stabilizer Feet */}
              {!isLuxury ? (
                /* Twin Swivel Feet for Standard */
                <div className="w-full flex justify-between px-4 -mt-1 relative z-10">
                  <div className="w-7 h-1.5 bg-neutral-600 rounded-full border border-neutral-500" />
                  <div className="w-7 h-1.5 bg-neutral-600 rounded-full border border-neutral-500" />
                </div>
              ) : (
                /* Luxury Broad Base Footprint */
                <div className="w-10/12 h-1.5 bg-neutral-600 rounded-b-md border-t border-neutral-500" />
              )}
            </div>
          ) : (
            /* Banner only bottom rail */
            <div className="w-full h-2 bg-neutral-700 rounded-b border border-neutral-600 mt-1" />
          )}

          {/* Bottom Width Dimension Line */}
          <div className="w-full flex items-center justify-between mt-4 text-xs text-neutral-500">
            <div className="h-2.5 w-0.5 bg-neutral-500" />
            <div className="w-full border-t border-dashed border-neutral-600 relative flex items-center justify-center">
              <span className="bg-neutral-900 px-2 py-1 rounded text-xs text-neutral-300 font-mono whitespace-nowrap border border-neutral-700">
 Width: {numWidth} ft ({numWidth === 2.5 ? '30"' : '36"'})
              </span>
            </div>
            <div className="h-2.5 w-0.5 bg-neutral-500" />
          </div>
        </div>
      </div>

      {/* Unit Price Summary Bar */}
      <div className="w-full mt-2 p-4 rounded-xl bg-neutral-800/80 border border-neutral-700 flex items-center justify-between">
        <div>
          <span className="text-xs  tracking-wider text-neutral-500 font-medium block">
 Calculated Unit Price
          </span>
          <span className="text-xs text-neutral-300 font-mono">
            {includeMachine ? `Hardware: ₹${machineCost.toLocaleString("en-IN")}` : ""}
            {includeMachine && includeBanner ? " + " : ""}
            {includeBanner ? `Print (${totalAreaSqFt} sq.ft): ₹${flexCost.toLocaleString("en-IN")}` : ""}
          </span>
        </div>
        <div className="text-right">
          <span className="text-sm font-medium text-teal-400 font-mono">
            ₹{totalPrice.toLocaleString("en-IN")}
          </span>
          <span className="text-xs text-neutral-500 block font-medium">per unit</span>
        </div>
      </div>
    </div>
  );
}
