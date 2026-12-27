import * as React from 'react';
import { motion } from 'framer-motion';
import { Check, Image as ImageIcon, Palette, Sparkles } from 'lucide-react';
import { useBloomStore } from '@/store/useBloomStore';
import { THEME_LIST, THEME_REGISTRY, type ThemeWallpaperOption } from '@/lib/themes';
import { AvocadoCornerStickers } from './AvocadoStationeryArt';
import { CapybaraCornerStickers } from './CapybaraStationeryArt';
import { cn } from '@/lib/utils';
import { SPRING_TACTILE } from '@/lib/motion';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { PebbleBadge, Slider, Switch } from '@/components/ui/Inputs';

const WALLPAPER_CLASS_MAP: Record<ThemeWallpaperOption['type'], string> = {
  'capy-heart-gingham': 'capy-wallpaper-heart-gingham',
  'capy-cream-plaid': 'capy-wallpaper-cream-plaid',
  'capy-camel-tartan': 'capy-wallpaper-camel-tartan',
  'capy-milk-tea-stars': 'capy-wallpaper-milk-tea-stars',
  'capy-cocoa-plaid': 'capy-wallpaper-cocoa-plaid',
  'avo-gingham': 'avo-wallpaper-gingham',
  'avo-olive-plaid': 'avo-wallpaper-olive-plaid',
  'avo-cream-doodles': 'avo-wallpaper-cream-doodles',
  'avo-mint-blossom': 'avo-wallpaper-mint-blossom',
  'avo-matcha-paper': 'avo-wallpaper-matcha-paper',
  'coq-strawberry-gingham': 'coq-wallpaper-strawberry-gingham',
  'coq-pink-gingham': 'coq-wallpaper-pink-gingham',
  'coq-parchment-bloom': 'coq-wallpaper-parchment-bloom',
  none: '',
};

/**
 * Seamless, Crisp Stationery Backdrop + Die-Cut Corner Stickers
 * Eliminates raw phone-screenshot seams/grey bars while delivering authentic Pinterest charm.
 */
export const ThemeBackdropCanvas: React.FC = () => {
  const theme = useBloomStore((s) => s.theme);
  const wallpaperId = useBloomStore((s) => s.wallpaperId);
  const wallpaperOpacity = useBloomStore((s) => s.wallpaperOpacity);
  const cornerStickersEnabled = useBloomStore((s) => s.cornerStickersEnabled);

  const themeDef = THEME_REGISTRY[theme] ?? THEME_REGISTRY.avocado;
  const activeWallpaper =
    themeDef.wallpapers.find((w) => w.id === wallpaperId) ?? themeDef.wallpapers[0];

  if (!activeWallpaper || activeWallpaper.type === 'none') {
    return null;
  }

  const patternClass = WALLPAPER_CLASS_MAP[activeWallpaper.type];
  // Scale slider (10..55) into a clean stationary opacity (0.45..1.0)
  const effectiveOpacity = Math.min(1, 0.35 + (wallpaperOpacity / 55) * 0.65);

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-opacity duration-500"
      >
        <div
          className={cn('absolute inset-0 transition-all duration-500', patternClass)}
          style={{ opacity: effectiveOpacity }}
        />
      </div>
      {theme === 'avocado' && cornerStickersEnabled ? <AvocadoCornerStickers /> : null}
      {theme === 'capybara' && cornerStickersEnabled ? <CapybaraCornerStickers /> : null}
      {theme === 'coquette' && cornerStickersEnabled ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[1] hidden xl:block overflow-hidden"
        >
          <img
            src="/journal/stickers/coquette-04.png"
            alt=""
            className="absolute left-5 top-20 w-20 -rotate-12 opacity-85 drop-shadow-sm"
          />
          <img
            src="/journal/stickers/vintage-twin-roses.png"
            alt=""
            className="absolute left-6 bottom-6 w-20 rotate-6 opacity-85 drop-shadow-sm"
          />
          <img
            src="/journal/stickers/coquette-14.png"
            alt=""
            className="absolute right-7 top-24 w-24 rotate-6 opacity-80 drop-shadow-sm"
          />
        </div>
      ) : null}
    </>
  );
};

export const ThemeWardrobeModal: React.FC = () => {
  const open = useBloomStore((s) => s.themeStudioOpen);
  const setOpen = useBloomStore((s) => s.setThemeStudioOpen);
  const activeTheme = useBloomStore((s) => s.theme);
  const setTheme = useBloomStore((s) => s.setTheme);
  const wallpaperId = useBloomStore((s) => s.wallpaperId);
  const setWallpaperId = useBloomStore((s) => s.setWallpaperId);
  const wallpaperOpacity = useBloomStore((s) => s.wallpaperOpacity);
  const setWallpaperOpacity = useBloomStore((s) => s.setWallpaperOpacity);
  const cornerStickersEnabled = useBloomStore((s) => s.cornerStickersEnabled);
  const setCornerStickersEnabled = useBloomStore((s) => s.setCornerStickersEnabled);
  const loadAvocadoVisionPack = useBloomStore((s) => s.loadAvocadoVisionPack);
  const loadCapybaraVisionPack = useBloomStore((s) => s.loadCapybaraVisionPack);
  const setRoute = useBloomStore((s) => s.setRoute);

  const currentDef = THEME_REGISTRY[activeTheme] ?? THEME_REGISTRY.avocado;
  const resolvedWpId =
    currentDef.wallpapers.find((w) => w.id === wallpaperId)?.id ??
    currentDef.wallpapers[0]?.id;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-3xl max-h-[88vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <PebbleBadge tone="sage">
              <Palette className="h-3.5 w-3.5" /> Bloomday Theme Wardrobe
            </PebbleBadge>
          </div>
          <DialogTitle className="mt-1">Choose Your Sanctuary World</DialogTitle>
          <DialogDescription>
            Seamless stationery surfaces, custom icons, Vision Wall packs, and outfits for Pip.
          </DialogDescription>
        </DialogHeader>

        {/* Theme Worlds Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {THEME_LIST.map((item) => {
            const selected = item.id === activeTheme;
            return (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={SPRING_TACTILE}
                onClick={() => setTheme(item.id)}
                className={cn(
                  'group relative flex flex-col overflow-hidden rounded-organic-md border-2 p-3 text-left transition-all cursor-pointer bloom-focus',
                  selected
                    ? 'border-sage-500 bg-sage-50/85 shadow-bloom-md'
                    : 'border-border-subtle bg-canvas-subtle/45 hover:border-sage-300'
                )}
              >
                <div
                  className="relative h-24 w-full overflow-hidden rounded-organic-sm border border-border-subtle/60"
                  style={{ backgroundColor: item.swatches[0] }}
                >
                  {item.coverImage ? (
                    <img
                      src={item.coverImage}
                      alt={item.name}
                      className="h-full w-full object-cover scale-105 transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center gap-2">
                      {item.swatches.map((hex, i) => (
                        <span
                          key={i}
                          style={{ backgroundColor: hex }}
                          className="h-7 w-7 rounded-full border border-white/60 shadow-sm"
                        />
                      ))}
                    </div>
                  )}

                  {selected ? (
                    <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-sage-500 text-white shadow-sm">
                      <Check className="h-3.5 w-3.5 stroke-[2.8]" />
                    </span>
                  ) : null}
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-1">
                  <span className="font-serif text-base font-medium text-ink-900">
                    {item.name}
                  </span>
                  <div className="flex -space-x-1">
                    {item.swatches.map((hex, idx) => (
                      <span
                        key={idx}
                        style={{ backgroundColor: hex }}
                        className="h-3.5 w-3.5 rounded-full ring-1 ring-white"
                      />
                    ))}
                  </div>
                </div>
                <span className="text-[10px] font-mono text-sage-600">{item.badge}</span>
                <p className="mt-1 text-[11px] text-ink-500 line-clamp-2 leading-relaxed">
                  {item.description}
                </p>
              </motion.button>
            );
          })}
        </div>

        {/* Seamless Stationery & Gingham Picker */}
        {currentDef.wallpapers.length > 1 ? (
          <div className="mt-5 space-y-3.5 rounded-organic-lg border border-border-subtle bg-canvas-subtle/55 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4 text-sage-600" />
                <h3 className="font-serif text-base font-medium text-ink-900">
                  Seamless Stationery Backdrops
                </h3>
              </div>
              <span className="font-mono text-[11px] text-ink-500">
                Richness: {Math.round((wallpaperOpacity / 55) * 100)}%
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {currentDef.wallpapers.map((wp) => {
                const isSelected = resolvedWpId === wp.id;
                const swatchClass = WALLPAPER_CLASS_MAP[wp.type];
                return (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => setWallpaperId(wp.id)}
                    className={cn(
                      'flex items-center gap-2.5 rounded-organic-sm border-2 p-2 text-left transition-all cursor-pointer bloom-focus',
                      isSelected
                        ? 'border-sage-500 bg-canvas-card shadow-bloom-xs'
                        : 'border-border-subtle bg-canvas-card/75 hover:border-sage-300'
                    )}
                  >
                    <div
                      className={cn(
                        'h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-border-subtle',
                        swatchClass
                      )}
                      style={{ backgroundColor: wp.previewColor }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-ink-900">{wp.label}</p>
                      <p className="truncate text-[10px] text-ink-500">{wp.subtitle}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 items-center">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-ink-500">
                  <span>Soft Pastel</span>
                  <span>Crisp Gingham</span>
                </div>
                <Slider
                  value={[wallpaperOpacity]}
                  min={10}
                  max={55}
                  step={3}
                  aria-label="Stationery pattern richness"
                  onValueChange={([v]) => setWallpaperOpacity(v)}
                />
              </div>

              {activeTheme === 'avocado' || activeTheme === 'capybara' ? (
                <div className="flex items-center justify-between rounded-organic-sm border border-border-subtle bg-canvas-card px-3 py-2">
                  <div>
                    <p className="text-xs font-medium text-ink-900">Die-Cut Corner Stickers</p>
                    <p className="text-[10px] text-ink-500">
                      {activeTheme === 'capybara' ? 'Yuzu capybara & cocoa stars' : 'Sage butterfly & blossoms'}
                    </p>
                  </div>
                  <Switch
                    checked={cornerStickersEnabled}
                    onCheckedChange={setCornerStickersEnabled}
                    aria-label="Toggle corner stickers"
                  />
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* Footer Actions */}
        <div className="mt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-organic-md border border-dashed border-border-strong/75 bg-canvas-subtle/30 px-4 py-3">
          <div className="text-xs text-ink-500">
            <strong className="text-ink-900">Theme Wardrobe:</strong> Ready for your next aesthetic theme anytime!
          </div>
          <div className="flex items-center gap-2 self-end sm:self-auto">
            {activeTheme === 'capybara' ? (
              <Button
                variant="soft"
                size="sm"
                onClick={() => {
                  loadCapybaraVisionPack();
                  setRoute('vision');
                  setOpen(false);
                }}
              >
                <Sparkles className="h-3.5 w-3.5 text-sage-600" /> View Capybara Vision Wall
              </Button>
            ) : activeTheme === 'avocado' ? (
              <Button
                variant="soft"
                size="sm"
                onClick={() => {
                  loadAvocadoVisionPack();
                  setRoute('vision');
                  setOpen(false);
                }}
              >
                <Sparkles className="h-3.5 w-3.5 text-sage-600" /> View Avocado Vision Wall
              </Button>
            ) : null}
            <Button size="sm" onClick={() => setOpen(false)}>
              Done
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
