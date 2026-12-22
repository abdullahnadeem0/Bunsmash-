import { Check } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { BagDrawer, type BagLineItem } from './components/BagDrawer';
import { BuildYourOwnSection } from './components/BuildYourOwnSection';
import { ExplodedScrollSection } from './components/ExplodedScrollSection';
import { HeroSection } from './components/HeroSection';
import { MakeItAMealSection } from './components/MakeItAMealSection';
import { MenuSection } from './components/MenuSection';
import { Navbar, type NavTheme } from './components/Navbar';
import { PickupAndFooter } from './components/PickupAndFooter';
import {
  ASSETS,
  PICKUP_LOCATIONS,
  type MenuItem,
  type PickupLocation,
} from './data/siteData';
import { getExplodedBurgerLayers, getTransparentCutout } from './utils/imageCutout';
import { Watermark } from './components/Watermark';

const STORAGE_KEY = 'bunsmash_bag_v1';

export default function App() {
  const [navTheme, setNavTheme] = useState<NavTheme>('red');
  const [bagOpen, setBagOpen] = useState(false);
  const [bagBumpKey, setBagBumpKey] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<PickupLocation>(
    PICKUP_LOCATIONS[0],
  );
  const [bag, setBag] = useState<BagLineItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? (JSON.parse(saved) as BagLineItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bag));
    } catch {
      // Ignore storage quota errors
    }
  }, [bag]);

  // Pre-warm transparent PNG cutouts & exploded layers so scroll & swaps are instant
  useEffect(() => {
    getTransparentCutout(ASSETS.doubleSmash);
    getTransparentCutout(ASSETS.fireBird);
    getTransparentCutout(ASSETS.baconBbq);
    getTransparentCutout(ASSETS.goldenFries);
    getTransparentCutout(ASSETS.icedCola);
    getTransparentCutout(ASSETS.chocoShake, { strictWhite: true });
    getExplodedBurgerLayers(ASSETS.explodedSmash);
  }, []);

  // Scroll-spy for seamless adaptive navbar coloring
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-nav-theme]'),
    );
    if (sections.length === 0) return;

    const handleScroll = () => {
      const probeY = 48;
      let active: NavTheme = 'red';
      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          const theme = sec.dataset.navTheme as NavTheme | undefined;
          if (theme) active = theme;
          break;
        }
      }
      setNavTheme(active);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    setBagBumpKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const addBagEntry = useCallback(
    (entry: Omit<BagLineItem, 'quantity'>, qtyToAdd = 1) => {
      setBag((prev) => {
        const existing = prev.find((i) => i.key === entry.key);
        if (existing) {
          return prev.map((i) =>
            i.key === entry.key
              ? { ...i, quantity: i.quantity + qtyToAdd }
              : i,
          );
        }
        return [...prev, { ...entry, quantity: qtyToAdd }];
      });
      showToast(
        qtyToAdd > 1
          ? `Added ${qtyToAdd}× ${entry.name} to bag`
          : `Added ${entry.name} to bag`,
      );
    },
    [showToast],
  );

  const handleAddItem = useCallback(
    (item: MenuItem) => {
      addBagEntry({
        key: item.id,
        name: item.name,
        price: item.price,
        image: item.image,
        strictWhite: item.preserveLightEdges,
      });
    },
    [addBagEntry],
  );

  const handleAddCustomBurger = useCallback(
    ({
      extras,
      totalPrice,
      quantity,
    }: {
      extras: string[];
      totalPrice: number;
      quantity: number;
    }) => {
      const subtitle =
        extras.length > 0 ? extras.join(', ') : 'Plain bun, patty & house sauce';
      const key = `custom-${extras.slice().sort().join('|')}`;
      addBagEntry(
        {
          key,
          name: 'Custom Smash Burger',
          price: totalPrice,
          image: ASSETS.doubleSmash,
          subtitle,
        },
        quantity,
      );
    },
    [addBagEntry],
  );

  const handleAddCombo = useCallback(
    (burger: MenuItem, totalPrice: number) => {
      addBagEntry({
        key: `combo-${burger.id}`,
        name: `${burger.name} Meal`,
        price: totalPrice,
        image: burger.image,
        subtitle: 'Includes Golden Fries & Iced Cola',
      });
    },
    [addBagEntry],
  );

  const handleUpdateQty = useCallback((key: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const handleRemoveItem = useCallback((key: string) => {
    setBag((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleClearBag = useCallback(() => {
    setBag([]);
  }, []);

  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#B5121B]">
      <Navbar
        theme={navTheme}
        bagCount={bagCount}
        bagBumpKey={bagBumpKey}
        onOpenBag={() => setBagOpen(true)}
      />

      <main>
        <HeroSection onAddBurger={handleAddItem} />
        <ExplodedScrollSection />
        <BuildYourOwnSection onAddCustomBurger={handleAddCustomBurger} />
        <MenuSection onAddItem={handleAddItem} />
        <MakeItAMealSection onAddCombo={handleAddCombo} />
        <PickupAndFooter
          selectedLocation={selectedLocation}
          onSelectLocation={setSelectedLocation}
          bagCount={bagCount}
          onOpenBag={() => setBagOpen(true)}
        />
      </main>

      <BagDrawer
        open={bagOpen}
        items={bag}
        location={selectedLocation}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearBag={handleClearBag}
      />

      {/* Lightweight Add-to-bag Confirmation Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-6 left-1/2 z-40 -translate-x-1/2 transition-all duration-300 ${
          toast
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-4 opacity-0'
        }`}
      >
        <div className="flex items-center gap-3 rounded-full bg-[#171311] py-2.5 pr-3 pl-4 text-[13.5px] font-bold text-white shadow-[0_14px_30px_rgba(23,19,17,0.38)] whitespace-nowrap">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#F7C631] text-[#171311]">
            <Check className="h-3.5 w-3.5 stroke-[3]" />
          </span>
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => {
              setToast(null);
              setBagOpen(true);
            }}
            className="cursor-pointer rounded-full bg-white/15 px-3 py-1 text-[12px] font-bold text-[#F7C631] transition-colors hover:bg-white/25"
          >
            View bag
          </button>
        </div>
      </div>
<Watermark/>
      
    </div>
  );
}
