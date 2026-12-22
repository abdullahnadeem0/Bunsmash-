import { Plus } from 'lucide-react';
import { useState } from 'react';
import {
  BURGER_ITEMS,
  SIDE_ITEMS,
  type MenuCategory,
  type MenuItem,
} from '../data/menu';
import { useInView } from '../hooks/useScrollReveal';
import { CutoutImage } from './CutoutImage';

interface MenuSectionProps {
  onAddItem: (item: MenuItem) => void;
}

function MenuCard({
  item,
  index,
  visible,
  onAdd,
}: {
  item: MenuItem;
  index: number;
  visible: boolean;
  onAdd: (item: MenuItem) => void;
}) {
  return (
    <article
      style={{ transitionDelay: `${visible ? index * 85 : 0}ms` }}
      className={`group flex flex-col items-center rounded-[22px] bg-[#FAF6EE] px-7 pt-7 pb-7 text-center text-[#171311] shadow-[0_16px_34px_rgba(74,6,10,0.22)] transition-all duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-2 hover:shadow-[0_26px_46px_rgba(74,6,10,0.34)] ${
        visible
          ? 'translate-y-0 scale-100 opacity-100'
          : 'translate-y-10 scale-[0.95] opacity-0'
      }`}
    >
      <div className="mb-4 flex h-[175px] w-full items-center justify-center sm:h-[195px]">
        <CutoutImage
          src={item.image}
          alt={item.name}
          strictWhite={item.preserveLightEdges}
          className="burger-shadow-card h-full max-h-[185px] w-full max-w-[210px] object-contain transition-transform duration-350 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-[1.1] group-hover:-rotate-2"
        />
      </div>

      <h3 className="font-display text-[32px] leading-none text-[#171311] md:text-[34px]">
        {item.name}
      </h3>

      <p className="mt-3 min-h-[48px] max-w-[270px] text-[13.5px] leading-[1.55] font-medium text-[#544A43]">
        {item.description}
      </p>

      <button
        type="button"
        onClick={() => onAdd(item)}
        className="mt-6 flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#171311] px-6 py-2.5 text-[13.5px] font-bold text-white transition-all duration-150 hover:scale-[1.04] hover:bg-[#B5121B] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5121B] tabular-nums whitespace-nowrap"
      >
        <span>ADD ${item.price.toFixed(2)}</span>
        <Plus className="h-3.5 w-3.5 stroke-[2.8]" />
      </button>
    </article>
  );
}

export function MenuSection({ onAddItem }: MenuSectionProps) {
  const [filter, setFilter] = useState<MenuCategory>('all');
  const { ref: sectionRef, inView } = useInView<HTMLElement>({
    threshold: 0.14,
  });

  const showBurgers = filter === 'all' || filter === 'burgers';
  const showSides = filter === 'all' || filter === 'sides';

  const tabs: Array<{ id: MenuCategory; label: string }> = [
    { id: 'all', label: 'All' },
    { id: 'burgers', label: 'Burgers' },
    { id: 'sides', label: 'Sides & drinks' },
  ];

  return (
    <section
      id="menu"
      ref={sectionRef}
      data-nav-theme="red"
      className="relative w-full bg-[#B5121B] py-24 text-[#FFF8EE] md:py-28"
    >
      <div className="mx-auto flex w-full max-w-[1160px] flex-col items-center px-6 md:px-10">
        <h2
          className={`font-display text-center text-[clamp(3.6rem,7vw,5.6rem)] leading-[0.9] text-[#FFF8EE] transition-all duration-600 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            inView ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
          }`}
        >
          THE MENU
        </h2>

        {/* Filter Segmented Controls */}
        <div
          role="tablist"
          aria-label="Menu categories"
          className={`mt-7 flex flex-wrap items-center justify-center gap-2.5 transition-all duration-600 delay-75 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            inView ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0'
          }`}
        >
          {tabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={`cursor-pointer rounded-full px-5 py-2 text-[13.5px] font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap ${
                  active
                    ? 'scale-105 bg-[#F7C631] text-[#171311] shadow-[0_8px_18px_rgba(65,6,10,0.28)]'
                    : 'bg-[#8E0C14]/55 text-[#FFF8EE] ring-1 ring-white/25 hover:bg-[#8E0C14]/90'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Menu Grid */}
        <div key={filter} className="mt-12 w-full space-y-6">
          {showBurgers && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {BURGER_ITEMS.map((item, idx) => (
                <MenuCard
                  key={item.id}
                  item={item}
                  index={idx}
                  visible={inView}
                  onAdd={onAddItem}
                />
              ))}
            </div>
          )}

          {showSides && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {SIDE_ITEMS.map((item, idx) => (
                <MenuCard
                  key={item.id}
                  item={item}
                  index={showBurgers ? idx + 3 : idx}
                  visible={inView}
                  onAdd={onAddItem}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
