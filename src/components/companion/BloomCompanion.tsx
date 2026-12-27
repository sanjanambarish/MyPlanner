import * as React from 'react';
import { format } from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarClock,
  Droplets,
  Heart,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Sprout,
  X,
} from 'lucide-react';
import { useBloomStore } from '@/store/useBloomStore';
import { formatHour } from '@/lib/utils';
import { SPRING_GENTLE } from '@/lib/motion';
import { Button } from '@/components/ui/Button';
import { Input, PebbleBadge } from '@/components/ui/Inputs';
import { runPipAgent, type PipConversationMessage } from '@/lib/pipAgent';

interface CompanionNote {
  id: string;
  sender: 'bloomday' | 'user';
  text: string;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

interface SpeechRecognitionErrorLike {
  error: string;
}

interface SpeechRecognizer {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognizer;

export const BloomCompanion: React.FC = () => {
  const open = useBloomStore((s) => s.companionOpen);
  const setOpen = useBloomStore((s) => s.setCompanionOpen);
  const userName = useBloomStore((s) => s.userName);
  const tasks = useBloomStore((s) => s.tasks);
  const mood = useBloomStore((s) => s.mood);
  const energyLevel = useBloomStore((s) => s.energyLevel);
  const waterMl = useBloomStore((s) => s.waterMl);
  const waterGoalMl = useBloomStore((s) => s.waterGoalMl);
  const events = useBloomStore((s) => s.events);

  const [prompt, setPrompt] = React.useState('');
  const [notes, setNotes] = React.useState<CompanionNote[]>([]);
  const [isSending, setIsSending] = React.useState(false);
  const [isListening, setIsListening] = React.useState(false);
  const [voiceError, setVoiceError] = React.useState<string | null>(null);
  const isSendingRef = React.useRef(false);
  const speechRecognizerRef = React.useRef<SpeechRecognizer | null>(null);

  const todayISO = format(new Date(), 'yyyy-MM-dd');
  const remainingTasks = tasks.filter(
    (task) => !task.completed && (!task.dueDate || task.dueDate <= todayISO)
  );
  const todayEvents = events
    .filter((e) => e.dayOffset === 0)
    .toSorted((a, b) => a.startHour - b.startHour);

  // Initialize gentle context-aware opening reflection
  React.useEffect(() => {
    if (notes.length > 0) return;
    const nextBlock = todayEvents[0];
    const moodSummary = mood ? `You’re feeling ${mood}` : 'Your mood check-in is still open';
    const energySummary =
      energyLevel === null ? 'your energy is not logged yet' : `your energy is ${energyLevel}%`;
    setNotes([
      {
        id: 'welcome',
        sender: 'bloomday',
        text: `Hello ${userName.trim() || 'there'}. ${moodSummary}, and ${energySummary}. You have ${remainingTasks.length} gentle tasks open, ${waterMl}ml of ${waterGoalMl}ml hydrated, and ${
          nextBlock ? `“${nextBlock.title}” on your rhythm at ${formatHour(nextBlock.startHour)}` : 'an open calendar ahead'
        }. How can I lighten or clarify your day?`,
      },
    ]);
  }, [
    notes.length,
    userName,
    mood,
    energyLevel,
    remainingTasks.length,
    waterMl,
    waterGoalMl,
    todayEvents,
  ]);

  const handleSend = (textToSend?: string) => {
    const clean = (textToSend ?? prompt).trim();
    if (!clean || isSendingRef.current) return;

    const userMsg: CompanionNote = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: clean,
    };
    const history: PipConversationMessage[] = notes.slice(-8).map((note) => ({
      role: note.sender === 'user' ? 'user' : 'assistant',
      content: note.text,
    }));

    isSendingRef.current = true;
    setIsSending(true);
    setVoiceError(null);
    setNotes((prev) => [...prev, userMsg]);
    setPrompt('');

    void runPipAgent(clean, history)
      .then((response) => {
        setNotes((prev) => [
          ...prev,
          { id: `b-${Date.now()}`, sender: 'bloomday', text: response },
        ]);
      })
      .catch((error: unknown) => {
        const message =
          error instanceof Error ? error.message : 'Pip could not finish that request. Please try again.';
        setNotes((prev) => [
          ...prev,
          { id: `b-${Date.now()}`, sender: 'bloomday', text: message },
        ]);
      })
      .finally(() => {
        isSendingRef.current = false;
        setIsSending(false);
      });
  };

  const toggleVoiceInput = () => {
    if (isListening) {
      speechRecognizerRef.current?.stop();
      return;
    }

    const browserWindow = window as typeof window & {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    const SpeechRecognition =
      browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceError('Voice input is not supported in this browser. You can still type to Pip.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript.trim();
      if (transcript) handleSend(transcript);
    };
    recognition.onerror = (event) => {
      setVoiceError(
        event.error === 'not-allowed'
          ? 'Microphone access was blocked. Allow microphone access to use voice input.'
          : `Voice input failed (${event.error}). Please try again or type to Pip.`
      );
      setIsListening(false);
    };
    recognition.onend = () => {
      setIsListening(false);
      speechRecognizerRef.current = null;
    };

    speechRecognizerRef.current = recognition;
    setVoiceError(null);
    setIsListening(true);
    try {
      recognition.start();
    } catch {
      speechRecognizerRef.current = null;
      setIsListening(false);
      setVoiceError('Could not start voice input. Please try again.');
    }
  };

  React.useEffect(
    () => () => {
      speechRecognizerRef.current?.stop();
    },
    []
  );

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 bg-ink-900/20 backdrop-blur-[2px]"
          />

          <motion.aside
            aria-label="Bloomday Thoughtful Companion"
            initial={{ x: '100%', opacity: 0.6 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={SPRING_GENTLE}
            className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col overflow-hidden border border-border-subtle bg-canvas-card pb-[env(safe-area-inset-bottom)] shadow-bloom-lg sm:inset-y-3 sm:right-3 sm:left-auto sm:h-auto sm:w-[min(calc(100vw-1.5rem),28rem)] sm:rounded-organic-xl md:w-[min(34rem,48vw)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 border-b border-border-subtle bg-gradient-to-r from-sage-50/90 to-peach-50/60 px-4 py-3.5 sm:px-5 sm:py-4">
              <div className="flex items-center gap-3">
                <img
                  src="/penguin-companion.jpg"
                  alt="Pip — Your Bloomday Penguin Companion"
                  className="h-10 w-10 rounded-full object-cover ring-2 ring-white shadow-bloom-xs"
                />
                <div>
                  <h2 className="font-serif text-lg font-medium text-ink-900">
                    Pip
                  </h2>
                  <p className="text-[11px] text-ink-500">
                    Local Qwen3 · Ollama
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close companion"
                className="rounded-full p-1.5 text-ink-500 hover:bg-canvas-subtle hover:text-ink-900 cursor-pointer bloom-focus"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Live Context Pills */}
            <div className="flex flex-wrap items-center gap-1.5 border-b border-border-subtle/70 bg-canvas-subtle/40 px-4 py-2.5">
              <PebbleBadge tone="sage">
                <Heart className="h-3 w-3" /> {mood}
              </PebbleBadge>
              <PebbleBadge tone="sky">
                <Droplets className="h-3 w-3" /> {waterMl}ml
              </PebbleBadge>
              <PebbleBadge tone="amber">
                <CalendarClock className="h-3 w-3" /> {todayEvents.length} blocks
              </PebbleBadge>
              <PebbleBadge tone="peach">
                <Sprout className="h-3 w-3" /> {remainingTasks.length} open
              </PebbleBadge>
            </div>

            {/* Conversation Stream */}
            <div className="flex-1 space-y-3.5 overflow-y-auto p-4 sm:p-5">
              {notes.map((note) => (
                <motion.div
                  key={note.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={
                    note.sender === 'user'
                      ? 'ml-auto max-w-[82%] rounded-organic-md bg-sage-500 px-4 py-2.5 text-sm text-white shadow-bloom-xs'
                      : 'mr-auto max-w-[90%] space-y-2.5 rounded-organic-md border border-border-subtle bg-canvas-subtle/65 p-4 text-sm text-ink-900 leading-relaxed'
                  }
                >
                  <p>{note.text}</p>
                </motion.div>
              ))}
              {isSending ? (
                <div
                  className="mr-auto flex max-w-[90%] items-center gap-2 rounded-organic-md border border-border-subtle bg-canvas-subtle/65 px-4 py-3 text-sm text-ink-500"
                  role="status"
                  aria-live="polite"
                >
                  <Sparkles className="h-4 w-4 animate-pulse text-sage-600" />
                  Pip is thinking…
                </div>
              ) : null}
            </div>

            {/* Gentle 1-Tap Suggestion Chips */}
            <div className="border-t border-border-subtle/70 bg-canvas-subtle/30 px-3 py-2.5 sm:px-4">
              <div className="flex flex-wrap gap-1.5 mb-2.5">
                {[
                  'Add a task to my list',
                  'What should I focus on?',
                  'How much water have I had?',
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => handleSend(suggestion)}
                    disabled={isSending}
                    className="min-h-9 rounded-full border border-border-subtle bg-canvas-card px-3 py-1 text-xs text-ink-700 transition-colors hover:border-sage-400 hover:bg-sage-50 disabled:opacity-50 cursor-pointer bloom-focus"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSend();
                }}
                className="flex items-center gap-2"
              >
                <Input
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={isListening ? 'Listening…' : 'Ask Pip to do something…'}
                  aria-label="Message Bloomday Companion"
                  className="h-11 min-w-0 flex-1 text-base sm:text-sm"
                  disabled={isSending}
                />
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  disabled={isSending}
                  aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                  aria-pressed={isListening}
                  title={isListening ? 'Stop listening' : 'Speak to Pip'}
                  className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-colors disabled:opacity-50 bloom-focus ${
                    isListening
                      ? 'border-peach-300 bg-peach-100 text-peach-600'
                      : 'border-border-subtle bg-canvas-card text-ink-600 hover:bg-canvas-subtle'
                  }`}
                >
                  {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </button>
                <Button
                  type="submit"
                  size="icon"
                  aria-label="Send message"
                  disabled={isSending || !prompt.trim()}
                  className="h-11 w-11 shrink-0"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
              {voiceError ? (
                <p className="mt-2 text-xs text-peach-600" role="alert">
                  {voiceError}
                </p>
              ) : null}
              <p className="mt-1.5 text-[10px] leading-relaxed text-ink-400">
                Voice recognition is provided by your browser. Pip’s chat runs on local Ollama.
              </p>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
};
