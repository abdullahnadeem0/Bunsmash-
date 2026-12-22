import { ArrowRight, ChevronDown, Flame } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BRAND_DATA, PRODUCTS_DATA, type MenuItem } from '../data/siteData';
import { CutoutImage } from './CutoutImage';

interface HeroSectionProps {
  onAddBurger: (item: MenuItem) => void;
}

function PriceStarburst({ price, label }: { price: number; label?: string }) {
  const points = 18;
  const outer = 50;
  const inner = 42;
  const cx = 50;
  const cy = 50;
  const pathPoints: string[] = [];

  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI * i) / points - Math.PI / 2;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    pathPoints.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }

  return (
    <div className="animate-badge-float relative flex h-[102px] w-[102px] select-none items-center justify-center md:h-[124px] md:w-[124px]">
      <svg
        viewBox="0 0 100 100"
        className="h-full w-full drop-shadow-[0_12px_20px_rgba(65,12,0,0.34)]"
        aria-hidden="true"
      >
        <polygon points={pathPoints.join(' ')} fill="#F7C631" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-[#171311]">
        <span className="font-script text-[15px] leading-none md:text-[17px]">
          {label ?? 'Only'}
        </span>
        <span className="font-display mt-0.5 text-[28px] leading-none tracking-tight tabular-nums md:text-[34px]">
          {BRAND_DATA.currency}
          {price.toFixed(2)}
        </span>
      </div>
    </div>
  );
}

export function HeroSection({ onAddBurger }: HeroSectionProps) {
  const burgers = PRODUCTS_DATA.burgers;
  const [activeIndex, setActiveIndex] = useState(0);
  const [swapTick, setSwapTick] = useState(0);
  const activeBurger = burgers[activeIndex];

  // Auto-cycle hero burger every 5 seconds with smooth blinking burger transition
  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % burgers.length);
      setSwapTick((t) => t + 1);
    }, BRAND_DATA.heroAutoSlideMs);

    return () => window.clearInterval(timer);
  }, [activeIndex, burgers.length]);

  const handleSelectBurger = (idx: number) => {
    if (idx === activeIndex) return;
    setActiveIndex(idx);
    setSwapTick((t) => t + 1);
  };

  return (
    <section
      id="top"
      data-nav-theme="red"
      className="hero-radial-bg relative flex min-h-screen w-full flex-col justify-between overflow-x-clip pt-20 pb-7 text-[#FFF8EE] md:pt-24 md:pb-8"
    >
      {/* Main Hero Content — clean single burger, no extra scroll overlay */}
      <div className="mx-auto grid w-full max-w-[1400px] flex-1 grid-cols-1 items-center gap-10 px-6 md:grid-cols-12 md:gap-6 md:px-10">
        {/* Left Copy Column */}
        <div className="z-10 flex flex-col items-start md:col-span-5 lg:col-span-5">
          <div
            key={`kicker-${activeBurger.id}-${swapTick}`}
            className="animate-pop-in mb-3 flex items-center gap-2 text-[#F7C631]"
          >
            <Flame className="h-5 w-5 fill-[#F7C631] stroke-[#F7C631]" />
            <span className="font-script text-[22px] leading-none md:text-[26px]">
              {activeBurger.kicker ?? 'House favorite'}
            </span>
          </div>

          <h1
            key={`title-${activeBurger.id}-${swapTick}`}
            className="font-display animate-pop-in text-[clamp(4.2rem,9.2vw,8.4rem)] leading-[0.88] text-[#FFF8EE] drop-shadow-[0_6px_0_rgba(120,10,16,0.35)]"
            style={{ textWrap: 'balance' }}
          >
            <span className="block">{activeBurger.displayLines[0]}</span>
            <span className="block">{activeBurger.displayLines[1]}</span>
          </h1>

          <p
            key={`desc-${activeBurger.id}-${swapTick}`}
            className="animate-pop-in mt-5 max-w-[390px] text-[15px] leading-[1.55] font-medium text-[#FFF2E5]/92 md:text-[16px]"
          >
            {activeBurger.description}
          </p>

          <div className="mt-7 flex items-center gap-4">
            <button
              type="button"
              onClick={() => onAddBurger(activeBurger)}
              className="group flex cursor-pointer items-center gap-3.5 rounded-full bg-[#F7C631] px-6 py-3.5 text-[15px] font-extrabold text-[#171311] shadow-[0_12px_26px_rgba(40,6,8,0.35)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#FAD44D] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap"
            >
              <span>{BRAND_DATA.heroLabels.addToBag}</span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#171311]/10 transition-transform duration-200 group-hover:translate-x-1">
                <ArrowRight className="h-4 w-4 stroke-[2.6]" />
              </span>
            </button>
          </div>

          {/* Slide switcher */}
          <div className="mt-8 flex items-center gap-3 text-[12px] font-bold tracking-wider tabular-nums">
            {burgers.map((burger, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={burger.id}
                  type="button"
                  onClick={() => handleSelectBurger(idx)}
                  aria-label={`Show ${burger.name}`}
                  className={`flex cursor-pointer items-center gap-3 rounded-sm transition-opacity duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C631] ${
                    isActive
                      ? 'text-[#FFF8EE] opacity-100'
                      : 'text-[#FFF8EE]/55 hover:opacity-90'
                  }`}
                >
                  <span>0{idx + 1}</span>
                  {idx < burgers.length - 1 && (
                    <span
                      className={`h-[2px] rounded-full transition-all duration-300 ${
                        isActive ? 'w-14 bg-[#F7C631]' : 'w-6 bg-[#FFF8EE]/25'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Hero Product Stage — clean blinking swap every 5 seconds */}
        <div className="relative flex items-center justify-center md:col-span-7 lg:col-span-7">
          <div className="relative flex w-full max-w-[660px] items-center justify-center py-4 md:py-0">
            {/* Soft warm radial rim glow behind burger */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 mx-auto h-[82%] w-[82%] self-center rounded-full bg-[#FF6E3B]/20 blur-3xl"
            />

            {/* Single Hero Burger Cutout with blinking swap animation */}
            <div
              key={`img-${activeBurger.id}-${swapTick}`}
              className={`${
                swapTick > 0 ? 'animate-burger-blink' : 'animate-burger-swap'
              } relative z-10 w-[86%] max-w-[540px] sm:w-[78%] md:w-[92%]`}
            >
              <div className="animate-float-gentle">
                <CutoutImage
                  src={activeBurger.image}
                  alt={activeBurger.name}
                  className="burger-shadow-hero mx-auto aspect-square w-full object-contain"
                />
              </div>
            </div>

            {/* Tilted Price Starburst Sticker */}
            <div
              key={`price-${activeBurger.id}-${swapTick}`}
              className="animate-pop-in absolute top-0 right-1 z-20 sm:right-6 md:-top-2 md:right-2 lg:right-4"
            >
              <PriceStarburst price={activeBurger.price} label={activeBurger.badgeText} />
            </div>

            {/* "Made fresh!" handwritten arrow callout */}
            <div className="pointer-events-none absolute right-2 -bottom-2 z-20 hidden items-center gap-1.5 text-[#FFF2DE] md:flex lg:right-6">
              <svg
                viewBox="0 0 60 36"
                fill="none"
                className="h-9 w-14 -rotate-6 text-[#F7C631]"
                aria-hidden="true"
              >
                <path
                  d="M4 26C18 30 34 22 48 9"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M40 9L49 8L46 17"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-script -rotate-6 text-[23px] leading-none whitespace-nowrap">
                {BRAND_DATA.heroLabels.madeFresh}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Anchor & Thumbnail Selectors */}
      <div className="mx-auto mt-6 flex w-full max-w-[1400px] items-center justify-between gap-4 px-6 md:px-10">
        <div className="hidden w-32 md:block" aria-hidden="true" />

        <a
          href="#anatomy"
          className="group mx-auto flex flex-col items-center gap-1 rounded-md px-3 py-1 text-[13px] font-semibold text-[#FFF8EE]/88 transition-colors hover:text-[#F7C631] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7C631]"
        >
          <span>{BRAND_DATA.heroLabels.scrollToExplore}</span>
          <ChevronDown className="animate-bob-chevron h-4 w-4 stroke-[2.5]" />
        </a>

        {/* Circular Burger Thumbnails — active thumbnail blinks softly */}
        <div className="hidden items-center gap-2.5 md:flex">
          {burgers.map((burger, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={burger.id}
                type="button"
                onClick={() => handleSelectBurger(idx)}
                aria-label={`Select ${burger.name}`}
                className={`relative h-12 w-12 cursor-pointer overflow-hidden rounded-full bg-[#8E0C14]/80 p-1.5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                  isActive
                    ? 'animate-thumb-blink scale-110'
                    : 'opacity-70 ring-1 ring-white/25 hover:scale-105 hover:opacity-100'
                }`}
              >
                <CutoutImage
                  src={burger.image}
                  alt={burger.name}
                  className="h-full w-full object-contain"
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
