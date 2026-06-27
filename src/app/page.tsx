"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "@/lib/firebase/config";

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleLogin = async (role: "student" | "teacher") => {
    setIsLoading(true);
    setError(null);
    try {
      // 구글 로그인 팝업 띄우기
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
      // 로그인이 성공하면, 역할에 맞는 페이지로 이동합니다.
      if (role === "student") {
        router.push("/student");
      } else {
        router.push("/teacher");
      }
    } catch (err: any) {
      console.error(err);
      setError("로그인 중 오류가 발생했습니다. Firebase 설정이 올바른지 확인해주세요.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden transform transition-all hover:scale-[1.01] duration-300">
        <div className="p-8 text-center">
          <div className="inline-block p-4 rounded-full bg-emerald-100 mb-4 animate-bounce">
            <span className="text-4xl">🌱</span>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-800 mb-2 font-sans tracking-tight">
            AI 공감 일기장
          </h1>
          <p className="text-gray-500 mb-8 font-medium">
            오늘 하루의 감정을 인공지능 선생님과 나누어 보아요
          </p>

          <div className="space-y-4">
            <button
              onClick={() => handleLogin("student")}
              disabled={isLoading}
              className="w-full relative group flex items-center justify-center px-6 py-4 border border-transparent text-lg font-bold rounded-2xl text-white bg-emerald-500 hover:bg-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-200 transition-all shadow-lg hover:shadow-emerald-500/30 overflow-hidden"
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-in-out"></div>
              <span className="relative flex items-center gap-2">
                🧑‍🎓 학생으로 시작하기
              </span>
            </button>

            <button
              onClick={() => handleLogin("teacher")}
              disabled={isLoading}
              className="w-full relative group flex items-center justify-center px-6 py-4 border-2 border-emerald-500 text-lg font-bold rounded-2xl text-emerald-600 bg-transparent hover:bg-emerald-50 focus:outline-none focus:ring-4 focus:ring-emerald-100 transition-all overflow-hidden"
            >
              <span className="relative flex items-center gap-2">
                👩‍🏫 선생님으로 시작하기
              </span>
            </button>
          </div>

          {error && (
            <div className="mt-6 p-4 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm">
              {error}
            </div>
          )}
          
          {isLoading && (
            <div className="mt-4 text-emerald-600 text-sm font-medium animate-pulse">
              로그인 창을 띄우는 중입니다...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
