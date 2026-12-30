import React from "react";

const CUTTING_SHAPE_IMAGES = {
  none: "/images/finish/straight-cut.jpg",
  rectangle: "/images/finish/rectangle.jpg",
  rounded: "/images/finish/rounded.jpg",
};

export function CuttingShapeVisual({ shape }) {
  const imgSrc = CUTTING_SHAPE_IMAGES[shape];

  if (imgSrc) {
    return (
      <div className="w-full aspect-[4/3] overflow-hidden rounded-lg bg-slate-100 border border-slate-200/70">
        <img
          src={imgSrc}
          alt={shape}
          className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
        />
      </div>
    );
  }

  // Circle & Oval clean studio-style SVG sheet previews
  if (shape === "round") {
    return (
      <div className="w-full aspect-[4/3] overflow-hidden rounded-lg bg-[#e9e8e4] border border-slate-200/70 flex items-center justify-center p-2">
        <svg viewBox="0 0 160 120" className="w-full h-full drop-shadow-sm" aria-hidden="true">
          <rect x="16" y="8" width="128" height="104" rx="4" fill="#ffffff" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => {
              const cx = 36 + c * 29.5;
              const cy = 28 + r * 32;
              const isPeeled = r === 2 && c === 3;
              return (
                <g key={`${r}-${c}`}>
                  {isPeeled && (
                    <circle cx={cx} cy={cy} r="12.5" fill="#d8d6d0" stroke="#bdbab2" strokeWidth="0.8" />
                  )}
                  <circle
                    cx={isPeeled ? cx - 2 : cx}
                    cy={isPeeled ? cy - 2 : cy}
                    r="11.5"
                    fill={(r + c) % 2 === 0 ? "#1f3552" : "#d8a84a"}
                    stroke="rgba(255,255,255,0.6)"
                    strokeWidth="0.8"
                  />
                  {isPeeled && (
                    <path
                      d={`M ${cx + 5} ${cy + 5} Q ${cx + 8} ${cy + 1} ${cx + 9} ${cy - 3} Q ${cx + 3} ${cy + 2} ${cx + 5} ${cy + 5}`}
                      fill="#f5f4f0"
                    />
                  )}
                </g>
              );
            })
          )}
        </svg>
      </div>
    );
  }

  // Oval
  return (
    <div className="w-full aspect-[4/3] overflow-hidden rounded-lg bg-[#e9e8e4] border border-slate-200/70 flex items-center justify-center p-2">
      <svg viewBox="0 0 160 120" className="w-full h-full drop-shadow-sm" aria-hidden="true">
        <rect x="16" y="8" width="128" height="104" rx="4" fill="#ffffff" />
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => {
            const cx = 44 + c * 36;
            const cy = 28 + r * 32;
            const isPeeled = r === 2 && c === 2;
            return (
              <g key={`${r}-${c}`}>
                {isPeeled && (
                  <ellipse cx={cx} cy={cy} rx="15" ry="10.5" fill="#d8d6d0" stroke="#bdbab2" strokeWidth="0.8" />
                )}
                <ellipse
                  cx={isPeeled ? cx - 2 : cx}
                  cy={isPeeled ? cy - 2 : cy}
                  rx="14"
                  ry="9.5"
                  fill={(r + c) % 2 === 0 ? "#6f8f79" : "#e3dccb"}
                  stroke="rgba(15,23,42,0.08)"
                  strokeWidth="0.8"
                />
              </g>
            );
          })
        )}
      </svg>
    </div>
  );
}

export function LaminationVisual({ id }) {
  if (id === "gloss") {
    return (
      <div className="w-full h-20 overflow-hidden rounded-lg border border-slate-200/70 bg-gradient-to-br from-slate-200 via-slate-100 to-slate-200 p-2 flex items-center justify-center">
        <div className="relative w-full h-full rounded-md bg-gradient-to-br from-[#0f4c5c] via-[#1b7a8c] to-[#0b333f] shadow-md overflow-hidden">
          <div className="absolute -inset-y-4 left-[18%] w-[24%] rotate-[22deg] bg-gradient-to-r from-transparent via-white/75 to-transparent" />
          <div className="absolute -inset-y-4 left-[48%] w-[8%] rotate-[22deg] bg-white/35" />
          <div className="absolute bottom-1.5 right-2 rounded bg-white/25 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white backdrop-blur-[2px]">
            High Shine
          </div>
        </div>
      </div>
    );
  }

  if (id === "matte") {
    return (
      <div className="w-full h-20 overflow-hidden rounded-lg border border-slate-200/70 bg-gradient-to-br from-slate-200 via-slate-100 to-slate-200 p-2 flex items-center justify-center">
        <div className="relative w-full h-full rounded-md bg-gradient-to-br from-[#2d4f5a] via-[#3c6370] to-[#233f48] shadow-sm overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.16),transparent_60%)]" />
          <div className="absolute bottom-1.5 right-2 rounded bg-black/25 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-100">
            No Glare
          </div>
        </div>
      </div>
    );
  }

  if (id === "velvet") {
    return (
      <div className="w-full h-20 overflow-hidden rounded-lg border border-slate-200/70 bg-gradient-to-br from-slate-200 via-slate-100 to-slate-200 p-2 flex items-center justify-center">
        <div className="relative w-full h-full rounded-md bg-gradient-to-br from-[#1b1c20] via-[#2b2d34] to-[#111215] shadow-md overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.12),transparent_65%)]" />
          <div className="absolute inset-x-0 top-0 h-px bg-white/20" />
          <div className="absolute bottom-1.5 right-2 rounded bg-amber-400/20 border border-amber-300/30 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-200">
            Soft Touch
          </div>
        </div>
      </div>
    );
  }

  // None / Raw uncoated paper
  return (
    <div className="w-full h-20 overflow-hidden rounded-lg border border-slate-200/70 bg-gradient-to-br from-slate-200 via-slate-100 to-slate-200 p-2 flex items-center justify-center">
      <div className="relative w-full h-full rounded-md bg-[#f5f3ee] border border-[#dcd7cb] shadow-xs overflow-hidden">
        <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#b8b1a3_0.6px,transparent_0.6px)] [background-size:6px_6px]" />
        <div className="absolute bottom-1.5 right-2 rounded bg-slate-800/10 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-600">
          Raw Paper
        </div>
      </div>
    </div>
  );
}

export function BleedVisual({ isBleed }) {
  return (
    <div className="w-full h-20 overflow-hidden rounded-lg border border-slate-200/70 bg-[#eceae5] flex items-center justify-center p-2">
      {isBleed ? (
        <div className="relative w-full max-w-[200px] h-full rounded-sm overflow-hidden shadow-sm">
          {/* Color printed right past the cut edge */}
          <div className="absolute inset-0 bg-gradient-to-br from-orange-500 via-amber-500 to-rose-500" />
          <div className="absolute inset-[5px] border border-dashed border-white/90 rounded-[2px] flex items-center justify-center">
            <span className="rounded bg-black/30 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
              Full Color Edge
            </span>
          </div>
        </div>
      ) : (
        <div className="relative w-full max-w-[200px] h-full rounded-sm bg-white border border-slate-300 shadow-sm p-2 flex items-center justify-center">
          {/* Dashed cut edge around the outside white margin */}
          <div className="w-full h-full rounded-[2px] bg-gradient-to-br from-slate-700 via-slate-600 to-slate-800 flex items-center justify-center">
            <span className="rounded bg-white/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
              White Margin
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
