import type {
  CartItemData,
  MenuItemData,
  NavVariantId,
  NavVariantTheme,
  SlintNavConfig,
} from './types';

export const SAFDS_LOGO_PATH =
  'M15.1446 1191.16C5.04821 1191.16 0 1183.71 0 1168.82V1000.82C0 993.081 0.201928 986.826 0.605788 982.059C1.4135 977.293 3.83664 973.422 7.87521 970.442L166.591 863.211V704.152L10.2983 561.177C3.43278 555.22 0 546.284 0 534.369V206.42C0 196.889 0.403856 190.037 1.21157 185.867C2.01928 181.101 5.04821 176.038 10.2983 170.676L169.62 11.6167C173.658 8.04232 177.293 5.36154 180.524 3.57434C184.159 1.19145 188.602 0 193.851 0H357.413C367.51 0 372.558 7.44661 372.558 22.3399V174.251C372.558 187.356 369.529 196.292 363.471 201.059L204.755 297.567V462.881L363.471 596.92C369.529 601.09 372.558 610.623 372.558 625.515V1014.23C372.558 1018.99 371.952 1024.06 370.741 1029.42C369.933 1034.78 367.914 1038.65 364.683 1041.04L174.466 1180.44C172.043 1182.22 169.014 1184.61 165.379 1187.59C162.148 1189.97 158.918 1191.16 155.687 1191.16H15.1446ZM636.028 1191.16C625.931 1191.16 620.883 1183.71 620.883 1168.82V237.696H514.871C504.774 237.696 499.726 230.249 499.726 215.356V22.3399C499.726 7.44661 504.774 0 514.871 0H928.622C938.718 0 943.767 7.44661 943.767 22.3399V215.356C943.767 230.249 938.718 237.696 928.622 237.696H822.61V1168.82C822.61 1183.71 817.561 1191.16 807.465 1191.16H636.028ZM1099.85 1191.16C1089.75 1191.16 1084.7 1183.71 1084.7 1168.82V340.459C1084.7 332.715 1086.73 323.779 1090.76 313.651L1234.33 13.4039C1238.78 4.46796 1245.24 0 1253.72 0H1454.23C1463.12 0 1469.59 4.46796 1473.62 13.4039L1617.79 313.651C1621.84 321.992 1623.85 330.928 1623.85 340.459V1168.82C1623.85 1183.71 1618.81 1191.16 1608.71 1191.16H1437.27C1427.18 1191.16 1422.12 1183.71 1422.12 1168.82V789.043H1287.03V1168.82C1287.03 1183.71 1281.99 1191.16 1271.89 1191.16H1099.85ZM1354.28 596.92C1391.44 596.92 1416.48 585.005 1429.4 561.177C1442.73 536.751 1449.39 490.583 1449.39 422.67C1449.39 354.757 1442.73 308.885 1429.4 285.056C1416.48 260.631 1391.44 248.419 1354.28 248.419C1317.53 248.419 1292.49 260.631 1279.17 285.056C1266.24 308.885 1259.78 354.757 1259.78 422.67C1259.78 490.583 1266.24 536.751 1279.17 561.177C1292.49 585.005 1317.53 596.92 1354.28 596.92ZM1902.02 1191.16C1891.93 1191.16 1886.88 1183.71 1886.88 1168.82V237.696H1780.87C1770.77 237.696 1765.73 230.249 1765.73 215.356V22.3399C1765.73 7.44661 1770.77 0 1780.87 0H2194.62C2204.71 0 2209.77 7.44661 2209.77 22.3399V215.356C2209.77 230.249 2204.71 237.696 2194.62 237.696H2088.61V1168.82C2088.61 1183.71 2083.55 1191.16 2073.46 1191.16H1902.02ZM2370.09 1191.16C2359.99 1191.16 2354.94 1183.71 2354.94 1168.82V22.3399C2354.94 7.44661 2359.99 0 2370.09 0H2541.53C2551.62 0 2556.67 7.44661 2556.67 22.3399V1168.82C2556.67 1183.71 2551.62 1191.16 2541.53 1191.16H2370.09Z';

export const MENU_ITEMS: MenuItemData[] = [
  { id: 'radiant', label: 'RADIANT', href: '#radiant' },
  { id: 'dire', label: 'DIRE', href: '#dire' },
  { id: 'roshan-pit', label: 'ROSHAN PIT', href: '#roshan-pit' },
  { id: 'firelink', label: 'FIRELINK', href: '#firelink' },
  { id: 'ashina', label: 'ASHINA', href: '#ashina' },
  { id: 'mid-lane', label: 'MID LANE', href: '#mid-lane' },
  { id: 'throne', label: 'THRONE', href: '#throne' },
];

export const INITIAL_CART_ITEMS: CartItemData[] = [
  {
    id: 'blink-dagger',
    title: 'BLINK DAGGER // 2250G',
    code: 'D2-BLINK',
    price: 225,
    qty: 1,
  },
  {
    id: 'estus-flask',
    title: 'ESTUS FLASK // +4 BONFIRE',
    code: 'DS-ESTUS',
    price: 65,
    qty: 0,
  },
];

export const NAV_VARIANTS: Record<NavVariantId, NavVariantTheme> = {
  'safds-mono': {
    id: 'safds-mono',
    label: 'SAFDS MONO',
    surface: '#ffffff',
    ink: '#121212',
    border: '#121212',
    burgerBg: '#121212',
    burgerInk: '#ffffff',
    burgerActiveBg: '#f3f3f3',
    burgerActiveInk: '#121212',
    itemHoverBg: '#f3f3f3',
    itemHoverInk: '#121212',
    mutedInk: 'rgba(18, 18, 18, 0.42)',
    stripePrimary: '#121212',
    stripeSecondary: '#ffffff',
  },
  'archive-cream': {
    id: 'archive-cream',
    label: 'ARCHIVE CREAM',
    surface: '#fbf9f5',
    ink: '#141414',
    border: '#141414',
    burgerBg: '#141414',
    burgerInk: '#fbf9f5',
    burgerActiveBg: '#ede9df',
    burgerActiveInk: '#141414',
    itemHoverBg: '#efeae0',
    itemHoverInk: '#141414',
    mutedInk: 'rgba(20, 20, 20, 0.45)',
    stripePrimary: '#141414',
    stripeSecondary: '#fbf9f5',
  },
  'obsidian-invert': {
    id: 'obsidian-invert',
    label: 'OBSIDIAN INVERT',
    surface: '#121212',
    ink: '#f5f5f3',
    border: '#383838',
    burgerBg: '#f5f5f3',
    burgerInk: '#121212',
    burgerActiveBg: '#242424',
    burgerActiveInk: '#f5f5f3',
    itemHoverBg: '#1f1f1f',
    itemHoverInk: '#ffffff',
    mutedInk: 'rgba(245, 245, 243, 0.45)',
    stripePrimary: '#121212',
    stripeSecondary: '#f5f5f3',
  },
  'signal-hazard': {
    id: 'signal-hazard',
    label: 'SIGNAL HAZARD',
    surface: '#ffffff',
    ink: '#121212',
    border: '#121212',
    burgerBg: '#ff3b14',
    burgerInk: '#ffffff',
    burgerActiveBg: '#121212',
    burgerActiveInk: '#ffffff',
    itemHoverBg: '#fff1ed',
    itemHoverInk: '#ff3b14',
    mutedInk: 'rgba(18, 18, 18, 0.45)',
    stripePrimary: '#121212',
    stripeSecondary: '#ff3b14',
  },
};

export const DEFAULT_SLINT_CONFIG: SlintNavConfig = {
  variant: 'safds-mono',
  theme: { ...NAV_VARIANTS['safds-mono'] },
  triggerMode: 'both',
  dockAlign: 'left',
  rollerDirection: 'rtl',
  alwaysSpinRoller: true,
  boxWidth: 335,
  headerHeight: 53,
  logoWidth: 104,
  trackHeight: 20,
  stripePitch: 18,
  rollerDuration: 12,
  expandDuration: 0.55,
  itemPaddingY: 10,
  itemIndentHover: 26,
};

export function createSlantedStripeDataUri(
  stripeSecondary: string,
  pitch: number
): string {
  const half = pitch / 2;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${pitch}" height="${pitch}" viewBox="0 0 ${pitch} ${pitch}"><path fill="${stripeSecondary}" d="M${half} 0h${half}L${half} ${pitch}H0ZM-${half} 0h${half}l-${half} ${pitch}h-${half}Zm${pitch * 2} 0h${half}l-${half} ${pitch}h-${half}Z"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
