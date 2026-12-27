import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookMarked,
  BookOpen,
  Check,
  CheckCircle2,
  Feather,
  Pencil,
  Plus,
  Quote,
  RotateCcw,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import {
  useBloomStore,
  type BookSpineColor,
  type LibraryBook,
} from '@/store/useBloomStore';
import { cn } from '@/lib/utils';
import { pageTransitionVariants, SPRING_TACTILE } from '@/lib/motion';
import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Input, PebbleBadge, Textarea } from '@/components/ui/Inputs';

const SPINE_PALETTES: Record<
  BookSpineColor,
  { label: string; bg: string; band: string; text: string; swatch: string }
> = {
  forest: {
    label: 'Forest Cloth',
    bg: 'from-[#2F5233] via-[#3B6440] to-[#244027]',
    band: 'border-[#E6C77B]/65',
    text: 'text-[#FAF5E8]',
    swatch: '#3B6440',
  },
  terracotta: {
    label: 'Terracotta Linen',
    bg: 'from-[#A64B35] via-[#BD5B43] to-[#873B29]',
    band: 'border-[#F8DFB0]/65',
    text: 'text-[#FFF7F0]',
    swatch: '#BD5B43',
  },
  navy: {
    label: 'Midnight Ink',
    bg: 'from-[#253B59] via-[#304C70] to-[#1C2D45]',
    band: 'border-[#E5C687]/65',
    text: 'text-[#F4F7FC]',
    swatch: '#304C70',
  },
  ochre: {
    label: 'Honey Ochre',
    bg: 'from-[#A67428] via-[#C28A34] to-[#8A5E1D]',
    band: 'border-[#FFF1C9]/70',
    text: 'text-[#FFFDF5]',
    swatch: '#C28A34',
  },
  plum: {
    label: 'Pressed Plum',
    bg: 'from-[#5B3758] via-[#70466D] to-[#462944]',
    band: 'border-[#F0D1A8]/60',
    text: 'text-[#FCF5FB]',
    swatch: '#70466D',
  },
  espresso: {
    label: 'Walnut Leather',
    bg: 'from-[#4A3228] via-[#5E4135] to-[#38251D]',
    band: 'border-[#E8C684]/65',
    text: 'text-[#FAF3EB]',
    swatch: '#5E4135',
  },
  sage: {
    label: 'Olive Vellum',
    bg: 'from-[#547254] via-[#678A67] to-[#435C43]',
    band: 'border-[#F5E8C0]/65',
    text: 'text-[#F9FCF6]',
    swatch: '#678A67',
  },
  rose: {
    label: 'Dusty Rose',
    bg: 'from-[#9E5863] via-[#B56975] to-[#824650]',
    band: 'border-[#FCE8CC]/65',
    text: 'text-[#FFF7F8]',
    swatch: '#B56975',
  },
};

/**
 * Tactile Hardcover Book Standing Upright on the Brown Wooden Shelf
 */
const BookOnWoodenShelf: React.FC<{
  book: LibraryBook;
  onSelect: (book: LibraryBook) => void;
}> = ({ book, onSelect }) => {
  const palette = SPINE_PALETTES[book.spineColor] ?? SPINE_PALETTES.forest;
  const pct = Math.min(100, Math.round((book.currentPage / Math.max(1, book.totalPages)) * 100));

  // Subtle organic height & thickness variation based on page count
  const widthPx = Math.min(76, Math.max(52, 46 + Math.round(book.totalPages / 18)));
  const heightPx = Math.min(224, Math.max(182, 178 + ((book.title.length * 7) % 38)));

  return (
    <motion.button
      type="button"
      layoutId={`book-spine-${book.id}`}
      whileHover={{ y: -12, scale: 1.04, rotateZ: -1.5 }}
      whileTap={{ scale: 0.97 }}
      transition={SPRING_TACTILE}
      onClick={() => onSelect(book)}
      style={{ width: widthPx, height: heightPx }}
      aria-label={`${book.title} by ${book.author}, ${book.currentPage} of ${book.totalPages} pages`}
      title={`${book.title} — ${book.author} (${book.currentPage}/${book.totalPages} pages)`}
      className={cn(
        'group relative flex shrink-0 flex-col items-center justify-between rounded-t-[6px] rounded-b-[3px] bg-gradient-to-r px-1.5 py-3 cursor-pointer select-none bloom-focus',
        palette.bg,
        palette.text
      )}
    >
      {/* Top Cream Paper Block Edge Hint */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[3px] left-[3px] right-[3px] h-[3px] rounded-t-sm bg-[#F5ECD8] opacity-90"
      />

      {/* Realistic Cylindrical Spine Highlight & Crease Shadow */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-t-[6px] rounded-b-[3px] shadow-[inset_5px_0_8px_rgba(255,255,255,0.22),inset_-6px_0_10px_rgba(0,0,0,0.32),3px_6px_12px_rgba(20,10,4,0.45)]"
      />

      {/* Bookmark Ribbon / Gold Finished Star at Top */}
      <div className="relative z-10 w-full flex flex-col items-center">
        <div className={cn('w-full border-t border-b py-0.5 flex justify-center', palette.band)}>
          {book.finished ? (
            <Star className="h-3 w-3 fill-[#F6D365] text-[#F6D365]" />
          ) : (
            <span className="font-mono text-[9px] tracking-tighter opacity-90">{pct}%</span>
          )}
        </div>
      </div>

      {/* Vertical Book Title & Author on Spine */}
      <div
        className="relative z-10 flex-1 flex items-center justify-center overflow-hidden py-1.5"
        style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
      >
        <span className="font-serif text-xs font-semibold tracking-wide line-clamp-1 max-h-[126px]">
          {book.title}
        </span>
      </div>

      {/* Bottom Foil Band & Quote Count Hint */}
      <div className="relative z-10 w-full flex flex-col items-center gap-1">
        {book.quotes.length > 0 ? (
          <span
            title={`${book.quotes.length} saved quotes`}
            className="inline-flex items-center gap-0.5 rounded-full bg-black/25 px-1.5 py-0.5 font-mono text-[9px]"
          >
            <Quote className="h-2 w-2" />
            {book.quotes.length}
          </span>
        ) : null}
        <div className={cn('w-full border-t', palette.band)} />
      </div>
    </motion.button>
  );
};

/**
 * Handcrafted Rich Brown Wooden Bookshelf Case
 */
const WoodenShelfSection: React.FC<{
  title: string;
  subtitle: string;
  badgeText: string;
  books: LibraryBook[];
  onSelectBook: (book: LibraryBook) => void;
  onAddClick: () => void;
  emptyPrompt: string;
}> = ({ title, subtitle, badgeText, books, onSelectBook, onAddClick, emptyPrompt }) => {
  return (
    <section className="space-y-2.5">
      <div className="flex flex-wrap items-end justify-between gap-2 px-1">
        <div>
          <h2 className="font-serif text-xl font-medium text-ink-900">{title}</h2>
          <p className="text-xs text-ink-500">{subtitle}</p>
        </div>
        <PebbleBadge tone="amber">{badgeText}</PebbleBadge>
      </div>

      {/* Rich Walnut Brown Wooden Bookcase Frame */}
      <div className="overflow-hidden rounded-organic-lg border-[3px] border-[#6A4227] bg-[#4A2E1B] shadow-[0_18px_38px_-12px_rgba(52,30,16,0.38)]">
        {/* Top Wooden Crown Trim */}
        <div className="h-3 w-full bg-gradient-to-b from-[#8F5D38] to-[#6B4326] border-b border-[#3A2213]" />

        {/* Recessed Dark Walnut Alcove Where Books Stand */}
        <div className="relative min-h-[246px] border-x-[10px] border-[#754B2E] bg-gradient-to-b from-[#3D2516] via-[#4D301D] to-[#3B2314] px-5 pt-7 pb-0 flex items-end overflow-x-auto">
          {/* Warm Library Lamp Ambient Top Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#F9D89C]/12 to-transparent"
          />

          <div className="relative z-10 flex items-end gap-2.5 min-w-full pb-[1px]">
            {books.length > 0 ? (
              books.map((book) => (
                <BookOnWoodenShelf key={book.id} book={book} onSelect={onSelectBook} />
              ))
            ) : (
              <div className="flex w-full flex-col items-center justify-center py-10 text-center text-[#EADBC8]/80">
                <BookOpen className="h-6 w-6 mb-2 opacity-75" />
                <p className="font-serif text-sm">{emptyPrompt}</p>
              </div>
            )}

            {/* Ghost "+ Add Book" Slot Resting Gently on the Shelf */}
            <button
              type="button"
              onClick={onAddClick}
              aria-label={`Add a book to ${title}`}
              className="mb-1 ml-2 flex h-[172px] w-[54px] shrink-0 flex-col items-center justify-center gap-1.5 rounded-t-md border border-dashed border-[#C9A27E]/45 bg-[#5E3C26]/45 text-[#EAD8C3]/80 transition-all hover:border-[#F5D7B0] hover:bg-[#6E472D]/70 hover:text-white cursor-pointer bloom-focus"
            >
              <Plus className="h-4 w-4" />
              <span
                className="font-mono text-[10px] uppercase tracking-wider"
                style={{ writingMode: 'vertical-rl' }}
              >
                Add Book
              </span>
            </button>
          </div>
        </div>

        {/* Thick 3D Bevelled Brown Walnut Wooden Shelf Plank */}
        <div className="relative h-7 w-full bg-gradient-to-b from-[#A36E47] via-[#845534] to-[#5E3A20] shadow-[inset_0_2px_0_rgba(255,232,205,0.35),0_-4px_10px_rgba(0,0,0,0.35)] flex items-center justify-center">
          {/* Brass Shelf Plaque */}
          <span className="rounded-sm border border-[#E6C587]/50 bg-gradient-to-r from-[#C89D54] via-[#DFB970] to-[#C89D54] px-3 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-widest text-[#38220F] shadow-sm">
            {title}
          </span>
        </div>
      </div>
    </section>
  );
};

export const LibraryPage: React.FC = () => {
  const books = useBloomStore((s) => s.books);
  const addBook = useBloomStore((s) => s.addBook);
  const updateBook = useBloomStore((s) => s.updateBook);
  const deleteBook = useBloomStore((s) => s.deleteBook);
  const addBookQuote = useBloomStore((s) => s.addBookQuote);
  const updateBookQuote = useBloomStore((s) => s.updateBookQuote);
  const deleteBookQuote = useBloomStore((s) => s.deleteBookQuote);

  const [selectedBookId, setSelectedBookId] = React.useState<string | null>(null);
  const [addModalOpen, setAddModalOpen] = React.useState(false);
  const [defaultAddFinished, setDefaultAddFinished] = React.useState(false);

  // Add Book Form state
  const [newTitle, setNewTitle] = React.useState('');
  const [newAuthor, setNewAuthor] = React.useState('');
  const [newTotalPages, setNewTotalPages] = React.useState(280);
  const [newCurrentPage, setNewCurrentPage] = React.useState(0);
  const [newSpineColor, setNewSpineColor] = React.useState<BookSpineColor>('forest');
  const [newInitialQuote, setNewInitialQuote] = React.useState('');

  // Inside Selected Book Editor state
  const selectedBook = books.find((b) => b.id === selectedBookId) ?? null;
  const [editTitle, setEditTitle] = React.useState('');
  const [editAuthor, setEditAuthor] = React.useState('');
  const [editTotalPages, setEditTotalPages] = React.useState(100);
  const [editCurrentPage, setEditCurrentPage] = React.useState(0);
  const [editSpineColor, setEditSpineColor] = React.useState<BookSpineColor>('forest');

  // Quote Composer & Inline Quote Edit state
  const [quoteText, setQuoteText] = React.useState('');
  const [quotePage, setQuotePage] = React.useState('');
  const [editingQuoteId, setEditingQuoteId] = React.useState<string | null>(null);
  const [editingQuoteText, setEditingQuoteText] = React.useState('');
  const [editingQuotePage, setEditingQuotePage] = React.useState('');

  const unfinishedBooks = books.filter((b) => !b.finished);
  const finishedBooks = books.filter((b) => b.finished);
  const totalSavedQuotes = books.reduce((sum, b) => sum + b.quotes.length, 0);

  const handleOpenBook = (book: LibraryBook) => {
    setSelectedBookId(book.id);
    setEditTitle(book.title);
    setEditAuthor(book.author);
    setEditTotalPages(book.totalPages);
    setEditCurrentPage(book.currentPage);
    setEditSpineColor(book.spineColor);
    setEditingQuoteId(null);
    setQuoteText('');
    setQuotePage('');
  };

  const handleSaveBookDetails = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBook || !editTitle.trim()) return;
    updateBook(selectedBook.id, {
      title: editTitle.trim(),
      author: editAuthor.trim() || 'Unknown Author',
      totalPages: Math.max(1, Number(editTotalPages) || 1),
      currentPage: Math.max(0, Number(editCurrentPage) || 0),
      spineColor: editSpineColor,
    });
  };

  const handleAddQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBook || !quoteText.trim()) return;
    addBookQuote(selectedBook.id, {
      text: quoteText.trim(),
      page: quotePage ? Number(quotePage) : undefined,
    });
    setQuoteText('');
    setQuotePage('');
  };

  const handleCreateBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addBook({
      title: newTitle.trim(),
      author: newAuthor.trim() || 'Unknown Author',
      totalPages: Math.max(1, Number(newTotalPages) || 200),
      currentPage: defaultAddFinished ? Number(newTotalPages) || 200 : Number(newCurrentPage) || 0,
      finished: defaultAddFinished,
      spineColor: newSpineColor,
      initialQuote: newInitialQuote.trim() || undefined,
    });
    setNewTitle('');
    setNewAuthor('');
    setNewTotalPages(280);
    setNewCurrentPage(0);
    setNewInitialQuote('');
    setAddModalOpen(false);
  };

  return (
    <motion.div
      variants={pageTransitionVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="space-y-7"
    >
      {/* Library Sanctuary Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-sage-600">
            <BookOpen className="h-3.5 w-3.5" />
            <span>Personal Wooden Bookcase</span>
          </div>
          <h1 className="mt-1 font-serif text-3xl font-medium text-ink-900">
            Your Reading Library & Cherished Lines
          </h1>
          <p className="mt-1 text-sm text-ink-500">
            Click any book on the wooden shelves to update pages, edit title or author, and keep favorite quotes inside.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <PebbleBadge tone="sage">
            <BookMarked className="h-3.5 w-3.5" /> {books.length} Books · {totalSavedQuotes} Quotes
          </PebbleBadge>
          <Button
            onClick={() => {
              setDefaultAddFinished(false);
              setAddModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" /> Add Book / Novel
          </Button>
        </div>
      </div>

      {/* SHELF 1: UNFINISHED / CURRENTLY READING */}
      <WoodenShelfSection
        title="Unfinished Shelf"
        subtitle="Novels and books currently open on your nightstand"
        badgeText={`${unfinishedBooks.length} Reading`}
        books={unfinishedBooks}
        onSelectBook={handleOpenBook}
        onAddClick={() => {
          setDefaultAddFinished(false);
          setAddModalOpen(true);
        }}
        emptyPrompt="Your Unfinished wooden shelf has open room—place a new novel here!"
      />

      {/* SHELF 2: FINISHED & CHERISHED */}
      <WoodenShelfSection
        title="Finished Shelf"
        subtitle="Completed reads and the lines that stayed with your heart"
        badgeText={`${finishedBooks.length} Finished`}
        books={finishedBooks}
        onSelectBook={handleOpenBook}
        onAddClick={() => {
          setDefaultAddFinished(true);
          setAddModalOpen(true);
        }}
        emptyPrompt="Finished books will stand proudly on this lower walnut shelf."
      />

      {/* CLICKED BOOK INSPECTOR: Edit Title, Author, Pages, Shelf & Saved Quotes */}
      <Dialog
        open={Boolean(selectedBook)}
        onOpenChange={(open) => {
          if (!open) setSelectedBookId(null);
        }}
      >
        <DialogContent className="max-w-2xl max-h-[88vh] overflow-y-auto">
          {selectedBook ? (
            <>
              <DialogHeader>
                <div className="flex flex-wrap items-center justify-between gap-2 pr-8">
                  <PebbleBadge tone={selectedBook.finished ? 'sage' : 'amber'}>
                    {selectedBook.finished ? '★ Finished Shelf' : 'Unfinished Shelf'}
                  </PebbleBadge>
                  <button
                    type="button"
                    onClick={() =>
                      updateBook(selectedBook.id, {
                        finished: !selectedBook.finished,
                        currentPage: !selectedBook.finished
                          ? selectedBook.totalPages
                          : Math.min(selectedBook.currentPage, selectedBook.totalPages - 1),
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-canvas-subtle px-3 py-1 text-xs font-medium text-ink-800 hover:border-sage-400 hover:bg-sage-50 cursor-pointer bloom-focus"
                  >
                    {selectedBook.finished ? (
                      <>
                        <RotateCcw className="h-3.5 w-3.5 text-amber-500" /> Move to Unfinished Shelf
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-sage-600" /> Mark Finished & Move Shelf
                      </>
                    )}
                  </button>
                </div>
                <DialogTitle className="mt-2">{selectedBook.title}</DialogTitle>
                <DialogDescription>
                  by {selectedBook.author} · {selectedBook.currentPage} of {selectedBook.totalPages} pages read (
                  {Math.round(
                    (selectedBook.currentPage / Math.max(1, selectedBook.totalPages)) * 100
                  )}
                  %)
                </DialogDescription>
              </DialogHeader>

              {/* Edit Book Metadata: Title, Author, Current Page, Total Pages & Spine Color */}
              <form
                onSubmit={handleSaveBookDetails}
                className="space-y-4 rounded-organic-lg border border-border-subtle bg-canvas-subtle/45 p-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="bk-edit-title" className="block text-xs font-medium text-ink-700 mb-1">
                      Book / Novel Title
                    </label>
                    <Input
                      id="bk-edit-title"
                      required
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="h-10 bg-canvas-card"
                    />
                  </div>
                  <div>
                    <label htmlFor="bk-edit-author" className="block text-xs font-medium text-ink-700 mb-1">
                      Author
                    </label>
                    <Input
                      id="bk-edit-author"
                      value={editAuthor}
                      onChange={(e) => setEditAuthor(e.target.value)}
                      className="h-10 bg-canvas-card"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 items-end">
                  <div>
                    <label htmlFor="bk-edit-curr" className="block text-xs font-medium text-ink-700 mb-1">
                      Pages Read
                    </label>
                    <Input
                      id="bk-edit-curr"
                      type="number"
                      min={0}
                      max={editTotalPages}
                      value={editCurrentPage}
                      onChange={(e) => setEditCurrentPage(Number(e.target.value))}
                      className="h-10 bg-canvas-card font-mono"
                    />
                  </div>
                  <div>
                    <label htmlFor="bk-edit-total" className="block text-xs font-medium text-ink-700 mb-1">
                      Total Pages
                    </label>
                    <Input
                      id="bk-edit-total"
                      type="number"
                      min={1}
                      value={editTotalPages}
                      onChange={(e) => setEditTotalPages(Number(e.target.value))}
                      className="h-10 bg-canvas-card font-mono"
                    />
                  </div>
                  <div className="col-span-2 sm:col-span-1 flex gap-1.5">
                    <Button
                      type="button"
                      variant="soft"
                      size="sm"
                      onClick={() => {
                        const nextP = Math.min(editTotalPages, editCurrentPage + 15);
                        setEditCurrentPage(nextP);
                        updateBook(selectedBook.id, { currentPage: nextP });
                      }}
                      className="h-10 flex-1 text-xs"
                    >
                      +15p
                    </Button>
                    <Button type="submit" size="sm" className="h-10 flex-1 text-xs">
                      <Check className="h-3.5 w-3.5" /> Save Info
                    </Button>
                  </div>
                </div>

                {/* Spine Cloth Color Selector */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-ink-500 mr-1">Spine Cloth:</span>
                    {(Object.keys(SPINE_PALETTES) as BookSpineColor[]).map((cKey) => (
                      <button
                        key={cKey}
                        type="button"
                        onClick={() => {
                          setEditSpineColor(cKey);
                          updateBook(selectedBook.id, { spineColor: cKey });
                        }}
                        title={SPINE_PALETTES[cKey].label}
                        style={{ backgroundColor: SPINE_PALETTES[cKey].swatch }}
                        className={cn(
                          'h-5 w-5 rounded-full transition-transform cursor-pointer',
                          editSpineColor === cKey
                            ? 'scale-125 ring-2 ring-ink-900 ring-offset-2 ring-offset-canvas-card'
                            : 'opacity-80 hover:opacity-100'
                        )}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      deleteBook(selectedBook.id);
                      setSelectedBookId(null);
                    }}
                    className="inline-flex items-center gap-1 text-xs text-peach-600 hover:underline cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove from shelf
                  </button>
                </div>
              </form>

              {/* QUOTES & FAVORITE LINES KEEPER INSIDE THIS BOOK */}
              <div className="mt-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg font-medium text-ink-900 flex items-center gap-2">
                    <Feather className="h-4 w-4 text-amber-500" /> Quotes & Cherished Lines
                  </h3>
                  <span className="font-mono text-xs text-ink-400">
                    {selectedBook.quotes.length} kept
                  </span>
                </div>

                {/* Add New Quote Form */}
                <form onSubmit={handleAddQuoteSubmit} className="space-y-2">
                  <Textarea
                    value={quoteText}
                    onChange={(e) => setQuoteText(e.target.value)}
                    placeholder="Keep a favorite quote, passage, or thought from this book..."
                    className="min-h-[76px]"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <Input
                      type="number"
                      min={1}
                      value={quotePage}
                      onChange={(e) => setQuotePage(e.target.value)}
                      placeholder="Page # (optional)"
                      className="h-9 w-40 text-xs font-mono"
                    />
                    <Button type="submit" variant="soft" size="sm">
                      <Plus className="h-3.5 w-3.5" /> Keep Line in Book
                    </Button>
                  </div>
                </form>

                {/* Saved Quotes List */}
                <div className="space-y-2.5 pt-1">
                  <AnimatePresence initial={false}>
                    {selectedBook.quotes.length > 0 ? (
                      selectedBook.quotes.map((q) => (
                        <motion.div
                          key={q.id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          className="group rounded-organic-md border border-amber-400/35 bg-amber-50/55 p-3.5"
                        >
                          {editingQuoteId === q.id ? (
                            <div className="space-y-2">
                              <Textarea
                                value={editingQuoteText}
                                onChange={(e) => setEditingQuoteText(e.target.value)}
                                className="min-h-[68px] bg-canvas-card"
                              />
                              <div className="flex items-center justify-between gap-2">
                                <Input
                                  type="number"
                                  value={editingQuotePage}
                                  onChange={(e) => setEditingQuotePage(e.target.value)}
                                  placeholder="Page #"
                                  className="h-8 w-28 text-xs font-mono bg-canvas-card"
                                />
                                <div className="flex gap-1.5">
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setEditingQuoteId(null)}
                                  >
                                    Cancel
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    onClick={() => {
                                      updateBookQuote(
                                        selectedBook.id,
                                        q.id,
                                        editingQuoteText,
                                        editingQuotePage ? Number(editingQuotePage) : undefined
                                      );
                                      setEditingQuoteId(null);
                                    }}
                                  >
                                    Save Line
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <>
                              <p className="font-serif text-sm italic text-ink-900 leading-relaxed">
                                “{q.text}”
                              </p>
                              <div className="mt-2 flex items-center justify-between">
                                <span className="font-mono text-[11px] text-ink-500">
                                  {q.page ? `Page ${q.page}` : 'Saved passage'}
                                </span>
                                <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingQuoteId(q.id);
                                      setEditingQuoteText(q.text);
                                      setEditingQuotePage(q.page ? String(q.page) : '');
                                    }}
                                    aria-label="Edit quote"
                                    className="rounded-full p-1 text-ink-400 hover:bg-canvas-card hover:text-ink-900 cursor-pointer"
                                  >
                                    <Pencil className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteBookQuote(selectedBook.id, q.id)}
                                    aria-label="Delete quote"
                                    className="rounded-full p-1 text-ink-400 hover:bg-peach-50 hover:text-peach-600 cursor-pointer"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>
                            </>
                          )}
                        </motion.div>
                      ))
                    ) : (
                      <p className="rounded-organic-md border border-dashed border-border-strong/60 py-6 text-center text-xs text-ink-500">
                        No quotes saved yet—add any line you want this book to hold for you.
                      </p>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* ADD NEW BOOK / NOVEL DIALOG */}
      <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Place a Book on Your Wooden Shelf</DialogTitle>
            <DialogDescription>
              Add a novel, essay collection, or book to either your Unfinished or Finished shelf.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateBook} className="space-y-4">
            {/* Choose Shelf */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDefaultAddFinished(false)}
                className={cn(
                  'rounded-full border py-2 text-xs font-medium transition-colors cursor-pointer bloom-focus',
                  !defaultAddFinished
                    ? 'border-sage-500 bg-sage-500 text-white'
                    : 'border-border-subtle bg-canvas-subtle text-ink-700'
                )}
              >
                Unfinished Shelf
              </button>
              <button
                type="button"
                onClick={() => setDefaultAddFinished(true)}
                className={cn(
                  'rounded-full border py-2 text-xs font-medium transition-colors cursor-pointer bloom-focus',
                  defaultAddFinished
                    ? 'border-sage-500 bg-sage-500 text-white'
                    : 'border-border-subtle bg-canvas-subtle text-ink-700'
                )}
              >
                Finished Shelf ★
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="new-bk-title" className="block text-xs font-medium text-ink-700 mb-1">
                  Book / Novel Title
                </label>
                <Input
                  id="new-bk-title"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Norwegian Wood"
                />
              </div>
              <div>
                <label htmlFor="new-bk-author" className="block text-xs font-medium text-ink-700 mb-1">
                  Author
                </label>
                <Input
                  id="new-bk-author"
                  value={newAuthor}
                  onChange={(e) => setNewAuthor(e.target.value)}
                  placeholder="e.g., Haruki Murakami"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="new-bk-total" className="block text-xs font-medium text-ink-700 mb-1">
                  Total Pages
                </label>
                <Input
                  id="new-bk-total"
                  type="number"
                  min={1}
                  value={newTotalPages}
                  onChange={(e) => setNewTotalPages(Number(e.target.value))}
                  className="font-mono"
                />
              </div>
              {!defaultAddFinished ? (
                <div>
                  <label htmlFor="new-bk-curr" className="block text-xs font-medium text-ink-700 mb-1">
                    Current Page
                  </label>
                  <Input
                    id="new-bk-curr"
                    type="number"
                    min={0}
                    max={newTotalPages}
                    value={newCurrentPage}
                    onChange={(e) => setNewCurrentPage(Number(e.target.value))}
                    className="font-mono"
                  />
                </div>
              ) : (
                <div className="flex items-end pb-2 text-xs text-sage-600 font-medium">
                  <Sparkles className="h-3.5 w-3.5 mr-1" /> All pages completed!
                </div>
              )}
            </div>

            {/* Spine Color Swatches */}
            <div>
              <span className="block text-xs font-medium text-ink-700 mb-2">
                Book Spine Binding Color
              </span>
              <div className="flex flex-wrap gap-2">
                {(Object.keys(SPINE_PALETTES) as BookSpineColor[]).map((cKey) => (
                  <button
                    key={cKey}
                    type="button"
                    onClick={() => setNewSpineColor(cKey)}
                    title={SPINE_PALETTES[cKey].label}
                    style={{ backgroundColor: SPINE_PALETTES[cKey].swatch }}
                    className={cn(
                      'h-7 w-7 rounded-full transition-transform cursor-pointer',
                      newSpineColor === cKey
                        ? 'scale-110 ring-2 ring-ink-900 ring-offset-2 ring-offset-canvas-card'
                        : 'opacity-80 hover:opacity-100'
                    )}
                  />
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="new-bk-quote" className="block text-xs font-medium text-ink-700 mb-1">
                Favorite Quote or Line (optional)
              </label>
              <Textarea
                id="new-bk-quote"
                value={newInitialQuote}
                onChange={(e) => setNewInitialQuote(e.target.value)}
                placeholder="Save a memorable quote right inside this book..."
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="ghost" onClick={() => setAddModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Place on Wooden Shelf</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
};
