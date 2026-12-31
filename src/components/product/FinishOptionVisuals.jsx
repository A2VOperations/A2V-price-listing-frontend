import React from "react";

export function CuttingShapeVisual({ shape }) {
  // Uniform clean studio SVG illustrations for every cutting shape
  if (shape === "none") {
    // Straight Cut (sheet sliced cleanly edge-to-edge along straight cut lines)
    return (
      <div className="w-full aspect-[4/3] overflow-hidden rounded-lg bg-[#f3f2ee] border border-slate-200/70 flex items-center justify-center p-2">
        <svg viewBox="0 0 160 120" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="20" y="14" width="120" height="92" rx="2" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />
          {/* Sliced straight grid */}
          <rect x="20" y="14" width="60" height="46" fill="#fef3c7" stroke="#f97316" strokeWidth="1.2" strokeDasharray="4 3" />
          <rect x="80" y="14" width="60" height="46" fill="#fff7ed" stroke="#f97316" strokeWidth="1.2" strokeDasharray="4 3" />
          <rect x="20" y="60" width="60" height="46" fill="#fff7ed" stroke="#f97316" strokeWidth="1.2" strokeDasharray="4 3" />
          <rect x="80" y="60" width="60" height="46" fill="#fef3c7" stroke="#f97316" strokeWidth="1.2" strokeDasharray="4 3" />
          {/* Straight blade lines extending past edges */}
          <line x1="8" y1="60" x2="152" y2="60" stroke="#dc2626" strokeWidth="1.6" strokeDasharray="5 3" />
          <line x1="80" y1="4" x2="80" y2="116" stroke="#dc2626" strokeWidth="1.6" strokeDasharray="5 3" />
        </svg>
      </div>
    );
  }

  if (shape === "rectangle") {
    // Sharp 90° Rectangle stickers
    return (
      <div className="w-full aspect-[4/3] overflow-hidden rounded-lg bg-[#f3f2ee] border border-slate-200/70 flex items-center justify-center p-2">
        <svg viewBox="0 0 160 120" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="16" y="10" width="128" height="100" rx="4" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
          {[0, 1].map((r) =>
            [0, 1, 2].map((c) => {
              const x = 26 + c * 38;
              const y = 20 + r * 44;
              const isPeeled = r === 1 && c === 2;
              return (
                <g key={`${r}-${c}`}>
                  {isPeeled && (
                    <rect x={x} y={y} width="32" height="36" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.9" strokeDasharray="3 2" />
                  )}
                  <rect
                    x={isPeeled ? x - 2 : x}
                    y={isPeeled ? y - 2 : y}
                    width="32"
                    height="36"
                    fill={(r + c) % 2 === 0 ? "#dc2626" : "#ef4444"}
                    stroke="#b91c1c"
                    strokeWidth="1"
                  />
                  {isPeeled && (
                    <polygon points={`${x + 22},${y + 34} ${x + 30},${y + 34} ${x + 30},${y + 26}`} fill="#f8fafc" />
                  )}
                </g>
              );
            })
          )}
        </svg>
      </div>
    );
  }

  if (shape === "rounded") {
    // Rounded-corner rectangle stickers
    return (
      <div className="w-full aspect-[4/3] overflow-hidden rounded-lg bg-[#f3f2ee] border border-slate-200/70 flex items-center justify-center p-2">
        <svg viewBox="0 0 160 120" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="16" y="10" width="128" height="100" rx="4" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
          {[0, 1].map((r) =>
            [0, 1, 2].map((c) => {
              const x = 26 + c * 38;
              const y = 20 + r * 44;
              const isPeeled = r === 1 && c === 2;
              return (
                <g key={`${r}-${c}`}>
                  {isPeeled && (
                    <rect x={x} y={y} width="32" height="36" rx="8" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.9" strokeDasharray="3 2" />
                  )}
                  <rect
                    x={isPeeled ? x - 2 : x}
                    y={isPeeled ? y - 2 : y}
                    width="32"
                    height="36"
                    rx="8"
                    fill={(r + c) % 2 === 0 ? "#f97316" : "#fb923c"}
                    stroke="#ea580c"
                    strokeWidth="1"
                  />
                </g>
              );
            })
          )}
        </svg>
      </div>
    );
  }

  if (shape === "round") {
    // Circle stickers
    return (
      <div className="w-full aspect-[4/3] overflow-hidden rounded-lg bg-[#f3f2ee] border border-slate-200/70 flex items-center justify-center p-2">
        <svg viewBox="0 0 160 120" className="w-full h-full drop-shadow-xs" aria-hidden="true">
          <rect x="16" y="8" width="128" height="104" rx="4" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3].map((c) => {
              const cx = 36 + c * 29.5;
              const cy = 28 + r * 32;
              const isPeeled = r === 2 && c === 3;
              return (
                <g key={`${r}-${c}`}>
                  {isPeeled && (
                    <circle cx={cx} cy={cy} r="12.5" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="3 2" />
                  )}
                  <circle
                    cx={isPeeled ? cx - 2 : cx}
                    cy={isPeeled ? cy - 2 : cy}
                    r="11.5"
                    fill={(r + c) % 2 === 0 ? "#1f3552" : "#d8a84a"}
                    stroke="rgba(255,255,255,0.6)"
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

  // Oval stickers
  return (
    <div className="w-full aspect-[4/3] overflow-hidden rounded-lg bg-[#f3f2ee] border border-slate-200/70 flex items-center justify-center p-2">
      <svg viewBox="0 0 160 120" className="w-full h-full drop-shadow-xs" aria-hidden="true">
        <rect x="16" y="8" width="128" height="104" rx="4" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => {
            const cx = 44 + c * 36;
            const cy = 28 + r * 32;
            const isPeeled = r === 2 && c === 2;
            return (
              <g key={`${r}-${c}`}>
                {isPeeled && (
                  <ellipse cx={cx} cy={cy} rx="15" ry="10.5" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.8" strokeDasharray="3 2" />
                )}
                <ellipse
                  cx={isPeeled ? cx - 2 : cx}
                  cy={isPeeled ? cy - 2 : cy}
                  rx="14"
                  ry="9.5"
                  fill={(r + c) % 2 === 0 ? "#6f8f79" : "#94b49f"}
                  stroke="rgba(15,23,42,0.12)"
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


const LAMINATION_IMAGES = {
  gloss: "/images/finish/lamination-glossy.jpg",
  matte: "/images/finish/lamination-velvet.jpg",
  velvet: "/images/finish/lamination-matte.webp",
};

export function LaminationVisual({ id }) {
  const imgSrc = LAMINATION_IMAGES[id];

  if (imgSrc) {
    return (
      <div className="w-full h-20 overflow-hidden rounded-lg border border-slate-200/70 bg-slate-100">
        <img
          src={imgSrc}
          alt={id}
          className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
        />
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
