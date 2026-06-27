"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase/config";

export default function StudentPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [emotion, setEmotion] = useState("happy");
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);

  const emotions = [
    { id: "happy", label: "😆 행복해요", color: "bg-yellow-100 hover:bg-yellow-200 border-yellow-300 text-yellow-800" },
    { id: "good", label: "🙂 좋아요", color: "bg-green-100 hover:bg-green-200 border-green-300 text-green-800" },
    { id: "soso", label: "😐 그저 그래요", color: "bg-gray-100 hover:bg-gray-200 border-gray-300 text-gray-800" },
    { id: "sad", label: "😢 슬퍼요", color: "bg-blue-100 hover:bg-blue-200 border-blue-300 text-blue-800" },
    { id: "angry", label: "😡 화나요", color: "bg-red-100 hover:bg-red-200 border-red-300 text-red-800" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !content) return;

    setIsSubmitting(true);
    setAiResponse(null);

    // 데이터 저장 (Firestore 사용)
    try {
      await addDoc(collection(db, "diaries"), {
        name,
        emotion,
        content,
        createdAt: serverTimestamp(),
      });
      
      // AI 응답을 진짜 서버(Next.js API)에 요청
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, emotion: emotions.find(e => e.id === emotion)?.label, content }),
      });

      if (!response.ok) {
        throw new Error("AI 응답을 가져오는 데 실패했습니다.");
      }

      const data = await response.json();
      setAiResponse(data.reply);
      setIsSubmitting(false);
      
    } catch (error) {
      console.error("오류 발생:", error);
      alert("일기를 저장하거나 AI 응답을 받는 중에 문제가 발생했습니다. (API 키가 설정되었는지 확인해 주세요)");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0fdf4] py-10 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-emerald-700">🌱 오늘의 일기장</h1>
          <button 
            onClick={() => router.push("/")}
            className="text-emerald-600 hover:text-emerald-800 font-medium bg-emerald-100 px-4 py-2 rounded-full transition-colors"
          >
            첫 화면으로
          </button>
        </div>

        <div className="bg-white rounded-3xl shadow-lg p-8 border border-emerald-100">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 이름 입력 */}
            <div>
              <label className="block text-gray-700 font-bold mb-2">내 이름</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="이름을 입력해주세요"
                required
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 outline-none transition-colors"
              />
            </div>

            {/* 감정 선택 */}
            <div>
              <label className="block text-gray-700 font-bold mb-3">오늘의 기분</label>
              <div className="flex flex-wrap gap-3">
                {emotions.map((emo) => (
                  <label
                    key={emo.id}
                    className={`cursor-pointer px-4 py-3 rounded-2xl border-2 transition-all transform hover:scale-105 ${
                      emotion === emo.id
                        ? "border-emerald-500 bg-emerald-50 shadow-md ring-2 ring-emerald-200 font-bold"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="emotion"
                      value={emo.id}
                      checked={emotion === emo.id}
                      onChange={() => setEmotion(emo.id)}
                      className="hidden"
                    />
                    {emo.label}
                  </label>
                ))}
              </div>
            </div>

            {/* 일기 내용 */}
            <div>
              <label className="block text-gray-700 font-bold mb-2">일기 내용</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={6}
                placeholder="오늘 있었던 일이나 느낀 점을 자유롭게 적어보세요."
                required
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:border-emerald-500 focus:ring-0 outline-none transition-colors resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-4 rounded-2xl text-lg font-bold text-white transition-all shadow-md
                ${isSubmitting 
                  ? "bg-gray-400 cursor-not-allowed" 
                  : "bg-emerald-500 hover:bg-emerald-600 hover:shadow-lg transform hover:-translate-y-1"
                }`}
            >
              {isSubmitting ? "AI 선생님이 일기를 읽고 있어요... ⏳" : "일기장 덮기 (AI 선생님께 보내기)"}
            </button>
          </form>

          {/* AI 응답 영역 */}
          {aiResponse && (
            <div className="mt-8 p-6 bg-blue-50 border-2 border-blue-200 rounded-2xl animate-fade-in-up">
              <h3 className="text-xl font-bold text-blue-800 mb-3 flex items-center gap-2">
                🤖 AI 선생님의 답장
              </h3>
              <p className="text-blue-900 leading-relaxed whitespace-pre-wrap text-lg">
                {aiResponse}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
