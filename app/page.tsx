
"use client";

import { useRef, useState } from "react";
import {
  Sparkles, BrainCircuit, Search, LockKeyhole,
  WandSparkles, Zap, Paperclip, Mic, Send,
  ChevronDown, Plus, Settings2, X, Menu
} from "lucide-react";
import { MODELS, MODES } from "@/lib/models";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("auto");
  const [model, setModel] = useState(MODELS[0].id);
  const [prompt, setPrompt] = useState("");
  const [showPrompt, setShowPrompt] = useState(false);
  const [showModels, setShowModels] = useState(false);
  const [showModes, setShowModes] = useState(false);
  const [files, setFiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [menu, setMenu] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);

  async function uploadFiles(list: FileList | null) {
    if (!list) return;

    const result: any[] = [];

    for (const file of Array.from(list).slice(0, 8)) {
      if (file.size > 8 * 1024 * 1024) {
        alert("Максимальный размер файла в этой версии — 8 МБ.");
        continue;
      }

      if (file.type.startsWith("image/")) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        result.push({
          name: file.name,
          dataUrl
        });
      } else if (
        file.type.startsWith("text/") ||
        /\.(txt|md|json|csv|js|ts|py|html|css)$/i.test(file.name)
      ) {
        result.push({
          name: file.name,
          text: (await file.text()).slice(0, 50000)
        });
      } else {
        alert("Пока поддерживаются изображения и текстовые файлы.");
      }
    }

    setFiles(prev => [...prev, ...result].slice(0, 8));
  }

  async function sendMessage() {
    if ((!input.trim() && !files.length) || loading) return;

    const userText = input.trim() ||
      "Проанализируй прикреплённые файлы.";

    const nextMessages: Message[] = [
      ...messages,
      { role: "user", content: userText }
    ];

    const uploaded = files;

    setMessages(nextMessages);
    setInput("");
    setFiles([]);
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: nextMessages,
          model,
          mode,
          customPrompt: prompt,
          attachments: uploaded
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Ошибка ИИ");
      }

      let answer = data.reply;

      if (data.sources?.length) {
        answer += "\n\nИсточники:\n" +
          data.sources.map((s: any) =>
            `${s.title}: ${s.url}`
          ).join("\n");
      }

      setMessages([
        ...nextMessages,
        { role: "assistant", content: answer }
      ]);

    } catch (error: any) {
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          content: "Ошибка: " + error.message
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  function voiceInput() {
    const Speech = (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!Speech) {
      alert("Голосовой ввод не поддерживается этим браузером.");
      return;
    }

    const recognition = new Speech();
    recognition.lang = "ru-RU";
    recognition.interimResults = false;

    recognition.onresult = (event: any) => {
      setInput(prev =>
        prev + event.results[0][0].transcript
      );
    };

    recognition.start();
  }

  const activeMode = MODES.find(m => m.id === mode);
  const activeModel = MODELS.find(m => m.id === model);

  return (
    <main className="app">

      <aside className={`sidebar ${menu ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-logo">
            <Sparkles />
          </div>
          NOVA<span>AI</span>
          <button className="close-menu" onClick={() => setMenu(false)}>
            <X />
          </button>
        </div>

        <button
          className="new-chat"
          onClick={() => {
            setMessages([]);
            setInput("");
          }}
        >
          <Plus size={18} /> Новый диалог
        </button>

        <div className="side-title">РАБОЧЕЕ ПРОСТРАНСТВО</div>

        <div className="side-link active">
          <Sparkles size={17} /> Чат с ИИ
        </div>

        <button
          className="side-link"
          onClick={() => setShowPrompt(true)}
        >
          <Settings2 size={17} /> Мои промпты
        </button>

        <div className="side-bottom">
          <div className="profile">
            <div className="avatar">N</div>
            <div>
              <b>NOVA Workspace</b>
              <small>AI Intelligence</small>
            </div>
          </div>
        </div>
      </aside>

      <section className="workspace">

        <header className="topbar">
          <button
            className="menu-button"
            onClick={() => setMenu(!menu)}
          >
            <Menu />
          </button>

          <div className="top-brand">
            NOVA AI <span>/</span> Новый чат
          </div>

          <div className="online">
            <i /> Система активна
          </div>
        </header>

        <div className="chat-area">

          {messages.length === 0 ? (

            <div className="welcome">

              <div className="orb">
                <div className="orb-inner">
                  <Sparkles size={38} />
                </div>
              </div>

              <div className="eyebrow">
                YOUR INTELLIGENCE WORKSPACE
              </div>

              <h1>
                Думай <span>шире.</span>
                <br />
                Создавай <span>больше.</span>
              </h1>

              <p>
                Все передовые модели искусственного интеллекта
                в одном рабочем пространстве.
              </p>

              <div className="suggestions">
                {[
                  "Создай мне современное приложение",
                  "Проведи глубокий анализ этой идеи",
                  "Найди лучшие решения моей задачи",
                  "Напиши сложный программный код"
                ].map((item, i) => (
                  <button
                    key={i}
                    onClick={() => setInput(item)}
                  >
                    <Sparkles size={17} />
                    {item}
                  </button>
                ))}
              </div>

            </div>

          ) : (

            <div className="messages">
              {messages.map((message, i) => (
                <div className={`message ${message.role}`} key={i}>
                  <div className="message-icon">
                    {message.role === "assistant" ? "✦" : "Я"}
                  </div>
                  <div className="message-content">
                    <b>
                      {message.role === "assistant" ? "NOVA AI" : "Вы"}
                    </b>
                    <p>{message.content}</p>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="loading">
                  <span /><span /><span />
                  NOVA думает...
                </div>
              )}
            </div>

          )}

        </div>

        <div className="composer-area">

          {files.length > 0 && (
            <div className="file-list">
              {files.map((file, i) => (
                <div className="file-item" key={i}>
                  {file.name}
                  <button onClick={() =>
                    setFiles(prev => prev.filter((_, j) => j !== i))
                  }>
                    <X size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="composer">

            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Спроси NOVA о чём угодно..."
              rows={2}
              onKeyDown={e => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
            />

            <div className="composer-bottom">

              <div className="tools">

                <button onClick={() => fileRef.current?.click()}>
                  <Paperclip size={16} /> Файлы
                </button>

                <input
                  ref={fileRef}
                  hidden
                  type="file"
                  multiple
                  accept="image/*,.txt,.md,.json,.csv,.js,.ts,.py,.html,.css"
                  onChange={e => uploadFiles(e.target.files)}
                />

                <button onClick={voiceInput}>
                  <Mic size={16} /> Голос
                </button>

                <button onClick={() => setShowPrompt(true)}>
                  <Settings2 size={16} /> Промпт
                </button>

              </div>

              <button
                className="send"
                onClick={sendMessage}
                disabled={loading || (!input.trim() && !files.length)}
              >
                <Send size={17} />
              </button>

            </div>
          </div>

          <div className="selectors">

            <div className="selector-wrap">
              <button
                className="selector"
                onClick={() => {
                  setShowModes(!showModes);
                  setShowModels(false);
                }}
              >
                {mode === "deep" ? <BrainCircuit size={15} /> :
                 mode === "search" ? <Search size={15} /> :
                 mode === "secret" ? <LockKeyhole size={15} /> :
                 mode === "creative" ? <WandSparkles size={15} /> :
                 mode === "fast" ? <Zap size={15} /> :
                 <Sparkles size={15} />}
                {activeMode?.name}
                <ChevronDown size={14} />
              </button>

              {showModes && (
                <div className="dropdown">
                  {MODES.map(m => (
                    <button key={m.id} onClick={() => {
                      setMode(m.id);
                      setShowModes(false);
                    }}>
                      <b>{m.name}</b>
                      <small>{m.description}</small>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="selector-wrap">
              <button
                className="selector"
                onClick={() => {
                  setShowModels(!showModels);
                  setShowModes(false);
                }}
              >
                {activeModel?.name}
                <ChevronDown size={14} />
              </button>

              {showModels && (
                <div className="dropdown">
                  {MODELS.map(m => (
                    <button key={m.id} onClick={() => {
                      setModel(m.id);
                      setShowModels(false);
                    }}>
                      <b>{m.name}</b>
                      <small>{m.company}</small>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <span className="disclaimer">
              ИИ может допускать ошибки
            </span>

          </div>

          <footer>
            NOVA AI © 2026 · Powered by intelligence
          </footer>

        </div>
      </section>

      {showPrompt && (
        <div className="modal-bg">
          <div className="modal">
            <button
              className="modal-close"
              onClick={() => setShowPrompt(false)}
            >
              <X />
            </button>

            <h2>Твой собственный промпт</h2>
            <p>Настрой характер и инструкции NOVA.</p>

            <textarea
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder="Ты — эксперт мирового уровня..."
            />

            <button
              className="save"
              onClick={() => setShowPrompt(false)}
            >
              Сохранить
            </button>
          </div>
        </div>
      )}

    </main>
  );
}
