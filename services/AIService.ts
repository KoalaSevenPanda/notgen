import axios from 'axios';
import * as FileSystem from 'expo-file-system';
import JSZip from 'jszip';

// API ANAHTARIN
const GEMINI_API_KEY = 'AIzaSyCtEKLZ820rXmzTMACqtqCBrA1kE7cCGec';
const MODEL_NAME = 'gemini-2.5-flash';

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const AIService = {
  
  // 1. MODEL İSMİ
  findAvailableModel: async (): Promise<string> => {
    return MODEL_NAME;
  },

  // --- YARDIMCI: WORD OKUYUCU ---
  extractTextFromDocx: async (base64: string): Promise<string> => {
    try {
      const zip = await JSZip.loadAsync(base64, { base64: true });
      const content = await zip.file("word/document.xml")?.async("string");
      return content ? content.replace(/<[^>]+>/g, ' ') : "";
    } catch (e) { return ""; }
  },

  // --- YARDIMCI: POWERPOINT OKUYUCU ---
  extractTextFromPptx: async (base64: string): Promise<string> => {
    try {
      const zip = await JSZip.loadAsync(base64, { base64: true });
      let fullText = "";
      const slideFiles = Object.keys(zip.files).filter(path => path.startsWith("ppt/slides/slide") && path.endsWith(".xml"));
      for (const slide of slideFiles) {
        const content = await zip.file(slide)?.async("string");
        if (content) fullText += content.replace(/<[^>]+>/g, ' ') + "\n";
      }
      return fullText;
    } catch (e) { return ""; }
  },

  // --- SUNUM OLUŞTURUCU ---
  async generatePresentation(
    topic: string, 
    slideCount: number, 
    language: string, 
    audience: string, 
    tone: string
  ): Promise<any> {
    try {
      // 1. Prompt Hazırlığı
      const prompt = `
        Act as a professional presentation designer. Create a presentation outline.
        
        INPUTS:
        - Topic: ${topic}
        - Target Audience: ${audience}
        - Detail Level: ${tone}
        - Language: ${language}
        - Slide Count: Approximately ${slideCount} slides
        
        OUTPUT FORMAT:
        Return ONLY valid JSON.
        {
          "title": "Presentation Title",
          "slides": [
            {
              "type": "cover",
              "title": "Main Title",
              "subtitle": "Subtitle"
            },
            {
              "type": "content",
              "title": "Slide Title",
              "bullets": ["Point 1", "Point 2"],
              "imageKeyword": "keyword"
            },
            {
              "type": "conclusion",
              "title": "Conclusion Title",
              "content": "Final closing thought"
            }
          ]
        }
      `;

      // 2. API
      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${GEMINI_API_KEY}`,
        {
          contents: [{ parts: [{ text: prompt }] }]
        },
        { headers: { 'Content-Type': 'application/json' } }
      );

      // 3. Yanıt Al
      let text = response.data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error("AI boş yanıt döndü.");

      text = text.replace(/```json/g, '').replace(/```/g, '').trim();

      const jsonOutput = JSON.parse(text);

      // --- EKLENDİ: Tema bilgisi
      jsonOutput.themeId = "modern";

      // --- EKLENDİ: imageKeyword fallback
      if (Array.isArray(jsonOutput.slides)) {
        jsonOutput.slides = jsonOutput.slides.map((slide: any) => {
          if (!slide.imageKeyword && slide.title) {
            slide.imageKeyword = slide.title;
          }
          return slide;
        });
      }

      return jsonOutput;

    } catch (error) {
      console.error('AI Sunum Oluşturma Hatası:', error);
      throw error;
    }
  },

  // ------------------------------
  // DOSYA ANALİZ MOTORU
  // ------------------------------
  analyzeMultipleFiles: async (files: { uri: string, mimeType: string, name: string }[], taskType: 'note' | 'translation', targetLang: string = 'Türkçe'): Promise<string | null> => {
    
    let attempt = 0;
    const maxRetries = 3; 

    while (attempt < maxRetries) {
      try {
        console.log(`🚀 İşleniyor... (${files.length} dosya) - Model: ${MODEL_NAME}`);

        const parts: any[] = [];
        let extractedTextBuffer = ""; 

        for (const file of files) {
          const base64Data = await FileSystem.readAsStringAsync(file.uri, { encoding: 'base64' });
          
          if (file.name.endsWith('.docx')) {
            const text = await AIService.extractTextFromDocx(base64Data);
            extractedTextBuffer += `\n\n--- WORD: ${file.name} ---\n${text}`;
          } 
          else if (file.name.endsWith('.pptx')) {
            const text = await AIService.extractTextFromPptx(base64Data);
            extractedTextBuffer += `\n\n--- SUNUM: ${file.name} ---\n${text}`;
          } 
          else {
            parts.push({
              inline_data: { 
                mime_type: file.mimeType,
                data: base64Data 
              }
            });
          }
        }

        let systemPrompt = "";
        if (taskType === 'note') {
          systemPrompt = `
            You are an expert academic assistant.
            Detect language and write notes in SAME LANGUAGE.
            Format:
            # TITLE
            ## SUMMARY
            ## KEY POINTS
            ## EXAM TIPS
            
            CONTENT:
            ${extractedTextBuffer}
          `;
        } else {
          systemPrompt = `
            Translate to **${targetLang}**. Keep Markdown. No intro.
            SOURCE:
            ${extractedTextBuffer}
          `;
        }

        parts.unshift({ text: systemPrompt });

        const response = await axios.post(
          `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${GEMINI_API_KEY}`,
          { contents: [{ parts: parts }] },
          { headers: { 'Content-Type': 'application/json' }, timeout: 120000 }
        );

        const result = response.data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (result) return result;
        else throw new Error("Boş cevap");

      } catch (error: any) {
        const status = error.response?.status;
        if (status === 429 || status === 503) {
          attempt++;
          await delay(2000 * attempt); 
        } else {
          return null; 
        }
      }
    }
    return null;
  },

  // ------------------------------
  // METİN ÇEVİRİ
  translateText: async (text: string, targetLang: string): Promise<string | null> => {
    try {
      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${GEMINI_API_KEY}`,
        {
          contents: [{ parts: [{ text: `Translate to **${targetLang}**. Keep Markdown.\n\n${text}` }] }]
        },
        { headers: { 'Content-Type': 'application/json' } }
      );
      return response.data.candidates?.[0]?.content?.parts?.[0]?.text || null;
    } catch (error) { return null; }
  },

  // ------------------------------
  // QUIZ OLUŞTURUCU
 
  generateQuiz: async (notes: string): Promise<any | null> => {
    try {
      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${GEMINI_API_KEY}`,
        {
          contents: [{
            parts: [{ 
              text: `
                Prepare 5 multiple-choice questions based on notes.
                Detect language → quiz must be in SAME LANGUAGE.
                Return ONLY raw JSON:
                [
                  {
                    "question": "",
                    "options": ["A","B","C","D"],
                    "correctAnswer": 0,
                    "topic": ""
                  }
                ]

                NOTES:
                ${notes}
              `
            }]
          }]
        },
        { headers: { 'Content-Type': 'application/json' } }
      );

      let text = response.data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        text = text.replace(/```json/g, '').replace(/```/g, '').trim();
        return JSON.parse(text);
      }
      return null;

    } catch (error: any) {
      console.error('🔥 Quiz Hatası:', error.message);
      return null;
    }
  }
};
