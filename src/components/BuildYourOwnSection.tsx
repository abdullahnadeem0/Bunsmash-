import { ArrowRight, Check, Minus, Plus } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ASSETS,
  BRAND_DATA,
  BUILDER_BASE_PRICE,
  BUILDER_OPTIONS,
} from '../data/siteData';
import { useInView, useSmoothScrollProgress } from '../hooks/useScrollReveal';
import {
  getExplodedBurgerLayers,
  type ExplodedLayerSprite,
} from '../utils/imageCutout';
import { CutoutImage } from './CutoutImage';

interface BuildYourOwnSectionProps {
  onAddCustomBurger: (payload: {
    extras: string[];
    totalPrice: number;
    quantity: number;
  }) => void;
}

function clamp(v: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

function easeOutBack(t: number) {
  const c1 = 1.3;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export function BuildYourOwnSection({ onAddCustomBurger }: BuildYourOwnSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { ref: copyRef, inView: copyInView } = useInView<HTMLDivElement>({
    threshold: 0.2,
  });

  const [layers, setLayers] = useState<ExplodedLayerSprite[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [selected, setSelected] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const opt of BUILDER_OPTIONS) {
      initial[opt.id] = opt.defaultChecked;
    }
    return initial;
  });

  useEffect(() => {
    let active = true;
    getExplodedBurgerLayers(ASSETS.explodedSmash).then((sprites) => {
      if (active) setLayers(sprites);
    });
    return () => {
      active = false;
    };
  }, []);

  // Starts tightly CLOSED (0) when below/entering viewport, then smoothly OPENS (1)
  // into floating exploded layers as the user scrolls the section into center view!
  const computeOpenTarget = useCallback(() => {
    const el = sectionRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    return clamp((vh * 0.88 - rect.top) / (vh * 0.54), 0, 1);
  }, []);

  const rawProgress = useSmoothScrollProgress(computeOpenTarget, {
    lerp: 0.11,
    fallbackValue: 1,
  });
  const openAmount = Math.max(0, easeOutBack(rawProgress));

  const toggleOption = (id: string) => {
    setSelected((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const extraCost = BUILDER_OPTIONS.reduce(
    (sum, opt) => (selected[opt.id] ? sum + opt.price : sum),
    0,
  );
  const totalPrice = BUILDER_BASE_PRICE + extraCost;
  const lineTotal = totalPrice * quantity;

  // Map sprites by role
  const topBun = layers[0];
  const lettuce = layers[1];
  const tomatoPickles = layers[2];
  const patty1 = layers[3];
  const patty2 = layers[4];
  const bottomBun = layers[5];

  const stackItems = [
    { key: 'topBun', sprite: topBun, visible: true, alt: 'Toasted brioche bun', tilt: -2.4 },
    {
      key: 'lettuce',
      sprite: lettuce,
      visible: Boolean(selected.lettuce),
      alt: 'Green leaf lettuce',
      tilt: 1.6,
    },
    {
      key: 'tomatoPickles',
      sprite: tomatoPickles,
      visible: Boolean(selected.tomatoPickles),
      alt: 'Tomato & pickles',
      tilt: -1.8,
    },
    {
      key: 'extraPatty',
      sprite: patty1,
      visible: Boolean(selected.extraPatty),
      alt: 'Extra smashed patty & cheddar',
      tilt: 1.2,
    },
    { key: 'pattyBase', sprite: patty2, visible: true, alt: 'Smashed beef patty', tilt: -0.9 },
    { key: 'bottomBun', sprite: bottomBun, visible: true, alt: 'Bottom brioche bun', tilt: 1.1 },
  ];

  const visibleCount = stackItems.filter((s) => s.visible).length;
  const closedSpacing = 28;
  const openSpacing = 68;
  let visibleCursor = 0;

  const extraToppingCount = BUILDER_OPTIONS.filter(
    (opt) => selected[opt.id] && !opt.layerKey,
  ).length;

  const handleAdd = () => {
    const extras = BUILDER_OPTIONS.filter((opt) => selected[opt.id]).map(
      (opt) => opt.label,
    );
    onAddCustomBurger({ extras, totalPrice, quantity });
    setQuantity(1);
  };

  return (
    <section
      id="build"
      ref={sectionRef}
      data-nav-theme="cream"
      className="relative w-full overflow-x-clip bg-[#F3EAD9] py-24 text-[#171311] md:py-32"
    >
      <div className="mx-auto grid w-full max-w-[1260px] grid-cols-1 items-center gap-14 px-6 md:grid-cols-12 md:gap-12 md:px-10">
        {/* Left Burger Stack — starts CLOSED, smoothly OPENS on scroll! */}
        <div className="flex min-h-[420px] flex-col items-center justify-center md:col-span-6 md:min-h-[500px]">
          {layers.length >= 6 ? (
            <div className="relative flex h-[420px] w-[260px] items-center justify-center sm:w-[300px] md:h-[480px] md:w-[340px]">
              {stackItems.map((item, idx) => {
                const centerIndex = (visibleCount - 1) / 2;
                const slot = item.visible ? visibleCursor++ : centerIndex;
                const relativeSlot = slot - centerIndex;

                const closedY = relativeSlot * closedSpacing;
                const openY = relativeSlot * openSpacing;
                const y = closedY + (openY - closedY) * openAmount;
                const rot = item.tilt * Math.min(1.15, openAmount);
                const baseScale = 0.94 + 0.08 * Math.min(1, rawProgress);

                return (
                  <div
                    key={item.key}
                    style={{
                      zIndex: 20 - idx,
                      opacity: item.visible ? 1 : 0,
                      transform: item.visible
                        ? `translate3d(0, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${baseScale.toFixed(3)})`
                        : `translate3d(-44px, ${y.toFixed(1)}px, 0) rotate(-6deg) scale(0.76)`,
                    }}
                    className="pointer-events-none absolute inset-x-0 flex items-center justify-center transition-[opacity,transform] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
                  >
                    {item.sprite && (
                      <img
                        src={item.sprite.src}
                        alt={item.alt}
                        draggable={false}
                        className="burger-shadow-cream w-full select-none object-contain"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <CutoutImage
              src={ASSETS.explodedSmash}
              alt="Custom burger layers"
              className="burger-shadow-cream max-h-[460px] w-full max-w-[330px] object-contain"
            />
          )}

          {extraToppingCount > 0 && (
            <p className="mt-2 text-[13px] font-semibold text-[#5C514A]">
              +{' '}
              {BUILDER_OPTIONS.filter((o) => selected[o.id] && !o.layerKey)
                .map((o) => o.label)
                .join(' · ')}
            </p>
          )}
        </div>

        {/* Right Builder Controls with expanded 6 options & quantity stepper */}
        <div
          ref={copyRef}
          className={`flex flex-col items-start transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] md:col-span-6 ${
            copyInView ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
          }`}
        >
          <h2 className="font-display text-[clamp(3.3rem,6.5vw,5.4rem)] leading-[0.9] text-[#171311]">
            BUILD YOUR OWN
          </h2>
          <p className="mt-4 max-w-[440px] text-[15px] leading-[1.6] text-[#4F453F] md:text-[16px]">
            Start with a cheeseburger on toasted brioche with house sauce. Pick your extras and quantity.
          </p>

          {/* Hairline-separated interactive option rows */}
          <div className="mt-8 w-full max-w-[460px] border-t border-[#171311]/15">
            {BUILDER_OPTIONS.map((opt, idx) => {
              const checked = Boolean(selected[opt.id]);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleOption(opt.id)}
                  aria-pressed={checked}
                  style={{ transitionDelay: `${copyInView ? idx * 55 : 0}ms` }}
                  className={`group flex w-full cursor-pointer items-center justify-between gap-4 border-b border-[#171311]/15 py-3.5 text-left transition-all duration-500 hover:bg-[#171311]/[0.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5121B] ${
                    copyInView ? 'translate-x-0 opacity-100' : 'translate-x-6 opacity-0'
                  }`}
                >
                  <span className="flex items-center gap-3.5">
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-all duration-200 ${
                        checked
                          ? 'scale-105 border-[#171311] bg-[#171311] text-white'
                          : 'border-[#171311]/35 bg-transparent text-transparent group-hover:border-[#171311]'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    </span>
                    <span className="text-[15px] font-bold text-[#171311] md:text-[16px]">
                      {opt.label}
                    </span>
                  </span>

                  <span
                    className={`text-[14px] font-semibold tabular-nums ${
                      opt.price > 0 ? 'text-[#171311]' : 'text-[#5C514A]'
                    }`}
                  >
                    {opt.priceLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Quantity Stepper + Add to Bag CTA */}
          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <div
              aria-label="Custom burger quantity"
              className="flex items-center gap-2 rounded-full bg-white px-2.5 py-2 shadow-[0_6px_18px_rgba(23,19,17,0.08)] ring-1 ring-[#171311]/12"
            >
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#171311] transition-colors hover:bg-[#171311]/10 disabled:opacity-40"
                disabled={quantity <= 1}
              >
                <Minus className="h-4 w-4 stroke-[2.5]" />
              </button>
              <span className="min-w-[26px] text-center text-[15px] font-extrabold text-[#171311] tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                aria-label="Increase quantity"
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#171311] transition-colors hover:bg-[#171311]/10"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              className="group flex cursor-pointer items-center gap-3 rounded-full bg-[#B5121B] px-7 py-3.5 text-[15px] font-extrabold text-white shadow-[0_12px_24px_rgba(181,18,27,0.28)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#960E15] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171311] tabular-nums whitespace-nowrap"
            >
              <span>
                Add {quantity > 1 ? `${quantity} ` : ''}to bag · {BRAND_DATA.currency}
                {lineTotal.toFixed(2)}
              </span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
