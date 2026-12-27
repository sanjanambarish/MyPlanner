import * as React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Feather,
  ImagePlus,
  Lock,
  Minus,
  Palette,
  PenTool,
  Plus,
  RotateCcw,
  RotateCw,
  Sparkles,
  Sticker,
  Trash2,
  Type,
  Unlock,
  X,
} from 'lucide-react';
import {
  useBloomStore,
  type JournalEntryPage,
  type JournalPlacedSticker,
} from '@/store/useBloomStore';
import {
  BURNT_PARCHMENT_FRAMES,
  CHARACTER_STICKERS,
  COQUETTE_VINTAGE_STICKERS,
  CRIMSON_ROMANCE_STICKERS,
  JOURNAL_COVER_MATERIALS,
  JOURNAL_PAGE_PAPERS,
  QUOTE_STRIP_STICKERS,
  type JournalStickerAsset,
} from '@/lib/journalAssets';
import { soundscape } from '@/lib/soundscape';
import { uploadPolaroidBlob } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { pageTransitionVariants, SPRING_TACTILE } from '@/lib/motion';
import { Button } from '@/components/ui/Button';
import { Input, PebbleBadge } from '@/components/ui/Inputs';
import { OrganicCard } from '@/components/ui/Card';
import HTMLFlipBook from 'react-pageflip';

const MOOD_TAGS = ['Peaceful', 'Grateful', 'Dreamy', 'Cozy', 'Reflective', 'Hopeful'] as const;

const SPINE_SWATCHES = [
  { label: 'Cherry Wine', hex: '#6E2630' },
  { label: 'Espresso Leather', hex: '#4A3224' },
  { label: 'Dusty Rose', hex: '#8A4F5A' },
  { label: 'Botanical Moss', hex: '#3D5A45' },
  { label: 'Midnight Ink', hex: '#272E3D' },
];

const RIBBON_SWATCHES = [
  { label: 'Crimson Silk', hex: '#A42E39' },
  { label: 'Blush Ribbon', hex: '#D88492' },
  { label: 'Antique Gold', hex: '#C69249' },
  { label: 'Sage Silk', hex: '#5D8266' },
];

const INK_SWATCHES = [
  { label: 'Espresso Ink', hex: '#2C221E' },
  { label: 'Burgundy Wine', hex: '#5E2129' },
  { label: 'Forest Moss', hex: '#264431' },
  { label: 'Midnight Blue', hex: '#1E324A' },
  { label: 'Warm Ivory (Dark Paper)', hex: '#FBF4E8' },
];

function getFontFamilyStyle(fontStyle: 'serif' | 'cursive' | 'mono'): React.CSSProperties {
  if (fontStyle === 'cursive') {
    return {
      fontFamily: "'Playfair Display', 'Georgia', cursive, serif",
      fontStyle: 'italic',
    };
  }
  if (fontStyle === 'mono') {
    return {
      fontFamily: "'JetBrains Mono', 'Courier New', monospace",
    };
  }
  return {
    fontFamily: "'Fraunces', 'Georgia', serif",
  };
}

function formatJournalDateHeading(iso: string): string {
  try {
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(y, (m || 1) - 1, d || 1);
    return dt.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

interface DraggableStickerLayerProps {
  stickers: JournalPlacedSticker[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onUpdate: (id: string, patch: Partial<JournalPlacedSticker>) => void;
  onRemove: (id: string) => void;
  locked?: boolean;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

const DraggableStickerLayer: React.FC<DraggableStickerLayerProps> = ({
  stickers,
  selectedId,
  onSelect,
  onUpdate,
  onRemove,
  locked = false,
  containerRef,
}) => {
  const dragStateRef = React.useRef<{
    id: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const handlePointerDown = (e: React.PointerEvent, st: JournalPlacedSticker) => {
    if (locked) return;
    e.stopPropagation();
    onSelect(st.id);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragStateRef.current = {
      id: st.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: st.xPercent,
      origY: st.yPercent,
    };
  };

  const handlePointerMove = (e: React.PointerEvent, st: JournalPlacedSticker) => {
    const drag = dragStateRef.current;
    if (!drag || drag.id !== st.id || !containerRef.current) return;
    e.stopPropagation();
    const rect = containerRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dxPct = ((e.clientX - drag.startClientX) / rect.width) * 100;
    const dyPct = ((e.clientY - drag.startClientY) / rect.height) * 100;
    const nextX = Math.min(92, Math.max(8, Math.round((drag.origX + dxPct) * 10) / 10));
    const nextY = Math.min(92, Math.max(8, Math.round((drag.origY + dyPct) * 10) / 10));
    onUpdate(st.id, { xPercent: nextX, yPercent: nextY });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragStateRef.current) {
      e.stopPropagation();
      dragStateRef.current = null;
    }
  };

  return (
    <div
      className={cn(
        'absolute inset-0 z-20',
        locked ? 'pointer-events-none' : 'pointer-events-none'
      )}
    >
      {stickers.map((st) => {
        const isSelected = !locked && selectedId === st.id;
        const baseWidth = st.isQuoteFrame ? 185 : 108;

        return (
          <div
            key={st.id}
            style={{
              left: `${st.xPercent}%`,
              top: `${st.yPercent}%`,
              width: `${Math.round(baseWidth * st.scale)}px`,
              transform: `translate(-50%, -50%) rotate(${st.rotation}deg)`,
            }}
            onPointerDown={(e) => handlePointerDown(e, st)}
            onPointerMove={(e) => handlePointerMove(e, st)}
            onPointerUp={handlePointerUp}
            className={cn(
              'absolute select-none touch-none transition-shadow',
              locked ? 'pointer-events-none' : 'pointer-events-auto cursor-grab active:cursor-grabbing',
              isSelected && 'ring-2 ring-sage-500 ring-offset-2 rounded-lg z-30'
            )}
          >
            <img
              src={st.src}
              alt={st.label}
              draggable={false}
              className="w-full h-auto object-contain drop-shadow-[0_4px_10px_rgba(38,24,18,0.18)] pointer-events-none"
            />

            {/* Editable text inside Burnt-Parchment Quote Frame stickers */}
            {st.isQuoteFrame ? (
              <div
                onPointerDown={(e) => {
                  if (isSelected) e.stopPropagation();
                }}
                className="absolute inset-0 flex items-center justify-center p-5"
              >
                <textarea
                  value={st.quoteText ?? ''}
                  onChange={(e) => onUpdate(st.id, { quoteText: e.target.value })}
                  placeholder="Write quote..."
                  rows={3}
                  className="w-full resize-none bg-transparent text-center font-serif text-[11px] italic leading-snug text-[#3B2618] placeholder:text-[#6E503B]/65 focus:outline-none"
                />
              </div>
            ) : null}

            {/* Floating Sticker Controls when selected */}
            {isSelected ? (
              <div
                onPointerDown={(e) => e.stopPropagation()}
                style={{ transform: `rotate(${-st.rotation}deg)` }}
                className="absolute -top-10 left-1/2 -translate-x-1/2 flex items-center gap-1 rounded-full border border-border-subtle bg-canvas-card px-2 py-1 shadow-bloom-md whitespace-nowrap z-40"
              >
                <button
                  type="button"
                  title="Smaller"
                  onClick={() =>
                    onUpdate(st.id, { scale: Math.max(0.5, Math.round((st.scale - 0.12) * 100) / 100) })
                  }
                  className="rounded-full p-1 text-ink-600 hover:bg-canvas-subtle cursor-pointer"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  title="Larger"
                  onClick={() =>
                    onUpdate(st.id, { scale: Math.min(2.1, Math.round((st.scale + 0.12) * 100) / 100) })
                  }
                  className="rounded-full p-1 text-ink-600 hover:bg-canvas-subtle cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  title="Tilt Left"
                  onClick={() => onUpdate(st.id, { rotation: st.rotation - 8 })}
                  className="rounded-full p-1 text-ink-600 hover:bg-canvas-subtle cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  title="Tilt Right"
                  onClick={() => onUpdate(st.id, { rotation: st.rotation + 8 })}
                  className="rounded-full p-1 text-ink-600 hover:bg-canvas-subtle cursor-pointer"
                >
                  <RotateCw className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  title="Remove Sticker"
                  onClick={() => {
                    onRemove(st.id);
                    onSelect(null);
                  }}
                  className="rounded-full p-1 text-peach-600 hover:bg-peach-50 cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};

interface JournalPageFlipController {
  getCurrentPageIndex: () => number;
  getPageCount: () => number;
  flip: (page: number, corner?: 'top' | 'bottom') => void;
}

interface JournalPageFlipHandle {
  pageFlip: () => JournalPageFlipController | undefined;
}

interface JournalPageControls {
  selectedStickerId: string | null;
  setSelectedStickerId: React.Dispatch<React.SetStateAction<string | null>>;
  stickersLocked: boolean;
  onPageSwipe: (entryId: string, direction: -1 | 1) => void;
}

const JournalPageControlsContext = React.createContext<JournalPageControls | null>(null);

interface JournalWritingPageProps {
  entryId: string;
}

const JournalWritingPage = React.forwardRef<HTMLDivElement, JournalWritingPageProps>(
  ({ entryId }, ref) => {
    const entry = useBloomStore((state) =>
      state.journalEntries.find((journalEntry) => journalEntry.id === entryId)
    );
    const updateJournalEntry = useBloomStore((state) => state.updateJournalEntry);
    const updateEntrySticker = useBloomStore((state) => state.updateEntrySticker);
    const removeEntrySticker = useBloomStore((state) => state.removeEntrySticker);
    const controls = React.useContext(JournalPageControlsContext);
    const pageRightRef = React.useRef<HTMLDivElement>(null);
    const touchStartRef = React.useRef<{ x: number; y: number } | null>(null);

    if (!controls) {
      throw new Error('JournalWritingPage must be rendered inside JournalPageControlsContext.');
    }

    if (!entry) {
      return <div ref={ref} className="relative h-full min-h-[520px] w-full" aria-hidden="true" />;
    }

    const activePaper =
      JOURNAL_PAGE_PAPERS.find((paper) => paper.id === entry.paperBgId) ??
      JOURNAL_PAGE_PAPERS[0];
    const wordCount = entry.content.trim() ? entry.content.trim().split(/\s+/).length : 0;

    const handleMouseDownCapture = (event: React.MouseEvent<HTMLDivElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const cornerDistance = Math.sqrt(rect.width ** 2 + rect.height ** 2) / 5;
      const startsAtCorner =
        (x < cornerDistance || x > rect.width - cornerDistance) &&
        (y < cornerDistance || y > rect.height - cornerDistance);
      const target = event.target instanceof Element ? event.target : null;

      if (!startsAtCorner || target?.closest('textarea, input, select, button, a')) {
        event.stopPropagation();
      }
    };

    const handleTouchStartCapture = (event: React.TouchEvent<HTMLDivElement>) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target?.closest('textarea')) return;

      const touch = event.changedTouches[0];
      if (touch) touchStartRef.current = { x: touch.clientX, y: touch.clientY };
      event.stopPropagation();
    };

    const handleTouchEndCapture = (event: React.TouchEvent<HTMLDivElement>) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;
      if (!start) return;

      event.stopPropagation();
      const touch = event.changedTouches[0];
      if (!touch) return;

      const deltaX = touch.clientX - start.x;
      const deltaY = Math.abs(touch.clientY - start.y);
      if (Math.abs(deltaX) < 35 || Math.abs(deltaX) < deltaY * 1.35) return;
      controls.onPageSwipe(entry.id, deltaX < 0 ? -1 : 1);
    };

    return (
      <div
        ref={ref}
        role="group"
        aria-label={`Journal page ${entry.dateISO}`}
        data-density="soft"
        onMouseDownCapture={handleMouseDownCapture}
        onTouchStartCapture={handleTouchStartCapture}
        onTouchEndCapture={handleTouchEndCapture}
        onTouchCancelCapture={() => {
          touchStartRef.current = null;
        }}
        className="relative h-full min-h-[520px] w-full overflow-hidden"
      >
        <div
          ref={pageRightRef}
          onClick={() => controls.setSelectedStickerId(null)}
          style={{
            backgroundColor: activePaper.bgColor,
            backgroundImage: activePaper.imageUrl
              ? `url(${activePaper.imageUrl})`
              : activePaper.ruled
              ? 'repeating-linear-gradient(transparent, transparent 31px, rgba(168, 146, 122, 0.28) 31px, rgba(168, 146, 122, 0.28) 32px)'
              : activePaper.dotted
              ? 'radial-gradient(rgba(148, 126, 102, 0.34) 1.2px, transparent 0)'
              : undefined,
            backgroundSize: activePaper.imageUrl
              ? 'cover'
              : activePaper.dotted
              ? '22px 22px'
              : '100% 32px',
            backgroundPosition: 'center',
          }}
          className="absolute inset-0 flex min-h-[520px] flex-col justify-between overflow-hidden p-6 sm:p-8"
        >
          {activePaper.overlayTint ? (
            <div
              aria-hidden="true"
              style={{ backgroundColor: activePaper.overlayTint }}
              className="pointer-events-none absolute inset-0 z-0"
            />
          ) : null}

          <div className="relative z-10 flex flex-1 flex-col">
            <div className="mb-3 flex items-center justify-between">
              <PebbleBadge
                tone={activePaper.isDark ? 'amber' : 'neutral'}
                className={
                  activePaper.isDark
                    ? 'border-white/20 bg-black/35 text-[#FBF2E4]'
                    : 'bg-white/75 text-[#695240]'
                }
              >
                <PenTool className="h-3 w-3" /> {activePaper.label}
              </PebbleBadge>
              <span
                className={cn(
                  'font-mono text-[11px]',
                  activePaper.isDark ? 'text-[#F5E8D6]/80' : 'text-[#7C6755]'
                )}
              >
                {wordCount} {wordCount === 1 ? 'word' : 'words'} · Auto-saved
              </span>
            </div>

            <textarea
              value={entry.content}
              onChange={(event) =>
                updateJournalEntry(entry.id, { content: event.target.value })
              }
              placeholder="Dear Journal, let your thoughts spill gently onto the page..."
              style={{
                ...getFontFamilyStyle(entry.fontStyle),
                color: entry.inkColor,
                lineHeight: '32px',
              }}
              className={cn(
                'w-full min-h-[410px] flex-1 resize-none bg-transparent text-base focus:outline-none',
                activePaper.isDark
                  ? 'placeholder:text-[#F6EAD9]/55'
                  : 'placeholder:text-[#8A7360]/65'
              )}
            />
          </div>

          <DraggableStickerLayer
            stickers={entry.stickers}
            selectedId={controls.selectedStickerId}
            onSelect={controls.setSelectedStickerId}
            onUpdate={(stickerId, patch) =>
              updateEntrySticker(entry.id, stickerId, patch)
            }
            onRemove={(stickerId) => removeEntrySticker(entry.id, stickerId)}
            locked={controls.stickersLocked}
            containerRef={pageRightRef}
          />
        </div>
      </div>
    );
  }
);
JournalWritingPage.displayName = 'JournalWritingPage';

export const JournalPage: React.FC = () => {
  const journalCover = useBloomStore((s) => s.journalCover);
  const journalEntries = useBloomStore((s) => s.journalEntries);
  const updateJournalCover = useBloomStore((s) => s.updateJournalCover);
  const addCoverSticker = useBloomStore((s) => s.addCoverSticker);
  const updateCoverSticker = useBloomStore((s) => s.updateCoverSticker);
  const removeCoverSticker = useBloomStore((s) => s.removeCoverSticker);
  const addJournalEntry = useBloomStore((s) => s.addJournalEntry);
  const updateJournalEntry = useBloomStore((s) => s.updateJournalEntry);
  const deleteJournalEntry = useBloomStore((s) => s.deleteJournalEntry);
  const addEntrySticker = useBloomStore((s) => s.addEntrySticker);
  const updateEntrySticker = useBloomStore((s) => s.updateEntrySticker);
  const removeEntrySticker = useBloomStore((s) => s.removeEntrySticker);
  const soundEnabled = useBloomStore((s) => s.soundEnabled);
  const cloudUserId = useBloomStore((s) => s.cloudUserId);
  const pushToast = useBloomStore((s) => s.pushToast);

  const [bookOpen, setBookOpen] = React.useState(false);
  const [designingCover, setDesigningCover] = React.useState(false);
  const [activeEntryId, setActiveEntryId] = React.useState<string | null>(null);
  const [selectedStickerId, setSelectedStickerId] = React.useState<string | null>(null);
  const [stickersLocked, setStickersLocked] = React.useState(false);
  const [activeDrawer, setActiveDrawer] = React.useState<
    'none' | 'paper' | 'typography' | 'stickers'
  >('none');
  const [stickerTab, setStickerTab] = React.useState<
    'coquette' | 'quotes' | 'crimson' | 'frames' | 'characters'
  >('coquette');

  const coverCanvasRef = React.useRef<HTMLDivElement | null>(null);
  const pageFlipRef = React.useRef<JournalPageFlipHandle | null>(null);
  const customCoverInputRef = React.useRef<HTMLInputElement | null>(null);
  const customStickerInputRef = React.useRef<HTMLInputElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  // Ensure an active entry is selected when opening the book; create today's blank page if none exist yet
  const sortedEntries = React.useMemo(
    () => [...journalEntries].sort((a, b) => b.dateISO.localeCompare(a.dateISO)),
    [journalEntries]
  );

  const activeEntry: JournalEntryPage | undefined = React.useMemo(() => {
    if (activeEntryId) {
      const found = sortedEntries.find((e) => e.id === activeEntryId);
      if (found) return found;
    }
    return sortedEntries[0];
  }, [activeEntryId, sortedEntries]);

  const pageIds = sortedEntries.map((entry) => entry.id);
  const pageOrderSignature = JSON.stringify(pageIds);
  const previousPageIdsRef = React.useRef(pageIds);
  const [pageOrderVersion, setPageOrderVersion] = React.useState(0);

  React.useEffect(() => {
    const previousPageIds = previousPageIdsRef.current;
    if (
      previousPageIds.length === pageIds.length &&
      previousPageIds.some((id, index) => id !== pageIds[index])
    ) {
      setPageOrderVersion((version) => version + 1);
    }
    previousPageIdsRef.current = pageIds;
  }, [pageOrderSignature]);

  const entryIndex = activeEntry
    ? sortedEntries.findIndex((entry) => entry.id === activeEntry.id)
    : -1;

  const handlePageFlip = React.useCallback(
    (event: { data: number }) => {
      const nextEntry = sortedEntries[event.data];
      if (!nextEntry) return;
      setActiveEntryId(nextEntry.id);
      setSelectedStickerId(null);
    },
    [sortedEntries]
  );

  React.useEffect(() => {
    if (!bookOpen || entryIndex < 0) return;

    let frameId = 0;
    let attempts = 0;
    const targetEntry = sortedEntries[entryIndex];
    const syncPageFlip = () => {
      const pageFlip = pageFlipRef.current?.pageFlip();
      if (pageFlip && pageFlip.getPageCount() === sortedEntries.length) {
        if (pageFlip.getCurrentPageIndex() !== entryIndex) pageFlip.flip(entryIndex, 'bottom');
        waitForTurn();
        return;
      }

      if (attempts < 90) {
        attempts += 1;
        frameId = window.requestAnimationFrame(syncPageFlip);
      }
    };

    const waitForTurn = () => {
      const pageFlip = pageFlipRef.current?.pageFlip();
      if (
        pageFlip &&
        pageFlip.getPageCount() === sortedEntries.length &&
        pageFlip.getCurrentPageIndex() === entryIndex
      ) {
        setActiveEntryId(targetEntry.id);
      } else if (attempts < 90) {
        attempts += 1;
        frameId = window.requestAnimationFrame(waitForTurn);
      }
    };

    frameId = window.requestAnimationFrame(syncPageFlip);
    return () => window.cancelAnimationFrame(frameId);
  }, [bookOpen, sortedEntries.length, pageOrderVersion]);

  const turnToEntry = (entryId: string, direction: -1 | 1) => {
    if (entryId === activeEntry?.id) return;
    const targetIndex = sortedEntries.findIndex((entry) => entry.id === entryId);
    if (targetIndex < 0) return;

    const pageFlip = pageFlipRef.current?.pageFlip();
    if (!pageFlip || targetIndex >= pageFlip.getPageCount()) {
      setActiveEntryId(entryId);
    } else if (pageFlip.getCurrentPageIndex() === targetIndex) {
      setActiveEntryId(entryId);
    } else {
      pageFlip.flip(targetIndex, direction < 0 ? 'bottom' : 'top');
    }
    setSelectedStickerId(null);
  };

  const handlePageSwipe = (entryId: string, direction: -1 | 1) => {
    const currentIndex = sortedEntries.findIndex((entry) => entry.id === entryId);
    const nextEntry = sortedEntries[currentIndex + (direction < 0 ? 1 : -1)];
    if (nextEntry) turnToEntry(nextEntry.id, direction);
  };

  const handleOpenBook = () => {
    soundscape.playChime('complete', soundEnabled);
    if (journalEntries.length === 0) {
      const createdId = addJournalEntry();
      setActiveEntryId(createdId);
    } else if (!activeEntryId && sortedEntries[0]) {
      setActiveEntryId(sortedEntries[0].id);
    }
    setDesigningCover(false);
    setSelectedStickerId(null);
    setBookOpen(true);
  };

  const handleCreateDatedPage = (dateISO?: string) => {
    const newId = addJournalEntry(dateISO);
    setActiveEntryId(newId);
    setSelectedStickerId(null);
    soundscape.playChime('water', soundEnabled);
  };

  const activeCoverMat =
    JOURNAL_COVER_MATERIALS.find((m) => m.id === journalCover.coverBgId) ??
    JOURNAL_COVER_MATERIALS[0];

  const currentTabStickers: JournalStickerAsset[] = React.useMemo(() => {
    switch (stickerTab) {
      case 'coquette':
        return COQUETTE_VINTAGE_STICKERS;
      case 'quotes':
        return QUOTE_STRIP_STICKERS;
      case 'crimson':
        return CRIMSON_ROMANCE_STICKERS;
      case 'frames':
        return BURNT_PARCHMENT_FRAMES;
      case 'characters':
        return CHARACTER_STICKERS;
    }
  }, [stickerTab]);

  const handlePlaceStickerAsset = (asset: JournalStickerAsset) => {
    const jitterX = 36 + Math.round(Math.random() * 28);
    const jitterY = 34 + Math.round(Math.random() * 28);
    const payload: Omit<JournalPlacedSticker, 'id'> = {
      src: asset.src,
      label: asset.label,
      xPercent: jitterX,
      yPercent: jitterY,
      scale: asset.isQuoteFrame ? 1.05 : 1,
      rotation: Math.round((Math.random() - 0.5) * 10),
      isQuoteFrame: asset.isQuoteFrame,
      quoteText: asset.isQuoteFrame ? '' : undefined,
    };

    if (!bookOpen) {
      const id = addCoverSticker(payload);
      setSelectedStickerId(id);
    } else if (activeEntry) {
      setStickersLocked(false);
      const id = addEntrySticker(activeEntry.id, payload);
      setSelectedStickerId(id);
    }
    soundscape.playChime('water', soundEnabled);
  };

  const handleCustomImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    mode: 'cover' | 'sticker'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const cleanName = file.name.replace(/\.[^/.]+$/, '').slice(0, 28);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = mode === 'cover' ? 1000 : 520;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, width, height);
        const isPng = file.type === 'image/png';
        const dataUrl = canvas.toDataURL(isPng ? 'image/png' : 'image/jpeg', 0.86);

        const applyUrl = (finalUrl: string) => {
          if (mode === 'cover') {
            updateJournalCover({
              coverBgId: 'custom',
              customCoverUrl: finalUrl,
            });
          } else {
            handlePlaceStickerAsset({
              id: `custom-${Date.now()}`,
              label: cleanName || 'Custom Sticker',
              src: finalUrl,
              category: 'coquette',
            });
          }
        };

        applyUrl(dataUrl);

        if (cloudUserId) {
          canvas.toBlob(
            async (blob) => {
              if (!blob) return;
              const cdnUrl = await uploadPolaroidBlob(blob, cloudUserId, cleanName);
              if (cdnUrl && mode === 'cover') {
                updateJournalCover({ coverBgId: 'custom', customCoverUrl: cdnUrl });
              }
            },
            isPng ? 'image/png' : 'image/jpeg',
            0.86
          );
        } else {
          pushToast({
            title: mode === 'cover' ? 'Custom cover applied!' : 'Custom sticker placed!',
            tone: 'sage',
          });
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="space-y-7"
    >
      {/* Hidden Custom File Inputs */}
      <input
        ref={customCoverInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleCustomImageUpload(e, 'cover')}
      />
      <input
        ref={customStickerInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleCustomImageUpload(e, 'sticker')}
      />

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-sage-600">
            <Feather className="h-3.5 w-3.5" />
            <span>Illustrated Keepsake Journal</span>
          </div>
          <h1 className="font-serif text-3xl font-medium text-ink-900">
            {bookOpen ? journalCover.title || 'My Quiet Journal' : 'Your Illustrated Journal'}
          </h1>
          <p className="text-sm text-ink-500">
            {bookOpen
              ? 'Write dated pages, pin vintage quote frames, and decorate freely with die-cut stickers.'
              : 'Design your front hardcover however you love, then tap the book to open and write inside.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!bookOpen ? (
            <>
              <Button
                type="button"
                variant={designingCover ? 'warm' : 'soft'}
                onClick={() => {
                  setDesigningCover(!designingCover);
                  setSelectedStickerId(null);
                }}
              >
                <Palette className="h-4 w-4" />
                {designingCover ? 'Done Designing Cover' : 'Design Front Cover'}
              </Button>
              <Button type="button" variant="primary" onClick={handleOpenBook}>
                <BookOpen className="h-4 w-4" /> Open Journal Book
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="surface"
                onClick={() => {
                  setBookOpen(false);
                  setActiveDrawer('none');
                  setSelectedStickerId(null);
                }}
              >
                <ChevronLeft className="h-4 w-4" /> Close Book Cover
              </Button>
              <Button type="button" variant="primary" onClick={() => handleCreateDatedPage()}>
                <Plus className="h-4 w-4" /> New Dated Page
              </Button>
            </>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!bookOpen ? (
          /* =================================================================
             STATE 1: ILLUSTRATED CLOSED HARDCOVER BOOK + COVER DESIGN STUDIO
             ================================================================= */
          <motion.div
            key="closed-book-stage"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={SPRING_TACTILE}
            className={cn(
              'grid grid-cols-1 items-start gap-8',
              designingCover ? 'xl:grid-cols-12' : 'place-items-center py-4'
            )}
          >
            {/* Illustrated 3D Hardcover Book */}
            <div
              className={cn(
                'flex flex-col items-center w-full',
                designingCover ? 'xl:col-span-5' : 'max-w-[440px]'
              )}
            >
              <div className="relative w-full max-w-[410px] pb-5 pr-3.5">
                {/* Silk Bookmark Ribbon Tail Peeking Under the Bottom Page Block */}
                <div
                  aria-hidden="true"
                  style={{ backgroundColor: journalCover.ribbonColor }}
                  className="absolute -bottom-1 left-1/2 z-0 h-10 w-6 -translate-x-1/2 rotate-3 shadow-md [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)]"
                />

                {/* Right Stacked Cream Paper Block Thickness */}
                <div
                  aria-hidden="true"
                  className="absolute right-0.5 top-3 bottom-6 z-0 w-4 rounded-r-xl border-y border-r border-[#C9BCA8] shadow-md"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(90deg, #FAF5EB 0px, #FAF5EB 2px, #E4D8C5 2px, #E4D8C5 3px)',
                  }}
                />

                {/* Bottom Stacked Cream Paper Block Edge */}
                <div
                  aria-hidden="true"
                  className="absolute left-7 right-2 bottom-2.5 z-0 h-3.5 rounded-b-xl border-x border-b border-[#C9BCA8]"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(0deg, #FAF5EB 0px, #FAF5EB 1.5px, #E4D8C5 1.5px, #E4D8C5 3px)',
                  }}
                />

                {/* Main Hardcover Front Board */}
                <motion.div
                  ref={coverCanvasRef}
                  whileHover={!designingCover ? { rotateY: -4, scale: 1.012 } : undefined}
                  transition={SPRING_TACTILE}
                  onClick={() => {
                    if (!designingCover) {
                      handleOpenBook();
                    } else {
                      setSelectedStickerId(null);
                    }
                  }}
                  role={!designingCover ? 'button' : undefined}
                  tabIndex={!designingCover ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (!designingCover && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      handleOpenBook();
                    }
                  }}
                  aria-label={!designingCover ? 'Tap journal cover to open book' : undefined}
                  style={{
                    backgroundColor: activeCoverMat.bgColor,
                    backgroundImage:
                      journalCover.coverBgId === 'custom' && journalCover.customCoverUrl
                        ? `url(${journalCover.customCoverUrl})`
                        : activeCoverMat.imageUrl
                        ? `url(${activeCoverMat.imageUrl})`
                        : undefined,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                  className={cn(
                    'relative z-10 aspect-[3/4.08] w-full overflow-hidden rounded-l-[10px] rounded-r-[26px] border-2 border-black/15 shadow-[0_26px_50px_-14px_rgba(38,24,16,0.38)] select-none',
                    !designingCover && 'cursor-pointer group'
                  )}
                >
                  {/* Left Bound Bookcloth / Leather Spine with Embossed Bands & Stitching */}
                  <div
                    aria-hidden="true"
                    style={{ backgroundColor: journalCover.spineColor }}
                    className="absolute inset-y-0 left-0 z-20 w-11 border-r border-black/25 shadow-[inset_-8px_0_14px_rgba(0,0,0,0.28),4px_0_10px_rgba(0,0,0,0.16)]"
                  >
                    {/* Vertical Binder Thread Stitch */}
                    <div className="absolute inset-y-4 right-2 w-px border-r border-dashed border-white/30" />
                    {/* 4 Raised Bookbinding Ribs */}
                    {[16, 38, 62, 84].map((topPct) => (
                      <div
                        key={topPct}
                        style={{ top: `${topPct}%` }}
                        className="absolute inset-x-0 h-2 bg-gradient-to-b from-white/20 via-black/10 to-black/35"
                      />
                    ))}
                  </div>

                  {/* Vintage Brass Corner Protectors (Top-Right & Bottom-Right) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 top-0 z-20 h-8 w-8 bg-gradient-to-bl from-[#E6C687] via-[#C69C53] to-[#8F6B2E] [clip-path:polygon(0_0,100%_0,100%_100%)] opacity-90 shadow"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute right-0 bottom-0 z-20 h-8 w-8 bg-gradient-to-tl from-[#E6C687] via-[#C69C53] to-[#8F6B2E] [clip-path:polygon(100%_0,100%_100%,0_100%)] opacity-90 shadow"
                  />

                  {/* Subtle Book Cover Vignette & Linen Texture Sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-black/15 via-transparent to-white/15"
                  />

                  {/* Center Cover Title Plaque */}
                  {journalCover.plaqueStyle !== 'none' ? (
                    <div className="pointer-events-none absolute inset-x-14 top-[22%] z-10 flex flex-col items-center text-center">
                      {journalCover.plaqueStyle === 'parchment' ? (
                        <div className="relative w-full px-5 py-7">
                          <img
                            src="/journal/frames/parchment-frame-03.png"
                            alt=""
                            className="absolute inset-0 h-full w-full object-fill drop-shadow-md"
                          />
                          <div className="relative z-10 space-y-1 px-2">
                            <h2
                              style={getFontFamilyStyle(journalCover.fontStyle)}
                              className="text-xl sm:text-2xl font-semibold leading-tight text-[#352116]"
                            >
                              {journalCover.title || 'My Quiet Journal'}
                            </h2>
                            {journalCover.subtitle ? (
                              <p className="text-[11px] font-medium tracking-wide text-[#5C3D2B]">
                                {journalCover.subtitle}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      ) : (
                        <div
                          className={cn(
                            'w-full rounded-organic-md px-5 py-5 transition-all',
                            journalCover.plaqueStyle === 'gold-foil' &&
                              'border-2 border-[#D9B46E] bg-[#2D1E18]/90 text-[#F8E5B8] shadow-lg',
                            journalCover.plaqueStyle === 'vintage-card' &&
                              'border-2 border-[#D6C2AA] bg-[#FCF7EE]/95 text-[#332219] shadow-md',
                            journalCover.plaqueStyle === 'minimal' &&
                              (activeCoverMat.isDark
                                ? 'bg-black/30 backdrop-blur-[2px] text-[#FDF7EE]'
                                : 'bg-white/80 backdrop-blur-[2px] text-[#2C201A]')
                          )}
                        >
                          <h2
                            style={getFontFamilyStyle(journalCover.fontStyle)}
                            className="text-xl sm:text-2xl font-semibold leading-tight"
                          >
                            {journalCover.title || 'My Quiet Journal'}
                          </h2>
                          {journalCover.subtitle ? (
                            <p className="mt-1.5 text-xs opacity-85">{journalCover.subtitle}</p>
                          ) : null}
                        </div>
                      )}
                    </div>
                  ) : null}

                  {/* Placed Front-Cover Stickers, Quote Strips & Characters */}
                  <DraggableStickerLayer
                    stickers={journalCover.stickers}
                    selectedId={selectedStickerId}
                    onSelect={setSelectedStickerId}
                    onUpdate={updateCoverSticker}
                    onRemove={removeCoverSticker}
                    locked={!designingCover}
                    containerRef={coverCanvasRef}
                  />

                  {/* Gentle Hover Prompt to Tap & Open */}
                  {!designingCover ? (
                    <div className="pointer-events-none absolute bottom-5 left-14 right-4 z-30 flex justify-center">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas-card/92 px-3.5 py-1.5 text-xs font-medium text-ink-900 shadow-bloom-md backdrop-blur-sm transition-transform duration-300 group-hover:scale-105">
                        <BookOpen className="h-3.5 w-3.5 text-sage-600" />
                        Tap Book Cover to Open
                      </span>
                    </div>
                  ) : null}
                </motion.div>
              </div>

              <p className="mt-3 text-center text-xs text-ink-500">
                {designingCover
                  ? 'Tip: Click any sticker below to place it on your cover, then drag, tilt, or resize.'
                  : `${journalEntries.length} saved ${
                      journalEntries.length === 1 ? 'page' : 'pages'
                    } inside · Tap cover to open`}
              </p>
            </div>

            {/* Front Cover Designer Studio Panel */}
            {designingCover ? (
              <OrganicCard className="xl:col-span-7 space-y-6 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-4">
                  <div>
                    <h2 className="font-serif text-xl font-medium text-ink-900">
                      Front Cover Atelier
                    </h2>
                    <p className="text-xs text-ink-500">
                      Personalize cover fabric, binding, title plaque, and die-cut stickers.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="soft"
                    onClick={() => customCoverInputRef.current?.click()}
                  >
                    <ImagePlus className="h-3.5 w-3.5" /> Upload Cover Art
                  </Button>
                </div>

                {/* Title & Subtitle */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label htmlFor="jc-title" className="block text-xs font-medium text-ink-700">
                      Cover Title
                    </label>
                    <Input
                      id="jc-title"
                      value={journalCover.title}
                      onChange={(e) => updateJournalCover({ title: e.target.value })}
                      placeholder="My Quiet Journal"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="jc-sub" className="block text-xs font-medium text-ink-700">
                      Subtitle or Name
                    </label>
                    <Input
                      id="jc-sub"
                      value={journalCover.subtitle}
                      onChange={(e) => updateJournalCover({ subtitle: e.target.value })}
                      placeholder="Reflections, Quotes & Little Moments"
                    />
                  </div>
                </div>

                {/* Cover Fabric / Background Thumbnails */}
                <div className="space-y-2.5">
                  <span className="block text-xs font-medium text-ink-700">
                    Cover Fabric & Vintage Backgrounds
                  </span>
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                    {JOURNAL_COVER_MATERIALS.map((mat) => {
                      const active = journalCover.coverBgId === mat.id;
                      return (
                        <button
                          key={mat.id}
                          type="button"
                          onClick={() =>
                            updateJournalCover({
                              coverBgId: mat.id,
                              spineColor: mat.spineDefault,
                            })
                          }
                          className={cn(
                            'group overflow-hidden rounded-organic-sm border-2 p-1 text-left transition-all cursor-pointer bloom-focus',
                            active
                              ? 'border-sage-500 bg-sage-50/50 shadow-bloom-xs'
                              : 'border-border-subtle bg-canvas-card hover:border-sage-300'
                          )}
                        >
                          <div
                            style={{
                              backgroundColor: mat.bgColor,
                              backgroundImage: mat.imageUrl ? `url(${mat.imageUrl})` : undefined,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                            }}
                            className="h-14 w-full rounded-sm"
                          />
                          <p className="mt-1.5 truncate px-0.5 text-[10px] font-medium text-ink-800">
                            {mat.label}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Plaque Style, Font, Spine & Ribbon Color */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <span className="block text-xs font-medium text-ink-700">Title Frame Style</span>
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: 'parchment', label: 'Burnt Parchment' },
                          { id: 'vintage-card', label: 'Cream Bookplate' },
                          { id: 'gold-foil', label: 'Gold Foil' },
                          { id: 'minimal', label: 'Soft Veil' },
                          { id: 'none', label: 'No Plaque' },
                        ] as const
                      ).map((pl) => (
                        <button
                          key={pl.id}
                          type="button"
                          onClick={() => updateJournalCover({ plaqueStyle: pl.id })}
                          className={cn(
                            'rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                            journalCover.plaqueStyle === pl.id
                              ? 'bg-sage-500 text-white'
                              : 'bg-canvas-subtle text-ink-700 hover:bg-sage-100'
                          )}
                        >
                          {pl.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="block text-xs font-medium text-ink-700">
                      Typography, Spine & Ribbon
                    </span>
                    <div className="flex flex-wrap items-center gap-3">
                      <div className="flex gap-1 rounded-full bg-canvas-subtle p-1">
                        {(
                          [
                            { id: 'serif', label: 'Serif' },
                            { id: 'cursive', label: 'Cursive' },
                            { id: 'mono', label: 'Typewriter' },
                          ] as const
                        ).map((fn) => (
                          <button
                            key={fn.id}
                            type="button"
                            onClick={() => updateJournalCover({ fontStyle: fn.id })}
                            className={cn(
                              'rounded-full px-2.5 py-1 text-[11px] font-medium cursor-pointer',
                              journalCover.fontStyle === fn.id
                                ? 'bg-canvas-card text-ink-900 shadow-bloom-xs'
                                : 'text-ink-500'
                            )}
                          >
                            {fn.label}
                          </button>
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {SPINE_SWATCHES.map((sw) => (
                          <button
                            key={sw.hex}
                            type="button"
                            title={`Spine: ${sw.label}`}
                            onClick={() => updateJournalCover({ spineColor: sw.hex })}
                            style={{ backgroundColor: sw.hex }}
                            className={cn(
                              'h-6 w-6 rounded-full ring-offset-2 cursor-pointer',
                              journalCover.spineColor === sw.hex && 'ring-2 ring-sage-500'
                            )}
                          />
                        ))}
                      </div>

                      <div className="flex items-center gap-1.5 border-l border-border-subtle pl-2.5">
                        {RIBBON_SWATCHES.map((rw) => (
                          <button
                            key={rw.hex}
                            type="button"
                            title={`Bookmark: ${rw.label}`}
                            onClick={() => updateJournalCover({ ribbonColor: rw.hex })}
                            style={{ backgroundColor: rw.hex }}
                            className={cn(
                              'h-5 w-5 rounded-sm ring-offset-2 cursor-pointer',
                              journalCover.ribbonColor === rw.hex && 'ring-2 ring-sage-500'
                            )}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Cover Sticker & Character Picker */}
                <div className="space-y-3 border-t border-border-subtle pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-medium text-ink-800">
                      Tap Stickers, Quote Strips & Characters to Decorate Front Cover
                    </span>
                    <button
                      type="button"
                      onClick={() => customStickerInputRef.current?.click()}
                      className="inline-flex items-center gap-1 text-xs font-medium text-sage-600 hover:underline cursor-pointer"
                    >
                      <ImagePlus className="h-3.5 w-3.5" /> Add Custom Sticker
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'coquette', label: 'Coquette Vintage' },
                        { id: 'quotes', label: 'Quote Strips' },
                        { id: 'crimson', label: 'Crimson Memories' },
                        { id: 'frames', label: 'Parchment Quote Cards' },
                        { id: 'characters', label: 'Characters' },
                      ] as const
                    ).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setStickerTab(t.id)}
                        className={cn(
                          'rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                          stickerTab === t.id
                            ? 'bg-ink-900 text-canvas-card'
                            : 'bg-canvas-subtle text-ink-600 hover:text-ink-900'
                        )}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid max-h-56 grid-cols-4 gap-2.5 overflow-y-auto rounded-organic-md border border-border-subtle bg-canvas-subtle/50 p-3 sm:grid-cols-6">
                    {currentTabStickers.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        title={st.label}
                        onClick={() => handlePlaceStickerAsset(st)}
                        className="group flex flex-col items-center justify-center rounded-organic-sm border border-border-subtle/70 bg-canvas-card p-2 transition-all hover:scale-105 hover:border-sage-400 cursor-pointer"
                      >
                        <img
                          src={st.src}
                          alt={st.label}
                          className="h-12 w-full object-contain"
                        />
                        <span className="mt-1 w-full truncate text-center text-[9px] text-ink-500">
                          {st.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </OrganicCard>
            ) : null}
          </motion.div>
        ) : (
          /* =================================================================
             STATE 2: ILLUSTRATED OPEN TWO-PAGE BOOK SPREAD & WRITING STUDIO
             ================================================================= */
          <motion.div
            key="open-book-stage"
            initial={{ opacity: 0, scale: 0.96, rotateX: 4 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, scale: 0.97 }}
            transition={SPRING_TACTILE}
            className="space-y-5"
          >
            {/* Spacious Top Journal Writing Atelier Bar */}
            <OrganicCard className="p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Date & Page Flipper */}
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="surface"
                    disabled={entryIndex < 0 || entryIndex >= sortedEntries.length - 1}
                    aria-label="Turn to older journal page"
                    onClick={() => {
                      const older = sortedEntries[entryIndex + 1];
                      if (older) turnToEntry(older.id, -1);
                    }}
                  >
                    <ChevronLeft className="h-3.5 w-3.5" /> Older Page
                  </Button>

                  <div className="inline-flex items-center gap-2 rounded-full border border-border-subtle bg-canvas-subtle/80 px-3.5 py-1.5 text-xs text-ink-800">
                    <Calendar className="h-3.5 w-3.5 text-sage-600" />
                    <input
                      type="date"
                      aria-label="Journal entry date"
                      value={activeEntry?.dateISO ?? ''}
                      onChange={(e) => {
                        if (activeEntry && e.target.value) {
                          updateJournalEntry(activeEntry.id, { dateISO: e.target.value });
                        }
                      }}
                      className="bg-transparent font-medium text-ink-900 focus:outline-none"
                    />
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant="surface"
                    disabled={entryIndex <= 0}
                    aria-label="Turn to newer journal page"
                    onClick={() => {
                      const newer = sortedEntries[entryIndex - 1];
                      if (newer) turnToEntry(newer.id, 1);
                    }}
                  >
                    Newer Page <ChevronRight className="h-3.5 w-3.5" />
                  </Button>
                  <span className="hidden text-[11px] text-ink-500 lg:inline">
                    Swipe or drag a paper edge to turn a page
                  </span>
                </div>

                {/* Creative Page Tools */}
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={activeDrawer === 'paper' ? 'primary' : 'soft'}
                    onClick={() =>
                      setActiveDrawer(activeDrawer === 'paper' ? 'none' : 'paper')
                    }
                  >
                    <Palette className="h-3.5 w-3.5" /> Page Background
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant={activeDrawer === 'typography' ? 'primary' : 'soft'}
                    onClick={() =>
                      setActiveDrawer(activeDrawer === 'typography' ? 'none' : 'typography')
                    }
                  >
                    <Type className="h-3.5 w-3.5" /> Font & Ink
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant={activeDrawer === 'stickers' ? 'primary' : 'soft'}
                    onClick={() =>
                      setActiveDrawer(activeDrawer === 'stickers' ? 'none' : 'stickers')
                    }
                  >
                    <Sticker className="h-3.5 w-3.5" /> Stickers & Quote Cards
                  </Button>

                  {activeEntry && activeEntry.stickers.length > 0 ? (
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setStickersLocked(!stickersLocked);
                        setSelectedStickerId(null);
                      }}
                      title="Lock stickers so you can type underneath without moving them"
                    >
                      {stickersLocked ? (
                        <>
                          <Lock className="h-3.5 w-3.5 text-amber-500" /> Stickers Locked
                        </>
                      ) : (
                        <>
                          <Unlock className="h-3.5 w-3.5 text-sage-600" /> Move Stickers
                        </>
                      )}
                    </Button>
                  ) : null}
                </div>
              </div>

              {/* Expandable Tool Drawers */}
              {activeDrawer === 'paper' && activeEntry ? (
                <div className="border-t border-border-subtle pt-4">
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
                    {JOURNAL_PAGE_PAPERS.map((paper) => {
                      const selected = activeEntry.paperBgId === paper.id;
                      return (
                        <button
                          key={paper.id}
                          type="button"
                          onClick={() =>
                            updateJournalEntry(activeEntry.id, {
                              paperBgId: paper.id,
                              inkColor: paper.isDark ? '#FBF4E8' : '#2C221E',
                            })
                          }
                          className={cn(
                            'overflow-hidden rounded-organic-sm border-2 p-1.5 text-left transition-all cursor-pointer',
                            selected
                              ? 'border-sage-500 bg-sage-50/60 shadow-bloom-xs'
                              : 'border-border-subtle bg-canvas-card hover:border-sage-300'
                          )}
                        >
                          <div
                            style={{
                              backgroundColor: paper.bgColor,
                              backgroundImage: paper.imageUrl
                                ? `url(${paper.imageUrl})`
                                : undefined,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                            }}
                            className="h-14 w-full rounded-sm border border-black/5"
                          />
                          <p className="mt-1.5 truncate text-[11px] font-medium text-ink-900">
                            {paper.label}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {activeDrawer === 'typography' && activeEntry ? (
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-ink-600">Handwriting / Font:</span>
                    {(
                      [
                        { id: 'serif', label: 'Book Serif' },
                        { id: 'cursive', label: 'Romantic Script' },
                        { id: 'mono', label: 'Vintage Typewriter' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => updateJournalEntry(activeEntry.id, { fontStyle: f.id })}
                        className={cn(
                          'rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                          activeEntry.fontStyle === f.id
                            ? 'bg-sage-500 text-white'
                            : 'bg-canvas-subtle text-ink-700 hover:bg-sage-100'
                        )}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs font-medium text-ink-600">Fountain Ink:</span>
                    {INK_SWATCHES.map((ink) => (
                      <button
                        key={ink.hex}
                        type="button"
                        title={ink.label}
                        onClick={() => updateJournalEntry(activeEntry.id, { inkColor: ink.hex })}
                        style={{ backgroundColor: ink.hex }}
                        className={cn(
                          'h-7 w-7 rounded-full border border-border-strong ring-offset-2 cursor-pointer',
                          activeEntry.inkColor === ink.hex && 'ring-2 ring-sage-500'
                        )}
                      />
                    ))}
                  </div>
                </div>
              ) : null}

              {activeDrawer === 'stickers' && activeEntry ? (
                <div className="space-y-3 border-t border-border-subtle pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {(
                        [
                          { id: 'coquette', label: 'Coquette Vintage' },
                          { id: 'quotes', label: 'Quote Strips' },
                          { id: 'crimson', label: 'Crimson Memories' },
                          { id: 'frames', label: 'Parchment Quote Frames' },
                          { id: 'characters', label: 'Characters' },
                        ] as const
                      ).map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setStickerTab(t.id)}
                          className={cn(
                            'rounded-full px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                            stickerTab === t.id
                              ? 'bg-ink-900 text-canvas-card'
                              : 'bg-canvas-subtle text-ink-600 hover:text-ink-900'
                          )}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      variant="surface"
                      onClick={() => customStickerInputRef.current?.click()}
                    >
                      <ImagePlus className="h-3.5 w-3.5" /> Upload My Sticker / Photo
                    </Button>
                  </div>

                  <div className="grid max-h-52 grid-cols-4 gap-2.5 overflow-y-auto rounded-organic-md border border-border-subtle bg-canvas-subtle/45 p-3 sm:grid-cols-7 lg:grid-cols-9">
                    {currentTabStickers.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        title={`Add ${st.label} to page`}
                        onClick={() => handlePlaceStickerAsset(st)}
                        className="flex flex-col items-center justify-center rounded-organic-sm border border-border-subtle/70 bg-canvas-card p-2 transition-all hover:scale-105 hover:border-sage-400 cursor-pointer"
                      >
                        <img src={st.src} alt={st.label} className="h-11 w-full object-contain" />
                        <span className="mt-1 w-full truncate text-center text-[9px] text-ink-500">
                          {st.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </OrganicCard>

            {/* ===============================================================
               OPEN TWO-PAGE PHYSICAL HARDCOVER JOURNAL SPREAD
               =============================================================== */}
            {activeEntry ? (
              <div
                style={{ backgroundColor: journalCover.spineColor }}
                className="relative rounded-[28px] p-2.5 sm:p-4 shadow-[0_26px_60px_-16px_rgba(32,20,14,0.36)]"
              >
                {/* Silk Ribbon Bookmark Draped at Top Center Spine */}
                <div
                  aria-hidden="true"
                  style={{ backgroundColor: journalCover.ribbonColor }}
                  className="pointer-events-none absolute -top-2 left-1/2 z-30 hidden h-14 w-6 -translate-x-1/2 shadow-md lg:block [clip-path:polygon(0_0,100%_0,100%_100%,50%_78%,0_100%)]"
                />

                {/* Stacked Multi-Page Paper Block Wrapper */}
                <div className="relative overflow-hidden rounded-[20px] bg-[#ECE2D0] p-1 sm:p-1.5 shadow-inner">
                  <div className="relative grid grid-cols-1 lg:grid-cols-2 overflow-hidden rounded-[16px] bg-[#FCF8F1] shadow-md">
                    {/* Central Bookbinding Spine Crease Shadow (Desktop Two-Page Gutter) */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-1/2 z-20 hidden w-12 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/[0.11] to-transparent lg:block"
                    />

                    {/* ================= LEFT BOOK PAGE ================= */}
                    <div className="relative flex flex-col justify-between space-y-6 border-b border-[#E5D9C5] bg-[#FBF6ED] p-6 sm:p-8 lg:border-b-0 lg:border-r">
                      <div className="space-y-5">
                        {/* Date, Time & Mood Header */}
                        <div className="space-y-3 border-b border-[#E6DAC8] pb-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-[11px] uppercase tracking-wider text-[#8C6D53]">
                              {formatJournalDateHeading(activeEntry.dateISO)}
                            </span>
                            <span className="font-mono text-[11px] text-[#9C826B]">
                              {activeEntry.timeLabel}
                            </span>
                          </div>

                          <input
                            type="text"
                            value={activeEntry.title}
                            onChange={(e) =>
                              updateJournalEntry(activeEntry.id, { title: e.target.value })
                            }
                            placeholder="Title today’s chapter..."
                            style={getFontFamilyStyle(activeEntry.fontStyle)}
                            className="w-full bg-transparent text-2xl font-semibold text-[#2E211B] placeholder:text-[#A59281] focus:outline-none"
                          />

                          {/* Mood / Atmosphere Pills (Generous gap, zero sticking!) */}
                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {MOOD_TAGS.map((mTag) => {
                              const selected = activeEntry.moodTag === mTag;
                              return (
                                <button
                                  key={mTag}
                                  type="button"
                                  onClick={() =>
                                    updateJournalEntry(activeEntry.id, { moodTag: mTag })
                                  }
                                  className={cn(
                                    'rounded-full px-3 py-1 text-xs font-medium transition-all cursor-pointer',
                                    selected
                                      ? 'bg-[#6E3B3B] text-[#FFF9F2] shadow-sm'
                                      : 'bg-[#EFE6D8] text-[#634E3E] hover:bg-[#E5D8C5]'
                                  )}
                                >
                                  {mTag}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Dedicated Vintage Burnt-Edge Parchment Quote Canvas */}
                        <div className="space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5 text-xs font-medium text-[#6B5341]">
                              <Sparkles className="h-3.5 w-3.5 text-[#9C5248]" />
                              Quote & Keepsake Card
                            </span>

                            <select
                              aria-label="Choose burnt parchment quote frame"
                              value={activeEntry.quoteFrameSrc}
                              onChange={(e) =>
                                updateJournalEntry(activeEntry.id, {
                                  quoteFrameSrc: e.target.value,
                                })
                              }
                              className="rounded-full border border-[#DFD1BC] bg-[#F5EDE0] px-3 py-1 text-[11px] font-medium text-[#4D392C] focus:outline-none"
                            >
                              {BURNT_PARCHMENT_FRAMES.map((fr) => (
                                <option key={fr.id} value={fr.src}>
                                  {fr.label}
                                </option>
                              ))}
                              <option value="minimal">Simple Ink Quote Box</option>
                            </select>
                          </div>

                          {activeEntry.quoteFrameSrc !== 'minimal' ? (
                            <div className="relative mx-auto flex min-h-[195px] w-full max-w-[360px] items-center justify-center p-7">
                              <img
                                src={activeEntry.quoteFrameSrc}
                                alt="Vintage burnt parchment quote card"
                                className="pointer-events-none absolute inset-0 h-full w-full object-fill drop-shadow-sm"
                              />
                              <textarea
                                value={activeEntry.featuredQuote}
                                onChange={(e) =>
                                  updateJournalEntry(activeEntry.id, {
                                    featuredQuote: e.target.value,
                                  })
                                }
                                rows={4}
                                placeholder="Write a favorite quote, line, or affirmation on this vintage parchment..."
                                style={getFontFamilyStyle('cursive')}
                                className="relative z-10 w-full resize-none bg-transparent px-4 text-center text-sm leading-relaxed text-[#382315] placeholder:text-[#6E513C]/65 focus:outline-none"
                              />
                            </div>
                          ) : (
                            <div className="rounded-organic-md border border-[#DFD2BE] bg-[#F6EFE3] p-4">
                              <textarea
                                value={activeEntry.featuredQuote}
                                onChange={(e) =>
                                  updateJournalEntry(activeEntry.id, {
                                    featuredQuote: e.target.value,
                                  })
                                }
                                rows={3}
                                placeholder="“Write a line you want to remember from today...”"
                                style={getFontFamilyStyle('cursive')}
                                className="w-full resize-none bg-transparent text-sm leading-relaxed text-[#382315] placeholder:text-[#8A7562] focus:outline-none"
                              />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Saved Journal Pages Index */}
                      <div className="space-y-2.5 border-t border-[#E6DAC8] pt-4">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-[#8C6D53]">
                            Saved Journal Pages ({sortedEntries.length})
                          </span>
                          {sortedEntries.length > 1 ? (
                            <button
                              type="button"
                              onClick={() => {
                                const remaining = sortedEntries.filter(
                                  (e) => e.id !== activeEntry.id
                                );
                                deleteJournalEntry(activeEntry.id);
                                setActiveEntryId(remaining[0]?.id ?? null);
                                setSelectedStickerId(null);
                              }}
                              className="inline-flex items-center gap-1 text-[11px] text-[#9E4747] hover:underline cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" /> Remove Page
                            </button>
                          ) : null}
                        </div>

                        <div className="flex max-h-28 flex-wrap gap-2 overflow-y-auto pr-1">
                          {sortedEntries.map((ent, index) => {
                            const isCurr = ent.id === activeEntry.id;
                            return (
                              <button
                                key={ent.id}
                                type="button"
                                aria-label={`Turn to journal page ${ent.dateISO}${ent.title ? `: ${ent.title}` : ''}`}
                                onClick={() => turnToEntry(ent.id, index > entryIndex ? -1 : 1)}
                                className={cn(
                                  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs transition-all cursor-pointer',
                                  isCurr
                                    ? 'bg-[#3D2B22] font-medium text-[#FFF9F0]'
                                    : 'bg-[#EFE6D8] text-[#5E4A3C] hover:bg-[#E4D7C3]'
                                )}
                              >
                                <span>{ent.dateISO}</span>
                                {ent.title ? (
                                  <span className="max-w-[110px] truncate opacity-80">
                                    · {ent.title}
                                  </span>
                                ) : null}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* ================= RIGHT BOOK PAGE (WRITING + STICKERS) ================= */}
                    <div className="relative min-h-[520px] overflow-hidden touch-pan-y">
                      <JournalPageControlsContext.Provider
                        value={{
                          selectedStickerId,
                          setSelectedStickerId,
                          stickersLocked,
                          onPageSwipe: handlePageSwipe,
                        }}
                      >
                        <HTMLFlipBook
                          key={pageOrderVersion}
                          ref={pageFlipRef}
                          className="mx-auto w-full"
                          style={{
                            width: '100%',
                            maxWidth: 540,
                            height: 520,
                            margin: '0 auto',
                          }}
                          width={520}
                          height={520}
                          size="stretch"
                          minWidth={280}
                          maxWidth={540}
                          minHeight={420}
                          maxHeight={640}
                          drawShadow={!prefersReducedMotion}
                          flippingTime={prefersReducedMotion ? 1 : 850}
                          usePortrait
                          startPage={Math.max(entryIndex, 0)}
                          startZIndex={0}
                          autoSize={false}
                          maxShadowOpacity={prefersReducedMotion ? 0 : 0.28}
                          showCover={false}
                          mobileScrollSupport
                          clickEventForward
                          useMouseEvents
                          swipeDistance={35}
                          showPageCorners={!prefersReducedMotion}
                          disableFlipByClick={false}
                          renderOnlyPageLengthChange
                          onFlip={handlePageFlip}
                        >
                          {sortedEntries.map((entry) => (
                            <JournalWritingPage key={entry.id} entryId={entry.id} />
                          ))}
                        </HTMLFlipBook>
                      </JournalPageControlsContext.Provider>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
