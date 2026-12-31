import React from 'react';
import { ComputedMetrics, formatCr } from '../data/portfolioData';
import { TooltipHandler } from '../types';

export const ScenarioGroupedBarChart: React.FC<{
  mBase: ComputedMetrics;
  mA: ComputedMetrics;
  mB: ComputedMetrics;
  onTooltip: TooltipHandler;
  onLeave: () => void;
}> = ({ mBase, mA, mB, onTooltip, onLeave }) => {
  const scenMax = Math.max(1, mBase.totalRevenue, mA.totalRevenue, mB.totalRevenue);
  const groups = [
    { name: 'Base', m: mBase, dotClass: 'bg-light-on-surface-variant dark:bg-dark-on-surface-variant' },
    { name: 'Scenario A', m: mA, dotClass: 'bg-crop-cotton' },
    { name: 'Scenario B', m: mB, dotClass: 'bg-crop-maize' },
  ];

  return (
    <div className="flex-1 flex flex-col justify-end gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span className="w-2.5 h-2.5 rounded-sm bg-brand-green" /> Revenue
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span className="w-2.5 h-2.5 rounded-sm bg-delta-negative" /> Cost
        </span>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span className="w-2.5 h-2.5 rounded-sm bg-accent-lime" /> Net Profit
        </span>
      </div>

      <div className="grid grid-cols-3 gap-4 items-end pt-2">
        {groups.map((g) => {
          const rH = Math.max(8, Math.round((g.m.totalRevenue / scenMax) * 140));
          const cH = Math.max(8, Math.round((g.m.totalCost / scenMax) * 140));
          const pH = Math.max(8, Math.round((Math.max(0, g.m.totalProfit) / scenMax) * 140));
          return (
            <div key={g.name} className="flex flex-col items-center gap-2">
              <span className="text-xs font-medium font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface">
                {formatCr(g.m.totalProfit)}
              </span>
              <div className="h-[146px] flex items-end gap-1.5">
                <div
                  className="w-5 rounded-t bg-brand-green transition-all duration-200 hover:brightness-110 cursor-pointer"
                  style={{ height: `${rH}px` }}
                  onMouseMove={(e) => onTooltip(`${g.name} Revenue`, formatCr(g.m.totalRevenue), '#1B5E20', e)}
                  onMouseLeave={onLeave}
                />
                <div
                  className="w-5 rounded-t bg-delta-negative transition-all duration-200 hover:brightness-110 cursor-pointer"
                  style={{ height: `${cH}px` }}
                  onMouseMove={(e) => onTooltip(`${g.name} Cost`, formatCr(g.m.totalCost), '#C62828', e)}
                  onMouseLeave={onLeave}
                />
                <div
                  className="w-5 rounded-t bg-accent-lime transition-all duration-200 hover:brightness-110 cursor-pointer"
                  style={{ height: `${pH}px` }}
                  onMouseMove={(e) => onTooltip(`${g.name} Net Profit`, formatCr(g.m.totalProfit), '#7CB342', e)}
                  onMouseLeave={onLeave}
                />
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-light-on-surface dark:text-dark-on-surface">
                <span className={`w-2 h-2 rounded-full ${g.dotClass}`} />
                {g.name}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export interface TornadoDriver {
  name: string;
  low: number;
  high: number;
}

export const ProfitTornadoChart: React.FC<{
  drivers: TornadoDriver[];
  onTooltip: TooltipHandler;
  onLeave: () => void;
}> = ({ drivers, onTooltip, onLeave }) => {
  const maxTorn = Math.max(
    1,
    ...drivers.map((d) => Math.max(Math.abs(d.low), Math.abs(d.high))),
  );

  return (
    <div className="flex flex-col gap-5 flex-1 justify-center">
      {drivers.map((d) => {
        const lW = Math.max(4, Math.round((Math.abs(d.low) / maxTorn) * 96));
        const hW = Math.max(4, Math.round((Math.abs(d.high) / maxTorn) * 96));
        return (
          <div key={d.name} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2 text-xs font-medium">
              <span className="text-delta-negative dark:text-dark-error font-mono tabular-nums whitespace-nowrap">
                {formatCr(d.low)}
              </span>
              <span className="text-light-on-surface dark:text-dark-on-surface text-center truncate">
                {d.name}
              </span>
              <span className="text-delta-positive dark:text-dark-positive font-mono tabular-nums whitespace-nowrap">
                +{formatCr(d.high)}
              </span>
            </div>
            <div className="relative h-5 bg-light-surface-container dark:bg-dark-surface-container rounded flex items-center">
              <div className="w-1/2 flex justify-end">
                <div
                  className="h-3.5 rounded-l bg-delta-negative transition-all duration-200 hover:brightness-110 cursor-pointer"
                  style={{ width: `${lW}%` }}
                  onMouseMove={(e) => onTooltip(`${d.name} Downside`, formatCr(d.low), '#C62828', e)}
                  onMouseLeave={onLeave}
                />
              </div>
              <div className="w-0.5 h-6 bg-light-outline-variant dark:bg-dark-outline-variant shrink-0" />
              <div className="w-1/2 flex justify-start">
                <div
                  className="h-3.5 rounded-r bg-delta-positive transition-all duration-200 hover:brightness-110 cursor-pointer"
                  style={{ width: `${hW}%` }}
                  onMouseMove={(e) => onTooltip(`${d.name} Upside`, `+${formatCr(d.high)}`, '#2E7D32', e)}
                  onMouseLeave={onLeave}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
