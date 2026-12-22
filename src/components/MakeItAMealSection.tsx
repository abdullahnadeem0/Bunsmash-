import { ArrowRight } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import {
  ASSETS,
  BURGER_ITEMS,
  COMBO_ADDON_PRICE,
  COMBO_SAVINGS,
  type MenuItem,
} from '../data/menu';
import { useInView, useSmoothScrollProgress } from '../hooks/useScrollReveal';
import { CutoutImage } from './CutoutImage';

interface MakeItAMealSectionProps {
  onAddCombo: (burger: MenuItem, totalPrice: number) => void;
}

function clamp(v: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

export function MakeItAMealSection({ onAddCombo }: MakeItAMealSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { ref: copyRef, inView } = useInView<HTMLDivElement>({ threshold: 0.2 });
  const [selectedBurgerId, setSelectedBurgerId] = useState(BURGER_ITEMS[0].id);

  const selectedBurger =
    BURGER_ITEMS.find((b) => b.id === selectedBurgerId) ?? BURGER_ITEMS[0];
  const comboPrice = selectedBurger.price + COMBO_ADDON_PRICE;

  // Live scroll parallax driving fries, iced cola, and front burger smoothly together!
  const computeComboParallax = useCallback(() => {
    const el = sectionRef.current;
    if (!el) return 0.5;
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    return clamp((vh - rect.top) / (vh + rect.height), 0, 1);
  }, []);

  const scrollT = useSmoothScrollProgress(computeComboParallax, {
    lerp: 0.12,
    fallbackValue: 0.5,
  });

  // Offset centered around 0 as the combo passes through viewport middle
  const p = scrollT - 0.5;

  return (
    <section
      id="combos"
      ref={sectionRef}
      data-nav-theme="yellow"
      className="relative w-full overflow-x-clip bg-[#F7C631] py-24 text-[#171311] md:py-28"
    >
      <div className="mx-auto grid w-full max-w-[1260px] grid-cols-1 items-center gap-14 px-6 md:grid-cols-12 md:gap-8 md:px-10">
        {/* Left Copy & Selector */}
        <div
          ref={copyRef}
          className={`flex flex-col items-start transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] md:col-span-5 ${
            inView ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <h2 className="font-display text-[clamp(3.3rem,6.4vw,5.4rem)] leading-[0.9] text-[#171311]">
            MAKE IT A MEAL
          </h2>
          <p className="mt-4 max-w-[390px] text-[15px] leading-[1.6] font-medium text-[#3A2B05] md:text-[16px]">
            Pick a burger and get fries and an iced cola for $4 more. Save $
            {COMBO_SAVINGS.toFixed(2)}.
          </p>

          {/* Burger Selection Buttons */}
          <div className="mt-7 flex flex-wrap items-center gap-2.5">
            {BURGER_ITEMS.map((burger) => {
              const active = burger.id === selectedBurger.id;
              return (
                <button
                  key={burger.id}
                  type="button"
                  onClick={() => setSelectedBurgerId(burger.id)}
                  className={`cursor-pointer rounded-full px-4 py-2 text-[13.5px] font-bold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171311] whitespace-nowrap ${
                    active
                      ? 'scale-105 bg-[#171311] text-white shadow-[0_8px_18px_rgba(23,19,17,0.22)]'
                      : 'bg-white/75 text-[#171311] ring-1 ring-[#171311]/15 hover:bg-white'
                  }`}
                >
                  {burger.name}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onAddCombo(selectedBurger, comboPrice)}
            className="group mt-7 flex cursor-pointer items-center gap-3 rounded-full bg-[#B5121B] px-7 py-3.5 text-[15px] font-extrabold text-white shadow-[0_12px_24px_rgba(181,18,27,0.28)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#960E15] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171311] tabular-nums"
          >
            <span>Add combo · ${comboPrice.toFixed(2)}</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
          </button>
        </div>

        {/* Right Dynamic Composite Meal Stage with live scroll parallax */}
        <div className="flex items-center justify-center md:col-span-7">
          <div className="relative h-[320px] w-full max-w-[540px] sm:h-[380px] md:h-[420px]">
            {/* Fries back-left with gentle parallax drift */}
            <div
              className="absolute top-0 left-[4%] z-10 w-[44%] will-change-transform sm:left-[6%] sm:w-[40%]"
              style={{
                transform: `translate3d(${(p * -28).toFixed(1)}px, ${(
                  p * -42
                ).toFixed(1)}px, 0) rotate(${(-7 + p * -10).toFixed(2)}deg)`,
              }}
            >
              <CutoutImage
                src={ASSETS.goldenFries}
                alt="Golden Fries"
                className="burger-shadow-yellow aspect-square w-full object-contain transition-transform duration-300 hover:scale-[1.04]"
              />
            </div>

            {/* Iced Cola back-right with opposite parallax drift */}
            <div
              className="absolute top-0 right-[4%] z-10 w-[42%] will-change-transform sm:right-[6%] sm:w-[38%]"
              style={{
                transform: `translate3d(${(p * 28).toFixed(1)}px, ${(
                  p * -34
                ).toFixed(1)}px, 0) rotate(${(4 + p * 8).toFixed(2)}deg)`,
              }}
            >
              <CutoutImage
                src={ASSETS.icedCola}
                alt="Iced Cola"
                className="burger-shadow-yellow aspect-square w-full object-contain transition-transform duration-300 hover:scale-[1.04]"
              />
            </div>

            {/* Selected Burger front-center rising gently toward viewer */}
            <div
              className="absolute bottom-0 left-1/2 z-20 w-[64%] max-w-[340px] -translate-x-1/2 will-change-transform sm:w-[58%]"
              style={{
                transform: `translate3d(-50%, ${(p * 26).toFixed(1)}px, 0) scale(${(
                  1 +
                  (0.5 - Math.abs(p)) * 0.08
                ).toFixed(3)})`,
              }}
            >
              <div key={selectedBurger.id} className="animate-burger-swap">
                <CutoutImage
                  src={selectedBurger.image}
                  alt={`${selectedBurger.name} combo burger`}
                  className="burger-shadow-yellow aspect-square w-full object-contain"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
