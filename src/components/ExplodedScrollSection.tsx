import { ArrowRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ASSETS, EXPLODED_LABELS } from '../data/menu';
import { useSmoothScrollProgress } from '../hooks/useScrollReveal';
import {
  getExplodedBurgerLayers,
  type ExplodedLayerSprite,
} from '../utils/imageCutout';
import { CutoutImage } from './CutoutImage';

function clamp(val: number, min = 0, max = 1) {
  return Math.max(min, Math.min(max, val));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutBack(t: number) {
  const c1 = 1.45;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Upgraded scroll-driven sunburst showcase matching frames 00:01–00:06:
 * - Rotating sunburst accelerates subtly during explosion
 * - Smooth spring-like separation of 6 real photographed layers
 * - Callout leader lines physically draw outward from each ingredient dot
 * - Dynamic snap reassembly into DOUBLE [burger] SMASH lockup + CTA button
 */
export function ExplodedScrollSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [layers, setLayers] = useState<ExplodedLayerSprite[]>([]);

  useEffect(() => {
    let active = true;
    getExplodedBurgerLayers(ASSETS.explodedSmash).then((sprites) => {
      if (active) setLayers(sprites);
    });
    return () => {
      active = false;
    };
  }, []);

  const computeProgress = useCallback(() => {
    const el = containerRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const scrollable = Math.max(1, rect.height - window.innerHeight);
    return clamp(-rect.top / scrollable, 0, 1);
  }, []);

  const progress = useSmoothScrollProgress(computeProgress, {
    lerp: 0.13,
    fallbackValue: 0.45,
  });

  // Phase curves:
  // 0.00 -> 0.25 : Punchy explode open with subtle overshoot feel
  // 0.25 -> 0.62 : Hold exploded with animated leader lines & callout labels
  // 0.62 -> 0.86 : Reassemble smoothly back shut
  // 0.72 -> 1.00 : Final DOUBLE [burger] SMASH + "Build your own" lockup
  const openRaw = clamp(progress / 0.25);
  const openPhase = easeOutBack(openRaw);
  const closePhase = easeInOutCubic(clamp((progress - 0.60) / 0.25));
  const explodeAmount = openPhase * (1 - closePhase);

  const labelIn = easeOutCubic(clamp((progress - 0.14) / 0.14));
  const labelOut = easeInOutCubic(clamp((progress - 0.56) / 0.12));
  const labelProgress = clamp(labelIn * (1 - labelOut), 0, 1);

  const lockupPhase = easeOutCubic(clamp((progress - 0.70) / 0.20));
  const lockupPop = easeOutBack(clamp((progress - 0.70) / 0.24));
  const faintTitleOpacity = clamp(1 - progress * 4.2, 0, 1) * 0.16;

  // Dramatic vertical spread & subtle breathing tilt
  const spreadOffsets = [-142, -82, -26, 28, 84, 140];
  const assembledOffsets = [-56, -34, -18, 2, 26, 52];
  const subtleRotations = [-3.2, 2.0, -2.2, 1.5, -1.2, 1.6];

  return (
    <section
      id="anatomy"
      ref={containerRef}
      data-nav-theme="yellow"
      className="relative h-[280vh] w-full bg-[#F7C631]"
    >
      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden">
        {/* Rotating Sunburst Backdrop accelerating slightly with scroll */}
        <div
          aria-hidden="true"
          className="sunburst-bg pointer-events-none absolute -inset-[45%] will-change-transform"
          style={{
            transform: `rotate(${(progress * 38).toFixed(2)}deg) scale(${(
              1 +
              Math.sin(progress * Math.PI) * 0.08
            ).toFixed(3)})`,
          }}
        />
        {/* Soft glowing radial core */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,244,196,0.44)_0%,rgba(255,214,64,0)_60%)]"
        />

        {/* Giant faded background text from video frame 00:02 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform"
          style={{
            opacity: faintTitleOpacity,
            transform: `scale(${(1 + progress * 0.24).toFixed(3)})`,
          }}
        >
          <span className="font-display text-center text-[clamp(5.5rem,18vw,17rem)] leading-[0.84] text-[#B5121B]">
            DOUBLE
            <br />
            SMASH
          </span>
        </div>

        {/* Center Interactive Exploded Layer Stage */}
        <div className="relative z-10 flex h-full w-full max-w-[1280px] flex-col items-center justify-center px-6">
          {/* Assembled final hero lockup (00:05–00:06) with crisp snap settle */}
          <div
            className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 md:px-10 will-change-transform"
            style={{
              opacity: lockupPhase,
              transform: `scale(${(0.88 + lockupPop * 0.12).toFixed(3)})`,
            }}
          >
            <div className="flex w-full max-w-[1180px] flex-col items-center justify-center md:flex-row md:justify-between">
              <span
                className="font-display hidden text-[clamp(4.4rem,9vw,8.4rem)] leading-none text-[#B5121B] md:block will-change-transform"
                style={{
                  transform: `translate3d(${((1 - lockupPhase) * -86).toFixed(1)}px, 0, 0)`,
                }}
              >
                DOUBLE
              </span>

              <div
                className="w-[300px] sm:w-[360px] md:w-[440px] lg:w-[490px] will-change-transform"
                style={{
                  transform: `rotate(${((1 - lockupPhase) * -4).toFixed(2)}deg)`,
                }}
              >
                <CutoutImage
                  src={ASSETS.doubleSmash}
                  alt="Double Smash assembled"
                  className="burger-shadow-yellow mx-auto aspect-square w-full object-contain"
                />
              </div>

              <span
                className="font-display hidden text-[clamp(4.4rem,9vw,8.4rem)] leading-none text-[#B5121B] md:block will-change-transform"
                style={{
                  transform: `translate3d(${((1 - lockupPhase) * 86).toFixed(1)}px, 0, 0)`,
                }}
              >
                SMASH
              </span>

              <span className="font-display -mt-2 text-[clamp(3.2rem,12vw,4.5rem)] leading-none text-[#B5121B] md:hidden">
                DOUBLE SMASH
              </span>
            </div>
          </div>

          {/* Exploding real photographed layers */}
          <div
            className="relative flex h-[500px] w-[260px] items-center justify-center sm:w-[320px] md:h-[580px] md:w-[380px] will-change-transform"
            style={{
              opacity: clamp(1 - (lockupPhase - 0.14) * 1.65, 0, 1),
              transform: `scale(${(0.95 + (1 - Math.max(0, explodeAmount)) * 0.05).toFixed(3)})`,
            }}
          >
            {layers.length > 0 ? (
              layers.map((layer, idx) => {
                const clampedExplode = explodeAmount;
                const offsetY =
                  (assembledOffsets[idx] ?? 0) +
                  ((spreadOffsets[idx] ?? 0) - (assembledOffsets[idx] ?? 0)) *
                    clampedExplode;
                const rot = (subtleRotations[idx] ?? 0) * Math.max(0, clampedExplode);
                const layerScale = 1 + 0.045 * Math.max(0, clampedExplode);
                const meta = EXPLODED_LABELS[idx];
                const zIndex = 20 - idx;

                // Subtle staggered reveal per callout line
                const staggerStart = idx * 0.04;
                const itemLineProg = clamp((labelProgress - staggerStart) / (1 - staggerStart), 0, 1);

                return (
                  <div
                    key={layer.id}
                    className="absolute inset-x-0 flex items-center justify-center will-change-transform"
                    style={{
                      zIndex,
                      transform: `translate3d(0, ${offsetY.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${layerScale.toFixed(3)})`,
                    }}
                  >
                    <img
                      src={layer.src}
                      alt={meta?.label ?? layer.id}
                      draggable={false}
                      className="layer-shadow pointer-events-none w-[225px] select-none object-contain sm:w-[270px] md:w-[310px]"
                    />

                    {/* Crisp growing leader line & label */}
                    {meta && (
                      <div
                        className={`pointer-events-none absolute top-1/2 hidden -translate-y-1/2 items-center gap-3 md:flex will-change-transform ${
                          meta.side === 'left'
                            ? 'right-[calc(100%-26px)] flex-row-reverse'
                            : 'left-[calc(100%-26px)] flex-row'
                        }`}
                        style={{
                          opacity: itemLineProg,
                        }}
                      >
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#171311] will-change-transform"
                          style={{ transform: `scale(${itemLineProg.toFixed(3)})` }}
                        />
                        <span
                          className={`h-[1.8px] w-16 shrink-0 bg-[#171311]/80 will-change-transform lg:w-28 ${
                            meta.side === 'left' ? 'origin-right' : 'origin-left'
                          }`}
                          style={{
                            transform: `scaleX(${itemLineProg.toFixed(3)})`,
                          }}
                        />
                        <span
                          className="font-script whitespace-nowrap text-[24px] leading-none text-[#171311] will-change-transform lg:text-[28px]"
                          style={{
                            transform: `translate3d(${(
                              (meta.side === 'left' ? 16 : -16) *
                              (1 - itemLineProg)
                            ).toFixed(1)}px, 0, 0)`,
                          }}
                        >
                          {meta.label}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <CutoutImage
                src={ASSETS.explodedSmash}
                alt="Exploded Double Smash burger"
                className="layer-shadow max-h-[500px] w-full object-contain"
              />
            )}
          </div>

          {/* Mobile compact label legend when exploded */}
          <div
            className="pointer-events-none absolute bottom-16 left-0 right-0 flex flex-wrap justify-center gap-x-4 gap-y-1 px-6 text-center text-[13px] font-bold text-[#171311] md:hidden"
            style={{ opacity: labelProgress }}
          >
            {EXPLODED_LABELS.map((item) => (
              <span key={item.id}>{item.label}</span>
            ))}
          </div>

          {/* Final lockup CTA button matching frame 00:05–00:06 */}
          <div
            className="absolute bottom-10 z-20 will-change-transform md:bottom-12"
            style={{
              opacity: lockupPhase,
              pointerEvents: lockupPhase > 0.35 ? 'auto' : 'none',
              transform: `translate3d(0, ${((1 - lockupPop) * 32).toFixed(1)}px, 0)`,
            }}
          >
            <a
              href="#build"
              className="group flex items-center gap-2.5 rounded-full bg-[#171311] px-7 py-3.5 text-[15px] font-bold text-white shadow-[0_14px_26px_rgba(23,19,17,0.28)] transition-transform duration-150 hover:scale-[1.04] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5121B]"
            >
              <span>Build your own</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
