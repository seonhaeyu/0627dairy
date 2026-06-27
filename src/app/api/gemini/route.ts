import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: NextRequest) {
  try {
    const { name, emotion, content } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "YOUR_KEY_HERE") {
      return NextResponse.json(
        { error: "Gemini API 키가 설정되지 않았습니다." },
        { status: 500 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `학생 이름: ${name}
오늘 기분: ${emotion}
일기 내용: ${content}

위 내용을 바탕으로 학생에게 초등학교 선생님처럼 매우 다정하고 공감하는 말투로 2~3문장 정도의 따뜻한 답장을 써주세요. 아이가 쓴 내용과 감정에 공감해주는 것이 핵심입니다.`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    return NextResponse.json({ reply: responseText });
  } catch (error) {
    console.error("Gemini API 호출 에러:", error);
    return NextResponse.json(
      { error: "AI 응답을 생성하는 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
