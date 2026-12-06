
export const MODELS = [
  { id: "openai/gpt-4.1", name: "ChatGPT GPT-4.1", company: "OpenAI" },
  { id: "deepseek/deepseek-chat-v3-0324", name: "DeepSeek V3", company: "DeepSeek" },
  { id: "deepseek/deepseek-r1", name: "DeepSeek R1", company: "DeepSeek" },
  { id: "anthropic/claude-sonnet-4", name: "Claude Sonnet", company: "Anthropic" },
  { id: "x-ai/grok-3", name: "Grok 3", company: "xAI" },
  { id: "google/gemini-2.5-pro", name: "Gemini 2.5 Pro", company: "Google" },
  { id: "meta-llama/llama-4-maverick", name: "Llama 4", company: "Meta" }
];

export const MODES = [
  { id: "auto", name: "Авто", description: "Автоматический выбор" },
  { id: "deep", name: "Глубокое мышление", description: "Сложный анализ" },
  { id: "search", name: "Поиск", description: "Поиск информации в интернете" },
  { id: "secret", name: "Секрет", description: "Исследование открытых данных" },
  { id: "creative", name: "Творческий", description: "Креативные задачи" },
  { id: "fast", name: "Быстрый", description: "Мгновенные ответы" }
] as const;
