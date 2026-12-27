import { addDays, format, isValid, parseISO } from 'date-fns';
import { THEME_REGISTRY, type ThemeId } from '@/lib/themes';
import {
  useBloomStore,
  type BloomRoute,
  type CategoryTone,
  type MoodState,
} from '@/store/useBloomStore';

export interface PipConversationMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface OllamaToolCall {
  function: {
    name: string;
    arguments: Record<string, unknown>;
  };
}

interface OllamaChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  tool_name?: string;
  tool_calls?: OllamaToolCall[];
}

interface PipToolDefinition {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: {
      type: 'object';
      properties: Record<string, unknown>;
      required: string[];
      additionalProperties: false;
    };
  };
}

const PIP_TOOLS: PipToolDefinition[] = [
  {
    type: 'function',
    function: {
      name: 'add_task',
      description: 'Add a task to the user’s Today list.',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Short task title.' },
          category: {
            type: 'string',
            enum: ['work', 'ritual', 'fitness', 'self-care', 'creative'],
          },
          timeHint: {
            type: 'string',
            description: 'Optional time label such as Today, Tomorrow, or 3 PM.',
          },
          dueDate: {
            type: 'string',
            format: 'date',
            description: 'Optional due date in YYYY-MM-DD format.',
          },
          durationMin: { type: 'integer', minimum: 1, maximum: 600 },
          essential: { type: 'boolean' },
        },
        required: ['title'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'complete_task',
      description: 'Mark one existing task as complete by its title.',
      parameters: {
        type: 'object',
        properties: { title: { type: 'string', description: 'Task title to complete.' } },
        required: ['title'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'navigate_to',
      description: 'Open one of the app’s sections.',
      parameters: {
        type: 'object',
        properties: {
          section: {
            type: 'string',
            enum: ['today', 'journal', 'calendar', 'health', 'focus', 'goals', 'money', 'vision', 'library'],
          },
        },
        required: ['section'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'add_habit',
      description: 'Add a daily habit to the user’s roots.',
      parameters: {
        type: 'object',
        properties: {
          title: { type: 'string', description: 'Short habit title.' },
          category: {
            type: 'string',
            enum: ['work', 'ritual', 'fitness', 'self-care', 'creative'],
          },
        },
        required: ['title'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'complete_habit',
      description: 'Mark one existing daily habit complete for today by its title.',
      parameters: {
        type: 'object',
        properties: { title: { type: 'string', description: 'Habit title to complete.' } },
        required: ['title'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'log_water',
      description: 'Log an amount of water in millilitres.',
      parameters: {
        type: 'object',
        properties: { millilitres: { type: 'integer', minimum: 1, maximum: 5000 } },
        required: ['millilitres'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'set_mood',
      description: 'Set the user’s current mood check-in.',
      parameters: {
        type: 'object',
        properties: {
          mood: { type: 'string', enum: ['radiant', 'serene', 'grounded', 'tender', 'tired'] },
        },
        required: ['mood'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'set_energy',
      description: 'Set the user’s energy level from 0 to 100.',
      parameters: {
        type: 'object',
        properties: { level: { type: 'integer', minimum: 0, maximum: 100 } },
        required: ['level'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'set_daily_intention',
      description: 'Set the short intention shown on the Today page.',
      parameters: {
        type: 'object',
        properties: { intention: { type: 'string', description: 'The new daily intention.' } },
        required: ['intention'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'change_theme',
      description: 'Switch the app to one of its installed themes.',
      parameters: {
        type: 'object',
        properties: {
          theme: { type: 'string', enum: ['capybara', 'avocado', 'coquette', 'linen', 'dusk'] },
        },
        required: ['theme'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'start_focus',
      description: 'Open Focus mode, optionally focused on a task.',
      parameters: {
        type: 'object',
        properties: {
          taskTitle: { type: 'string', description: 'Optional task to focus on.' },
        },
        required: [],
        additionalProperties: false,
      },
    },
  },
];

const CATEGORY_TONES: readonly CategoryTone[] = [
  'work',
  'ritual',
  'fitness',
  'self-care',
  'creative',
];
const MOOD_STATES: readonly MoodState[] = ['radiant', 'serene', 'grounded', 'tender', 'tired'];
const ROUTES: readonly BloomRoute[] = [
  'today',
  'journal',
  'calendar',
  'health',
  'focus',
  'goals',
  'money',
  'vision',
  'library',
];

const isCategoryTone = (value: string): value is CategoryTone =>
  CATEGORY_TONES.some((category) => category === value);

const isMoodState = (value: string): value is MoodState =>
  MOOD_STATES.some((mood) => mood === value);

const isBloomRoute = (value: string): value is BloomRoute =>
  ROUTES.some((route) => route === value);

const isThemeId = (value: string): value is ThemeId =>
  Object.prototype.hasOwnProperty.call(THEME_REGISTRY, value);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const getString = (args: Record<string, unknown>, key: string): string | null => {
  const value = args[key];
  return typeof value === 'string' && value.trim() ? value.trim() : null;
};

const getNumber = (args: Record<string, unknown>, key: string): number | null => {
  const value = args[key];
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
};

const getBoolean = (args: Record<string, unknown>, key: string): boolean | null => {
  const value = args[key];
  return typeof value === 'boolean' ? value : null;
};

const normalizeTitle = (value: string) => value.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

const findByTitle = <T extends { title: string }>(items: T[], query: string): T[] => {
  const normalizedQuery = normalizeTitle(query);
  if (!normalizedQuery) return [];

  const exactMatches = items.filter((item) => normalizeTitle(item.title) === normalizedQuery);
  if (exactMatches.length > 0) return exactMatches;

  return items.filter((item) => {
    const title = normalizeTitle(item.title);
    return title.includes(normalizedQuery) || normalizedQuery.includes(title);
  });
};

const describeMatches = (matches: Array<{ title: string }>) =>
  matches.map((item) => `“${item.title}”`).join(', ');

const executePipTool = (name: string, args: Record<string, unknown>): string => {
  const store = useBloomStore.getState();

  if (name === 'add_task') {
    const title = getString(args, 'title');
    if (!title || title.length > 160) return 'A task title is required and must be 160 characters or fewer.';

    const categoryValue = getString(args, 'category') ?? 'work';
    if (!isCategoryTone(categoryValue)) {
      return 'That task category is not available.';
    }

    const duration = getNumber(args, 'durationMin') ?? 25;
    if (!Number.isInteger(duration) || duration < 1 || duration > 600) {
      return 'Task duration must be a whole number between 1 and 600 minutes.';
    }

    const timeHint = getString(args, 'timeHint');
    const dueDate = getString(args, 'dueDate');
    if (dueDate) {
      const parsedDate = parseISO(dueDate);
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(dueDate) ||
        !isValid(parsedDate) ||
        format(parsedDate, 'yyyy-MM-dd') !== dueDate
      ) {
        return 'Task due date must be a real calendar date in YYYY-MM-DD format.';
      }
    }
    const essential = getBoolean(args, 'essential') ?? false;
    store.addTask({
      title,
      category: categoryValue,
      essential,
      durationMin: duration,
      timeHint: timeHint?.slice(0, 80) ?? (dueDate ? undefined : 'Today'),
      dueDate: dueDate ?? undefined,
    });
    return `Added “${title}” to the task list.`;
  }

  if (name === 'complete_task') {
    const title = getString(args, 'title');
    if (!title) return 'A task title is required.';

    const matches = findByTitle(store.tasks.filter((task) => !task.completed), title);
    if (matches.length === 0) return `No open task matched “${title}”. No changes were made.`;
    if (matches.length > 1) {
      return `More than one open task matched: ${describeMatches(matches)}. Ask which one they mean.`;
    }

    const task = matches[0];
    store.toggleTask(task.id);
    return `Marked “${task.title}” complete.`;
  }

  if (name === 'navigate_to') {
    const section = getString(args, 'section');
    if (!section || !isBloomRoute(section)) {
      return 'That app section is not available.';
    }
    store.setRoute(section);
    return `Opened the ${section} section.`;
  }

  if (name === 'add_habit') {
    const title = getString(args, 'title');
    if (!title || title.length > 120) return 'A habit title is required and must be 120 characters or fewer.';
    const categoryValue = getString(args, 'category') ?? 'self-care';
    if (!isCategoryTone(categoryValue)) {
      return 'That habit category is not available.';
    }
    store.addHabit({ title, category: categoryValue });
    return `Added “${title}” to daily habits.`;
  }

  if (name === 'complete_habit') {
    const title = getString(args, 'title');
    if (!title) return 'A habit title is required.';
    const matches = findByTitle(store.habits.filter((habit) => !habit.completedToday), title);
    if (matches.length === 0) return `No incomplete habit matched “${title}”. No changes were made.`;
    if (matches.length > 1) {
      return `More than one incomplete habit matched: ${describeMatches(matches)}. Ask which one they mean.`;
    }
    store.toggleHabit(matches[0].id);
    return `Marked “${matches[0].title}” complete for today.`;
  }

  if (name === 'log_water') {
    const millilitres = getNumber(args, 'millilitres');
    if (millilitres === null || !Number.isInteger(millilitres) || millilitres < 1 || millilitres > 5000) {
      return 'Water amount must be a whole number between 1 and 5000 millilitres.';
    }
    store.addWater(millilitres);
    return `Logged ${millilitres} ml of water.`;
  }

  if (name === 'set_mood') {
    const mood = getString(args, 'mood');
    if (!mood || !isMoodState(mood)) {
      return 'That mood is not available.';
    }
    store.setMood(mood);
    return `Set today’s mood to ${mood}.`;
  }

  if (name === 'set_energy') {
    const level = getNumber(args, 'level');
    if (level === null || !Number.isInteger(level) || level < 0 || level > 100) {
      return 'Energy must be a whole number between 0 and 100.';
    }
    store.setEnergyLevel(level);
    return `Set energy to ${level}%.`;
  }

  if (name === 'set_daily_intention') {
    const intention = getString(args, 'intention');
    if (!intention || intention.length > 180) {
      return 'A daily intention is required and must be 180 characters or fewer.';
    }
    store.setTodayIntention(intention);
    return 'Updated today’s intention.';
  }

  if (name === 'change_theme') {
    const theme = getString(args, 'theme');
    if (!theme || !isThemeId(theme)) {
      return 'That theme is not available.';
    }
    store.setTheme(theme);
    return `Changed the theme to ${THEME_REGISTRY[theme].name}.`;
  }

  if (name === 'start_focus') {
    const taskTitle = getString(args, 'taskTitle');
    if (taskTitle) {
      const matches = findByTitle(store.tasks.filter((task) => !task.completed), taskTitle);
      if (matches.length === 0) return `No open task matched “${taskTitle}”. Focus mode was not changed.`;
      if (matches.length > 1) {
        return `More than one open task matched: ${describeMatches(matches)}. Ask which one they mean.`;
      }
      store.setFocusTask(matches[0].id);
      store.setRoute('focus');
      return `Started Focus mode for “${matches[0].title}”.`;
    }
    store.setFocusTask(null);
    store.setRoute('focus');
    return 'Opened Focus mode.';
  }

  return `The requested action “${name}” is not supported. No changes were made.`;
};

const makeSystemMessage = () => {
  const state = useBloomStore.getState();
  const now = new Date();
  const context = {
    today: format(now, 'yyyy-MM-dd'),
    tomorrow: format(addDays(now, 1), 'yyyy-MM-dd'),
    currentSection: state.activeRoute,
    tasks: state.tasks.slice(0, 30).map(({ title, completed, category, dueDate }) => ({
      title,
      completed,
      category,
      dueDate,
    })),
    habits: state.habits.map(({ title, completedToday }) => ({ title, completedToday })),
    water: { loggedMl: state.waterMl, goalMl: state.waterGoalMl },
    mood: state.mood,
    energy: state.energyLevel,
    intention: state.todayIntention,
  };

  return [
    'You are Pip, Bloomday’s helpful in-app companion. Be warm, concise, and clear.',
    'You can operate Bloomday only through the provided tools. Use a tool for every requested app change and never claim an action succeeded unless its tool result confirms it.',
    'If a task or habit title matches multiple items, ask the user to choose. Do not guess. Do not delete data or invent unsupported capabilities.',
    'When adding a task with a requested date, use dueDate from the snapshot as YYYY-MM-DD. Do not add future tasks to today’s workload.',
    'For questions about the user’s current app data, use this snapshot and be honest when it does not contain the answer.',
    `Current app snapshot: ${JSON.stringify(context)}`,
  ].join('\n');
};

const parseToolCalls = (value: unknown): OllamaToolCall[] => {
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw new Error('Ollama returned malformed tool calls.');

  return value.map((item) => {
    if (!isRecord(item) || !isRecord(item.function)) {
      throw new Error('Ollama returned a malformed tool call.');
    }
    const { name, arguments: args } = item.function;
    if (typeof name !== 'string' || !isRecord(args)) {
      throw new Error('Ollama returned invalid tool arguments.');
    }
    return { function: { name, arguments: args } };
  });
};

export const runPipAgent = async (
  query: string,
  history: PipConversationMessage[]
): Promise<string> => {
  const messages: OllamaChatMessage[] = [
    { role: 'system', content: makeSystemMessage() },
    ...history.slice(-8).map((message) => ({
      role: message.role,
      content: message.content,
    })),
    { role: 'user', content: query },
  ];

  for (let round = 0; round < 4; round += 1) {
    let response: Response;
    try {
      response = await fetch('/api/ollama/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'qwen3:8b',
          messages,
          tools: PIP_TOOLS,
          stream: false,
          think: false,
          options: { temperature: 0.2 },
        }),
      });
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error('Could not reach local Ollama. Start Ollama and make sure Qwen3 8B is installed.');
      }
      throw error;
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      if (!response.ok) {
        throw new Error(
          response.status >= 500
            ? 'Could not reach local Ollama. Start Ollama and try again.'
            : `Ollama returned an unreadable error (${response.status}).`
        );
      }
      throw new Error('Ollama returned an invalid response. Please try again.');
    }
    if (!response.ok) {
      const detail =
        isRecord(payload) && typeof payload.error === 'string' ? payload.error : response.statusText;
      if (
        detail.toLocaleLowerCase().includes('model') ||
        detail.toLocaleLowerCase().includes('pull')
      ) {
        throw new Error('Qwen3 8B is not available in Ollama yet. Run “ollama pull qwen3:8b” and try again.');
      }
      throw new Error(`Ollama request failed (${response.status}): ${detail || 'Unknown error'}`);
    }

    if (!isRecord(payload) || !isRecord(payload.message)) {
      throw new Error('Ollama returned an invalid response. Try again.');
    }

    const responseMessage = payload.message;
    const toolCalls = parseToolCalls(responseMessage.tool_calls);
    const content = typeof responseMessage.content === 'string' ? responseMessage.content.trim() : '';

    if (toolCalls.length === 0) {
      if (!content) throw new Error('Pip did not return a response. Please try again.');
      return content;
    }

    messages.push({ role: 'assistant', content, tool_calls: toolCalls });
    toolCalls.forEach((toolCall) => {
      messages.push({
        role: 'tool',
        tool_name: toolCall.function.name,
        content: executePipTool(toolCall.function.name, toolCall.function.arguments),
      });
    });
  }

  throw new Error('Pip reached the action limit for one request. Try asking for one change at a time.');
};
