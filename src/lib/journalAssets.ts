/**
 * Curated Journal Artwork, Die-Cut Stickers, Burnt-Edge Parchment Quote Frames,
 * Cozy Illustrated Characters, and Vintage / Gingham Page & Cover Backgrounds.
 */

export interface JournalStickerAsset {
  id: string;
  label: string;
  src: string;
  category: 'coquette' | 'crimson' | 'quotes' | 'frames' | 'characters';
  isQuoteFrame?: boolean;
}

export interface JournalPaperOption {
  id: string;
  label: string;
  subtitle: string;
  imageUrl?: string;
  bgColor: string;
  isDark?: boolean;
  ruled?: boolean;
  dotted?: boolean;
  overlayTint?: string;
}

export interface JournalCoverMaterial {
  id: string;
  label: string;
  imageUrl?: string;
  bgColor: string;
  spineDefault: string;
  isDark?: boolean;
}

// Cozy Handcrafted Die-Cut Character Stickers (SVG data URIs with crisp white sticker rims)
const svgToDataUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;

export const CHARACTER_STICKERS: JournalStickerAsset[] = [
  {
    id: 'char-pip-penguin',
    label: 'Pip & Little Daisy',
    category: 'characters',
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 150">
        <g filter="drop-shadow(0 2px 3px rgba(0,0,0,0.12))">
          <ellipse cx="70" cy="84" rx="46" ry="52" fill="#FFFFFF"/>
          <ellipse cx="70" cy="84" rx="41" ry="47" fill="#5D646D"/>
          <circle cx="70" cy="54" r="33" fill="#3B4048"/>
          <ellipse cx="70" cy="92" rx="28" ry="33" fill="#F9F7F3"/>
          <circle cx="57" cy="54" r="13" fill="#FFFFFF"/>
          <circle cx="83" cy="54" r="13" fill="#FFFFFF"/>
          <circle cx="58" cy="54" r="5.2" fill="#18181B"/>
          <circle cx="82" cy="54" r="5.2" fill="#18181B"/>
          <circle cx="59.8" cy="52.2" r="1.8" fill="#FFFFFF"/>
          <circle cx="83.8" cy="52.2" r="1.8" fill="#FFFFFF"/>
          <ellipse cx="48" cy="63" rx="6" ry="3.5" fill="#F4A4A8" opacity="0.75"/>
          <ellipse cx="92" cy="63" rx="6" ry="3.5" fill="#F4A4A8" opacity="0.75"/>
          <ellipse cx="70" cy="61" rx="7" ry="4.5" fill="#E69A47"/>
          <path d="M70 98 L75 74" stroke="#5B8C5A" stroke-width="3" stroke-linecap="round"/>
          <circle cx="75" cy="72" r="9" fill="#FFFFFF"/>
          <circle cx="75" cy="72" r="4" fill="#F2B84B"/>
          <ellipse cx="55" cy="131" rx="10" ry="5" fill="#E69A47"/>
          <ellipse cx="85" cy="131" rx="10" ry="5" fill="#E69A47"/>
        </g>
      </svg>
    `),
  },
  {
    id: 'char-yuzu-capybara',
    label: 'Yuzu Capybara Buddy',
    category: 'characters',
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 140">
        <rect x="20" y="34" width="110" height="90" rx="44" fill="#FFFFFF"/>
        <ellipse cx="76" cy="84" rx="47" ry="35" fill="#A6744C"/>
        <ellipse cx="52" cy="65" rx="28" ry="24" fill="#B58158"/>
        <ellipse cx="38" cy="67" rx="14" ry="13" fill="#8C5D3B"/>
        <circle cx="44" cy="44" r="6.5" fill="#7D5132"/>
        <circle cx="64" cy="43" r="6.5" fill="#7D5132"/>
        <path d="M51 60 Q56 57 61 60" stroke="#362115" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <ellipse cx="56" cy="66" rx="5" ry="3" fill="#E9978E" opacity="0.7"/>
        <circle cx="55" cy="34" r="10" fill="#F28C33"/>
        <path d="M55 24 Q61 20 63 25 Q58 27 55 24Z" fill="#5D9448"/>
      </svg>
    `),
  },
  {
    id: 'char-sunhat-avocado',
    label: 'Sunhat Kawaii Avocado',
    category: 'characters',
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 155">
        <ellipse cx="70" cy="88" rx="46" ry="55" fill="#FFFFFF"/>
        <path d="M70 36 C44 36 30 68 30 98 C30 124 47 138 70 138 C93 138 110 124 110 98 C110 68 96 36 70 36Z" fill="#4E7D3B"/>
        <path d="M70 43 C49 43 37 70 37 97 C37 119 51 131 70 131 C89 131 103 119 103 97 C103 70 91 43 70 43Z" fill="#DFECA8"/>
        <circle cx="70" cy="103" r="19" fill="#9A5B37"/>
        <circle cx="64" cy="97" r="4.5" fill="#BA7B54" opacity="0.7"/>
        <circle cx="56" cy="72" r="3.8" fill="#2A211B"/>
        <circle cx="84" cy="72" r="3.8" fill="#2A211B"/>
        <path d="M65 74 Q70 79 75 74" stroke="#2A211B" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <ellipse cx="49" cy="76" rx="5" ry="3" fill="#F29898" opacity="0.75"/>
        <ellipse cx="91" cy="76" rx="5" ry="3" fill="#F29898" opacity="0.75"/>
        <ellipse cx="70" cy="42" rx="42" ry="10" fill="#F2DEC0" stroke="#C59B6D" stroke-width="2"/>
        <path d="M47 41 Q70 18 93 41Z" fill="#F5E5CB" stroke="#C59B6D" stroke-width="2"/>
        <path d="M48 39 Q70 34 92 39" stroke="#E28479" stroke-width="4" fill="none"/>
      </svg>
    `),
  },
  {
    id: 'char-teacup-bunny',
    label: 'Cozy Rose Bunny',
    category: 'characters',
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 155">
        <ellipse cx="70" cy="92" rx="46" ry="50" fill="#FFFFFF"/>
        <ellipse cx="53" cy="38" rx="11" ry="26" transform="rotate(-10 53 38)" fill="#FFF8F4" stroke="#DEC5BC" stroke-width="2"/>
        <ellipse cx="53" cy="40" rx="5.5" ry="17" transform="rotate(-10 53 40)" fill="#F3C6CB"/>
        <ellipse cx="87" cy="38" rx="11" ry="26" transform="rotate(10 87 38)" fill="#FFF8F4" stroke="#DEC5BC" stroke-width="2"/>
        <ellipse cx="87" cy="40" rx="5.5" ry="17" transform="rotate(10 87 40)" fill="#F3C6CB"/>
        <circle cx="70" cy="86" r="35" fill="#FFFDFB" stroke="#DEC5BC" stroke-width="2"/>
        <circle cx="57" cy="82" r="3.6" fill="#3B2828"/>
        <circle cx="83" cy="82" r="3.6" fill="#3B2828"/>
        <ellipse cx="70" cy="87" rx="3.2" ry="2.2" fill="#E58F98"/>
        <path d="M66 91 Q70 95 74 91" stroke="#6D4B4B" stroke-width="2" fill="none" stroke-linecap="round"/>
        <ellipse cx="48" cy="88" rx="6" ry="3.5" fill="#F6BEC6" opacity="0.8"/>
        <ellipse cx="92" cy="88" rx="6" ry="3.5" fill="#F6BEC6" opacity="0.8"/>
        <path d="M56 116 L70 123 L84 116 L80 129 L70 124 L60 129 Z" fill="#D96B78"/>
        <circle cx="70" cy="123" r="4" fill="#B84B59"/>
      </svg>
    `),
  },
  {
    id: 'char-bookworm-cat',
    label: 'Latte Bookworm Kitty',
    category: 'characters',
    src: svgToDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 145 145">
        <circle cx="72" cy="78" r="52" fill="#FFFFFF"/>
        <polygon points="38,54 46,24 66,44" fill="#E7C9A9" stroke="#9C7454" stroke-width="2"/>
        <polygon points="106,54 98,24 78,44" fill="#E7C9A9" stroke="#9C7454" stroke-width="2"/>
        <ellipse cx="72" cy="78" rx="40" ry="35" fill="#F4E3CE" stroke="#9C7454" stroke-width="2"/>
        <circle cx="57" cy="75" r="9" fill="none" stroke="#6D4831" stroke-width="2.4"/>
        <circle cx="87" cy="75" r="9" fill="none" stroke="#6D4831" stroke-width="2.4"/>
        <line x1="66" y1="75" x2="78" y2="75" stroke="#6D4831" stroke-width="2.4"/>
        <circle cx="57" cy="75" r="3.4" fill="#3A2518"/>
        <circle cx="87" cy="75" r="3.4" fill="#3A2518"/>
        <path d="M68 85 Q72 89 76 85" stroke="#5A3925" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <rect x="44" y="103" width="56" height="22" rx="4" fill="#8B3A3A"/>
        <line x1="72" y1="103" x2="72" y2="125" stroke="#F8EFE2" stroke-width="2"/>
      </svg>
    `),
  },
];

export const BURNT_PARCHMENT_FRAMES: JournalStickerAsset[] = [
  {
    id: 'frame-01',
    label: 'Polka-Dot Bow Parchment',
    src: '/journal/frames/parchment-frame-01.png',
    category: 'frames',
    isQuoteFrame: true,
  },
  {
    id: 'frame-02',
    label: 'Iced Ribbon Latte Parchment',
    src: '/journal/frames/parchment-frame-02.png',
    category: 'frames',
    isQuoteFrame: true,
  },
  {
    id: 'frame-03',
    label: 'Monarch Butterfly Parchment',
    src: '/journal/frames/parchment-frame-03.png',
    category: 'frames',
    isQuoteFrame: true,
  },
  {
    id: 'frame-04',
    label: 'Dried Wildflowers Parchment',
    src: '/journal/frames/parchment-frame-04.png',
    category: 'frames',
    isQuoteFrame: true,
  },
  {
    id: 'frame-05',
    label: 'Open Antique Book Parchment',
    src: '/journal/frames/parchment-frame-05.png',
    category: 'frames',
    isQuoteFrame: true,
  },
  {
    id: 'frame-06',
    label: 'Chocolate Satin Bow Parchment',
    src: '/journal/frames/parchment-frame-06.png',
    category: 'frames',
    isQuoteFrame: true,
  },
  {
    id: 'frame-07',
    label: 'Black Lace Bow Parchment',
    src: '/journal/frames/parchment-frame-07.png',
    category: 'frames',
    isQuoteFrame: true,
  },
  {
    id: 'frame-08',
    label: 'Ivory Butterfly Parchment',
    src: '/journal/frames/parchment-frame-08.png',
    category: 'frames',
    isQuoteFrame: true,
  },
];

export const COQUETTE_VINTAGE_STICKERS: JournalStickerAsset[] = [
  { id: 'st-twin-roses', label: 'Twin Tied Sepia Roses', src: '/journal/stickers/vintage-twin-roses.png', category: 'coquette' },
  { id: 'coq-04', label: 'Blush Pink Satin Bow', src: '/journal/stickers/coquette-04.png', category: 'coquette' },
  { id: 'coq-03', label: 'Crimson Garden Rose', src: '/journal/stickers/coquette-03.png', category: 'coquette' },
  { id: 'coq-06', label: 'Vintage Camera & Florals', src: '/journal/stickers/coquette-06.png', category: 'coquette' },
  { id: 'coq-12', label: 'Floral Teacup on Books', src: '/journal/stickers/coquette-12.png', category: 'coquette' },
  { id: 'coq-14', label: 'Wax-Sealed Love Letter', src: '/journal/stickers/coquette-14.png', category: 'coquette' },
  { id: 'coq-17', label: 'Firefly Starlight Jar', src: '/journal/stickers/coquette-17.png', category: 'coquette' },
  { id: 'coq-08', label: 'Slumbering Crescent Moon', src: '/journal/stickers/coquette-08.png', category: 'coquette' },
  { id: 'coq-05', label: 'Spotted Cream Butterfly', src: '/journal/stickers/coquette-05.png', category: 'coquette' },
  { id: 'coq-18', label: 'Woodland Sepia Butterfly', src: '/journal/stickers/coquette-18.png', category: 'coquette' },
  { id: 'coq-15', label: 'Blush Pink Tulips', src: '/journal/stickers/coquette-15.png', category: 'coquette' },
  { id: 'coq-19', label: 'Ornate Gilded Mirror', src: '/journal/stickers/coquette-19.png', category: 'coquette' },
  { id: 'coq-25', label: 'Latte Gingham Bow', src: '/journal/stickers/coquette-25.png', category: 'coquette' },
  { id: 'coq-13', label: 'Espresso Ribbon Bow', src: '/journal/stickers/coquette-13.png', category: 'coquette' },
  { id: 'coq-07', label: 'Delicate Sketch Bow', src: '/journal/stickers/coquette-07.png', category: 'coquette' },
  { id: 'coq-27', label: 'Ribbon-Tied Cherries', src: '/journal/stickers/coquette-27.png', category: 'coquette' },
  { id: 'coq-28', label: 'Twine-Tied Book Stack', src: '/journal/stickers/coquette-28.png', category: 'coquette' },
  { id: 'coq-26', label: 'Starry Night Window', src: '/journal/stickers/coquette-26.png', category: 'coquette' },
  { id: 'coq-22', label: 'Ivory Tea Rose', src: '/journal/stickers/coquette-22.png', category: 'coquette' },
  { id: 'coq-10', label: 'Baby’s Breath Bouquet', src: '/journal/stickers/coquette-10.png', category: 'coquette' },
  { id: 'coq-20', label: 'Wildflower Sprig', src: '/journal/stickers/coquette-20.png', category: 'coquette' },
  { id: 'coq-21', label: 'Sketched Twin Hearts', src: '/journal/stickers/coquette-21.png', category: 'coquette' },
  { id: 'coq-02', label: 'Floral 50¢ Postage Stamp', src: '/journal/stickers/coquette-02.png', category: 'coquette' },
  { id: 'coq-24', label: 'Paris Eiffel Stamp', src: '/journal/stickers/coquette-24.png', category: 'coquette' },
  { id: 'coq-09', label: '“dream bigger ♥”', src: '/journal/stickers/coquette-09.png', category: 'coquette' },
  { id: 'coq-11', label: 'Clipped Note “you are enough”', src: '/journal/stickers/coquette-11.png', category: 'coquette' },
  { id: 'coq-16', label: '“good vibes only ♥”', src: '/journal/stickers/coquette-16.png', category: 'coquette' },
  { id: 'coq-23', label: '“just a girl ♥”', src: '/journal/stickers/coquette-23.png', category: 'coquette' },
];

export const CRIMSON_ROMANCE_STICKERS: JournalStickerAsset[] = [
  { id: 'cr-02', label: 'Ruby Satin Ribbon Bow', src: '/journal/stickers/crimson-02.png', category: 'crimson' },
  { id: 'cr-09', label: 'Velvet Crimson Bow', src: '/journal/stickers/crimson-09.png', category: 'crimson' },
  { id: 'cr-05', label: 'Rose Wax Seal', src: '/journal/stickers/crimson-05.png', category: 'crimson' },
  { id: 'cr-07', label: 'Glossy Ruby Heart', src: '/journal/stickers/crimson-07.png', category: 'crimson' },
  { id: 'cr-10', label: 'Thumbprint Heart', src: '/journal/stickers/crimson-10.png', category: 'crimson' },
  { id: 'cr-16', label: 'Wrapped Red Tulips', src: '/journal/stickers/crimson-16.png', category: 'crimson' },
  { id: 'cr-11', label: '“MEMORIES” Vintage Ticket', src: '/journal/stickers/crimson-11.png', category: 'crimson' },
  { id: 'cr-12', label: '“THESE MEMORIES MAKE ME SMILE”', src: '/journal/stickers/crimson-12.png', category: 'crimson' },
  { id: 'cr-15', label: '“SO SPECIAL · I ♥ YOU” Plate', src: '/journal/stickers/crimson-15.png', category: 'crimson' },
  { id: 'cr-06', label: '“you are my favorite”', src: '/journal/stickers/crimson-06.png', category: 'crimson' },
  { id: 'cr-08', label: '“person” Script Cutout', src: '/journal/stickers/crimson-08.png', category: 'crimson' },
  { id: 'cr-03', label: 'Torn “i love you” Letter Scrap', src: '/journal/stickers/crimson-03.png', category: 'crimson' },
  { id: 'cr-04', label: 'Ruby Lipstick Mark', src: '/journal/stickers/crimson-04.png', category: 'crimson' },
  { id: 'cr-01', label: 'Vintage Kiss Corner', src: '/journal/stickers/crimson-01.png', category: 'crimson' },
];

export const QUOTE_STRIP_STICKERS: JournalStickerAsset[] = [
  { id: 'qt-old-soul', label: '“She’s an old soul with young eyes...”', src: '/journal/stickers/old-soul-quote.png', category: 'quotes' },
  { id: 'qt-03', label: '“BLOOM & GROW” Brass Plaque', src: '/journal/stickers/quote-03.png', category: 'quotes' },
  { id: 'qt-02', label: '“Good things take time”', src: '/journal/stickers/quote-02.png', category: 'quotes' },
  { id: 'qt-05', label: '“you are enough” Blush Card', src: '/journal/stickers/quote-05.png', category: 'quotes' },
  { id: 'qt-07', label: '“HELLO LOVELY”', src: '/journal/stickers/quote-07.png', category: 'quotes' },
  { id: 'qt-09', label: '“Choose joy ♥”', src: '/journal/stickers/quote-09.png', category: 'quotes' },
  { id: 'qt-15', label: '“DREAM. PLAN. DO.”', src: '/journal/stickers/quote-15.png', category: 'quotes' },
  { id: 'qt-26', label: '“darling, you’re magic ✨”', src: '/journal/stickers/quote-26.png', category: 'quotes' },
  { id: 'qt-28', label: '“be kind to your mind”', src: '/journal/stickers/quote-28.png', category: 'quotes' },
  { id: 'qt-23', label: '“I CHOOSE ME” Ribbon', src: '/journal/stickers/quote-23.png', category: 'quotes' },
  { id: 'qt-24', label: '“Love” Cursive Cutout', src: '/journal/stickers/quote-24.png', category: 'quotes' },
  { id: 'qt-12', label: '“JUST BE YOU”', src: '/journal/stickers/quote-12.png', category: 'quotes' },
  { id: 'qt-13', label: '“Radiate positive vibes”', src: '/journal/stickers/quote-13.png', category: 'quotes' },
  { id: 'qt-16', label: '“Love more, worry less”', src: '/journal/stickers/quote-16.png', category: 'quotes' },
  { id: 'qt-17', label: '“GOOD VIBES ONLY”', src: '/journal/stickers/quote-17.png', category: 'quotes' },
  { id: 'qt-18', label: '“Create your own sunshine ☀”', src: '/journal/stickers/quote-18.png', category: 'quotes' },
  { id: 'qt-20', label: '“MAKE YOURSELF A PRIORITY”', src: '/journal/stickers/quote-20.png', category: 'quotes' },
  { id: 'qt-22', label: '“Every day is a fresh start”', src: '/journal/stickers/quote-22.png', category: 'quotes' },
  { id: 'qt-25', label: '“COLLECT MOMENTS, NOT THINGS”', src: '/journal/stickers/quote-25.png', category: 'quotes' },
  { id: 'qt-27', label: '“YOU ARE MY TODAY & TOMORROWS”', src: '/journal/stickers/quote-27.png', category: 'quotes' },
  { id: 'qt-33', label: '“Grateful ♥”', src: '/journal/stickers/quote-33.png', category: 'quotes' },
  { id: 'qt-36', label: '“Forever & Always” Heart', src: '/journal/stickers/quote-36.png', category: 'quotes' },
  { id: 'qt-37', label: '“Love is all you need”', src: '/journal/stickers/quote-37.png', category: 'quotes' },
  { id: 'qt-38', label: '“Start each day with a grateful heart”', src: '/journal/stickers/quote-38.png', category: 'quotes' },
  { id: 'qt-40', label: '“Keep going, keep growing”', src: '/journal/stickers/quote-40.png', category: 'quotes' },
  { id: 'qt-41', label: '“Adventure awaits”', src: '/journal/stickers/quote-41.png', category: 'quotes' },
  { id: 'qt-42', label: '“BEAUTIFUL MINDS INSPIRE OTHERS”', src: '/journal/stickers/quote-42.png', category: 'quotes' },
  { id: 'qt-43', label: '“stay positive”', src: '/journal/stickers/quote-43.png', category: 'quotes' },
  { id: 'qt-44', label: '“find joy in the journey”', src: '/journal/stickers/quote-44.png', category: 'quotes' },
  { id: 'qt-46', label: '“Be a voice, not an echo”', src: '/journal/stickers/quote-46.png', category: 'quotes' },
  { id: 'qt-48', label: '“do what you love”', src: '/journal/stickers/quote-48.png', category: 'quotes' },
  { id: 'qt-50', label: '“Better an oops than a what if”', src: '/journal/stickers/quote-50.png', category: 'quotes' },
  { id: 'qt-52', label: '“MAKE TODAY AMAZING”', src: '/journal/stickers/quote-52.png', category: 'quotes' },
  { id: 'qt-53', label: '“FOCUS ON THE GOOD ♥”', src: '/journal/stickers/quote-53.png', category: 'quotes' },
  { id: 'qt-11', label: 'Golden Monarch Butterfly', src: '/journal/stickers/quote-11.png', category: 'quotes' },
  { id: 'qt-10', label: 'Blossom 20¢ Stamp', src: '/journal/stickers/quote-10.png', category: 'quotes' },
  { id: 'qt-35', label: 'Daisy 30¢ Stamp', src: '/journal/stickers/quote-35.png', category: 'quotes' },
  { id: 'qt-39', label: 'Pressed Golden Botanical', src: '/journal/stickers/quote-39.png', category: 'quotes' },
  { id: 'qt-49', label: 'White Daisy & Brass Button', src: '/journal/stickers/quote-49.png', category: 'quotes' },
  { id: 'qt-19', label: 'Blush Watercolor Heart', src: '/journal/stickers/quote-19.png', category: 'quotes' },
  { id: 'qt-29', label: 'Triple Blush Hearts', src: '/journal/stickers/quote-29.png', category: 'quotes' },
  { id: 'qt-34', label: '“XO” Scallop Seal', src: '/journal/stickers/quote-34.png', category: 'quotes' },
];

export const ALL_JOURNAL_STICKERS: JournalStickerAsset[] = [
  ...COQUETTE_VINTAGE_STICKERS,
  ...QUOTE_STRIP_STICKERS,
  ...CRIMSON_ROMANCE_STICKERS,
  ...BURNT_PARCHMENT_FRAMES,
  ...CHARACTER_STICKERS,
];

export const JOURNAL_PAGE_PAPERS: JournalPaperOption[] = [
  {
    id: 'cream-ruled',
    label: 'Warm Cream Ruled',
    subtitle: 'Classic fountain-pen ruled paper',
    bgColor: '#FCF8F1',
    ruled: true,
  },
  {
    id: 'cream-dotted',
    label: 'Atelier Dot Grid',
    subtitle: 'Soft linen dot-grid journal sheet',
    bgColor: '#FAF5EC',
    dotted: true,
  },
  {
    id: 'burnt-butterfly',
    label: 'Antique Butterfly Parchment',
    subtitle: 'Burnt-edge parchment & sepia butterflies',
    imageUrl: '/journal/backgrounds/burnt-butterfly-parchment.png',
    bgColor: '#EFE4D2',
  },
  {
    id: 'pink-gingham',
    label: 'Dusty Rose Gingham',
    subtitle: 'Woven blush pink linen check',
    imageUrl: '/journal/backgrounds/pink-gingham.jpg',
    bgColor: '#F5E4E3',
    overlayTint: 'rgba(255, 252, 250, 0.72)',
  },
  {
    id: 'strawberry-gingham',
    label: 'Strawberry Cross-Stitch',
    subtitle: 'Embroidered berries on blush check',
    imageUrl: '/journal/backgrounds/strawberry-gingham.jpg',
    bgColor: '#F7E1E0',
    overlayTint: 'rgba(255, 251, 249, 0.74)',
  },
  {
    id: 'cherry-newspaper',
    label: 'Cherry Today Vintage Press',
    subtitle: 'Retro cherry gazette collage',
    imageUrl: '/journal/backgrounds/cherry-newspaper.jpg',
    bgColor: '#E5D5C0',
    overlayTint: 'rgba(252, 246, 237, 0.78)',
  },
  {
    id: 'love-script',
    label: 'Love Letter Parchment',
    subtitle: 'Cursive script & rose-tint parchment',
    imageUrl: '/journal/backgrounds/love-script.jpg',
    bgColor: '#DEC4A7',
    overlayTint: 'rgba(253, 247, 239, 0.74)',
  },
  {
    id: 'burgundy-script',
    label: 'Burgundy Calligraphy',
    subtitle: 'Deep wine manuscript (ivory ink)',
    imageUrl: '/journal/backgrounds/burgundy-script.jpg',
    bgColor: '#5B1F1E',
    isDark: true,
    overlayTint: 'rgba(64, 18, 18, 0.56)',
  },
];

export const JOURNAL_COVER_MATERIALS: JournalCoverMaterial[] = [
  {
    id: 'strawberry-gingham',
    label: 'Strawberry Gingham Cloth',
    imageUrl: '/journal/backgrounds/strawberry-gingham.jpg',
    bgColor: '#E9B5B5',
    spineDefault: '#8C3B43',
  },
  {
    id: 'pink-gingham',
    label: 'Dusty Rose Linen Check',
    imageUrl: '/journal/backgrounds/pink-gingham.jpg',
    bgColor: '#DFBABA',
    spineDefault: '#7B4B52',
  },
  {
    id: 'cherry-newspaper',
    label: 'Cherry Vintage Gazette',
    imageUrl: '/journal/backgrounds/cherry-newspaper.jpg',
    bgColor: '#D6C2AA',
    spineDefault: '#7C2529',
  },
  {
    id: 'burgundy-script',
    label: 'Burgundy Script Leather',
    imageUrl: '/journal/backgrounds/burgundy-script.jpg',
    bgColor: '#5E2020',
    spineDefault: '#3A1112',
    isDark: true,
  },
  {
    id: 'love-script',
    label: 'Love Script Parchment',
    imageUrl: '/journal/backgrounds/love-script.jpg',
    bgColor: '#C9A885',
    spineDefault: '#6B3D38',
  },
  {
    id: 'espresso-leather',
    label: 'Heirloom Espresso Leather',
    bgColor: '#4A3326',
    spineDefault: '#2E1E15',
    isDark: true,
  },
  {
    id: 'sage-cloth',
    label: 'Botanical Moss Bookcloth',
    bgColor: '#4D6B53',
    spineDefault: '#334A38',
    isDark: true,
  },
  {
    id: 'latte-gingham',
    label: 'Capybara Latte Gingham',
    imageUrl: '/themes/capybara/capy-heart-gingham.jpg',
    bgColor: '#D9C4AE',
    spineDefault: '#5F412C',
  },
  {
    id: 'avocado-gingham',
    label: 'Avocado Picnic Gingham',
    imageUrl: '/themes/avocado/avo-gingham-stickers.jpg',
    bgColor: '#CDE4B5',
    spineDefault: '#3F6A34',
  },
];
