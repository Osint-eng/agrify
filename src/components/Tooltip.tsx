import React from 'react';
import { TooltipData } from '../types';

export const FloatingTooltip: React.FC<{ tooltip: TooltipData }> = ({ tooltip }) => {
  if (!tooltip.visible) return null;

  const left = Math.min(tooltip.x + 14, typeof window !== 'undefined' ? window.innerWidth - 220 : tooltip.x + 14);
  const top = Math.max(12, tooltip.y - 44);

  return (
    <div
      className="fixed z-50 pointer-events-none rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant px-3 py-2 card-shadow flex items-center gap-2.5"
      style={{ left: `${left}px`, top: `${top}px` }}
    >
      <span
        className="w-2.5 h-2.5 rounded-full shrink-0"
        style={{ backgroundColor: tooltip.color }}
      />
      <div className="flex flex-col leading-tight">
        <span className="text-xs font-semibold text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
          {tooltip.label}
        </span>
        <span className="text-xs font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
          {tooltip.value}
        </span>
      </div>
    </div>
  );
};
