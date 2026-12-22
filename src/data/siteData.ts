import doubleSmashSrc from '../assets/images/double_smash_burger_1797920559332.jpg';
import explodedSmashSrc from '../assets/images/exploded_smash_burger_1797920560195.jpg';
import fireBirdSrc from '../assets/images/fire_bird_burger_1797920561920.jpg';
import baconBbqSrc from '../assets/images/bacon_bbq_burger_1797920561595.jpg';
import goldenFriesSrc from '../assets/images/golden_fries_1797920562992.jpg';
import icedColaSrc from '../assets/images/iced_cola_1797920564975.jpg';
import chocoShakeSrc from '../assets/images/chocolate_milkshake_1797923404013.jpg';
import { APP_CONFIG } from '../config';

export type MenuCategory = 'all' | 'burgers' | 'sides';

export interface NavLinkItem {
  href: string;
  label: string;
}

export interface BrandConfig {
  name: string;
  city: string;
  copyrightName: string;
  currency: string;
  logo: {
    ariaLabel: string;
    viewBox: string;
    topBunPath: string;
    pattyRect: { x: number; y: number; width: number; height: number; rx: number };
    bottomBunPath: string;
  };
  navLinks: NavLinkItem[];
  heroAutoSlideMs: number;
  heroLabels: {
    addToBag: string;
    madeFresh: string;
    scrollToExplore: string;
  };
  colors: {
    red: string;
    yellow: string;
    cream: string;
    ink: string;
  };
}

export interface MenuItem {
  id: string;
  name: string;
  displayLines: [string, string];
  price: number;
  kicker?: string;
  description: string;
  category: 'burgers' | 'sides';
  image: string;
  badgeText?: string;
  preserveLightEdges?: boolean;
}

export interface BuilderOption {
  id:
    | 'lettuce'
    | 'tomatoPickles'
    | 'extraPatty'
    | 'crispyBacon'
    | 'caramelizedOnions'
    | 'jalapenos';
  label: string;
  price: number;
  priceLabel: string;
  defaultChecked: boolean;
  layerKey?: 'lettuce' | 'tomatoPickles' | 'extraPatty';
}

export interface PickupLocation {
  id: string;
  name: string;
  address: string;
  hours: string;
  readyTime: string;
}

/**
 * Single centralized data definition for brand name, logo mark, navigation,
 * colors, and all product/menu configuration.
 */
export const BRAND_DATA: BrandConfig = {
  name: APP_CONFIG.brandName,
  city: 'NYC',
  copyrightName: `${APP_CONFIG.brandName} NYC`,
  currency: APP_CONFIG.currency,
  logo: {
    ariaLabel: 'Bunsmash logo',
    viewBox: '0 0 32 32',
    topBunPath:
      'M5 14.5C5 9.2 9.9 5.5 16 5.5s11 3.7 11 9H5zm8.2-5.4a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm5.6-.4a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm-2.8 2.4a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
    pattyRect: { x: 3.5, y: 16.5, width: 25, height: 3.2, rx: 1.6 },
    bottomBunPath:
      'M5 21.8h22v1.2a3.5 3.5 0 0 1-3.5 3.5h-15A3.5 3.5 0 0 1 5 23v-1.2z',
  },
  navLinks: [
    { href: '#menu', label: 'Menu' },
    { href: '#build', label: 'Build your own' },
    { href: '#combos', label: 'Combos' },
    { href: '#locations', label: 'Locations' },
  ],
  heroAutoSlideMs: 5000,
  heroLabels: {
    addToBag: 'Add to bag',
    madeFresh: 'Made fresh!',
    scrollToExplore: 'Scroll to explore',
  },
  colors: {
    red: '#B5121B',
    yellow: '#F7C631',
    cream: '#F3EAD9',
    ink: '#171311',
  },
};

export const ASSETS = {
  doubleSmash: doubleSmashSrc,
  explodedSmash: explodedSmashSrc,
  fireBird: fireBirdSrc,
  baconBbq: baconBbqSrc,
  goldenFries: goldenFriesSrc,
  icedCola: icedColaSrc,
  chocoShake: chocoShakeSrc,
};

export const PRODUCTS_DATA = {
  burgers: [
    {
      id: 'double-smash',
      name: 'Double Smash',
      displayLines: ['DOUBLE', 'SMASH'],
      price: 8.99,
      kicker: 'House favorite',
      description:
        'Two smashed beef patties, melted cheddar, crisp lettuce, tomato, pickles and our signature sauce.',
      category: 'burgers',
      image: doubleSmashSrc,
      badgeText: 'Only',
    },
    {
      id: 'fire-bird',
      name: 'Fire Bird',
      displayLines: ['FIRE', 'BIRD'],
      price: 7.99,
      kicker: 'Spicy favorite',
      description:
        'Crunchy fried chicken, fiery buffalo glaze, creamy slaw and dill pickles on a toasted brioche bun.',
      category: 'burgers',
      image: fireBirdSrc,
      badgeText: 'Only',
    },
    {
      id: 'bacon-bbq',
      name: 'Bacon BBQ',
      displayLines: ['BACON', 'BBQ'],
      price: 9.49,
      kicker: 'Smoky classic',
      description:
        'A seared beef patty, crispy bacon, crispy onion rings, melted cheddar and a generous pour of BBQ sauce.',
      category: 'burgers',
      image: baconBbqSrc,
      badgeText: 'Only',
    },
  ] as MenuItem[],
  sides: [
    {
      id: 'golden-fries',
      name: 'Golden Fries',
      displayLines: ['GOLDEN', 'FRIES'],
      price: 3.49,
      description: 'Thin, crispy and tossed with sea salt.',
      category: 'sides',
      image: goldenFriesSrc,
    },
    {
      id: 'iced-cola',
      name: 'Iced Cola',
      displayLines: ['ICED', 'COLA'],
      price: 2.49,
      description: 'Classic cola poured over ice.',
      category: 'sides',
      image: icedColaSrc,
    },
    {
      id: 'choco-shake',
      name: 'Choco Shake',
      displayLines: ['CHOCO', 'SHAKE'],
      price: 4.99,
      description: 'Thick chocolate milkshake topped with whipped cream and a cherry.',
      category: 'sides',
      image: chocoShakeSrc,
      preserveLightEdges: true,
    },
  ] as MenuItem[],
};

export const BURGER_ITEMS: MenuItem[] = PRODUCTS_DATA.burgers;
export const SIDE_ITEMS: MenuItem[] = PRODUCTS_DATA.sides;
export const ALL_MENU_ITEMS: MenuItem[] = [
  ...PRODUCTS_DATA.burgers,
  ...PRODUCTS_DATA.sides,
];

export const BUILDER_BASE_PRICE = 8.99;

export const BUILDER_OPTIONS: BuilderOption[] = [
  {
    id: 'lettuce',
    label: 'Green leaf lettuce',
    price: 0,
    priceLabel: 'Free',
    defaultChecked: true,
    layerKey: 'lettuce',
  },
  {
    id: 'tomatoPickles',
    label: 'Tomato & pickles',
    price: 0,
    priceLabel: 'Free',
    defaultChecked: true,
    layerKey: 'tomatoPickles',
  },
  {
    id: 'extraPatty',
    label: 'Extra patty & cheddar',
    price: 2.0,
    priceLabel: '+$2.00',
    defaultChecked: false,
    layerKey: 'extraPatty',
  },
  {
    id: 'crispyBacon',
    label: 'Crispy smoked bacon',
    price: 1.5,
    priceLabel: '+$1.50',
    defaultChecked: false,
  },
  {
    id: 'caramelizedOnions',
    label: 'Caramelized onions',
    price: 0.75,
    priceLabel: '+$0.75',
    defaultChecked: false,
  },
  {
    id: 'jalapenos',
    label: 'Fresh sliced jalapeños',
    price: 0,
    priceLabel: 'Free',
    defaultChecked: false,
  },
];

export const COMBO_ADDON_PRICE = 4.0;
export const COMBO_SAVINGS = 1.98;

export const PICKUP_LOCATIONS: PickupLocation[] = [
  {
    id: 'brooklyn',
    name: 'Brooklyn',
    address: '142 Bedford Ave, Brooklyn, NY',
    hours: 'Daily from 11 AM to 11 PM',
    readyTime: '12–15 min',
  },
  {
    id: 'soho',
    name: 'SoHo',
    address: '88 Spring St, SoHo, NY',
    hours: 'Daily from 11 AM to 10 PM',
    readyTime: '15–18 min',
  },
  {
    id: 'east-village',
    name: 'East Village',
    address: '219 E 14th St, New York, NY',
    hours: 'Daily from 11 AM to 12 AM',
    readyTime: '10–14 min',
  },
];

export const EXPLODED_LABELS = [
  { id: 'topBun', label: 'Toasted brioche', side: 'left' as const, index: 0 },
  { id: 'lettuce', label: 'Crisp lettuce', side: 'right' as const, index: 1 },
  { id: 'tomatoPickles', label: 'Tomato & Pickles', side: 'left' as const, index: 2 },
  { id: 'pattyTop', label: 'Melted cheddar', side: 'right' as const, index: 3 },
  { id: 'pattyBottom', label: 'Double beef', side: 'left' as const, index: 4 },
  { id: 'bottomBun', label: 'House sauce', side: 'right' as const, index: 5 },
];
