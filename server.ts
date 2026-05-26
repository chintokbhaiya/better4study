import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON parse with higher limit for base64 images
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Initialize Google Gen AI lazily
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not set. Using mock generation mode.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// 1. API: Extract questions from textbook image / chapter notes / PDF files
app.post("/api/gemini/generate-exam", async (req, res) => {
  const { imageBase64, mimeType, chapterName, subject } = req.body;

  if (!chapterName || !subject) {
    return res.status(400).json({ error: "বিষয় এবং অধ্যায়ের নাম দেওয়া আবশ্যক।" });
  }

  // If there's no file content, we can generate generic sample questions based on the topic name
  const hasFile = !!imageBase64 && !!mimeType;

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error("Missing API Key");
    }

    const ai = getGeminiClient();
    
    let contents: any[] = [];
    
    let promptString = `You are an expert academic tutor and exam designer from Bangladesh. Generate exactly 30 challenging multiple-choice questions (MCQs) in Bengali (বাংলা) language suitable for students on the subject "${subject}" under the topic/chapter "${chapterName}".`;
    
    if (hasFile) {
      const isPdf = mimeType === "application/pdf";
      promptString += isPdf
        ? ` CRITICAL DIRECTIVE: You MUST read the Bengali text in the provided textbook/guide/notes PDF document and extract information (definitions, facts, formulas, and concepts) DIRECTLY from this source file as requested by the user. Do NOT make up unrelated questions or general knowledge questions from your own general pre-training. Every single one of the 30 questions must be directly rooted in, translated from, or based on the Bengali materials in the uploaded PDF. We need 30 questions, so extract, analyze, and construct questions accurately from this document.`
        : ` CRITICAL DIRECTIVE: You MUST read the Bengali text in the provided textbook/guide/notes image and extract information (definitions, facts, formulas, and concepts) DIRECTLY from this source file as requested by the user. Do NOT make up unrelated questions or general knowledge questions from your own general pre-training. Every single one of the 30 questions must be directly rooted in, translated from, or based on the Bengali materials in the uploaded image. We need 30 questions, so extract, analyze, and construct questions accurately from this document.`;
      
      const filePart = {
        inlineData: {
          mimeType: mimeType,
          data: imageBase64.replace(/^data:[a-zA-Z0-9-\./]+;base64,/, ""),
        },
      };
      contents.push(filePart);
    } else {
      promptString += ` Since no textbook image or PDF was supplied, construct 30 realistic standard curriculum-aligned MCQs for this specific Bengali topic/chapter "${chapterName}".`;
    }

    contents.push({ text: promptString });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: "You are a professional educational assessor. Your task is to extract/generate exactly 30 high-quality, relevant Bengali MCQs based on the provided guide pages, PDF documents, or topic. Each question must have exactly 4 options and the correct index of the correct option. Ensure the questions are retrieved directly and accurately from the user's uploaded resource materials where possible. ALWAYS output strictly in the specified JSON schema format. Do not write any markdown wrappers or introductory conversational text in your response, just the JSON schema structure.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: {
                    type: Type.STRING,
                    description: "The MCQ question text in Bengali."
                  },
                  options: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.STRING
                    },
                    description: "Exactly 4 options in Bengali."
                  },
                  correctAnswerIndex: {
                    type: Type.INTEGER,
                    description: "The correct index (0 to 3) corresponding to the correct option list."
                  },
                  explanation: {
                    type: Type.STRING,
                    description: "A short helpful advice/explanation in Bengali indicating why this option is correct."
                  }
                },
                required: ["question", "options", "correctAnswerIndex"]
              }
            }
          },
          required: ["questions"]
        }
      }
    });

    const outputText = response.text;
    if (!outputText) {
      throw new Error("Gemini AI returned empty content.");
    }

    const parsedData = JSON.parse(outputText.trim());
    return res.json(parsedData);

  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    
    // Premium Mock Fallback if Gemini Key is not set or failed, ensuring zero crashes
    console.log("Serving rich mock questions in Bengali as a fallback.");
    
    const mockQuestions: any[] = [];
    // Define 10 high quality base templates
    const baseTemplates = [
      {
        q: (ch: string) => `"${ch}" অধ্যায়ের প্রধান ও প্রাথমিক মূল লক্ষ্যটি কী?`,
        opts: ["মৌলিক তত্ত্ব ও সূত্র প্রতিষ্ঠা করা", "পরীক্ষা এড়ানো", "কাল্পনিক হিসাব তৈরি করা", "অপ্রাসঙ্গিক ডাটা বিশ্লেষণ"],
        ans: 0,
        exp: (sub: string, ch: string) => `${sub} বিষয়ের ${ch} চ্যাপ্টারের প্রাথমিক মূল লক্ষ্যের ভিত্তি শক্তিশালী তাত্ত্বিক জ্ঞান তৈরি করা।`
      },
      {
        q: (ch: string) => `"${ch}" এর বাস্তবভিত্তিক প্রাত্যহিক প্রয়োগ নিচের কোন ক্ষেত্রে সর্বাধিক দৃশ্যমান?`,
        opts: ["সাধারণ দৈনন্দিন জীবনযাত্রা ও প্রাকটিক্যাল ক্ষেত্র", "সম্পূর্ণ কাল্পনিক ও অবাস্তব জগত", "কেবলমাত্র মহাকাশ গবেষণা", "কোনোটিই নয়"],
        ans: 0,
        exp: (sub: string, ch: string) => "বাস্তবিক প্রাত্যহিক জীবনের প্রয়োজনীয়তাই যেকোনো অধ্যায়ের মূল ব্যবহারিক ভিত্তি।"
      },
      {
        q: (ch: string) => `"${ch}" অধ্যায়ে প্রদত্ত গাণিতিক বা যৌক্তিক সমস্যাসমূহ সমাধানের সঠিক ধারাবাহিকতা কোনটি?`,
        opts: ["প্রশ্ন পড়ে সূত্র নির্ধারণ ও মান বসানো", "উত্তর মুখস্থ করে সরাসরি লিখে দেওয়া", "অন্যদের খাতা দেখে লিখে ফেলা", "ধারণার উপর ভিত্তি করে কোনো একটি মান ধরে নেওয়া"],
        ans: 0,
        exp: (sub: string, ch: string) => "যেকোনো অ্যাকাডেমিক সমস্যার সঠিক সমাধানের প্রধান পদক্ষেপ হলো প্রশ্ন বুঝে সঠিক ফর্মুলা ব্যবহার করা।"
      },
      {
        q: (ch: string) => `"${ch}" অনুশীলনের সময় আমাদের কোন বিষয়ে সর্বোচ্চ সতর্ক থাকতে হবে?`,
        opts: ["ধ্রুবক ও এককের নিখুঁত মান বসানো", "খাতায় অযথা কাটাকাটি করা", "যেকোনো পরিমাপ আন্দাজে ধরা", "বইয়ের বাইরে চিন্তা না করা"],
        ans: 0,
        exp: (sub: string, ch: string) => "নির্ভুল হিসেব ও পরিমাপের জন্য সঠিক ধ্রুবক ও এককের সঠিক প্রয়োগ করা অত্যন্ত গুরুত্বপূর্ণ।"
      },
      {
        q: (ch: string) => `"${ch}" অধ্যায়টি ভালোভাবে মনে রাখার জন্য কোন কৌশলটি অধিক উপযোগী?`,
        opts: ["নিয়মিত চ্যাপ্টারওয়াইজ পরীক্ষা ও নোট রিভিশন", "পরীক্ষার আগের দিন হুট করে পড়া", "কেবল গাইড মুখস্থ করা", "পড়া না লিখে রাখা"],
        ans: 0,
        exp: (sub: string, ch: string) => "নিয়মিত রিভিশন ও যাচাইমূলক কুইজ দেওয়াই যেকোনো টপিক নিখুঁতভাবে মনে রাখার শ্রেষ্ঠ উপায়।"
      },
      {
        q: (ch: string) => `"${ch}" অধ্যায়ের মূল সূত্রের ধ্রুবক বা চলক নিচের কোনটির উপর সরাসরি নির্ভর করে?`,
        opts: ["পরীক্ষণীয় মাধ্যমের পরিবেশ ও আদর্শ মান", "পরীক্ষার্থীর মানসিক অবস্থা", "খাতায় ব্যবহৃত কালির রঙ", "রুমের চারপাশের বাহ্যিক কোলাহল"],
        ans: 0,
        exp: (sub: string, ch: string) => "চলক ও ধ্রুবকের মান পরিবেশের নির্দিষ্ট আদর্শ পরিস্থিতি বা উপাদানের বৈশিষ্ট্যের উপর নির্ভর করে।"
      },
      {
        q: (ch: string) => `"${ch}" এর তাত্ত্বিক ও ব্যবহারিক মূল পার্থক্যের জায়গা কোনটি?`,
        opts: ["বাস্তব পরিবেশে বাহ্যিক বল ও ত্রুটিসমূহের উপস্থিতি", "উভয় ক্ষেত্রে কোনো পার্থক্য নেই", "তাত্ত্বিক মান সবসময় অবাস্তব হওয়া", "ব্যবহারিক মান সবসময় ভুল হওয়া"],
        ans: 0,
        exp: (sub: string, ch: string) => "ল্যাবরেটরি বা বাস্তব পরিবেশে বিভিন্ন বাহ্যিক শক্তির কারণে সামান্য ত্রুটি বা পার্থক্য দেখা যেতে পারে।"
      },
      {
        q: (ch: string) => `"${ch}" অধ্যায়ে চিত্রের মাধ্যমে কোনো বিষয় উপস্থাপনের প্রধান সুবিধা কী?`,
        opts: ["জটিল ধারণা সহজে অনুধাবন করা ও মনে রাখা", "পরীক্ষায় অতিরিক্ত পৃষ্ঠা ভরাট করা", "প্রশ্নের দৈর্ঘ্য বাড়িয়ে দেওয়া", "সহপাঠীদের চমকে দেওয়া"],
        ans: 0,
        exp: (sub: string, ch: string) => "ভিজ্যুয়াল চিত্র বা ডায়াগ্রাম যেকোনো জটিল বৈজ্ঞানিক বা গাণিতিক ধারণা দ্রুত বুঝতে দারুণ সাহায্য করে।"
      },
      {
        q: (ch: string) => `"${ch}" বিষয়ের মূল তত্ত্বটি প্রথম কে বা কোন ধারণা থেকে বিজ্ঞানসম্মতভাবে ব্যাখ্যা করা হয়?`,
        opts: ["ঐতিহাসিক পরীক্ষামূলক প্রমাণ ও বিজ্ঞানীদের পর্যবেক্ষণ", "কেবলমাত্র লোকের মুখে প্রচলিত গল্প", "হঠাৎ ঘটে যাওয়া কোনো অলৌকিক ঘটনা", "কোনো প্রমাণ ছাড়াই সরাসরি গৃহীত নিয়ম"],
        ans: 0,
        exp: (sub: string, ch: string) => "সব ধরণের বৈজ্ঞানিক বা যৌক্তিক তত্ত্ব দীর্ঘদিনের যাচাইকৃত পরীক্ষণ ও পর্যবেক্ষণের ফল।"
      },
      {
        q: (ch: string) => `"${ch}" অধ্যায়টি গভীরভাবে আয়ত্ত করার পর ছাত্ররা কোন দক্ষতাটি অর্জন করতে সক্ষম হয়?`,
        opts: ["যৌক্তিক চিন্তাভাবনা ও বাস্তবিক সমস্যা বিশ্লেষণ", "পরীক্ষায় নকল করার বিশেষ কৌশল", "দ্রুত মুখস্থ করার ক্ষমতা", "কোনো দক্ষতাই বৃদ্ধি পায় না"],
        ans: 0,
        exp: (sub: string, ch: string) => "যেকোনো বিজ্ঞান ও গণিত নির্ভর অধ্যায় আমাদের যৌক্তিক চিন্তাভাবনা শাণিত করে তোলে।"
      }
    ];

    // Build exactly 30 questions with 3 variation tiers
    for (let i = 0; i < 30; i++) {
      const template = baseTemplates[i % baseTemplates.length];
      const variationNum = Math.floor(i / baseTemplates.length) + 1;
      
      let finalQuestionText = template.q(chapterName);
      if (variationNum === 2) {
        finalQuestionText = `[ধাপ ২] ` + finalQuestionText.replace("কী?", "কোনটি সঠিক যুক্তি প্রদর্শন করে?");
      } else if (variationNum === 3) {
        finalQuestionText = `[বিশ্লেষণ] ` + finalQuestionText + " (গভীরভাবে মূল্যায়ন করো)";
      }
      
      mockQuestions.push({
        question: finalQuestionText,
        options: [...template.opts],
        correctAnswerIndex: template.ans,
        explanation: template.exp(subject, chapterName) + ` (প্রশ্ন বৈচিত্র্য স্তরঃ ${variationNum})`
      });
    }

    return res.json({
      questions: mockQuestions,
      isMock: true,
      message: "এটি একটি কৃত্রিম প্রশ্নমালা কারণ এপিআই কী সেট করা নেই অথবা ত্রুটিপূর্ণ।"
    });
  }
});

// 2. API: Evaluate and give custom Bengali improvement tips
app.post("/api/gemini/evaluate-improvement", async (req, res) => {
  const { examDetails, studentAnswers } = req.body;

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
      throw new Error("Missing API Key");
    }

    const ai = getGeminiClient();

    const promptString = `Student took an exam on subject "${examDetails.subject}" and chapter "${examDetails.chapterName}".
Here are the questions and student performance:
Questions and Options: ${JSON.stringify(examDetails.questions)}
Student Answers (Selected indices): ${JSON.stringify(studentAnswers)}
Total Score: ${examDetails.score} out of ${examDetails.totalQuestions}.

Generate 3 tailored bullet-points of constructure guidelines and positive feedback in Bengali (বাংলা) directing them on how they can improve on this topic/chapter. Highlight specific areas from the questions they got wrong. Each bullet point should be supportive and informative.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptString,
      config: {
        systemInstruction: "You are a warm, supportive private tutor from Bangladesh. Speak in Bengali (বাংলা) and offer encouraging, specific academic solutions for student improvement.",
      }
    });

    const text = response.text || "ভালো চেষ্টার জন্য অভিনন্দন! নিয়মিত চর্চার মাধ্যমে তুমি আরও দক্ষ হয়ে উঠতে পারবে।";
    return res.json({ tips: text });

  } catch (error) {
    console.error("Gemini Evaluation Tips Error:", error);
    
    // Bengali Mock Feedback Guidelines based on scores
    const scorePct = examDetails.score ? (examDetails.score / examDetails.totalQuestions) * 100 : 0;
    let tips = "";
    if (scorePct >= 80) {
      tips = "* চমৎকার পারফরম্যান্স! তোমার মূল তাত্ত্বিক ধারণাগুলো খুবই চমৎকারভাবে প্রতিফলিত হয়েছে।\n* আরও জটিল গাণিতিক ও সৃজনশীল প্রশ্ন সমাধান করার চেষ্টা বাড়াও।\n* নিয়মিত রিভিশন ধরে রাখো যাতে এই ধারাবাহিকতা পরীক্ষার শেষ পর্যন্ত বজায় থাকে।";
    } else if (scorePct >= 50) {
      tips = "* ভালো চেষ্টা করেছ, তবে কিছু মৌলিক জায়গায় এখনও সামান্য সংশয় রয়ে গেছে। বিশেষ করে ভুল করা অপশনগুলোর সঠিক ব্যাখ্যা আরেকবার টেক্সটবই থেকে পড়ে নাও।\n* গাইড বইয়ের অনুশীলনীগুলো নিজে খাতায় লিখে প্র্যাকটিস করার অভ্যাস গড়ে তোলো।\n* পরের দিন ক্লাসের শুরুতে শিক্ষককে এই টপিকের খটকা লাগা জায়গাগুলো বুঝিয়ে বলতে অনুরোধ করো।";
    } else {
      tips = "* তোমার এই বিষয়টিতে আরও বেশি মনোযোগ দেওয়া প্রয়োজন। প্রথমত ব্যাকরণ বা সূত্রের মূল জায়গাগুলো রিডিং পড়ে স্পষ্ট করো।\n* তাড়াহুড়ো করে কুইজের উত্তর না দিয়ে প্রতিটি অপশন ভালোমতো পড়তে হবে।\n* এই অধ্যায়টি থেকে প্রতিদিন অন্তত ১০ মিনিট ছোট রিভিশন দাও এবং শিক্ষকের সাহায্য নিয়ে মূল ভুলগুলো চিহ্নিত করো।";
    }

    return res.json({ tips });
  }
});

// Setup Vite & static serving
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
