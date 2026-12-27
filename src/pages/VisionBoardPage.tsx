import * as React from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Check,
  Compass,
  ImagePlus,
  Pin,
  Plus,
  Sparkles,
  Upload,
  Wallet,
  X,
} from 'lucide-react';
import { useBloomStore, type VisionPin } from '@/store/useBloomStore';
import { uploadPolaroidBlob } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { pageTransitionVariants, SPRING_MAGNETIC } from '@/lib/motion';
import { OrganicCard } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { NumberTicker } from '@/components/ui/NumberTicker';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Input, PebbleBadge, Textarea } from '@/components/ui/Inputs';

/**
 * Handcrafted Studio-Ghibli-warm SVG Artworks for Polaroids (100% crisp, zero external broken links)
 */
const PolaroidArtwork: React.FC<{ variant: VisionPin['artwork'] }> = ({ variant }) => {
  if (variant === 'conservatory') {
    return (
      <svg viewBox="0 0 240 170" className="h-36 w-full rounded-sm object-cover">
        <defs>
          <linearGradient id="art-sun" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FDF2DF" />
            <stop offset="100%" stopColor="#DFECE1" />
          </linearGradient>
        </defs>
        <rect width="240" height="170" fill="url(#art-sun)" />
        {/* Sunbeams */}
        <polygon points="180,0 240,0 140,170 70,170" fill="#FFF9EC" opacity="0.65" />
        {/* Arch window */}
        <path d="M 145 26 Q 185 26 185 66 L 185 125 L 145 125 Z" fill="#F9DEC9" opacity="0.7" />
        {/* Oak desk */}
        <rect x="28" y="122" width="150" height="10" rx="4" fill="#B88760" />
        <rect x="44" y="132" width="8" height="38" fill="#9E704D" />
        <rect x="154" y="132" width="8" height="38" fill="#9E704D" />
        {/* Monstera plant */}
        <rect x="52" y="98" width="24" height="24" rx="4" fill="#D97C5F" />
        <path d="M 64 98 Q 42 72 48 54 Q 68 62 64 98" fill="#4B7B58" />
        <path d="M 64 98 Q 88 68 84 48 Q 62 60 64 98" fill="#689B75" />
        {/* Steaming cup */}
        <rect x="112" y="108" width="18" height="14" rx="4" fill="#FAF6F0" stroke="#7C736B" strokeWidth="1.5" />
      </svg>
    );
  }

  if (variant === 'ceramics') {
    return (
      <svg viewBox="0 0 240 170" className="h-36 w-full rounded-sm object-cover">
        <rect width="240" height="170" fill="#F5EBE2" />
        <circle cx="175" cy="48" r="28" fill="#FADCD0" />
        {/* Stoneware Vessels */}
        <path d="M 55 135 Q 48 92 68 84 L 92 84 Q 112 92 105 135 Z" fill="#C9A992" />
        <path d="M 58 98 Q 80 108 102 96 L 100 84 L 60 84 Z" fill="#7D9D85" opacity="0.8" />
        <path d="M 122 135 Q 118 108 134 104 L 164 104 Q 180 108 176 135 Z" fill="#E0CBB9" />
        <ellipse cx="120" cy="138" rx="88" ry="7" fill="#D9C7B8" opacity="0.5" />
      </svg>
    );
  }

  if (variant === 'kyoto') {
    return (
      <svg viewBox="0 0 240 170" className="h-36 w-full rounded-sm object-cover">
        <rect width="240" height="170" fill="#E6F0EC" />
        <circle cx="70" cy="46" r="22" fill="#F6C97B" opacity="0.85" />
        {/* Distant hills */}
        <path d="M 0 118 Q 65 76 135 112 T 240 98 L 240 170 L 0 170 Z" fill="#89AE96" />
        <path d="M 0 135 Q 90 105 170 132 T 240 126 L 240 170 L 0 170 Z" fill="#547D62" />
        {/* Stepping stones */}
        <ellipse cx="105" cy="154" rx="14" ry="5" fill="#D8D2C9" />
        <ellipse cx="132" cy="144" rx="11" ry="4" fill="#D8D2C9" />
        {/* Maple canopy hint */}
        <circle cx="200" cy="36" r="34" fill="#E07A5F" opacity="0.78" />
        <circle cx="172" cy="24" r="24" fill="#EB9B78" opacity="0.75" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 240 170" className="h-36 w-full rounded-sm object-cover">
      <rect width="240" height="170" fill="#EFEAF6" />
      <path d="M 0 125 Q 80 95 160 120 T 240 110 L 240 170 L 0 170 Z" fill="#98B89F" />
      <circle cx="120" cy="64" r="26" fill="#F9DFA2" />
    </svg>
  );
};

const STICKY_BG: Record<VisionPin['tone'], string> = {
  amber: 'bg-amber-50 border-amber-400/40',
  sage: 'bg-sage-50 border-sage-300/60',
  peach: 'bg-peach-50 border-peach-300/60',
  sky: 'bg-sky-50 border-sky-400/40',
  lavender: 'bg-lavender-50 border-lavender-400/40',
};

const getPolaroidCropClass = (url: string) => {
  if (url.includes('avo-sunhat')) return 'object-bottom scale-105';
  if (url.includes('avo-soft-plaid')) return 'object-top scale-110';
  return 'object-center scale-110';
};

const CAPYBARA_ART_PRESETS: { label: string; url: string }[] = [
  { label: 'Capybara Waving Hi~ Frames', url: '/themes/capybara/capy-frames-hi.jpg' },
  { label: 'Stacked Yuzu Tangerine Capys', url: '/themes/capybara/capy-stack-tangerine.jpg' },
  { label: 'Golden Brown Capy Scrapbook', url: '/themes/capybara/capy-scrapbook-collage.jpg' },
  { label: 'Peeking Capybaras & Cocoa Stars', url: '/themes/capybara/capy-peeking-stars.jpg' },
  { label: 'Vanilla Plaid & Caramel Capys', url: '/themes/capybara/capy-cream-plaid.jpg' },
  { label: 'Latte Heart Gingham', url: '/themes/capybara/capy-heart-gingham.jpg' },
  { label: 'Cozy Camel Tartan', url: '/themes/capybara/capy-tartan-plaid.jpg' },
];

const AVOCADO_ART_PRESETS: { label: string; url: string }[] = [
  { label: 'Avocado Sunhat Paper', url: '/themes/avocado/avo-sunhat.jpg' },
  { label: 'Avocado Besties & Hearts', url: '/themes/avocado/avo-besties.jpg' },
  { label: 'Zen Sparkle Avocado', url: '/themes/avocado/avo-zen.jpg' },
  { label: 'Gingham Stickers & Butterflies', url: '/themes/avocado/avo-gingham-stickers.jpg' },
  { label: 'Cookie & Lily Picnic Plaid', url: '/themes/avocado/avo-picnic-plaid.jpg' },
  { label: 'Butterfly & Leaf Collage', url: '/themes/avocado/avo-butterfly-collage.jpg' },
  { label: 'Creamy Dancing Avocados', url: '/themes/avocado/avo-doodles.jpg' },
  { label: 'Mint Blossom Avocados', url: '/themes/avocado/avo-mint-pattern.jpg' },
  { label: 'Olive Plaid Avocados', url: '/themes/avocado/avo-soft-plaid.jpg' },
];

export const VisionBoardPage: React.FC = () => {
  const visionPins = useBloomStore((s) => s.visionPins);
  const updatePinPosition = useBloomStore((s) => s.updatePinPosition);
  const addVisionPin = useBloomStore((s) => s.addVisionPin);
  const removeVisionPin = useBloomStore((s) => s.removeVisionPin);
  const loadAvocadoVisionPack = useBloomStore((s) => s.loadAvocadoVisionPack);
  const loadCapybaraVisionPack = useBloomStore((s) => s.loadCapybaraVisionPack);
  const theme = useBloomStore((s) => s.theme);
  const setRoute = useBloomStore((s) => s.setRoute);
  const journalReflection = useBloomStore((s) => s.journalReflection);
  const setJournalReflection = useBloomStore((s) => s.setJournalReflection);
  const budgetPulse = useBloomStore((s) => s.budgetPulse);
  const cloudUserId = useBloomStore((s) => s.cloudUserId);
  const pushToast = useBloomStore((s) => s.pushToast);

  const boardRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLDivElement>(null);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [pinType, setPinType] = React.useState<VisionPin['type']>('polaroid');
  const [title, setTitle] = React.useState('');
  const [caption, setCaption] = React.useState('');
  const [tag, setTag] = React.useState('Dream');
  const [tone, setTone] = React.useState<VisionPin['tone']>('sage');
  const [artwork, setArtwork] = React.useState<VisionPin['artwork']>('conservatory');
  const [selectedImageUrl, setSelectedImageUrl] = React.useState<string>(
    '/themes/capybara/capy-frames-hi.jpg'
  );
  const [galleryTab, setGalleryTab] = React.useState<'custom' | 'capybara' | 'avocado' | 'scenes'>(
    'capybara'
  );
  const [customUploadedDataUrl, setCustomUploadedDataUrl] = React.useState<string>('');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Compress uploaded user photo on canvas and upload directly to Supabase Storage ('polaroids' bucket) when signed in!
  const handleCustomFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const cleanName = file.name.replace(/\.[^/.]+$/, '').slice(0, 32);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 960;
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
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressed = canvas.toDataURL('image/jpeg', 0.85);
          setCustomUploadedDataUrl(compressed);
          setSelectedImageUrl(compressed);
          setGalleryTab('custom');
          if (!title.trim()) {
            setTitle(cleanName);
          }

          if (cloudUserId) {
            canvas.toBlob(
              async (blob) => {
                if (!blob) return;
                const cdnUrl = await uploadPolaroidBlob(blob, cloudUserId, cleanName);
                if (cdnUrl) {
                  setCustomUploadedDataUrl(cdnUrl);
                  setSelectedImageUrl(cdnUrl);
                  pushToast({
                    title: 'Photo saved to your cloud gallery!',
                    subtitle: 'Ready to place into your dream atlas.',
                    tone: 'sage',
                  });
                }
              },
              'image/jpeg',
              0.86
            );
          }
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleCreatePin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const isRealImage =
      selectedImageUrl.startsWith('/themes/') ||
      selectedImageUrl.startsWith('data:image/') ||
      selectedImageUrl.startsWith('http');
    addVisionPin({
      type: pinType,
      title: title.trim(),
      caption: caption.trim() || 'Held gently in focus for this season.',
      tag: tag.trim() || 'Inspiration',
      tone,
      artwork: pinType === 'polaroid' && !isRealImage ? artwork : 'none',
      imageUrl: pinType === 'polaroid' && isRealImage ? selectedImageUrl : undefined,
    });
    setTitle('');
    setCaption('');
    setDialogOpen(false);
  };

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-sage-600">
            <Compass className="h-3.5 w-3.5" />
            <span>Your personal dream atlas</span>
          </div>
          <h1 className="mt-1 font-serif text-3xl font-medium text-ink-900 sm:text-4xl">
            A Map of Your Becoming
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Pin the places, feelings, and little futures you want to find your way toward.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {theme === 'capybara' ? (
            <Button variant="soft" size="sm" onClick={loadCapybaraVisionPack}>
              <Sparkles className="h-3.5 w-3.5 text-sage-600" /> Find Capybara Stars
            </Button>
          ) : (
            <Button variant="soft" size="sm" onClick={loadAvocadoVisionPack}>
              <Sparkles className="h-3.5 w-3.5 text-sage-600" /> Find Avocado Stars
            </Button>
          )}
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="h-4 w-4" /> Pin a Wish
          </Button>
        </div>
      </div>

      {/* Constellation atlas (desktop free-canvas + mobile wish trail) */}
      <div
        ref={boardRef}
        className="dream-atlas relative min-h-[440px] w-full overflow-hidden rounded-organic-xl border border-white/10 p-5 shadow-[0_28px_80px_-35px_rgba(9,18,28,0.72)] sm:p-7 md:min-h-[590px]"
      >
        <div className="relative z-20 mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.2em] text-[#E9D6A8]">
            <Sparkles className="h-3.5 w-3.5 text-[#F3D58B]" />
            <span>Night sky, made yours</span>
            <span className="text-white/35">·</span>
            <span>{visionPins.length} {visionPins.length === 1 ? 'star' : 'stars'} gathered</span>
          </div>
          {visionPins.length > 0 ? (
            <span className="hidden items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.15em] text-white/50 md:inline-flex">
              <Pin className="h-3 w-3" /> Drag to rearrange your sky
            </span>
          ) : null}
        </div>

        {visionPins.length === 0 ? (
          <div className="relative z-10 flex min-h-[350px] flex-col items-center justify-center px-4 pb-8 text-center">
            <div className="atlas-empty-orbit relative mb-5 flex h-28 w-28 items-center justify-center rounded-full">
              <div className="absolute inset-2 rounded-full border border-[#E9D6A8]/20" />
              <div className="absolute inset-6 rounded-full border border-dashed border-[#E9D6A8]/25" />
              <Sparkles aria-hidden="true" className="h-9 w-9 text-[#F4D991]" />
            </div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#E9D6A8]/75">
              Your first star is waiting
            </p>
            <h2 className="mt-2 font-serif text-2xl text-[#FFF7E8]">
              What future keeps calling you?
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-[#D5DFE4]/70">
              Pin a picture, a small hope, or a feeling you want more of. We’ll give it a place in
              your sky.
            </p>
            <Button
              variant="soft"
              size="sm"
              onClick={() => setDialogOpen(true)}
              className="mt-5 border border-[#F2D99C]/35 bg-[#F2D99C]/10 text-[#FFF3D7] hover:bg-[#F2D99C]/20"
            >
              <Plus className="h-4 w-4" /> Place your first star
            </Button>
          </div>
        ) : null}

        {/* Mobile wish trail */}
        <div className={cn('grid grid-cols-1 gap-4 sm:grid-cols-2 md:hidden', visionPins.length === 0 && 'hidden')}>
          {visionPins.map((pin) => (
            <div
              key={pin.id}
              className={cn(
                'relative rounded-organic-md border p-3.5 shadow-[0_12px_34px_-18px_rgba(5,15,25,0.8)]',
                pin.type === 'polaroid'
                  ? 'border-white/30 bg-[#FFF9ED]'
                  : STICKY_BG[pin.tone]
              )}
            >
              {pin.type === 'polaroid' ? (
                pin.imageUrl ? (
                  <div className="overflow-hidden rounded-sm">
                    <img
                      src={pin.imageUrl}
                      alt={pin.title}
                      className={cn(
                        'h-40 w-full rounded-sm object-cover',
                        getPolaroidCropClass(pin.imageUrl)
                      )}
                    />
                  </div>
                ) : (
                  <PolaroidArtwork variant={pin.artwork} />
                )
              ) : null}
              <div className="mt-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-sage-700">
                    <Sparkles className="h-3 w-3" /> {pin.tag}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeVisionPin(pin.id)}
                    aria-label={`Unpin ${pin.title}`}
                    className="rounded-full p-1 text-ink-400 hover:bg-black/5 hover:text-peach-600 bloom-focus"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <h3 className="font-serif text-base font-medium text-ink-900">{pin.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-500">{pin.caption}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop star map */}
        <div
          ref={canvasRef}
          className={cn('relative hidden h-[530px] w-full md:block', visionPins.length === 0 && 'invisible')}
        >
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient id="atlas-thread" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#E9D6A8" stopOpacity="0.12" />
                <stop offset="55%" stopColor="#E9D6A8" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#A8D6D0" stopOpacity="0.18" />
              </linearGradient>
            </defs>
            {visionPins.map((pin) => (
              <line
                key={pin.id}
                x1="50%"
                y1="52%"
                x2={pin.x + 128}
                y2={pin.y + (pin.type === 'polaroid' ? 112 : 62)}
                stroke="url(#atlas-thread)"
                strokeDasharray="2 7"
                strokeLinecap="round"
                strokeWidth="1.5"
              />
            ))}
          </svg>

          <div aria-hidden="true" className="atlas-north-star absolute left-1/2 top-[52%]">
            <span className="absolute -top-6 left-1/2 -translate-x-1/2 font-mono text-[9px] uppercase tracking-[0.2em] text-[#F1DDAA]/50">
              North star
            </span>
            <span className="atlas-north-star__core flex h-11 w-11 items-center justify-center rounded-full border border-[#F3D895]/50 bg-[#EFCF81]/10 text-[#F8E3AF]">
              <Compass className="h-5 w-5" />
            </span>
          </div>

          {visionPins.map((pin) => (
            <motion.div
              key={pin.id}
              drag
              dragConstraints={canvasRef}
              dragMomentum={false}
              initial={{ opacity: 0, scale: 0.88, rotate: pin.rotation }}
              animate={{
                opacity: 1,
                scale: 1,
                rotate: pin.rotation,
                x: pin.x,
                y: pin.y,
              }}
              whileHover={{ scale: 1.02, zIndex: 25 }}
              whileDrag={{
                scale: 1.06,
                rotate: 0,
                zIndex: 40,
                cursor: 'grabbing',
              }}
              transition={SPRING_MAGNETIC}
              onDragEnd={(_, info) => {
                updatePinPosition(pin.id, pin.x + info.offset.x, pin.y + info.offset.y);
              }}
              className={cn(
                'group absolute left-0 top-0 z-10 w-64 select-none cursor-grab',
                pin.type === 'polaroid'
                  ? 'rounded-organic-sm border border-white/40 bg-[#FFF9ED] p-3 pb-4 shadow-[0_18px_42px_-22px_rgba(4,12,20,0.9)]'
                  : cn(
                      'rounded-organic-md border p-4 shadow-[0_18px_42px_-22px_rgba(4,12,20,0.9)]',
                      STICKY_BG[pin.tone]
                    )
              )}
            >
              {/* A tiny brass star marks each pinned wish */}
              <div
                aria-hidden="true"
                className="mx-auto -mt-5 mb-2 flex h-5 w-5 items-center justify-center rounded-full border border-[#FFE6AA]/80 bg-[#E8BD68] text-[#392E29] shadow-[0_0_18px_rgba(242,213,143,0.5)]"
              >
                <Sparkles className="h-3 w-3" />
              </div>

              <button
                type="button"
                onClick={() => removeVisionPin(pin.id)}
                aria-label={`Unpin ${pin.title}`}
                className="absolute right-2 top-2 rounded-full bg-canvas-card/90 p-1 text-ink-500 opacity-70 transition-opacity hover:text-peach-600 focus:opacity-100 group-hover:opacity-100 cursor-pointer bloom-focus"
              >
                <X className="h-3.5 w-3.5" />
              </button>

              {pin.type === 'polaroid' ? (
                <div className="overflow-hidden rounded-sm border border-border-subtle/50 bg-canvas-subtle">
                  {pin.imageUrl ? (
                    <img
                      src={pin.imageUrl}
                      alt={pin.title}
                      draggable={false}
                      className={cn(
                        'h-40 w-full object-cover pointer-events-none',
                        getPolaroidCropClass(pin.imageUrl)
                      )}
                    />
                  ) : (
                    <PolaroidArtwork variant={pin.artwork} />
                  )}
                </div>
              ) : null}

              <div className={cn(pin.type === 'polaroid' ? 'mt-3' : 'mt-1')}>
                <span className="font-mono text-[10px] uppercase tracking-wider text-sage-600">
                  {pin.tag}
                </span>
                <h3 className="mt-0.5 font-serif text-base font-medium text-ink-900">
                  {pin.title}
                </h3>
                <p className="mt-1 text-xs text-ink-700 leading-relaxed">{pin.caption}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Connected Life Reflection & Mindful Budget Pulse (Understood by Bloomday AI Companion) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <OrganicCard className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-sage-600" />
              <h2 className="font-serif text-lg font-medium text-ink-900">
                Quiet Journal Reflection
              </h2>
            </div>
            <span className="text-xs text-ink-400">Auto-saved locally</span>
          </div>
          <Textarea
            value={journalReflection}
            onChange={(e) => setJournalReflection(e.target.value)}
            aria-label="Daily journal reflection"
            placeholder="What made you smile today? What can you release?"
            className="min-h-[88px]"
          />
        </OrganicCard>

        <OrganicCard className="lg:col-span-5 flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-amber-500" />
              <h2 className="font-serif text-lg font-medium text-ink-900">
                Mindful Abundance Pulse
              </h2>
            </div>
            <PebbleBadge tone="sage">Calm Pace</PebbleBadge>
          </div>

          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <span className="font-serif text-2xl font-semibold text-ink-900">
                <NumberTicker value={budgetPulse.spentSoFar} prefix="₹" className="font-serif" />
              </span>
              <span className="text-xs text-ink-500">
                of ₹{budgetPulse.monthlyGentleCap.toLocaleString('en-IN')} monthly rhythm
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-canvas-subtle">
              <div
                className="h-full rounded-full bg-sage-500"
                style={{
                  width: `${Math.min(
                    100,
                    (budgetPulse.spentSoFar / budgetPulse.monthlyGentleCap) * 100
                  )}%`,
                }}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-xs text-ink-500">
              <Sparkles className="h-3.5 w-3.5 text-amber-500 shrink-0" />
              {budgetPulse.joyAllocation}
            </p>
            <button
              type="button"
              onClick={() => setRoute('money')}
              className="text-xs font-medium text-sage-600 hover:underline shrink-0 cursor-pointer"
            >
              Money →
            </button>
          </div>
        </OrganicCard>
      </div>

      {/* Add a star to the atlas */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-xl max-h-[88vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add a star to your atlas</DialogTitle>
            <DialogDescription>
              Choose a picture, keep a small wish, or save a line you want your future self to find.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreatePin} className="space-y-4">
            <div className="flex gap-2">
              {(['polaroid', 'sticky', 'quote'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setPinType(t)}
                  className={cn(
                    'flex-1 rounded-full border py-2 text-xs font-medium capitalize transition-colors cursor-pointer bloom-focus',
                    pinType === t
                      ? 'border-sage-500 bg-sage-500 text-white'
                      : 'border-border-subtle bg-canvas-subtle text-ink-700'
                  )}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* VISUAL POLAROID PICTURE GALLERY & CUSTOM PHOTO UPLOADER */}
            {pinType === 'polaroid' ? (
              <div className="space-y-3 rounded-organic-md border border-border-subtle bg-canvas-subtle/45 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink-900">
                    Choose Picture or Upload Yours
                  </span>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleCustomFileUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="soft"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-8 text-xs"
                  >
                    <Upload className="h-3.5 w-3.5 text-sage-600" /> Upload My Custom Picture
                  </Button>
                </div>

                {/* Collection Tabs */}
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'capybara', label: 'Capybara Pics' },
                      { id: 'avocado', label: 'Avocado Pics' },
                      { id: 'scenes', label: 'Illustrated Scenes' },
                      ...(customUploadedDataUrl
                        ? [{ id: 'custom' as const, label: 'My Uploaded Photo' }]
                        : []),
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setGalleryTab(tab.id)}
                      className={cn(
                        'rounded-full px-3 py-1 text-[11px] font-medium transition-colors cursor-pointer',
                        galleryTab === tab.id
                          ? 'bg-ink-900 text-canvas-card'
                          : 'bg-canvas-card text-ink-600 hover:text-ink-900'
                      )}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Visual Clickable Image Thumbnails! */}
                {galleryTab === 'custom' && customUploadedDataUrl ? (
                  <div className="flex flex-col items-center gap-2">
                    <div className="relative w-52 overflow-hidden rounded-organic-sm border-2 border-sage-500 bg-canvas-card p-2 shadow-bloom-sm">
                      <img
                        src={customUploadedDataUrl}
                        alt="Your custom upload preview"
                        className="h-36 w-full rounded-sm object-cover"
                      />
                      <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-sage-500 text-white shadow">
                        <Check className="h-3.5 w-3.5 stroke-[2.8]" />
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs font-medium text-sage-600 hover:underline cursor-pointer"
                    >
                      Choose a different photo from device
                    </button>
                  </div>
                ) : galleryTab === 'scenes' ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {(
                      [
                        { id: 'conservatory', label: 'Conservatory' },
                        { id: 'ceramics', label: 'Ceramics' },
                        { id: 'kyoto', label: 'Kyoto Garden' },
                        { id: 'meadow', label: 'Golden Meadow' },
                      ] as const
                    ).map((sc) => {
                      const active = selectedImageUrl === sc.id;
                      return (
                        <button
                          key={sc.id}
                          type="button"
                          onClick={() => {
                            setSelectedImageUrl(sc.id);
                            setArtwork(sc.id);
                          }}
                          className={cn(
                            'group relative overflow-hidden rounded-organic-sm border-2 bg-canvas-card p-1.5 text-left transition-all cursor-pointer bloom-focus',
                            active
                              ? 'border-sage-500 shadow-bloom-xs'
                              : 'border-border-subtle hover:border-sage-300'
                          )}
                        >
                          <div className="h-20 w-full overflow-hidden rounded-sm">
                            <PolaroidArtwork variant={sc.id} />
                          </div>
                          <p className="mt-1 truncate text-[10px] font-medium text-ink-800">
                            {sc.label}
                          </p>
                          {active ? (
                            <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-sage-500 text-white">
                              <Check className="h-3 w-3 stroke-[2.8]" />
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5 max-h-52 overflow-y-auto pr-1">
                    {(galleryTab === 'capybara' ? CAPYBARA_ART_PRESETS : AVOCADO_ART_PRESETS).map(
                      (pic) => {
                        const active = selectedImageUrl === pic.url;
                        return (
                          <button
                            key={pic.url}
                            type="button"
                            onClick={() => setSelectedImageUrl(pic.url)}
                            className={cn(
                              'group relative overflow-hidden rounded-organic-sm border-2 bg-canvas-card p-1 text-left transition-all cursor-pointer bloom-focus',
                              active
                                ? 'border-sage-500 shadow-bloom-xs'
                                : 'border-border-subtle hover:border-sage-300'
                            )}
                          >
                            <div className="h-20 w-full overflow-hidden rounded-sm">
                              <img
                                src={pic.url}
                                alt={pic.label}
                                className={cn(
                                  'h-full w-full object-cover transition-transform duration-300 group-hover:scale-110',
                                  getPolaroidCropClass(pic.url)
                                )}
                              />
                            </div>
                            <p className="mt-1 truncate px-0.5 text-[10px] font-medium text-ink-700">
                              {pic.label}
                            </p>
                            {active ? (
                              <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-sage-500 text-white shadow">
                                <Check className="h-3 w-3 stroke-[2.8]" />
                              </span>
                            ) : null}
                          </button>
                        );
                      }
                    )}

                    {/* Quick Upload Tile Right Inside the Grid */}
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex flex-col items-center justify-center gap-1 rounded-organic-sm border-2 border-dashed border-border-strong/75 bg-canvas-card/60 p-2 text-center text-ink-500 hover:border-sage-500 hover:text-sage-700 cursor-pointer min-h-[100px]"
                    >
                      <ImagePlus className="h-5 w-5" />
                      <span className="text-[10px] font-medium">Add Your Photo</span>
                    </button>
                  </div>
                )}
              </div>
            ) : null}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="vp-title" className="block text-xs font-medium text-ink-700 mb-1.5">
                  Title
                </label>
                <Input
                  id="vp-title"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Slow Sunday Morning"
                />
              </div>
              <div>
                <label htmlFor="vp-tag" className="block text-xs font-medium text-ink-700 mb-1.5">
                  Label
                </label>
                <Input
                  id="vp-tag"
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                  placeholder="Sanctuary"
                />
              </div>
            </div>

            <div>
              <label htmlFor="vp-cap" className="block text-xs font-medium text-ink-700 mb-1.5">
                Caption or Quote
              </label>
              <Textarea
                id="vp-cap"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Describe the feeling, texture, or intention..."
                className="min-h-[72px]"
              />
            </div>

            {pinType !== 'polaroid' ? (
              <div>
                <label htmlFor="vp-tone" className="block text-xs font-medium text-ink-700 mb-1.5">
                  Paper Tint
                </label>
                <select
                  id="vp-tone"
                  value={tone}
                  onChange={(e) => setTone(e.target.value as VisionPin['tone'])}
                  className="h-11 w-full rounded-organic-md border border-border-subtle bg-canvas-subtle/60 px-3 text-sm text-ink-900"
                >
                  <option value="amber">Honey Sun</option>
                  <option value="sage">Botanical Sage</option>
                  <option value="peach">Warm Apricot</option>
                  <option value="lavender">Pressed Wisteria</option>
                  <option value="sky">River Mist</option>
                </select>
              </div>
            ) : null}

            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="ghost" onClick={() => setDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Place in my sky</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
};
