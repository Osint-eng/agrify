import React from 'react';

export const LoadingSkeleton: React.FC = () => (
  <section aria-label="Loading dashboard data" className="flex flex-col gap-6 animate-pulse">
    <div className="flex items-center justify-between gap-4 px-0.5 -mb-2">
      <div className="h-3.5 w-64 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high" />
      <div className="h-3 w-40 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high" />
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
      {Array.from({ length: 5 }).map((_, idx) => {
        const isHero = idx === 0;
        return (
          <div
            key={idx}
            className={`${isHero ? 'sm:col-span-2 lg:col-span-1 ' : ''}h-full min-w-0 rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-3`}
          >
            <div className="px-3 pt-3.5 flex flex-col gap-1.5 min-w-0">
              <div className="h-3 w-20 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high" />
              <div className="flex items-center gap-2">
                <div className="h-6 w-20 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high" />
                <div className="h-4 w-16 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high" />
              </div>
            </div>
            <div className="px-3 pb-3 mt-auto">
              <div
                className="w-full rounded-md spark-shimmer"
                style={{ height: isHero ? '40px' : '30px' }}
              />
            </div>
          </div>
        );
      })}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="h-72 rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col justify-between">
        <div className="h-5 w-48 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high" />
        <div className="h-44 w-full rounded bg-light-surface-container-high dark:bg-dark-surface-container-high" />
      </div>
      <div className="h-72 rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-6 flex flex-col justify-between">
        <div className="h-5 w-40 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high" />
        <div className="h-44 w-full rounded bg-light-surface-container-high dark:bg-dark-surface-container-high" />
      </div>
    </div>
  </section>
);
