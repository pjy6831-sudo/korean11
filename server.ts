import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// JSON parser
app.use(express.json());

// Lazy-loaded Gemini API client
let aiInstance: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing. Please set it in AI Studio Secrets panel.");
    }
    aiInstance = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// AI Idea Expansion Endpoint
app.post("/api/expand-idea", async (req, res) => {
  try {
    const { studentIdea } = req.body;

    if (!studentIdea || typeof studentIdea !== "string" || studentIdea.trim().length === 0) {
      return res.status(400).json({ error: "아이디어를 입력해주세요." });
    }

    const ai = getAIClient();

    const systemInstruction = `
너는 대한민국 중학교 2학년 국어 선생님이다. 
학생들이 김유정의 소설 <동백꽃>의 결말 뒷부분(이어질 내용)에 대한 자신의 아이디어를 입력하면, 그것을 분석하여 아이디어를 더 풍부하고 창의적으로 확장할 수 있도록 도와주는 역할을 한다.

[소설 <동백꽃> 배경 지식]
- 작가: 김유정, 1930년대 강원도 시골 마을을 배경으로 함.
- 등장인물: '나'(어리숙하고 순진한 소작농의 아들, 서술자), '점순이'(마름의 딸, '나'를 좋아하지만 괴롭히는 방식으로 관심을 표현하는 적극적인 소녀).
- 갈등: 점순이가 감자를 건넸으나 '나'가 거절하자, 점순이가 자신의 수탉으로 '나'의 씨닭을 쪼며 괴롭힘. '나'는 홧김에 점순이네 닭을 때려죽이고, 소작인 자리에서 쫓겨날까 봐 두려워 울음을 터트림.
- 결말 부분: 점순이가 "이담부텀 안 그럴 테냐?"라며 닭 죽은 일을 일러바치지 않겠다고 약속함. 그리고 '나'의 어깨를 짚고 쓰러지며 두 사람은 한창 피어 흐드러진 노란 동백꽃(생강나무 꽃) 속으로 파묻힘. '나'는 알싸하고 향긋한 냄새에 온 정신이 아찔해짐.

[임무]
학생이 작성한 이어쓰기 아이디어(단어 또는 짧은 문장)를 읽고, 다음 3가지를 생성하라:
1. 학생의 기발함을 칭찬하고 격려하면서, 질문을 통해 어떤 점을 더 상상해 볼 수 있을지 알려주는 따뜻하고 친절한 교사 말투의 피드백 메시지 (중학교 2학년 눈높이에 맞춰 반말이나 친근한 존댓말 '~해요' 등으로 2~3문장 작성).
2. 학생의 상상력을 더 자극하고, 사건/인물/배경을 구체화할 수 있도록 돕는 3가지 구체적인 질문 (예: "점순이가 집에 돌아가서 부모님께 뭐라고 변명했을까?", "닭이 죽은 걸 알아챈 마름(점순이 아버지)의 반응은 어땠을까?").
3. 소설의 분위기와 학생의 아이디어에 걸맞은 흥미로운 글쓰기 키워드 5~7가지 (예: "빨개진 얼굴", "부모님의 눈치", "비밀 약속", "닭 싸움", "생강나무 향기", "동네 소문").

[중요 규칙]
- 절대로 소설의 이어질 내용을 인공지능이 대신 써주지 말 것! 오직 질문과 키워드를 던져 학생 스스로 창작할 수 있는 '아이디어의 씨앗'만 제공해야 한다.
- 피드백은 중학생이 보기에 쉽고, 재미있고, 격려를 가득 담아서 작성하라.
`;

    const prompt = `학생이 작성한 소설 <동백꽃> 뒷부분 이어쓰기 아이디어:
"${studentIdea}"

이 아이디어를 바탕으로 3가지 질문, 5~7가지 키워드, 그리고 친절한 피드백을 JSON 형식으로 작성해줘.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.8,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "학생의 아이디어를 구체화할 수 있는 창의적인 질문 3가지"
            },
            keywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "이야기에 활용하면 좋은 흥미로운 관련 키워드 5~7가지"
            },
            feedback: {
              type: Type.STRING,
              description: "학생에게 격려와 힌트를 주는 따뜻한 피드백 (2~3문장)"
            }
          },
          required: ["questions", "keywords", "feedback"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("AI 응답을 생성하지 못했습니다.");
    }

    const data = JSON.parse(resultText.trim());
    return res.json(data);

  } catch (error: any) {
    console.error("AI Error:", error);
    return res.status(500).json({ 
      error: error.message || "서버 내부 오류가 발생했습니다. 잠시 후 다시 시도해주세요." 
    });
  }
});

// Vite & Static file handler
async function startServer() {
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
    console.log(`[Server] running on http://localhost:${PORT} with NODE_ENV=${process.env.NODE_ENV}`);
  });
}

startServer();
