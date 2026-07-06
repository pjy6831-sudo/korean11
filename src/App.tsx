import React, { useState, useEffect } from "react";
import { 
  BookOpen, 
  Sparkles, 
  HelpCircle, 
  Tag, 
  Copy, 
  Check, 
  RotateCcw, 
  PenTool, 
  MessageSquare, 
  Heart, 
  Info,
  ChevronRight,
  ArrowRight,
  Bookmark,
  QrCode,
  Share2,
  X
} from "lucide-react";

interface AIResponse {
  questions: string[];
  keywords: string[];
  feedback: string;
}

// Example prompts that students can use to try out the app
const EXAMPLES = [
  {
    title: "쑥스러운 도망 🏃‍♂️",
    text: "점순이와 나는 얼굴이 빨개져서 서로 눈치만 보다가 아무 말도 못 하고 각자 집으로 헐레벌떡 뛰어 도망간다."
  },
  {
    title: "엄마한테 들통나다! 👵",
    text: "다음 날 아침, 닭이 죽은 걸 알아챈 엄마가 마당에서 빗자루를 들고 범인을 찾기 시작하고, 나는 가슴이 두근거려 숨는다."
  },
  {
    title: "비밀 동맹 체결 🤝",
    text: "점순이가 닭 죽은 걸 비밀로 해주는 대신, 매일 감자를 하나씩 구워 자신에게 갖다달라고 부탁한다."
  },
  {
    title: "어색한 눈인사 😉",
    text: "그날 이후로 동네 길목에서 마주칠 때마다 점순이는 일부러 콧방귀를 뀌고 지나가지만, 몰래 뒤돌아보며 장난기 어린 눈빛을 보낸다."
  }
];

export default function App() {
  const [studentIdea, setStudentIdea] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AIResponse | null>(null);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMsg, setNotificationMsg] = useState("");
  const [copiedKeywords, setCopiedKeywords] = useState<string[]>([]);
  const [userMemo, setUserMemo] = useState("");
  const [activeTab, setActiveTab] = useState<"book" | "guide">("book");
  const [showShareModal, setShowShareModal] = useState(false);
  const [currentUrl, setCurrentUrl] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      // In development or preview, we want the current URL
      setCurrentUrl(window.location.href);
    }
  }, []);

  // Show a toast message
  const triggerToast = (msg: string) => {
    setNotificationMsg(msg);
    setShowNotification(true);
    setTimeout(() => {
      setShowNotification(false);
    }, 2000);
  };

  const handleApplyExample = (text: string) => {
    setStudentIdea(text);
    triggerToast("💡 예시 아이디어가 입력창에 들어갔어요!");
  };

  const handleCopyText = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    triggerToast(`📋 ${type} 복사 완료!`);
  };

  const handleToggleKeyword = (keyword: string) => {
    if (copiedKeywords.includes(keyword)) {
      setCopiedKeywords(copiedKeywords.filter(k => k !== keyword));
      // Remove from memo if present
      setUserMemo(prev => {
        const words = prev.split(", ").filter(w => w !== keyword);
        return words.join(", ");
      });
    } else {
      setCopiedKeywords([...copiedKeywords, keyword]);
      // Append to memo
      setUserMemo(prev => {
        const trimmed = prev.trim();
        if (!trimmed) return keyword;
        if (trimmed.endsWith(",") || trimmed.endsWith(".")) {
          return `${trimmed} ${keyword}`;
        }
        return `${trimmed}, ${keyword}`;
      });
      triggerToast(`✨ 키워드 '${keyword}'가 메모장에 추가되었어요!`);
    }
  };

  const handleReset = () => {
    setStudentIdea("");
    setResult(null);
    setError(null);
    setCopiedKeywords([]);
    setUserMemo("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentIdea.trim()) {
      setError("이어질 생각이나 단어, 문장을 입력해 주세요!");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/expand-idea", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ studentIdea }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "아이디어를 가져오는 중에 에러가 났어요.");
      }

      const data: AIResponse = await response.json();
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "서버 통신 오류가 발생했어요. 다시 한번 시도해주세요!");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fffbeb] font-sans text-slate-800 pb-16 transition-all">
      {/* Dynamic Toast Notification */}
      {showNotification && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 bg-amber-500 text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2 border border-amber-300 animate-bounce font-medium text-sm">
          <Sparkles className="w-4 h-4" />
          <span>{notificationMsg}</span>
        </div>
      )}

      {/* Decorative top border representing Camellia colors */}
      <div className="h-3 bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-300 w-full" />

      {/* Header section with Camellia design */}
      <header className="max-w-6xl mx-auto px-4 pt-8 pb-4 text-center">
        <div className="flex flex-wrap items-center justify-center gap-2 mb-3">
          <div className="inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-amber-100 text-amber-800 text-xs font-semibold border border-amber-200">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>중학교 2학년 국어 활동 - 창의적 상상력 키우기</span>
          </div>
          <button
            onClick={() => setShowShareModal(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-sm transition-all hover:scale-105 border border-emerald-400 cursor-pointer"
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>📢 우리 반 공유하기 (QR & 링크)</span>
          </button>
        </div>
        
        <h1 className="text-4xl md:text-5xl font-accent font-bold text-amber-900 tracking-tight flex items-center justify-center gap-2">
          🌸 알싸하고 향긋한 노란 동백꽃 뒷이야기 상상소
        </h1>
        <p className="mt-3 text-slate-600 max-w-2xl mx-auto text-sm md:text-base font-serif">
          &ldquo;알싸한 그리고 향긋한 그 내음새에 나는 온 정신이 그만 아찔하였다.&rdquo;<br/>
          점순이와 나의 뒷이야기는 어떻게 흘러갔을까요? 소소한 단어나 문장만 적어도 AI 선생님이 멋진 질문과 키워드로 상상을 쑥쑥 넓혀줄게요!
        </p>
      </header>

      {/* Main Body */}
      <main className="max-w-6xl mx-auto px-4 mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Novel text & Activity info (5 columns) */}
        <section className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Navigation for Left box */}
          <div className="flex bg-amber-100/60 p-1 rounded-xl border border-amber-200/60">
            <button
              onClick={() => setActiveTab("book")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all ${
                activeTab === "book" 
                  ? "bg-white text-amber-900 shadow-sm" 
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>📖 마지막 장면 원문 보기</span>
            </button>
            <button
              onClick={() => setActiveTab("guide")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all ${
                activeTab === "guide" 
                  ? "bg-white text-amber-900 shadow-sm" 
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Info className="w-4 h-4" />
              <span>✍️ 이어쓰기 꿀팁 가이드</span>
            </button>
          </div>

          {/* Book Content / Guide Box */}
          <div className="bg-white rounded-3xl p-6 shadow-md border-2 border-amber-100 min-h-[450px] flex flex-col justify-between">
            {activeTab === "book" ? (
              <div className="flex flex-col h-full justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4 pb-2 border-b border-amber-50">
                    <span className="text-amber-800 font-bold font-serif flex items-center gap-1.5 text-base">
                      <Bookmark className="w-4 h-4 fill-amber-500 text-amber-500" />
                      동백꽃의 마지막 장면
                    </span>
                    <span className="text-xs text-slate-400 font-mono">김유정 소설</span>
                  </div>
                  
                  {/* Text panel designed like a beautiful classic page */}
                  <div className="font-serif leading-relaxed text-slate-700 text-sm md:text-base space-y-4 max-h-[380px] overflow-y-auto pr-2">
                    <p>나는 멍하니 섰다가 점순이가 매섭게 눈을 홉뜨고 닥치는 바람에 뒤로 벌렁 나자빠졌다.</p>
                    <p>&ldquo;이놈아! 너 왜 남의 닭을 때려죽이니?&rdquo;</p>
                    <p>&ldquo;그럼 어때?&rdquo;하고 일어나다가</p>
                    <p>&ldquo;뭐, 이 자식아! 누 집 닭인데?&rdquo;하고 복장을 떼미는 바람에 다시 벌렁 자빠졌다. 그러고 나서 가만히 생각을 하니 분하기도 하고 무안도 스럽고, 또 한편 일을 저질렀으니 인젠 땅이 떨어지고 집도 내쫓기고 해야 될는지 모른다.</p>
                    <p>나는 비슬비슬 일어나며 소맷자락으로 눈을 가리고는 얼김에 엉, 하고 울음을 놓았다. 그러다 점순이가 앞으로 다가와서</p>
                    <p>&ldquo;그럼 너 이담부텀 안 그럴 테냐?&rdquo;하고 물을 때에야 비로소 살길을 찾은 듯싶었다. 나는 눈물을 우선 씻고 뭘 안 그러는지 명색도 모르건만</p>
                    <p>&ldquo;그래!&rdquo; 하고 무턱대고 대답하였다.</p>
                    <p>&ldquo;요담부터 또 그래 봐라. 내 자꾸 못살게 굴 테니!&rdquo;</p>
                    
                    <p>&ldquo;그래그래, 인젠 안 그럴 테야!&rdquo;</p>
                    <p>&ldquo;닭 죽은 건 염려 마라. 내 안 이를 테니.&rdquo;</p>
                    <p>그리고 뭣에 떠다밀렸는지 나의 어깨를 짚은 채 그대로 픽 쓰러진다. 그 바람에 나의 몸뚱이도 겹쳐서 쓰러지며 한창 피어 퍼드러진 노란 동백꽃 속으로 폭 파묻혀 버렸다.</p>
                    <p>알싸한 그리고 향긋한 그 내음새에 나는 땅이 꺼지는 듯이 온 정신이 그만 아찔하였다.</p>
                    <p>&ldquo;아무 말 마라?&rdquo;</p>
                    <p>&ldquo;그래!&rdquo;</p>
                    <p>조금 있더니 요 아래서</p>
                    <p>&ldquo;점순아! 점순아! 이년이 바느질을 하다 말구 어딜 갔어?&rdquo;하고 어딜 갔다 온 듯싶은 그 어머니가 역정이 대단히 났다.</p>
                    <p>점순이가 겁을 잔뜩 집어먹고 꽃 밑을 살금살금 기어서 산 아래로 내려간 다음 나는 바위를 끼고 엉금엉금 기어서 산 위로 치빼지 않을 수 없었다.</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-amber-50 mt-4 text-center">
                  <p className="text-xs text-slate-400">
                    * 소설 속 노란 동백꽃은 강원도 사투리로, 진짜Camellia가 아닌 봄에 가장 먼저 노랗게 피는 <strong>&lsquo;생강나무 꽃&rsquo;</strong>이랍니다!
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col h-full justify-between">
                <div>
                  <span className="text-amber-800 font-bold font-serif flex items-center gap-1.5 text-base mb-4 pb-2 border-b border-amber-50">
                    <PenTool className="w-4 h-4 text-amber-600" />
                    중2 수준 이어쓰기 핵심 3원칙
                  </span>
                  
                  <div className="space-y-5">
                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-amber-200 text-amber-900 flex items-center justify-center text-xs font-bold font-mono">1</div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-800">성격과 말투 지키기</h4>
                        <p className="text-xs text-slate-500 mt-1">
                          어리숙하지만 속 깊은 &apos;나&apos;의 사투리나 매력적이고 드센 대장부 같은 &apos;점순이&apos;의 개성 넘치는 캐릭터를 그대로 유지해 보세요!
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-amber-200 text-amber-900 flex items-center justify-center text-xs font-bold font-mono">2</div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-800">인과관계 생각하기</h4>
                        <p className="text-xs text-slate-500 mt-1">
                          &apos;점순이네 수닭을 죽인 사건&apos;과 &apos;동백꽃 숲에 파묻힌 일&apos;은 마름과 소작인의 관계나 소문으로 이어질 수 있어요. 뒷수습은 어떻게 될까요?
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-amber-200 text-amber-900 flex items-center justify-center text-xs font-bold font-mono">3</div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-800">감정 변화 묘사하기</h4>
                        <p className="text-xs text-slate-500 mt-1">
                          처음에는 점순이가 미웠던 주인공이 이제는 어떤 감정을 느끼게 되었을까요? 쑥스러움, 설렘, 미안함 등 미묘한 사춘기 청소년의 감정을 담아봐요.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-yellow-50/50 rounded-2xl p-4 border border-yellow-100/60 mt-6">
                  <p className="text-xs text-amber-900 leading-relaxed font-serif">
                    💡 <strong>힌트:</strong> 글을 처음부터 완벽하게 다 쓸 필요는 없어요! &quot;점순이가 메밀꽃을 내밀었다&quot;거나 &quot;엄마한테 걸려서 점순이가 쉴드쳐 준다&quot; 같은 귀엽고 짧은 생각 한 조각만 적어도 충분하답니다!
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Quick Examples Box */}
          <div className="bg-amber-50/60 rounded-3xl p-5 border border-amber-200/50">
            <h3 className="text-sm font-bold text-amber-900 mb-3 flex items-center gap-1">
              <span>💡 상상이 막막하다면? 친구들의 아이디어 예시 클릭하기</span>
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {EXAMPLES.map((example, idx) => (
                <button
                  key={idx}
                  onClick={() => handleApplyExample(example.text)}
                  className="bg-white hover:bg-amber-100/50 p-2.5 rounded-xl border border-slate-100 text-left transition-all hover:border-amber-300 text-xs shadow-sm hover:scale-[1.01]"
                >
                  <p className="font-semibold text-amber-800 mb-0.5">{example.title}</p>
                  <p className="text-slate-500 line-clamp-2 leading-snug">{example.text}</p>
                </button>
              ))}
            </div>
          </div>

        </section>

        {/* Right Side: Idea input (7 columns) */}
        <section className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Main Workspace Box */}
          <div className="bg-white rounded-3xl p-6 md:p-8 shadow-md border-2 border-amber-100">
            
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="flex items-center justify-between">
                <label htmlFor="idea-textarea" className="font-serif font-bold text-lg md:text-xl text-slate-800 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-yellow-400 text-white flex items-center justify-center font-sans text-sm">💡</span>
                  <span>내가 상상한 동백꽃 뒷이야기는?</span>
                </label>
                <span className="text-xs font-semibold text-slate-400 bg-slate-100 px-2 py-1 rounded">
                  글자 수: {studentIdea.length}자
                </span>
              </div>

              <p className="text-xs text-slate-500 leading-normal">
                단어, 아주 짧은 한 문장, 또는 구체적인 장면 등 무엇이든 괜찮아요! 머릿속에 떠오른 조각 생각을 자유롭게 자유롭게 적어 보세요.
              </p>

              <div className="relative">
                <textarea
                  id="idea-textarea"
                  rows={4}
                  value={studentIdea}
                  onChange={(e) => setStudentIdea(e.target.value)}
                  placeholder="예) 점순이가 닭 싸움에서 자기네 닭이 먼저 시비를 건 거라고 부모님한테 거짓말을 해주고, 내 손을 덥석 잡고는 과수원으로 뛰어간다."
                  className="w-full rounded-2xl border-2 border-amber-200/60 p-4 focus:border-amber-400 focus:ring-0 text-sm md:text-base leading-relaxed resize-none focus:outline-none bg-amber-50/10 placeholder-slate-400 transition-colors"
                />
                
                {studentIdea && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="absolute bottom-3 right-3 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700 transition-colors"
                    title="입력 초기화"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
              </div>

              {error && (
                <div className="p-3 bg-rose-50 text-rose-700 rounded-xl text-xs border border-rose-100 font-medium flex items-center gap-1.5 animate-shake">
                  <span>⚠️</span>
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading || !studentIdea.trim()}
                className={`w-full py-3 px-6 rounded-2xl font-bold text-white shadow-md flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5 ${
                  isLoading || !studentIdea.trim()
                    ? "bg-slate-300 cursor-not-allowed"
                    : "bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 shadow-amber-200"
                }`}
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>점순이와 닭을 분석하며 질문 만드는 중...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>AI 선생님에게 아이디어 조언 받기!</span>
                  </>
                )}
              </button>
            </form>

          </div>

          {/* Result Showcase */}
          {result ? (
            <div className="bg-white rounded-3xl p-6 md:p-8 shadow-md border-2 border-yellow-300 bg-gradient-to-br from-white to-amber-50/20 transition-all duration-300 animate-fadeIn">
              
              {/* Header inside Result */}
              <div className="flex items-center justify-between border-b-2 border-amber-100 pb-4 mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-yellow-400 flex items-center justify-center text-white text-lg">
                    👩‍🏫
                  </div>
                  <div>
                    <h3 className="font-serif font-bold text-slate-800 text-lg">AI 국어 선생님의 창의 돋보기</h3>
                    <p className="text-xs text-slate-400">학생의 아이디어로부터 출발하는 상상여행</p>
                  </div>
                </div>
                <button
                  onClick={handleReset}
                  className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1 py-1 px-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>다시 하기</span>
                </button>
              </div>

              {/* Feedback speech bubble */}
              <div className="relative bg-amber-50 rounded-2xl p-4 border border-amber-100 text-amber-900 text-sm mb-6 leading-relaxed">
                <div className="absolute top-4 -left-2 w-4 h-4 bg-amber-50 border-l border-b border-amber-100 rotate-45" />
                <p className="font-serif italic font-medium">
                  &ldquo;{result.feedback}&rdquo;
                </p>
              </div>

              {/* Two major outputs columns */}
              <div className="space-y-6">
                
                {/* 1. Questions */}
                <div>
                  <h4 className="font-serif font-bold text-base text-slate-800 mb-3 flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-amber-600" />
                    <span>❓ 상상력을 펼쳐줄 3가지 핵심 질문</span>
                  </h4>
                  
                  <div className="grid grid-cols-1 gap-3">
                    {result.questions.map((question, i) => (
                      <div 
                        key={i}
                        className="flex items-start gap-3 bg-slate-50 p-3.5 rounded-xl border border-slate-100 hover:border-amber-200 hover:bg-amber-50/20 transition-all group"
                      >
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-amber-100 text-amber-800 text-xs font-bold flex items-center justify-center mt-0.5">
                          {i + 1}
                        </span>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-slate-700 group-hover:text-amber-950">
                            {question}
                          </p>
                          <button
                            onClick={() => handleCopyText(question, "질문")}
                            className="mt-1 text-[11px] text-slate-400 hover:text-amber-700 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <Copy className="w-3 h-3" />
                            <span>질문 복사</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Keywords */}
                <div>
                  <h4 className="font-serif font-bold text-base text-slate-800 mb-2.5 flex items-center gap-2">
                    <Tag className="w-5 h-5 text-amber-600" />
                    <span>🏷️ 추천 단어 보따리</span>
                  </h4>
                  <p className="text-xs text-slate-400 mb-3 leading-normal">
                    글쓰기에 이 키워드들을 자연스럽게 녹여내면 글의 분위기가 훨씬 생생해져요.
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {result.keywords.map((keyword, i) => (
                      <span
                        key={i}
                        className="px-3 py-1.5 rounded-xl text-xs md:text-sm font-semibold bg-amber-50 text-amber-900 border border-amber-200/60 transition-all flex items-center gap-1"
                      >
                        <span>{keyword}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* 3. My Scratchpad (Interactivity for students) */}
                <div className="border-t-2 border-dashed border-amber-100 pt-6 mt-6">
                  <div className="bg-[#fffdf5] rounded-2xl p-5 md:p-6 border-2 border-amber-200">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span className="font-serif font-bold text-base md:text-lg text-amber-950 flex items-center gap-1.5">
                        <PenTool className="w-5 h-5 text-amber-700" />
                        나의 이어쓰기 메모장
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded">
                          글자 수: {userMemo.length}자
                        </span>
                        <button
                          onClick={() => handleCopyText(userMemo || studentIdea, "메모")}
                          disabled={!userMemo && !studentIdea}
                          className="text-xs md:text-sm bg-white hover:bg-slate-100 text-slate-700 font-bold border border-slate-200 px-3 py-1.5 rounded-xl flex items-center gap-1 transition-colors disabled:opacity-50 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>복사해서 숙제 제출하기</span>
                        </button>
                      </div>
                    </div>

                    <p className="text-xs md:text-sm text-slate-600 mb-4 leading-relaxed bg-amber-50/50 p-3 rounded-xl border border-amber-100">
                      AI 선생님이 준 질문에 대한 대답과 추천 받은 키워드, 그리고 자신의 생각을 바탕으로 뒷이야기의 대략적인 줄거리 개요를 7~10문장 정도(150자 내외)로 작성해보세요. 뒷이야기를 본격적으로 쓰기 앞서, 어떤 내용으로 흘러가는지 대략적인 줄거리를 쓰면 됩니다.
                    </p>

                    <textarea
                      value={userMemo}
                      onChange={(e) => setUserMemo(e.target.value)}
                      placeholder="여기에 생각난 내용이나 이야기의 조각들을 묶어서 줄거리 개요를 작성해 주세요!"
                      rows={5}
                      className="w-full bg-white rounded-xl border-2 border-amber-200 p-4 text-sm md:text-base focus:outline-none focus:border-amber-400 leading-relaxed placeholder-slate-400 resize-none shadow-inner"
                    />
                  </div>
                </div>

              </div>
              
            </div>
          ) : (
            <div className="bg-amber-50/20 border-2 border-dashed border-amber-200 rounded-3xl p-10 text-center flex flex-col items-center justify-center min-h-[350px]">
              <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center text-4xl mb-4 text-amber-400 border border-amber-100">
                🌱
              </div>
              <h3 className="font-serif font-bold text-amber-900 text-base mb-2">상상의 날개를 달아보세요</h3>
              <p className="text-xs text-slate-500 max-w-sm leading-relaxed">
                위 입력창에 동백꽃 마지막 부분 이후에 일어날 것 같은 아주 가벼운 생각을 적고 버튼을 누르시면, AI 국어 선생님이 깜짝 놀랄 만한 아이디어 보따리를 보내줄 거예요!
              </p>
              
              <div className="flex gap-4 mt-6 text-xs text-amber-800/80 font-medium">
                <span className="flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-amber-500" />
                  창의적 질문 3가지
                </span>
                <span className="flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-amber-500" />
                  맞춤형 단어 키워드
                </span>
                <span className="flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-amber-500" />
                  따뜻한 칭찬 피드백
                </span>
              </div>
            </div>
          )}

        </section>

      </main>

      {/* Decorative footer */}
      <footer className="max-w-6xl mx-auto px-4 mt-16 text-center text-xs text-slate-400 font-serif border-t border-amber-100/60 pt-6">
        <p>김유정의 소설 &lt;동백꽃&gt; 이어쓰기 아이디어 확장 도우미</p>
        <p className="mt-1 text-[10px]">본 프로그램은 인공지능이 글을 직접 대필해 주지 않으며, 학습자가 창의적으로 상상할 수 있는 질문과 키워드를 지원합니다.</p>
      </footer>

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl border-4 border-emerald-400 relative animate-fadeIn">
            {/* Close Button */}
            <button
              onClick={() => setShowShareModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="text-center mb-6">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-800 rounded-full flex items-center justify-center text-3xl mx-auto mb-3 border border-emerald-200">
                📢
              </div>
              <h3 className="text-xl md:text-2xl font-accent font-bold text-slate-800">
                우리 반 학생들과 활동 공유하기
              </h3>
              <p className="text-xs text-slate-400 mt-1 font-serif">
                태블릿 카메라로 QR코드를 비추거나 링크를 복사해 공유해 주세요!
              </p>
            </div>

            {/* Google Login Free Notice Card */}
            <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-4 mb-6 text-center shadow-inner">
              <div className="flex items-center justify-center gap-1.5 text-emerald-800 font-bold text-sm mb-1">
                <Check className="w-5 h-5 text-emerald-600 bg-emerald-100 rounded-full p-0.5" />
                <span>로그인 걱정 전혀 없음! (무료 & 즉시 이용)</span>
              </div>
              <p className="text-xs text-emerald-700 leading-normal">
                학생들은 구글 로그인이나 회원가입을 할 필요가 전혀 없습니다. <br />
                스마트폰이나 태블릿으로 접속하여 곧바로 상상을 시작할 수 있어요!
              </p>
            </div>

            {/* QR Code and link sharing options */}
            <div className="flex flex-col items-center gap-6">
              {/* QR Code */}
              <div className="bg-slate-50 p-4 rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(currentUrl)}`}
                  alt="QR Code"
                  className="w-[180px] h-[180px] bg-white p-2 rounded-xl shadow-sm"
                  referrerPolicy="no-referrer"
                />
                <span className="text-[11px] text-slate-500 font-bold mt-2">
                  태블릿 카메라로 이 QR코드를 찍으세요!
                </span>
              </div>

              {/* Link Input and Copy Button */}
              <div className="w-full">
                <label className="block text-xs font-bold text-slate-600 mb-1">
                  공유 링크 (패들렛이나 학습 게시판용)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    value={currentUrl}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-600 focus:outline-none"
                  />
                  <button
                    onClick={() => handleCopyText(currentUrl, "공유 링크")}
                    className="bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-sm flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>링크 복사</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Quick guide list */}
            <div className="mt-6 pt-5 border-t border-slate-100">
              <h4 className="text-xs font-bold text-slate-700 mb-2">💡 손쉬운 활용 방법:</h4>
              <ul className="text-[11px] text-slate-500 space-y-1 leading-normal list-disc list-inside">
                <li>이 QR코드를 교실 빔프로젝터 스크린에 띄워 학생들이 스캔하도록 유도하기</li>
                <li>링크를 패들렛(Padlet)이나 단체 온라인 소통 게시판에 업로드해 클릭하게 하기</li>
                <li>학생들은 스마트기기(태블릿/스마트폰)로 접속해 글쓰기 활동을 하고 복사하여 패들렛에 제출하기</li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
