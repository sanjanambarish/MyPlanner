/**
 * Bloomday Multi-Theme Wardrobe Registry
 * Built so new aesthetic worlds (Capybara Latte, Avocado Picnic, Morning Linen, Firefly Dusk, etc.) drop in effortlessly.
 */

export type ThemeId = 'capybara' | 'avocado' | 'coquette' | 'linen' | 'dusk';

export interface ThemeWallpaperOption {
  id: string;
  label: string;
  subtitle: string;
  type:
    | 'capy-heart-gingham'
    | 'capy-cream-plaid'
    | 'capy-camel-tartan'
    | 'capy-milk-tea-stars'
    | 'capy-cocoa-plaid'
    | 'avo-gingham'
    | 'avo-olive-plaid'
    | 'avo-cream-doodles'
    | 'avo-mint-blossom'
    | 'avo-matcha-paper'
    | 'coq-strawberry-gingham'
    | 'coq-pink-gingham'
    | 'coq-parchment-bloom'
    | 'none';
  previewThumb?: string;
  previewColor: string;
}

export interface BloomThemeDefinition {
  id: ThemeId;
  name: string;
  badge: string;
  description: string;
  isDark: boolean;
  swatches: [string, string, string, string];
  coverImage?: string;
  wallpapers: ThemeWallpaperOption[];
  companionGreeting: string;
}

export const THEME_REGISTRY: Record<ThemeId, BloomThemeDefinition> = {
  capybara: {
    id: 'capybara',
    name: 'Capybara Latte',
    badge: 'New · Mocha & Yuzu Chill',
    description:
      'Warm oat-cream & latte heart gingham, toasted caramel mocha buttons, bright yuzu tangerine accents, and unbothered capybara calm.',
    isDark: false,
    swatches: ['#FAF5EE', '#7C5438', '#E88334', '#C79B76'],
    coverImage: '/themes/capybara/capy-frames-hi.jpg',
    wallpapers: [
      {
        id: 'capy-heart-gingham',
        label: 'Latte Heart Gingham',
        subtitle: 'Warm taupe check & cocoa hearts',
        type: 'capy-heart-gingham',
        previewThumb: '/themes/capybara/capy-heart-gingham.jpg',
        previewColor: '#E5D5C3',
      },
      {
        id: 'capy-cream-plaid',
        label: 'Vanilla Plaid & Capys',
        subtitle: 'Soft cream weave & mini capys',
        type: 'capy-cream-plaid',
        previewThumb: '/themes/capybara/capy-cream-plaid.jpg',
        previewColor: '#F7EFE2',
      },
      {
        id: 'capy-camel-tartan',
        label: 'Cozy Camel Tartan',
        subtitle: 'Warm woven biscuit flannel',
        type: 'capy-camel-tartan',
        previewThumb: '/themes/capybara/capy-tartan-plaid.jpg',
        previewColor: '#D6BEA7',
      },
      {
        id: 'capy-milk-tea-stars',
        label: 'Milk-Tea & Stars',
        subtitle: 'Biscuit paper, stars & yuzu',
        type: 'capy-milk-tea-stars',
        previewThumb: '/themes/capybara/capy-peeking-stars.jpg',
        previewColor: '#E6CEB6',
      },
      {
        id: 'capy-cocoa-plaid',
        label: 'Toasted Mocha Weave',
        subtitle: 'Soft oat & roasted cocoa check',
        type: 'capy-cocoa-plaid',
        previewThumb: '/themes/capybara/capy-stack-tangerine.jpg',
        previewColor: '#D4C2B0',
      },
    ],
    companionGreeting:
      'Peep~ Look! I’m balancing two yuzu oranges on my head just like my little capybara buddy! Stay unbothered and cozy today!',
  },

  avocado: {
    id: 'avocado',
    name: 'Avocado Picnic',
    badge: 'Kawaii Gingham Stationery',
    description:
      'Seamless watercolor picnic gingham, buttery avocado cream cards with white die-cut sticker rims, warm chestnut seed accents, and rosy blush hearts.',
    isDark: false,
    swatches: ['#F9FBEF', '#4E823D', '#965734', '#EA8079'],
    coverImage: '/themes/avocado/avo-gingham-stickers.jpg',
    wallpapers: [
      {
        id: 'avo-gingham',
        label: 'Picnic Gingham',
        subtitle: 'Pastel pistachio & cream check',
        type: 'avo-gingham',
        previewThumb: '/themes/avocado/avo-gingham-stickers.jpg',
        previewColor: '#D6ECC0',
      },
      {
        id: 'avo-olive-plaid',
        label: 'Soft Olive Plaid',
        subtitle: 'Warm muted sage & vanilla weave',
        type: 'avo-olive-plaid',
        previewThumb: '/themes/avocado/avo-picnic-plaid.jpg',
        previewColor: '#DCE6C7',
      },
      {
        id: 'avo-cream-doodles',
        label: 'Buttery Cream & Hearts',
        subtitle: 'Warm cream with mini avos & stars',
        type: 'avo-cream-doodles',
        previewThumb: '/themes/avocado/avo-doodles.jpg',
        previewColor: '#FAF5E3',
      },
      {
        id: 'avo-mint-blossom',
        label: 'Mint Sakura Avo',
        subtitle: 'Fresh pastel mint & pink blossoms',
        type: 'avo-mint-blossom',
        previewThumb: '/themes/avocado/avo-mint-pattern.jpg',
        previewColor: '#D3F2DF',
      },
      {
        id: 'avo-matcha-paper',
        label: 'Matcha Felt Paper',
        subtitle: 'Soft watercolor avocado paper',
        type: 'avo-matcha-paper',
        previewThumb: '/themes/avocado/avo-besties.jpg',
        previewColor: '#E7F3D4',
      },
    ],
    companionGreeting:
      'Peep! Look at my fitted straw sunhat & little avocado buddy! Ready for a sunny picnic day?',
  },

  coquette: {
    id: 'coquette',
    name: 'Rose & Cherry Journal',
    badge: 'New · Vintage Coquette',
    description:
      'Dusty rose linen gingham, cross-stitch strawberries, warm antique parchment cards, satin ribbons, and crimson cherry accents.',
    isDark: false,
    swatches: ['#FDF6F5', '#8C3B48', '#C96B78', '#D9A78A'],
    coverImage: '/journal/backgrounds/strawberry-gingham.jpg',
    wallpapers: [
      {
        id: 'coq-strawberry-gingham',
        label: 'Strawberry Cross-Stitch',
        subtitle: 'Blush pink check & mini berries',
        type: 'coq-strawberry-gingham',
        previewThumb: '/journal/backgrounds/strawberry-gingham.jpg',
        previewColor: '#F3C7C6',
      },
      {
        id: 'coq-pink-gingham',
        label: 'Dusty Rose Linen Check',
        subtitle: 'Soft woven rose & cream gingham',
        type: 'coq-pink-gingham',
        previewThumb: '/journal/backgrounds/pink-gingham.jpg',
        previewColor: '#EBC8C7',
      },
      {
        id: 'coq-parchment-bloom',
        label: 'Vintage Rose Parchment',
        subtitle: 'Warm cream letter paper & bows',
        type: 'coq-parchment-bloom',
        previewThumb: '/journal/backgrounds/love-script.jpg',
        previewColor: '#EFE0D1',
      },
    ],
    companionGreeting:
      'Peep~ Look how dreamy the dusty rose gingham and vintage ribbons look today!',
  },

  linen: {
    id: 'linen',
    name: 'Morning Linen',
    badge: 'Sunlit Conservatory',
    description:
      'Sun-warmed parchment canvas, botanical moss sage, terracotta peach, and quiet morning light.',
    isDark: false,
    swatches: ['#FAF6F0', '#4B7B58', '#DC6E4C', '#DC8E1E'],
    wallpapers: [
      {
        id: 'none',
        label: 'Pure Sunlit Linen',
        subtitle: 'Warm parchment canvas',
        type: 'none',
        previewColor: '#FAF6F0',
      },
    ],
    companionGreeting: 'Hi friend! Morning Linen feels so warm and airy today.',
  },

  dusk: {
    id: 'dusk',
    name: 'Firefly Dusk',
    badge: 'Evening Hearth',
    description:
      'Warm cedar-charcoal night sanctuary with bioluminescent sage and soft lantern amber.',
    isDark: true,
    swatches: ['#191715', '#6FB080', '#EA8D71', '#E5B04B'],
    wallpapers: [
      {
        id: 'none',
        label: 'Cozy Lantern Dusk',
        subtitle: 'Gentle night charcoal',
        type: 'none',
        previewColor: '#191715',
      },
    ],
    companionGreeting: 'Cozy evening vibes! Firefly Dusk is gentle on tired eyes.',
  },
};

export const THEME_LIST: BloomThemeDefinition[] = [
  THEME_REGISTRY.capybara,
  THEME_REGISTRY.avocado,
  THEME_REGISTRY.coquette,
  THEME_REGISTRY.linen,
  THEME_REGISTRY.dusk,
];
