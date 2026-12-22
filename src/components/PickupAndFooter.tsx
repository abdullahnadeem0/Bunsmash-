import { ArrowRight, ArrowUp, Check, MapPin } from 'lucide-react';
import { BRAND_DATA, PICKUP_LOCATIONS, type PickupLocation } from '../data/siteData';
import { useInView } from '../hooks/useScrollReveal';
import { BurgerMark } from './Navbar';

interface PickupAndFooterProps {
  selectedLocation: PickupLocation;
  onSelectLocation: (loc: PickupLocation) => void;
  bagCount: number;
  onOpenBag: () => void;
}

export function PickupAndFooter({
  selectedLocation,
  onSelectLocation,
  bagCount,
  onOpenBag,
}: PickupAndFooterProps) {
  const { ref: sectionRef, inView } = useInView<HTMLElement>({ threshold: 0.2 });

  return (
    <>
      <section
        id="locations"
        ref={sectionRef}
        data-nav-theme="cream"
        className="w-full overflow-x-clip bg-[#F3EAD9] py-24 text-[#171311] md:py-28"
      >
        <div className="mx-auto grid w-full max-w-[1260px] grid-cols-1 items-start gap-12 px-6 md:grid-cols-12 md:items-center md:gap-10 md:px-10">
          {/* Left Header */}
          <div
            className={`transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] md:col-span-5 ${
              inView ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
            }`}
          >
            <h2 className="font-display text-[clamp(3.3rem,6.5vw,5.4rem)] leading-[0.9] text-[#171311]">
              PICK UP HERE
            </h2>
            <p className="mt-4 text-[15px] leading-[1.55] font-medium text-[#4F453F]">
              {selectedLocation.address} · {selectedLocation.hours}
            </p>
            <p className="mt-1.5 text-[13.5px] font-semibold text-[#B5121B]">
              Estimated pickup ready in {selectedLocation.readyTime}
            </p>
          </div>

          {/* Right Location Selector Rows with staggered slide-in */}
          <div className="md:col-span-7">
            <div className="border-t border-[#171311]/15">
              {PICKUP_LOCATIONS.map((loc, idx) => {
                const isSelected = loc.id === selectedLocation.id;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => onSelectLocation(loc)}
                    style={{ transitionDelay: `${inView ? idx * 80 : 0}ms` }}
                    className={`group flex w-full cursor-pointer items-center justify-between gap-4 border-b border-[#171311]/15 py-5 text-left transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5121B] ${
                      isSelected
                        ? 'text-[#171311]'
                        : 'text-[#5C514A] hover:text-[#171311]'
                    } ${
                      inView ? 'translate-x-0 opacity-100' : 'translate-x-8 opacity-0'
                    }`}
                  >
                    <span className="flex items-center gap-3.5">
                      <MapPin
                        className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                          isSelected ? 'text-[#B5121B]' : 'text-[#8C7E73]'
                        }`}
                      />
                      <span>
                        <span className="block text-[17px] font-bold leading-snug">
                          {loc.name}
                        </span>
                        <span className="block text-[13px] font-medium text-[#6C5F55]">
                          {loc.address}
                        </span>
                      </span>
                    </span>

                    <span
                      className={`flex shrink-0 items-center gap-1.5 text-[13.5px] font-bold transition-all duration-200 ${
                        isSelected
                          ? 'translate-x-0 text-[#171311] opacity-100'
                          : 'translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-55'
                      }`}
                    >
                      <span>{isSelected ? 'Selected' : 'Select'}</span>
                      {isSelected && (
                        <Check className="h-4 w-4 stroke-[2.8] text-[#B5121B]" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-7">
              <button
                type="button"
                onClick={onOpenBag}
                className="group flex cursor-pointer items-center gap-3 rounded-full bg-[#B5121B] px-7 py-3.5 text-[15px] font-extrabold text-white shadow-[0_12px_24px_rgba(181,18,27,0.28)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#960E15] active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171311] tabular-nums"
              >
                <span>View bag ({bagCount})</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Bold Crimson Footer */}
      <footer className="w-full bg-[#B5121B] py-7 text-[#FFF8EE]">
        <div className="mx-auto flex max-w-[1260px] flex-wrap items-center justify-between gap-6 px-6 md:px-10">
          <a
            href="#top"
            className="flex items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <BurgerMark className="h-6 w-6" />
            <span className="font-script text-[24px] leading-none">
              {BRAND_DATA.name}
            </span>
          </a>

          <div className="flex flex-wrap items-center gap-6 text-[13px] font-semibold text-[#FFF8EE]/85">
            {BRAND_DATA.navLinks.slice(0, 3).map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-[#F7C631]"
              >
                {link.label}
              </a>
            ))}
            <span>
              © {new Date().getFullYear()} {BRAND_DATA.copyrightName}
            </span>
            <a
              href="#top"
              aria-label="Back to top"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/12 text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F7C631] hover:text-[#171311]"
            >
              <ArrowUp className="h-4 w-4 stroke-[2.6]" />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
