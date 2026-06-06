import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // Helper function for OpenRouter API with Fallback mechanism
  let currentModel = "openrouter/owl-alpha";

  const callAI = async (prompt: string, model: string | undefined = undefined, jsonMode: boolean = false) => {
    const targetModel = model || currentModel;
    
    const fetchWithTimeout = async (m: string, timeoutMs: number) => {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), timeoutMs);
      
      try {
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "https://ai.studio/build",
            "X-Title": "USSR Official Simulator",
          },
          body: JSON.stringify({
            model: m,
            messages: [{ role: "user", content: prompt }],
            response_format: jsonMode ? { type: "json_object" } : undefined,
          }),
          signal: controller.signal
        });
        clearTimeout(id);
        return response;
      } catch (err) {
        clearTimeout(id);
        throw err;
      }
    };

    try {
      // Try with current (primary) model
      const response = await fetchWithTimeout(targetModel, 12000); // 12 seconds timeout for primary
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Model ${targetModel} failed: ${response.status} ${errorText}`);
      }
      const data = await response.json();
      return data.choices[0].message.content;
    } catch (e: any) {
      // If the failed model was owl-alpha, switch to Gemini Flash permanently for this session
      if (targetModel === "openrouter/owl-alpha") {
        console.warn("Owl Alpha failed or timed out. Switching to Gemini Flash 1.5 as fallback...");
        currentModel = "google/gemini-flash-1.5";
        
        // Retry with fallback (no short timeout here)
        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "https://ai.studio/build",
            "X-Title": "USSR Official Simulator",
          },
          body: JSON.stringify({
            model: currentModel,
            messages: [{ role: "user", content: prompt }],
            response_format: jsonMode ? { type: "json_object" } : undefined,
          })
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Fallback model Gemini Flash failed: ${response.status} ${errorText}`);
        }
        const data = await response.json();
        return data.choices[0].message.content;
      }
      // If it wasn't owl-alpha (already fallback or specific model), just rethrow
      throw e;
    }
  };

  // 1. Generate Agenda for Politburo Meeting
  app.post("/api/politburo/generate-agenda", async (req, res) => {
    try {
      const { month, year, logs, historicalPhase } = req.body;
      
      const prompt = `Ты - опытный аппаратчик ЦК КПСС. Год: ${year}, Месяц: ${month}. Эпоха: ${historicalPhase}.
Последние события в стране и регионах:
${logs.slice(0, 10).join("\n")}

Сформируй повестку для еженедельного заседания Политбюро. Она должна отражать реальные или выдуманные (но правдоподобные для этого времени и событий) проблемы. 
Повестка должна содержать:
1. Заголовок (тема заседания)
2. Краткое описание проблемы.
3. 2-3 возможных варианта решения (кратко).

Верни ответ ТОЛЬКО в формате JSON:
{
  "title": "...",
  "description": "...",
  "options": [
     "Вариант 1: ...",
     "Вариант 2: ..."
  ]
}
Без markdown блоков, только чистый JSON.`;

      const text = await callAI(prompt, undefined, true);
      res.json(JSON.parse(text || '{}'));
    } catch (e: any) {
      console.error(e);
      res.status(500).json({ error: e.message || "Failed to generate agenda" });
    }
  });

  // 2. Simulate Politburo Meeting Responses and Votes
  app.post("/api/politburo/simulate-meeting", async (req, res) => {
    try {
      const { agenda, options, members, myPositionIndex } = req.body;
      
      const membersInfo = members.map((m: any) => `- ${m.name} (Ранг: ${m.partyRank}, Фракция: ${m.faction}, Должность: ${m.currentOrgName}). Верность фракции: ${m.competence}, Амбиции: ${m.ambition}`).join("\n");

      const prompt = `Ты проводишь заседание Политбюро ЦК КПСС. Повестка:
Тема: ${agenda.title}
Описание: ${agenda.description}
Варианты решений:
${options.map((opt: string, i: number) => `${i + 1}. ${opt}`).join("\n")}

Присутствуют следующие члены Политбюро и кандидаты в члены:
${membersInfo}

Мнение игрока (если он член Политбюро) - поддерживает вариант ${typeof myPositionIndex === 'number' ? myPositionIndex + 1 : 'пока не высказался'}.

Для КАЖДОГО присутствующего члена (даже без права голоса) сначала сгенерируй короткую яркую реплику в стиле советского номенклатурщика (отражающую его позицию, фракцию, амбиции и лояльность), а только затем его голос.
Голосовать (поле vote) могут только Члены Политбюро (POLITBURO_MEMBER). Кандидаты в члены (POLITBURO_CANDIDATE) обязаны выдать реплику (поле speech), но их голос (vote) должен быть строго null.

Верни ТОЛЬКО JSON формат (массив opinions):
{
  "opinions": [
    {
      "memberId": "id-члена",
      "speech": "Короткая реплика в советском партийном стиле...",
      "vote": 1 // номер выбранного варианта (1, 2...) или null если кандидат
    }
  ]
}
Без markdown.`;

      const text = await callAI(prompt, undefined, true);
      res.json(JSON.parse(text || '{}'));
    } catch (e: any) {
      console.error(e);
      res.status(500).json({ error: e.message || "Failed to simulate meeting" });
    }
  });

  // 3. Phone call with AI member
  app.post("/api/politburo/phone-call", async (req, res) => {
    try {
      const { member, playerProfile, history, message, agendaContext } = req.body;
      
      const prompt = `Ты отыгрываешь роль (в чате по вертушке) члена Политбюро ЦК КПСС:
Имя: ${member.name}
Должность: ${member.currentOrgName}
Фракция: ${member.faction}
Амбиции: ${member.ambition}/100

Игрок (звонящий):
Имя: ${playerProfile.name}
Должность: ${playerProfile.currentOrgName}
Репутация: ${playerProfile.reputation}
Лояльность фракции: ${playerProfile.loyalty}

Текущая повестка, которая будет обсуждаться на днях:
${agendaContext ? `Тема: ${agendaContext.title}\n${agendaContext.description}` : "Пока повестки нет."}

Игрок просит тебя в диалоге о политической поддержке, ресурсах или пытается убедить проголосовать определенным образом. 
Веди диалог в стилистике советского номенклатурщика (где-то пафосно, где-то осторожно, между строк, используя партийный жаргон). Если игрок убедителен или вы из одной фракции, соглашайся (неявно или прямо), иначе юли или отказывай.

История сообщений (последние):
${history.map((h: any) => `${h.role === 'user' ? 'Игрок' : member.name}: ${h.content}`).join("\n")}

Игрок говорит: "${message}"

Напиши свой ответ от лица ${member.name}. Напиши только сам ответ (текстом).`;

      const text = await callAI(prompt);
      res.json({ reply: text });
    } catch (e: any) {
      console.error(e);
      res.status(500).json({ error: e.message || "Failed to simulate call" });
    }
  });

  // 4. Generate dynamic event
  app.post("/api/events/generate", async (req, res) => {
    try {
      const { year, month, regionAssignment, logs } = req.body;
      
      const prompt = `Ты мастер игры (ИИ) в симуляторе советского чиновника. Год: ${year}, Месяц: ${month}. Регион игрока: ${regionAssignment}.
Последние события игры:
${logs.slice(0, 5).join("\n")}

Сгенерируй случайное динамическое сюжетное событие, с которым столкнулся игрок в своей работе. Желательно, чтобы оно было связано с особенностями времени и случайным жизненным аспектом региональной работы (производство, интриги, социалка, безопасность).

Верни ТОЛЬКО JSON:
{
  "title": "Название события",
  "description": "Описание ситуации, требующей решения игрока",
  "choices": [
    {
      "text": "Текст выбора 1",
      "effects": { "budget": 1000, "stability": -5 } // поля опциональны: budget, stability, support, score, politicalCapital, reputation, scandalRisk. Можно оставить пустым.
    },
    ...
  ]
}
Без markdown.`;

      const text = await callAI(prompt, undefined, true);
      res.json(JSON.parse(text || '{}'));
    } catch (e: any) {
      console.error(e);
      res.status(500).json({ error: e.message || "Failed to generate event" });
    }
  });


  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
