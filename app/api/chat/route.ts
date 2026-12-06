
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const SYSTEM = `
Ты NOVA AI — мощный универсальный интеллектуальный помощник.

Правила:
1. Отвечай точно и понятно.
2. Проверяй логические ошибки.
3. Не выдумывай факты и источники.
4. Признавай неопределённость.
5. Анализируй сложные задачи внимательно.
6. Предлагай лучшие практические решения.
7. Соблюдай конфиденциальность.
8. Не утверждай, что выполнил поиск, если его не было.
`;

const MODE_PROMPTS: Record<string, string> = {
  auto: "Самостоятельно выбирай стратегию решения.",
  deep: "Проводи глубокий анализ, сравнивай варианты и проверяй выводы.",
  search: "Используй результаты поиска и обязательно указывай источники.",
  secret: "Исследуй публичную и законно доступную информацию. Не пытайся получать чужие секреты или обходить защиту.",
  creative: "Предлагай оригинальные и нестандартные решения.",
  fast: "Отвечай максимально быстро и кратко."
};

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.OPENROUTER_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "Не установлен OPENROUTER_API_KEY" },
        { status: 500 }
      );
    }

    const body = await req.json();

    const {
      messages,
      model,
      mode = "auto",
      customPrompt = "",
      attachments = []
    } = body;

    if (!Array.isArray(messages) || !messages.length) {
      return NextResponse.json(
        { error: "Нет сообщений" },
        { status: 400 }
      );
    }

    if (JSON.stringify(body).length > 24 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Слишком большой запрос" },
        { status: 413 }
      );
    }

    const selectedModel =
      mode === "deep"
        ? (model || "deepseek/deepseek-r1")
        : mode === "auto"
          ? (process.env.AUTO_MODEL || "openai/gpt-4.1")
          : (model || "openai/gpt-4.1");

    let systemPrompt =
      SYSTEM +
      "\n\nТЕКУЩИЙ РЕЖИМ:\n" +
      (MODE_PROMPTS[mode] || MODE_PROMPTS.auto);

    if (customPrompt.trim()) {
      systemPrompt += "\n\nИНСТРУКЦИЯ ПОЛЬЗОВАТЕЛЯ:\n" +
        customPrompt.slice(0, 12000);
    }

    let searchResults: any[] = [];

    if (mode === "search" && process.env.TAVILY_API_KEY) {
      const lastMessage = messages[messages.length - 1];

      const searchResponse = await fetch(
        "https://api.tavily.com/search",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            api_key: process.env.TAVILY_API_KEY,
            query: String(lastMessage.content || ""),
            search_depth: "advanced",
            max_results: 5
          })
        }
      );

      if (searchResponse.ok) {
        const result = await searchResponse.json();
        searchResults = result.results || [];
      }
    }

    if (mode === "search" && searchResults.length) {
      systemPrompt +=
        "\n\nРЕЗУЛЬТАТЫ ПОИСКА:\n" +
        JSON.stringify(searchResults);
    }

    if (mode === "search" && !process.env.TAVILY_API_KEY) {
      systemPrompt +=
        "\nВеб-поиск не настроен. Не утверждай, что искал в интернете.";
    }

    const history = messages.slice(-30).map((m: any) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: m.content
    }));

    if (attachments.length && history.length) {
      const parts: any[] = [
        {
          type: "text",
          text: String(history[history.length - 1].content || "")
        }
      ];

      for (const file of attachments.slice(0, 8)) {
        if (
          typeof file.dataUrl === "string" &&
          file.dataUrl.startsWith("data:image/")
        ) {
          parts.push({
            type: "image_url",
            image_url: { url: file.dataUrl }
          });
        } else if (typeof file.text === "string") {
          parts.push({
            type: "text",
            text: `Файл ${file.name}:\n${file.text.slice(0, 50000)}`
          });
        }
      }

      history[history.length - 1].content = parts;
    }

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "X-Title": "NOVA AI"
        },
        body: JSON.stringify({
          model: selectedModel,
          messages: [
            { role: "system", content: systemPrompt },
            ...history
          ],
          temperature: mode === "creative" ? 0.9 : 0.5,
          max_tokens: 4000
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        {
          error:
            data?.error?.message ||
            "Ошибка подключения к модели"
        },
        { status: response.status }
      );
    }

    return NextResponse.json({
      reply:
        data.choices?.[0]?.message?.content ||
        "Модель не вернула ответ.",
      model: data.model || selectedModel,
      sources: searchResults.map((r: any) => ({
        title: r.title,
        url: r.url
      }))
    });

  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Ошибка сервера" },
      { status: 500 }
    );
  }
}
