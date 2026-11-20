import { NextRequest, NextResponse } from "next/server";

/**
 * AI Vision Classification Endpoint
 *
 * STRICT HONESTY & ETHICAL RULES:
 * 1. Category, condition (quality grade A/B/C) and hazard flags ONLY.
 * 2. MUST NOT produce, suggest, or estimate any price or weight.
 * 3. The response schema contains NO price or weight fields whatsoever.
 * 4. Fallback is always provided if no Gemini API key or call fails.
 */

interface ClassificationItem {
  categorySlug: string;
  categoryNameEn: string;
  categoryNameBn: string;
  qualityGrade: "A" | "B" | "C";
  confidence: number;
  explanationEn: string;
  explanationBn: string;
}

interface HazardItem {
  hazardSlug: string;
  nameEn: string;
  nameBn: string;
  warningEn: string;
  warningBn: string;
  actionRequiredEn: string;
  actionRequiredBn: string;
}

interface MixingMistake {
  detectedEn: string;
  detectedBn: string;
  guidanceEn: string;
  guidanceBn: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { imageBase64, imageUrl } = body;

    const apiKey = process.env.GEMINI_API_KEY;

    // Check if key is available and genuine
    const hasLiveKey = apiKey && apiKey !== "demo-key-set-your-own" && !apiKey.startsWith("demo-");

    if (!hasLiveKey) {
      // Deterministic realistic demo classification response for demo experience
      return NextResponse.json({
        source: "demo_mock_classifier",
        note: "API key not configured; demonstrating with structured mock analysis. Household has final say to adjust categories.",
        items: [
          {
            categorySlug: "newspaper",
            categoryNameEn: "Newspaper",
            categoryNameBn: "সংবাদপত্র",
            qualityGrade: "A",
            confidence: 0.94,
            explanationEn: "Dry bundled newspapers, clean condition, minimal tears.",
            explanationBn: "শুকনো সংবাদপত্রের বান্ডিল, পরিষ্কার অবস্থা, কোনো ভেজা অংশ নেই।"
          },
          {
            categorySlug: "plastic_pet",
            categoryNameEn: "Plastic Bottles (PET)",
            categoryNameBn: "প্লাস্টিক বোতল (PET)",
            qualityGrade: "B",
            confidence: 0.88,
            explanationEn: "Clear drinking water & beverage bottles with caps removed.",
            explanationBn: "পরিষ্কার খাবার পানির বোতল ও কোমল পানীয়ের বোতল।"
          }
        ],
        hazards: [
          {
            hazardSlug: "broken_glass",
            nameEn: "Broken Glass (Sharp)",
            nameBn: "ভাঙা কাঁচ (ধারালো)",
            warningEn: "Sharp edges detected near bottles. Risk of injury to field collector.",
            warningBn: "বোতলের পাশে ভাঙা কাঁচের টুকরো দেখা গেছে। সংগ্রাহকের আঘাতের ঝুঁকি রয়েছে।",
            actionRequiredEn: "Please separate into a puncture-proof container before handover.",
            actionRequiredBn: "দয়া করে শক্ত বাক্সে বা আলাদা পাত্রে সাবধানে আলাদা করে রাখুন।"
          }
        ],
        mixingMistakes: [
          {
            detectedEn: "Plastic caps and labels found loosely intermixed with paper stack.",
            detectedBn: "কাগজের স্তূপের মধ্যে প্লাস্টিকের ছিপি পাওয়া গেছে।",
            guidanceEn: "Separate plastic items from paper for Grade A clean pricing.",
            guidanceBn: "সর্বোচ্চ এ-গ্রেড দর পেতে প্লাস্টিক ও কাগজের স্তূপ আলাদা করুন।"
          }
        ]
      });
    }

    // Call Gemini 1.5 / 2.0 API with structured JSON output schema
    const prompt = `You are BhangariGo's waste inspection vision assistant in Bangladesh.
Analyze the image of recyclable scrap items.
CRITICAL RULES:
- Identify category, condition grade (A: clean/dry, B: average, C: dirty/wet/damaged), and hazardous items.
- NEVER produce, suggest, or estimate any price or weight. The schema has no price/weight fields.
- Detect any hazards (batteries, e-waste, chemicals, medical waste, broken sharp glass, aerosol).
- Detect any sorting/mixing mistakes (e.g. food waste or glass mixed in paper).
Return ONLY valid JSON matching this structure:
{
  "items": [
    {
      "categorySlug": "newspaper" | "notebooks" | "cardboard" | "plastic_pet" | "plastic_hard" | "glass" | "iron_steel" | "aluminium" | "copper_brass" | "tin_sheet",
      "categoryNameEn": "string",
      "categoryNameBn": "string",
      "qualityGrade": "A" | "B" | "C",
      "confidence": number between 0 and 1,
      "explanationEn": "string",
      "explanationBn": "string"
    }
  ],
  "hazards": [
    {
      "hazardSlug": "batteries" | "e_waste" | "chemicals" | "medical" | "aerosol" | "broken_glass",
      "nameEn": "string",
      "nameBn": "string",
      "warningEn": "string",
      "warningBn": "string",
      "actionRequiredEn": "string",
      "actionRequiredBn": "string"
    }
  ],
  "mixingMistakes": [
    {
      "detectedEn": "string",
      "detectedBn": "string",
      "guidanceEn": "string",
      "guidanceBn": "string"
    }
  ]
}`;

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const cleanBase64 = imageBase64 ? imageBase64.replace(/^data:image\/\w+;base64,/, "") : null;

    const parts: any[] = [{ text: prompt }];
    if (cleanBase64) {
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: cleanBase64,
        },
      });
    }

    const response = await fetch(geminiUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.1,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API error ${response.status}`);
    }

    const resJson = await response.json();
    const candidateText = resJson.candidates?.[0]?.content?.parts?.[0]?.text;
    const parsed = JSON.parse(candidateText);

    // Enforce safety: discard any accidental price or weight properties if present
    const sanitizedItems = (parsed.items || []).map((it: any) => ({
      categorySlug: it.categorySlug,
      categoryNameEn: it.categoryNameEn,
      categoryNameBn: it.categoryNameBn,
      qualityGrade: it.qualityGrade || "B",
      confidence: it.confidence || 0.8,
      explanationEn: it.explanationEn,
      explanationBn: it.explanationBn,
    }));

    return NextResponse.json({
      source: "gemini_vision_api",
      items: sanitizedItems,
      hazards: parsed.hazards || [],
      mixingMistakes: parsed.mixingMistakes || [],
    });
  } catch (err: any) {
    // Graceful fallback so demo user is never stranded
    return NextResponse.json({
      source: "manual_fallback",
      error: err.message,
      note: "স্বয়ংক্রিয় শনাক্তকরণ অনুপলব্ধ। অনুগ্রহ করে নিচে থেকে আপনার পণ্যের ধরন নির্বাচন করুন।",
      items: [],
      hazards: [],
      mixingMistakes: [],
    });
  }
}
