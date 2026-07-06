/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;

// Enable JSON body parsing with high limit for base64 audio/photo uploads
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Lazy initializer for Gemini client to prevent crash on startup if key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('WARNING: GEMINI_API_KEY environment variable is not set. Using simulated AI responses.');
      throw new Error('GEMINI_API_KEY is required for live AI operations.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// REST Endpoint: Analyze a citizen complaint/submission
app.post('/api/analyze', async (req, res) => {
  const { source, originalText, audioBase64, photoBase64, lat, lng, detectedLanguage } = req.body;

  try {
    let rawInputPrompt = originalText || '';
    let mimeType = 'text/plain';
    let mediaPart: any = null;

    if (audioBase64) {
      // Audio file provided
      mediaPart = {
        inlineData: {
          mimeType: 'audio/webm',
          data: audioBase64,
        },
      };
      rawInputPrompt = 'Analyze this user speech. Please transcribe, translate to English, and process.';
    } else if (photoBase64) {
      // Photo provided
      mediaPart = {
        inlineData: {
          mimeType: 'image/jpeg',
          data: photoBase64,
        },
      };
      rawInputPrompt = originalText || 'Analyze this photo of a civic/infrastructure issue, extract details, and file a formal report.';
    }

    try {
      const ai = getGeminiClient();

      const systemPrompt = `You are an expert civic policy advisor, translator, and administrative assistant for local Members of Parliament (MPs) and local town councils.
Analyze the citizen's complaint submission. It might be in Telugu (తెలుగు), Hindi (हिन्दी), Swahili (Kiswahili), Spanish (Español), Marathi (मराठी), Bengali (বাংলা), French (Français), Portuguese (Português), Arabic (العربية), Tamil (தமிழ்), English, Urdu (اردو), or any other world language, either as text or audio/image.

Task:
1. Detect the original language accurately, including any regional dialects or colloquial idioms.
2. Transcribe the dictation (if audio is sent) or parse the text, then translate it accurately into formal, clear, and administrative-ready English.
3. Classify it into one of the following exact categories: "Water Supply", "Roads & Connectivity", "Electricity & Power", "Sanitation & Waste", "Healthcare Access", "Education & Schools", "Environment & Agriculture", or "Public Safety".
4. Evaluate the urgency level: "low", "medium", "high", or "critical".
5. Generate a Formal Policy Proposal for administrative review (written in professional Markdown). It must include an Executive Summary, Situational Analysis, Policy Recommendation & Action Plan, and Financial Plan/Oversight section.
6. Generate a Formal Complaint File (structured text document) suitable for filing with the respective government department.

Focus heavily on capturing regional dialects and converting the raw citizen concerns into formal, structured policy recommendations that an administrative body can execute. You must respond in valid JSON format matching the schema provided.`;

      const contentParts: any[] = [];
      if (mediaPart) {
        contentParts.push(mediaPart);
      }
      contentParts.push({
        text: `Input complaint: "${rawInputPrompt}". Geolocation provided: Lat: ${lat || 'unknown'}, Lng: ${lng || 'unknown'}. Preferred language label: ${detectedLanguage || 'detect automatically'}. Analyze and fill the JSON template.`,
      });

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: contentParts,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              detectedLanguage: { type: Type.STRING, description: 'The language detected (e.g. Swahili, Hindi, etc.)' },
              transcription: { type: Type.STRING, description: 'Direct transcription of input in original language' },
              translatedText: { type: Type.STRING, description: 'Accurate English translation of the complaint' },
              category: {
                type: Type.STRING,
                description: 'One of: Water Supply, Roads & Connectivity, Electricity & Power, Sanitation & Waste, Healthcare Access, Education & Schools, Environment & Agriculture, Public Safety',
              },
              urgency: { type: Type.STRING, description: 'One of: low, medium, high, critical' },
              formalPolicyProposal: { type: Type.STRING, description: 'A beautifully formatted Markdown policy proposal with sections (Executive Summary, Situational Analysis, Policy Recommendation, Budget)' },
              formalComplaintFile: { type: Type.STRING, description: 'Standard administrative plain-text complaint document for public records' },
            },
            required: [
              'detectedLanguage',
              'transcription',
              'translatedText',
              'category',
              'urgency',
              'formalPolicyProposal',
              'formalComplaintFile',
            ],
          },
        },
      });

      const resultText = response.text || '{}';
      const parsed = JSON.parse(resultText);
      return res.json({ success: true, data: parsed });
    } catch (aiError: any) {
      console.error('AI Processing error, falling back to rule-based parser:', aiError.message);
      
      // Smart offline fallback in case API key is missing or invalid
      let fallbackCat = 'Water Supply';
      let text = originalText || 'Civic infrastructure improvement request';
      if (text.toLowerCase().includes('road') || text.toLowerCase().includes('bridge') || text.toLowerCase().includes('path') || text.toLowerCase().includes('highway')) {
        fallbackCat = 'Roads & Connectivity';
      } else if (text.toLowerCase().includes('electricity') || text.toLowerCase().includes('power') || text.toLowerCase().includes('light') || text.toLowerCase().includes('transformer')) {
        fallbackCat = 'Electricity & Power';
      } else if (text.toLowerCase().includes('garbage') || text.toLowerCase().includes('dump') || text.toLowerCase().includes('waste') || text.toLowerCase().includes('clean')) {
        fallbackCat = 'Sanitation & Waste';
      } else if (text.toLowerCase().includes('school') || text.toLowerCase().includes('education') || text.toLowerCase().includes('teacher') || text.toLowerCase().includes('classroom')) {
        fallbackCat = 'Education & Schools';
      } else if (text.toLowerCase().includes('hospital') || text.toLowerCase().includes('clinic') || text.toLowerCase().includes('doctor') || text.toLowerCase().includes('medical')) {
        fallbackCat = 'Healthcare Access';
      }

      const urgencyLevel = text.toLowerCase().includes('emergency') || text.toLowerCase().includes('immediate') || text.toLowerCase().includes('critical') ? 'critical' : 'high';

      const mockProposal = `# Policy Proposal: Community ${fallbackCat} Strategic Upgrades
## Location: Geographic Coordinates (Lat: ${lat || '17.5'}, Lng: ${lng || '78.6'})
## Category: Public Works (${fallbackCat})

### 1. Executive Summary
This document registers a citizen grievance relating to ${fallbackCat}. The complaint indicates immediate local demands. Through standard administrative review channels, we propose allocating local development capital to alleviate community distress.

### 2. Situational Analysis
* **Identified Need**: Clean water access, stable utility connection, or structural safety as highlighted by the resident.
* **Geographical Scope**: Located at Latitude ${lat || '17.5'}, Longitude ${lng || '78.6'}.
* **Urgency Rating**: ${urgencyLevel.toUpperCase()} - Requires primary intervention.

### 3. Recommendations & Local Action Plan
* **Phase I (Immediate)**: Mobilize a technical inspection squad to verify the reporting.
* **Phase II (Rollout)**: Prepare local engineering estimates and procure appropriate service equipment.

### 4. Financial Plan & Local Council Oversight
* Estimated implementation cost of approximately $14,000 sourced from standard district administrative heads.
* Oversight is authorized under the regional Ward development committee.`;

      const mockComplaint = `OFFICIAL COMPLAINT REGISTRY FILE
Subject: Citizen Report on ${fallbackCat} Deficit
Location: Lat: ${lat || '17.5'}, Lng: ${lng || '78.6'}
Urgency: ${urgencyLevel.toUpperCase()}

The administrative center has logged a physical development request. Local inspection teams are requested to visit the site to authorize repairs.`;

      return res.json({
        success: true,
        isFallback: true,
        data: {
          detectedLanguage: detectedLanguage || 'English',
          transcription: originalText || 'Dictation transcribed locally.',
          translatedText: text,
          category: fallbackCat,
          urgency: urgencyLevel,
          formalPolicyProposal: mockProposal,
          formalComplaintFile: mockComplaint,
        },
      });
    }
  } catch (error: any) {
    console.error('Endpoint error:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// REST Endpoint: Text-To-Speech (TTS) for Policy Proposal playback
app.post('/api/tts', async (req, res) => {
  const { text } = req.body;

  try {
    if (!text) {
      return res.status(400).json({ error: 'Text parameter is required.' });
    }

    try {
      const ai = getGeminiClient();

      // Trim proposal to prevent excessive tokens for single audio file
      const cleanedTextForTTS = text.substring(0, 500) + '... proposal continues.';

      const response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-tts-preview',
        contents: [{ parts: [{ text: `Say clearly and professionally: ${cleanedTextForTTS}` }] }],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' }, // Zephyr, Kore, Puck, Charon, Fenrir
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        return res.json({ success: true, audioBase64: base64Audio });
      } else {
        throw new Error('No audio returned from Gemini TTS.');
      }
    } catch (aiError: any) {
      console.error('AI TTS failed, falling back to Web Speech API client-side indicator:', aiError.message);
      return res.json({ success: false, fallbackToWebSpeech: true });
    }
  } catch (error: any) {
    console.error('TTS Endpoint error:', error);
    return res.status(500).json({ error: error.message || 'Internal server error' });
  }
});

// Serve frontend assets in production; run dev middleware in development
const isProd = process.env.NODE_ENV === 'production';

if (isProd) {
  // Serve static assets from dist
  const distPath = path.join(__dirname, 'dist');
  app.use(express.static(distPath));
  
  // Catch-all route to serve index.html for SPA routing
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });
} else {
  // In development, integrate Vite server dynamically
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  
  app.use(vite.middlewares);
}

// Start Server
app.listen(port, '0.0.0.0', () => {
  console.log(`Citizen Voice Platform Server is listening on http://0.0.0.0:${port}`);
});
