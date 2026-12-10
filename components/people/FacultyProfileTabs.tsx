'use client';

import {
  createContext,
  useContext,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

interface FacultyProfileSection {
  id: string;
  label: string;
}

const ActiveFacultyTabContext = createContext('');

export default function FacultyProfileTabs({
  tabs,
  children,
}: {
  tabs: FacultyProfileSection[];
  children: ReactNode;
}) {
  const [activeId, setActiveId] = useState(tabs[0]?.id ?? '');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  if (tabs.length === 0) return null;

  const activeIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.id === activeId),
  );

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | undefined;

    if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = tabs.length - 1;

    if (nextIndex === undefined) return;

    event.preventDefault();
    setActiveId(tabs[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <div className="mt-12">
      <div
        role="tablist"
        aria-label="Faculty profile categories"
        aria-orientation="horizontal"
        className="flex flex-wrap gap-x-2 gap-y-2 border-b border-gray-200"
      >
        {tabs.map((tab, index) => {
          const selected = index === activeIndex;

          return (
            <button
              key={tab.id}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              id={`faculty-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`faculty-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveId(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`focus-visible:outline-byu-royal border-b-2 px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${selected ? 'border-byu-royal text-byu-royal' : 'hover:text-byu-royal border-transparent text-gray-600 hover:border-gray-300'}`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <ActiveFacultyTabContext.Provider value={tabs[activeIndex].id}>
        {children}
      </ActiveFacultyTabContext.Provider>
    </div>
  );
}

export function FacultyProfileTabPanel({ id, children }: { id: string; children: ReactNode }) {
  const activeId = useContext(ActiveFacultyTabContext);

  return (
    <section
      id={`faculty-panel-${id}`}
      role="tabpanel"
      aria-labelledby={`faculty-tab-${id}`}
      tabIndex={0}
      hidden={id !== activeId}
      className="focus-visible:outline-byu-royal mt-8 scroll-mt-8 focus-visible:outline-2 focus-visible:outline-offset-4"
    >
      {children}
    </section>
  );
}
