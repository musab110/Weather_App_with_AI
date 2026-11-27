import "dotenv/config";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function mapWeatherCodeToArabic(code: number, isDay: boolean) {
  if (code === 0) {
    return isDay ? "مشمس وصافٍ" : "سماء صافية ليلاً";
  }
  if (code === 1 || code === 2) {
    return "مشمس جزئياً مع هواء عليل";
  }
  if (code === 3) {
    return "غائم جزئياً";
  }
  if (code === 45 || code === 48) {
    return "ضباب خفيف";
  }
  if (code >= 51 && code <= 67) {
    return "أمطار خفيفة إلى متوسطة";
  }
  if (code >= 80 && code <= 82) {
    return "زخات مطر متفرقة";
  }
  if (code >= 95) {
    return "عواصف رعدية محتملة";
  }
  return "أجواء معتدلة";
}

function mapUvToArabic(uv: number) {
  if (uv >= 8) return "مرتفعة جداً";
  if (uv >= 6) return "عالية";
  if (uv >= 3) return "متوسطة";
  return "منخفضة";
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  // Live weather endpoint using Open-Meteo (free, no key needed)
  app.get("/api/weather", async (req, res) => {
    const lat = Number(req.query.lat) || 24.7136;
    const lon = Number(req.query.lon) || 46.6753;

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,is_day&daily=temperature_2m_max,temperature_2m_min,uv_index_max,weather_code&timezone=auto&forecast_days=5`;
      const response = await fetch(url);
      if (!response.ok) {
        return res.status(502).json({
          error: "تعذر جلب بيانات الطقس الحية من المصدر.",
        });
      }
      const data = await response.json();
      const current = data.current;
      const daily = data.daily;

      const tempC = Math.round(current?.temperature_2m ?? 28);
      const highC = Math.round(daily?.temperature_2m_max?.[0] ?? tempC + 3);
      const lowC = Math.round(daily?.temperature_2m_min?.[0] ?? tempC - 9);
      const humidity = Math.round(current?.relative_humidity_2m ?? 22);
      const windKmh = Math.round(current?.wind_speed_10m ?? 14);
      const uvMax = Number(daily?.uv_index_max?.[0] ?? 7);
      const weatherCode = Number(current?.weather_code ?? 0);
      const isDay = current?.is_day !== 0;

      const forecast = (daily?.time ?? []).map((dateStr: string, idx: number) => ({
        date: dateStr,
        highC: Math.round(daily.temperature_2m_max?.[idx] ?? tempC + 2),
        lowC: Math.round(daily.temperature_2m_min?.[idx] ?? tempC - 8),
        condition: mapWeatherCodeToArabic(
          Number(daily.weather_code?.[idx] ?? 0),
          true
        ),
        weatherCode: Number(daily.weather_code?.[idx] ?? 0),
      }));

      return res.json({
        tempC,
        highC,
        lowC,
        humidity,
        windKmh,
        uvLabel: mapUvToArabic(uvMax),
        uvValue: Math.round(uvMax),
        condition: mapWeatherCodeToArabic(weatherCode, isDay),
        weatherCode,
        isDay,
        forecast,
        updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      return res.status(500).json({
        error: "حدث خطأ أثناء الاتصال بخدمة الطقس.",
      });
    }
  });

  // Gemini AI Smart Climate & Places Chat endpoint
  app.post("/api/chat", async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({
        error:
          "مفتاح Gemini API غير مهيأ حالياً. يرجى التحقق من إعدادات المفاتيح (Secrets).",
      });
    }

    const {
      message,
      history = [],
      cityName = "الرياض، المملكة العربية السعودية",
      weather = {},
      places = [],
      chatStyle = "concise",
      focusedPlace = null,
    } = req.body ?? {};

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "الرسالة مطلوبة." });
    }

    const styleInstruction =
      chatStyle === "detailed"
        ? "قدم إجابات تفصيلية ومفيدة تشمل نصائح الملابس وتوقيت الخروج والأنشطة المناسبة."
        : chatStyle === "friendly"
        ? "تحدث بأسلوب ودي دافئ وعفوي قريب من المستخدم العربي."
        : "قدم اقتراحات مختصرة، دقيقة، وعملية في 2 إلى 4 جمل واضحة.";

    const placesSummary = Array.isArray(places)
      ? places
          .map(
            (p: {
              id?: string;
              name?: string;
              categoryLabel?: string;
              distanceKm?: number;
              rating?: number;
              address?: string;
              weatherTip?: string;
            }) =>
              `- معرف: ${p.id} | الاسم: ${p.name} | التصنيف: ${p.categoryLabel} | المسافة: ${p.distanceKm} كم | التقييم: ${p.rating} | العنوان: ${p.address} | الميزة: ${p.weatherTip}`
          )
          .join("\n")
      : "";

    const systemInstruction = `أنت المساعد الذكي لتطبيق "طقس وشات" (Weather Home).
أجب دائماً باللغة العربية الفصحى المبسطة واللطيفة.
${styleInstruction}

بيانات الطقس الحالية في ${cityName}:
- درجة الحرارة الحالية: ${weather.tempC ?? 28}° مئوية (العظمى ${weather.highC ?? 31}° / الصغرى ${weather.lowC ?? 19}°)
- الحالة: ${weather.condition ?? "مشمس وصافٍ"}
- الرطوبة: ${weather.humidity ?? 22}%
- سرعة الرياح: ${weather.windKmh ?? 14} كم/س
- مؤشر الأشعة: ${weather.uvLabel ?? "عالية"}

الأماكن القريبة المتاحة في التطبيق:
${placesSummary}

${
  focusedPlace
    ? `المستخدم يسأل حالياً عن مكان محدد: ${focusedPlace.name} (${focusedPlace.categoryLabel}) على بعد ${focusedPlace.distanceKm} كم في ${focusedPlace.address}.`
    : ""
}

إذا كان سؤال المستخدم يتعلق بالبحث عن مكان أو مقهى أو مطعم أو وجهة للخروج، اختر المعرف الأنسب من قائمة الأماكن القريبة في الحقل recommendedPlaceId. وإذا كان السؤال عن أفضل وقت للخروج أو حالة الطقس، يمكنك إضافة weatherTipCard موجز (مثل "5:00 م - الغروب" ووسم "مثالي للمشي"). لا تخترع أماكن غير موجودة في القائمة إذا كنت تعيد recommendedPlaceId.`;

    const recentTurns = Array.isArray(history)
      ? history
          .slice(-8)
          .map(
            (m: { role?: string; text?: string }) =>
              `${m.role === "user" ? "المستخدم" : "المساعد"}: ${m.text ?? ""}`
          )
          .join("\n")
      : "";

    const prompt = recentTurns
      ? `سجل المحادثة السابق:\n${recentTurns}\n\nسؤال المستخدم الجديد:\n${message}`
      : message;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description: "الرد النصي للمستخدم باللغة العربية.",
              },
              recommendedPlaceId: {
                type: Type.STRING,
                description:
                  "معرف المكان المقترح من القائمة إذا كان مناسباً للسؤال، وإلا سلسلة فارغة.",
              },
              weatherTipTime: {
                type: Type.STRING,
                description:
                  "الوقت أو الخلاصة السريعة لبطاقة الطقس إن كانت مفيدة (مثلاً: 5:00 م - الغروب)، وإلا سلسلة فارغة.",
              },
              weatherTipTag: {
                type: Type.STRING,
                description:
                  "وسم قصير للبطاقة (مثلاً: مثالي للمشي)، وإلا سلسلة فارغة.",
              },
            },
            required: ["reply"],
          },
        },
      });

      const rawText = (response.text ?? "{}").trim();
      let parsed: {
        reply?: string;
        recommendedPlaceId?: string;
        weatherTipTime?: string;
        weatherTipTag?: string;
      } = {};
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = { reply: rawText };
      }

      return res.json({
        reply:
          parsed.reply ||
          "أهلاً بك! بناءً على حالة الطقس الحالية، يمكنك الاستمتاع بأجواء لطيفة في الأماكن القريبة.",
        recommendedPlaceId: parsed.recommendedPlaceId || null,
        weatherTip:
          parsed.weatherTipTime && parsed.weatherTipTag
            ? {
                timeLabel: parsed.weatherTipTime,
                tagLabel: parsed.weatherTipTag,
              }
            : null,
      });
    } catch (err: unknown) {
      const errMessage =
        err instanceof Error ? err.message : "خطأ غير متوقع في المساعد الذكي.";
      console.error("Gemini API error:", errMessage);
      return res.status(502).json({
        error: "تعذر الحصول على رد من المساعد الذكي الآن. حاول مرة أخرى.",
        details: errMessage,
      });
    }
  });

  // Serve Vite in development or static dist in production
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
