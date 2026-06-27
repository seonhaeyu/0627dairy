"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { collection, query, orderBy, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";

interface Diary {
  id: number;
  date: string;
  name: string;
  emotion: string;
  content: string;
}

const emotionLabels: Record<string, string> = {
  happy: "😆 행복해요",
  good: "🙂 좋아요",
  soso: "😐 그저 그래요",
  sad: "😢 슬퍼요",
  angry: "😡 화나요",
};

export default function TeacherDashboard() {
  const router = useRouter();
  const [diaries, setDiaries] = useState<Diary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadDiaries = async () => {
    setIsLoading(true);
    try {
      const q = query(collection(db, "diaries"), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(q);
      const loadedDiaries: Diary[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        loadedDiaries.push({
          id: doc.id,
          name: data.name,
          emotion: data.emotion,
          content: data.content,
          // Firestore Timestamp를 문자열로 변환
          date: data.createdAt ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
        });
      });
      
      setDiaries(loadedDiaries);
    } catch (error) {
      console.error("일기 불러오기 실패:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDiaries();
  }, []);

  const handleClearAll = async () => {
    if (confirm("정말로 모든 학생의 일기 데이터를 삭제하시겠습니까? (Firebase에서 완전히 삭제됩니다)")) {
      try {
        const promises = diaries.map((diary) => deleteDoc(doc(db, "diaries", diary.id as string)));
        await Promise.all(promises);
        setDiaries([]);
        alert("모든 데이터가 성공적으로 삭제되었습니다.");
      } catch (error) {
        console.error("데이터 삭제 실패:", error);
        alert("데이터 삭제 중 오류가 발생했습니다.");
      }
    }
  };

  // 감정 통계 계산
  const emotionCounts = diaries.reduce((acc, curr) => {
    acc[curr.emotion] = (acc[curr.emotion] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="min-h-screen bg-[#f0fdf4] py-10 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-extrabold text-emerald-800">👩‍🏫 선생님 대시보드</h1>
          <div className="flex gap-3">
            <button
              onClick={() => router.push("/")}
              className="px-4 py-2 bg-emerald-100 text-emerald-700 font-bold rounded-xl hover:bg-emerald-200 transition-colors"
            >
              첫 화면으로
            </button>
            <button
              onClick={handleClearAll}
              className="px-4 py-2 bg-red-100 text-red-600 font-bold rounded-xl hover:bg-red-200 transition-colors"
            >
              전체 삭제
            </button>
          </div>
        </div>

        {/* 감정 통계 */}
        <div className="bg-white rounded-3xl shadow-md p-6 mb-8 border border-emerald-100">
          <h3 className="text-xl font-bold text-orange-600 mb-4 flex items-center gap-2">
            🌡️ 반 학생들의 감정 온도
          </h3>
          {diaries.length === 0 ? (
            <p className="text-gray-500 text-center py-4">아직 작성된 일기가 없습니다.</p>
          ) : (
            <div className="flex flex-wrap gap-4">
              {Object.entries(emotionCounts).map(([emotion, count]) => {
                const percentage = Math.round((count / diaries.length) * 100);
                return (
                  <div key={emotion} className="bg-orange-50 px-4 py-3 rounded-2xl border border-orange-100 flex items-center gap-2">
                    <span className="text-lg">{emotionLabels[emotion]}</span>
                    <span className="font-bold text-orange-800">{count}명 ({percentage}%)</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 일기 목록 */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-gray-800 mb-2">📚 제출된 일기장</h3>
          {isLoading ? (
            <div className="bg-white rounded-3xl shadow-sm p-10 text-center border border-gray-100">
              <p className="text-gray-500 animate-pulse">데이터를 불러오는 중입니다... ⏳</p>
            </div>
          ) : diaries.length === 0 ? (
            <div className="bg-white rounded-3xl shadow-sm p-10 text-center border border-gray-100">
              <p className="text-gray-400">아직 작성된 일기가 없습니다.</p>
            </div>
          ) : (
            diaries.map((diary) => (
              <div key={diary.id} className="bg-white rounded-3xl shadow-sm p-6 border border-gray-100 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4 pb-4 border-b border-gray-100">
                  <div>
                    <span className="font-extrabold text-xl text-gray-800">🧑‍🎓 {diary.name}</span>
                    <span className="ml-3 px-3 py-1 bg-gray-100 rounded-full text-sm text-gray-600">
                      {new Date(diary.date).toLocaleString()}
                    </span>
                  </div>
                  <div className="font-bold text-lg text-orange-600">
                    {emotionLabels[diary.emotion]}
                  </div>
                </div>
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap text-lg">
                  {diary.content}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
