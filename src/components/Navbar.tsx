import { ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BRAND_DATA } from '../data/siteData';

export type NavTheme = 'red' | 'yellow' | 'cream';

interface NavbarProps {
  theme: NavTheme;
  bagCount: number;
  bagBumpKey: number;
  onOpenBag: () => void;
}

export function BurgerMark({ className = 'w-6 h-6' }: { className?: string }) {
  const { logo } = BRAND_DATA;
  return (
    <svg
      viewBox={logo.viewBox}
      fill="currentColor"
      aria-label={logo.ariaLabel}
      role="img"
      className={className}
    >
      <path d={logo.topBunPath} />
      <rect
        x={logo.pattyRect.x}
        y={logo.pattyRect.y}
        width={logo.pattyRect.width}
        height={logo.pattyRect.height}
        rx={logo.pattyRect.rx}
      />
      <path d={logo.bottomBunPath} />
    </svg>
  );
}

export function Navbar({ theme, bagCount, bagBumpKey, onOpenBag }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isLight = theme === 'yellow' || theme === 'cream';

  const bgClass =
    theme === 'red'
      ? scrolled
        ? 'bg-[#B5121B]/95 backdrop-blur-md text-[#FFF8EE]'
        : 'bg-transparent text-[#FFF8EE]'
      : theme === 'yellow'
        ? 'bg-[#F7C631]/90 backdrop-blur-md text-[#171311]'
        : 'bg-[#F3EAD9]/92 backdrop-blur-md text-[#171311]';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-300 ${bgClass}`}
    >
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-8 px-6 md:h-[74px] md:px-10">
        {/* Zone 1: Brand Wordmark from centralized BRAND_DATA */}
        <a
          href="#top"
          className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current"
        >
          <BurgerMark className="h-6 w-6 md:h-7 md:w-7" />
          <span className="font-script text-[22px] leading-none tracking-tight md:text-[26px]">
            {BRAND_DATA.name}
          </span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex lg:gap-9"
        >
          {BRAND_DATA.navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`shrink-0 whitespace-nowrap rounded-sm text-[14px] font-semibold transition-opacity duration-200 hover:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current ${
                isLight ? 'text-[#171311]' : 'text-[#FFF8EE]'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action (Bag button) */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open bag with ${bagCount} items`}
            className="flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-white px-4 py-2 text-[14px] font-bold text-[#171311] shadow-[0_6px_18px_rgba(23,19,17,0.14)] transition-transform duration-150 hover:scale-[1.03] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171311]"
          >
            <ShoppingBag className="h-4 w-4 stroke-[2.4]" />
            <span>Bag</span>
            <span
              key={bagBumpKey}
              className={`flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#B5121B] px-1 text-[11px] font-extrabold text-white tabular-nums ${
                bagBumpKey > 0 ? 'animate-badge-pop' : ''
              }`}
            >
              {bagCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
