import React from 'react';

export const LoadingSkeleton: React.FC = () => (
  <section aria-label="Loading dashboard data" className="flex flex-col gap-6 animate-pulse">
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
      {Array.from({ length: 10 }).map((_, idx) => (
        <div
          key={idx}
          className="h-28 rounded-xl bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-4 flex flex-col justify-between"
        >
          <div className="h-3 w-20 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high" />
          <div className="h-6 w-24 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high" />
          <div className="h-4 w-16 rounded bg-light-surface-container-high dark:bg-dark-surface-container-high" />
        </div>
      ))}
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
