/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, MicOff, Send, Volume2, VolumeX, MapPin, Sparkles, AlertCircle, 
  Trash2, Camera, CheckCircle, FileText, BarChart3, Layers, Globe, 
  Languages, Activity, FileCheck, Info, Plus, Play, Square, RefreshCw, 
  ChevronRight, User, Shield, Printer, Mail, UploadCloud, Video, Heart, 
  HelpCircle, MessageSquare, Check, Filter, TrendingUp, Compass
} from 'lucide-react';
import { VillageProfile, CitizenSubmission, DevelopmentRecommendation, ComplaintCategory, SubmissionSource } from './types';
import { VILLAGES, INITIAL_SUBMISSIONS, generateStaticRecommendations, calculatePriorityScore } from './utils/mockData';

// Friendly Cartoon Citizen Avatars
interface CartoonCitizen {
  id: string;
  name: string;
  role: string;
  avatarSvg: React.ReactNode;
  themeColor: string;
  defaultSpeech: string;
  hindiSpeech: string;
  tamilSpeech: string;
  teluguSpeech: string;
  quickTopic: string;
  category: ComplaintCategory;
}

export default function App() {
  // State for Submissions & Villages
  const [submissions, setSubmissions] = useState<CitizenSubmission[]>(INITIAL_SUBMISSIONS);
  const [villages, setVillages] = useState<VillageProfile[]>(VILLAGES);
  const [selectedVillage, setSelectedVillage] = useState<VillageProfile | null>(VILLAGES[0]);
  const [recommendations, setRecommendations] = useState<DevelopmentRecommendation[]>([]);
  
  // Input states
  const [citizenEmail, setCitizenEmail] = useState('padmavathi.200619@gmail.com');
  const [inputText, setInputText] = useState('');
  const [sourceChannel, setSourceChannel] = useState<SubmissionSource>('voice');
  const [selectedLanguage, setSelectedLanguage] = useState('Tamil (தமிழ்)');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [photoUrlInput, setPhotoUrlInput] = useState<string | null>(null);
  const [videoUrlInput, setVideoUrlInput] = useState<string | null>(null);
  const [attachedFiles, setAttachedFiles] = useState<{name: string, type: 'image' | 'video', url: string}[]>([]);
  const [customLat, setCustomLat] = useState<number | null>(null);
  const [customLng, setCustomLng] = useState<number | null>(null);

  // System States
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeSubmission, setActiveSubmission] = useState<CitizenSubmission | null>(INITIAL_SUBMISSIONS[0]);
  const [selectedRec, setSelectedRec] = useState<DevelopmentRecommendation | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [ttsAudioUrl, setTtsAudioUrl] = useState<string | null>(null);
  const [ttsFallbackActive, setTtsFallbackActive] = useState(false);

  // Filter/Tab States
  const [activeTab, setActiveTab] = useState<'citizen' | 'mp'>('citizen'); // default to Citizen Portal for friendly welcoming flow
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [villageFilter, setVillageFilter] = useState<string>('All');
  const [mapView, setMapView] = useState<'pins' | 'heatmap'>('pins');
  const [showReportModal, setShowReportModal] = useState(false);
  const [hoveredVillage, setHoveredVillage] = useState<VillageProfile | null>(null);

  // Cartoon state
  const [activeCartoonId, setActiveCartoonId] = useState<string>('raju');
  const [speechBubbleText, setSpeechBubbleText] = useState<string>(
    "வணக்கம்! நான் மீரா. எங்களது கிராமப் பள்ளிக் கூரையை சரிசெய்யவும், சுத்தமான குடிநீர் வசதி பெறவும் நாம் இணைந்து மனுக்களை சமர்ப்பிப்போம்!"
  );

  // AI Chatbot States
  const [chatMessages, setChatMessages] = useState<{
    sender: 'user' | 'bot';
    text: string;
    timestamp: string;
    attachments?: {name: string, type: 'image' | 'video', url: string}[];
  }[]>([
    {
      sender: 'bot',
      text: "Namaste! 🇮🇳 I am Bharat Civic Mitra, your AI Legislative Assistant. I can understand Tamil (தமிழ்), Telugu (తెలుగు), Hindi (हिन्दी), Bengali (বাংলা), Marathi (मराठी) and other Indian regional languages. You can talk to me, type your complaints, or upload images/videos of infrastructure deficits as proofs. Let's make India better!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatbotInput, setChatbotInput] = useState('');
  const [isChatbotTyping, setIsChatbotTyping] = useState(false);
  const [chatAttachedFiles, setChatAttachedFiles] = useState<{name: string, type: 'image' | 'video', url: string}[]>([]);

  // Accessibility/Blind Mode
  const [accessibilityMode, setAccessibilityMode] = useState(false);
  const [accessibilityStatus, setAccessibilityStatus] = useState('Accessibility Mode is Off. Tap or press Space to enable Voice Guidance.');
  const [audioFeedbackPlaying, setAudioFeedbackPlaying] = useState(false);

  // Audio Context & Media Recorder for real voice recording
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const speechUttRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Indian Regional Language Voice & Input templates
  const VOICE_TEMPLATES = [
    {
      lang: 'Tamil (தமிழ்)',
      text: 'ஆனந்தபுரம் அரசு ஆரம்பப் பள்ளிக்கு பின்னால் குப்பைகள் அதிகளவில் கொட்டப்பட்டு தொற்றுநோய் பரவும் அபாயம் உள்ளது. சாக்கடை நீர் தெருக்களில் தேங்கி நிற்கிறது. தயவுசெய்து குப்பை தொட்டி மற்றும் வடிகால் வசதி செய்து தருமாறு கேட்டுக்கொள்கிறேன்.',
      eng: 'A massive pile of garbage is being dumped behind the Anandapuram Government Primary School, posing a major risk of spreading infections. Sewage water is stagnating on the streets. Please provide a dumpster and proper drainage facilities.',
      villageId: 'VILLAGE_04',
      category: 'Sanitation & Waste' as ComplaintCategory,
      lat: 17.4125,
      lng: 78.4356
    },
    {
      lang: 'Telugu (తెలుగు)',
      text: 'మా ఊరు పెద్దాపురంలో మంచినీరు రావడం లేదు, అంతా మురికి నీరే వస్తోంది. బావులన్నీ ఎండిపోయాయి. పిల్లలకి గ్యాస్ట్రిక్ జ్వరాలు వస్తున్నాయి. దయచేసి మా ఊరికి శుద్ధి చేసిన మంచినీటి ప్లాంట్ ఏర్పాటు చేయండి.',
      eng: 'Clean drinking water is not supplied in our Peddapuram village; only muddy water is coming out. All wells have dried up, and children are getting gastric fevers. Please set up a water purification RO plant in our village.',
      villageId: 'VILLAGE_01',
      category: 'Water Supply' as ComplaintCategory,
      lat: 17.5123,
      lng: 78.6142
    },
    {
      lang: 'Hindi (हिन्दी)',
      text: 'कनकपुरा आदिवासी बस्ती में जाने का रास्ता बहुत ख़राब है। बारिश के मौसम में कीचड़ और मलबे की वजह से कोई गाड़ी नहीं आ सकती। यदि कोई बीमार पड़ जाए तो मरीज को खाट पर उठाकर अस्पताल ले जाना पड़ता है। कृपया पक्की सड़क बनवाएं।',
      eng: 'The road accessing Kanakpura tribal hamlet is in extremely poor condition. Due to mud and slush during the rainy season, no vehicle can enter. If someone falls sick, we carry them on a cot to the hospital. Please construct a concrete paved road.',
      villageId: 'VILLAGE_02',
      category: 'Roads & Connectivity' as ComplaintCategory,
      lat: 17.5843,
      lng: 78.6912
    },
    {
      lang: 'Kannada (ಕನ್ನಡ)',
      text: 'ನಮ್ಮ ಸರಸ್ವತಿ ಕಾಲೋನಿಯಲ್ಲಿ ರಸ್ತೆ ದೀಪಗಳು ಕೆಟ್ಟು ಹೋಗಿದ್ದು ರಾತ್ರಿ ಸಮಯದಲ್ಲಿ ಮಹಿಳೆಯರು ಮತ್ತು ಮಕ್ಕಳು ನಡೆದಾಡಲು ಹೆದರುತ್ತಾರೆ. ದಯವಿಟ್ಟು ಹೊಸ ಎಲ್ಇಡಿ ಬೀದಿ ದೀಪಗಳನ್ನು ಅಳವಡಿಸಿ.',
      eng: 'The streetlights in our Saraswathi Colony are broken, making women and children afraid to walk at night. Please install new LED streetlights.',
      villageId: 'VILLAGE_06',
      category: 'Public Safety' as ComplaintCategory,
      lat: 17.5312,
      lng: 78.4712
    },
    {
      lang: 'Malayalam (മലയാളം)',
      text: 'ഗോപാലപുരം കാർഷിക മേഖലയിൽ കഴിഞ്ഞ അഞ്ച് ദിവസമായി വൈദ്യുതി വിതരണം തകരാറിലാണ്. കർഷകരുടെ ജലസേചന പമ്പുകൾ പ്രവർത്തിക്കാത്തതിനാൽ നെൽകൃഷി ഉണങ്ങി നശിക്കുന്നു. ദയവായി ട്രാൻസ്ഫോർമർ നന്നാക്കുക.',
      eng: 'In Gopalapuram agricultural zone, power supply has been down for the last five days. Rice crops are drying up as irrigation pumps are inoperable. Please repair the transformer immediately.',
      villageId: 'VILLAGE_03',
      category: 'Electricity & Power' as ComplaintCategory,
      lat: 17.4789,
      lng: 78.5321
    },
    {
      lang: 'Marathi (मराठी)',
      text: 'शाळेच्या छताचे सिमेंटचे मोठे तुकडे खाली पडत आहेत. पावसाळ्यात छतामधून पाणी गळते, ज्यामुळे वर्गात पाणी साचून मुलांचे शिकणे कठीण झाले आहे. कृपया तात्काळ दुरुस्ती करावी.',
      eng: 'Large chunks of concrete are falling from the school ceiling. Rainwater leaks into classes, flooding classrooms and disrupting children. Please execute urgent school ceiling repairs.',
      villageId: 'VILLAGE_06',
      category: 'Education & Schools' as ComplaintCategory,
      lat: 17.5312,
      lng: 78.4712
    },
    {
      lang: 'Bengali (বাংলা)',
      text: 'আমাদের কनकপুরা গ্রামে কোনো প্রাথমিক স্বাস্থ্য কেন্দ্র নেই। চিকিৎসার জন্য ২০ কিলোমিটার দূরে যেতে হয়। অনেক সময় প্রসবকালীন মায়েরা পথেই মারা যান। এখানে একটি ক্লিনিক স্থাপন করুন।',
      eng: 'There is no primary health center in our Kanakpura village. We have to travel 20 km for medical aid, causing serious hazards for maternal health. Please set up a clinic here.',
      villageId: 'VILLAGE_02',
      category: 'Healthcare Access' as ComplaintCategory,
      lat: 17.5843,
      lng: 78.6912
    },
    {
      lang: 'Urdu (اردو)',
      text: 'پیڈاپورم گاؤں میں بجلی کے کم وولٹیج کی وجہ سے پینے کے پانی کی موٹریں کام نہیں کر رہی ہیں۔ وولٹیج مستحکم کرنے کے لیے ایک نیا ٹرانسفارマー نصب کیا جائے۔',
      eng: 'Due to severe low voltage issues in Peddapuram village, drinking water pump motors are not working. Please install a new voltage stabilizer transformer.',
      villageId: 'VILLAGE_01',
      category: 'Electricity & Power' as ComplaintCategory,
      lat: 17.5123,
      lng: 78.6142
    }
  ];

  // Calculate dynamic recommendations whenever submissions list updates
  useEffect(() => {
    const recs = generateStaticRecommendations(submissions);
    setRecommendations(recs);
    if (recs.length > 0 && !selectedRec) {
      setSelectedRec(recs[0]);
    }
  }, [submissions]);

  // Handle Recording Timer
  useEffect(() => {
    if (isRecording) {
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
      setRecordingSeconds(0);
    }
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    };
  }, [isRecording]);

  // Voice Assistant Guidance speaker
  const speakGuidance = (text: string) => {
    if (!accessibilityMode) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.onstart = () => setAudioFeedbackPlaying(true);
    utterance.onend = () => setAudioFeedbackPlaying(false);
    speechUttRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  // Keyboard accessibility hook
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        toggleAccessibilityMic();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [accessibilityMode, isRecording]);

  const toggleAccessibilityMic = () => {
    if (!accessibilityMode) {
      setAccessibilityMode(true);
      const startMsg = "Voice Guidance enabled. Press the spacebar or tap the screen at any time to dictate your complaint in any Indian language. Press spacebar again to stop. I will automatically map your location in India.";
      setAccessibilityStatus(startMsg);
      speakGuidance(startMsg);
      return;
    }

    if (!isRecording) {
      startRecordingVoice();
    } else {
      stopRecordingVoice();
    }
  };

  const triggerLiveGeolocation = () => {
    if (!navigator.geolocation) {
      speakGuidance("Geolocation is not supported by your browser.");
      return;
    }
    speakGuidance("Capturing precise GPS coordinates.");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCustomLat(position.coords.latitude);
        setCustomLng(position.coords.longitude);
        speakGuidance(`GPS Coordinates successfully captured. Latitude ${position.coords.latitude.toFixed(4)}, Longitude ${position.coords.longitude.toFixed(4)}.`);
      },
      (error) => {
        speakGuidance("Unable to retrieve your location. Utilizing default village coordinates.");
        console.error(error);
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
    );
  };

  // Handle browser audio recording
  const startRecordingVoice = async () => {
    try {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCustomLat(position.coords.latitude);
          setCustomLng(position.coords.longitude);
        },
        (error) => {
          console.log('Using simulated regional coordinates.');
        }
      );

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          const base64Audio = (reader.result as string).split(',')[1];
          await processVoiceSubmission(base64Audio);
        };
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      speakGuidance("Recording started. Speak your complaint now.");
      setAccessibilityStatus("Recording voice... Speak in your native tongue.");
    } catch (err) {
      console.warn('Microphone permission denied. Starting simulated dictation fallback.', err);
      setIsRecording(true);
      setAccessibilityStatus("Recording (Simulated Mode)... Dictate your complaint.");
    }
  };

  const stopRecordingVoice = () => {
    if (!isRecording) return;
    setIsRecording(false);

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      speakGuidance("Recording stopped. Analyzing your voice input.");
    } else {
      simulateVoiceProcessing();
    }
  };

  const handleApplyVoiceTemplate = (index: number) => {
    const template = VOICE_TEMPLATES[index];
    setSelectedLanguage(template.lang);
    setInputText(template.text);
    setSourceChannel('voice');
    const matchingVillage = villages.find(v => v.id === template.villageId);
    if (matchingVillage) {
      setSelectedVillage(matchingVillage);
      setCustomLat(template.lat);
      setCustomLng(template.lng);
    }

    // Reacting through the cartoon citizens
    if (template.lang.includes('Tamil')) {
      setActiveCartoonId('meera');
      setSpeechBubbleText("வணக்கம்! ஆனந்தபுரம் பள்ளியின் குப்பை பிரச்சினையை நாம் உடனே சரிசெய்ய வேண்டும்! மனுவை சமர்ப்பிக்கவும்!");
    } else if (template.lang.includes('Telugu')) {
      setActiveCartoonId('apparao');
      setSpeechBubbleText("పెద్దాపురం నీటి కాలుష్యం తీవ్రంగా ఉంది బాబు. మన AI శిశువు సహాయంతో దాన్ని ఎంపీ గారి దృష్టికి తీసుకెళ్దాం!");
    } else if (template.lang.includes('Hindi')) {
      setActiveCartoonId('raju');
      setSpeechBubbleText("नमस्ते भाई! कनकपुरा गांव के कीचड़ वाले रस्ते को पक्का करवाना बहुत जरूरी है। शिकायत दर्ज करें!");
    }
  };

  // Submit via text button
  const handleTextSubmit = async () => {
    if (!inputText.trim()) return;
    setIsProcessing(true);
    speakGuidance("Analyzing your written complaint.");

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: sourceChannel,
          originalText: inputText,
          lat: customLat || selectedVillage?.lat || 17.5,
          lng: customLng || selectedVillage?.lng || 78.6,
          detectedLanguage: selectedLanguage
        })
      });

      const res = await response.json();
      if (res.success && res.data) {
        saveAnalyzedSubmission(res.data);
      }
    } catch (err) {
      console.error('Error analyzing submission:', err);
      // fallback simulation
      simulateVoiceProcessing();
    } finally {
      setIsProcessing(false);
    }
  };

  const processVoiceSubmission = async (base64Audio: string) => {
    setIsProcessing(true);
    setAccessibilityStatus("AI is processing and translating your voice dictation...");

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'voice',
          audioBase64: base64Audio,
          lat: customLat || selectedVillage?.lat || 17.5,
          lng: customLng || selectedVillage?.lng || 78.6,
          detectedLanguage: selectedLanguage
        })
      });

      const res = await response.json();
      if (res.success && res.data) {
        saveAnalyzedSubmission(res.data);
      }
    } catch (err) {
      console.error('Failed to translate and process audio:', err);
      simulateVoiceProcessing();
    } finally {
      setIsProcessing(false);
    }
  };

  // Simulate dictation translation in case API key is missing or media capture fails
  const simulateVoiceProcessing = () => {
    setIsProcessing(true);
    setAccessibilityStatus("Translating voice recording into administrative filing...");

    setTimeout(() => {
      const template = VOICE_TEMPLATES.find(t => t.lang === selectedLanguage) || VOICE_TEMPLATES[0];
      
      const newSub: CitizenSubmission = {
        id: `SUB_00${submissions.length + 1}`,
        source: sourceChannel,
        sourceLanguage: template.lang,
        originalTranscript: inputText || template.text,
        translatedText: template.eng,
        category: template.category,
        urgency: 'high',
        formalPolicyProposal: `# Policy Proposal: Integrated Regional ${template.category} Upgrades
## Location: ${selectedVillage?.name || 'Local Ward Cluster'}
## Category: Infrastructure Oversight (India District Development)

### 1. Executive Summary
This proposal originates from a direct citizen submission in ${template.lang}. The speaker highlighted severe gaps in ${template.category} which are structurally impacting the Indian rural community daily.

### 2. Situational Analysis
* **Problem**: Poor access, lack of structural maintenance, and utility grid gaps.
* **Geographical Group**: Plotted near Latitude ${customLat || selectedVillage?.lat || 17.5}, Longitude ${customLng || selectedVillage?.lng || 78.6}.
* **Vulnerable Groups**: Highly impacts standard village cluster with low infrastructure rankings.

### 3. Concrete Action Plan
* **Immediate (0-30 Days)**: Direct municipal district engineering units to survey and inspect the exact location.
* **Capital Outlay (1-3 Months)**: Approve dedicated grant allocations under MLA/MP Local Area Development scheme.

### 4. Financial Plan & Oversight
* Estimated project expenditure: $14,500
* Financed under the regional local infrastructure restoration budget.`,
        formalComplaintFile: `GOVERNMENT OF INDIA GRIEVANCE REGISTRY\nFILE ID: #REG-VOICE-${submissions.length + 1}\n\nSubject: Citizen report regarding ${template.category}\nLocation: ${selectedVillage?.name}\nEmail: ${citizenEmail}\n\nThis administrative complaint is automatically logged from regional dictation. Immediate review is scheduled for local district commissioner and MP oversight.`,
        geolocation: {
          lat: customLat || selectedVillage?.lat || 17.5,
          lng: customLng || selectedVillage?.lng || 78.6
        },
        detectedVillageId: selectedVillage?.id || 'VILLAGE_01',
        createdAt: new Date().toISOString(),
        status: 'submitted'
      };

      setSubmissions(prev => [newSub, ...prev]);
      setActiveSubmission(newSub);
      setInputText('');
      setAttachedFiles([]);
      setIsProcessing(false);

      const finishMsg = `Thank you! Your complaint regarding ${template.category} has been processed. A formal proposal has been created and filed.`;
      setAccessibilityStatus(finishMsg);
      speakGuidance(finishMsg);

      // Bot adds message to chatbot if it was simulated through chatbot
      setChatMessages(prev => [
        ...prev,
        {
          sender: 'bot',
          text: `🎉 Complaint Successfully Logged! Under category **${template.category}** with high urgency. I have filed this under MP oversight files. Official ID: SUB_00${submissions.length + 1}.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 2000);
  };

  const saveAnalyzedSubmission = (data: any) => {
    const matchedVillage = selectedVillage || villages[0];
    const newSub: CitizenSubmission = {
      id: `SUB_00${submissions.length + 1}`,
      source: sourceChannel,
      sourceLanguage: data.detectedLanguage || selectedLanguage,
      originalTranscript: data.transcription || inputText || 'Voice recording transcribed.',
      translatedText: data.translatedText,
      category: data.category || 'Water Supply',
      urgency: data.urgency || 'high',
      formalPolicyProposal: data.formalPolicyProposal,
      formalComplaintFile: data.formalComplaintFile,
      photoUrl: photoUrlInput || undefined,
      geolocation: {
        lat: customLat || matchedVillage.lat,
        lng: customLng || matchedVillage.lng
      },
      detectedVillageId: matchedVillage.id,
      createdAt: new Date().toISOString(),
      status: 'submitted'
    };

    setSubmissions(prev => [newSub, ...prev]);
    setActiveSubmission(newSub);
    setInputText('');
    setPhotoUrlInput(null);
    setVideoUrlInput(null);
    setAttachedFiles([]);

    const finishMsg = `Filing successful. Your voice was translated accurately. Formally filed under category: ${newSub.category}.`;
    setAccessibilityStatus(finishMsg);
    speakGuidance(finishMsg);
  };

  // Trigger Gemini TTS for the policy proposal
  const playProposalAudio = async (text: string) => {
    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
      return;
    }

    setIsPlayingAudio(true);

    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });

      const res = await response.json();
      if (res.success && res.audioBase64) {
        const audioSrc = `data:audio/wav;base64,${res.audioBase64}`;
        const audio = new Audio(audioSrc);
        audio.onended = () => setIsPlayingAudio(false);
        audio.play();
      } else {
        throw new Error('TTS fallback');
      }
    } catch (err) {
      console.log('Using browser-native speech synthesis fallback...');
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text.substring(0, 400) + '... This concludes the audio playback.');
      utterance.rate = 1.0;
      utterance.onend = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  // Change recommendation status (Simulating MP allocation action)
  const handleDispatchFunds = (recId: string) => {
    setRecommendations(prev => prev.map(r => {
      if (r.id === recId) {
        setVillages(vils => vils.map(v => {
          if (v.id === r.targetVillageId) {
            return {
              ...v,
              budgetPlanned: v.budgetPlanned + r.estimatedCost,
              existingProjects: [`${r.title} (${new Date().getFullYear()})`, ...v.existingProjects]
            };
          }
          return v;
        }));

        if (selectedVillage && selectedVillage.id === r.targetVillageId) {
          setSelectedVillage(prevV => prevV ? {
            ...prevV,
            budgetPlanned: prevV.budgetPlanned + r.estimatedCost,
            existingProjects: [`${r.title} (${new Date().getFullYear()})`, ...prevV.existingProjects]
          } : null);
        }

        setSubmissions(subs => subs.map(s => {
          if (s.detectedVillageId === r.targetVillageId && s.category === r.category) {
            return { ...s, status: 'dispatched_to_council' as const };
          }
          return s;
        }));

        return { ...r, status: 'budget_allocated' as const };
      }
      return r;
    }));

    if (accessibilityMode) {
      speakGuidance("Capital authorized successfully. Budget allocated under parliamentary development fund.");
    }
  };

  // Delete submission
  const handleDeleteSubmission = (id: string) => {
    setSubmissions(prev => prev.filter(s => s.id !== id));
    if (activeSubmission?.id === id) {
      setActiveSubmission(null);
    }
  };

  // Geographic grouping statistics
  const getSubmissionsByVillageCount = (villageId: string) => {
    return submissions.filter(s => s.detectedVillageId === villageId).length;
  };

  const getVillagePriorityScore = (vil: VillageProfile) => {
    const subCount = getSubmissionsByVillageCount(vil.id);
    const vilSubs = submissions.filter(s => s.detectedVillageId === vil.id);
    
    let totalWeight = 0;
    vilSubs.forEach(s => {
      if (s.urgency === 'critical') totalWeight += 10;
      else if (s.urgency === 'high') totalWeight += 7;
      else if (s.urgency === 'medium') totalWeight += 4;
      else totalWeight += 2;
    });
    const avgUrgencyWeight = vilSubs.length > 0 ? (totalWeight / vilSubs.length) : 4;
    
    const categoryCounts: Record<string, number> = {};
    vilSubs.forEach(s => {
      categoryCounts[s.category] = (categoryCounts[s.category] || 0) + 1;
    });
    let topCategory: ComplaintCategory = 'Water Supply';
    let maxCount = 0;
    Object.entries(categoryCounts).forEach(([cat, count]) => {
      if (count > maxCount) {
        maxCount = count;
        topCategory = cat as ComplaintCategory;
      }
    });

    return calculatePriorityScore(subCount, avgUrgencyWeight, vil, topCategory);
  };

  const getSubmissionsByCategoryCount = (category: string) => {
    return submissions.filter(s => s.category === category).length;
  };

  // Filter lists
  const filteredSubmissions = submissions.filter(sub => {
    const matchesCat = categoryFilter === 'All' || sub.category === categoryFilter;
    const matchesVil = villageFilter === 'All' || sub.detectedVillageId === villageFilter;
    return matchesCat && matchesVil;
  });

  // Handle local image/video proof uploads
  const triggerImageUploadSim = () => {
    const sampleImages = [
      'https://images.unsplash.com/photo-1595275372297-ef09d50739c4?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=600&q=80'
    ];
    const chosen = sampleImages[Math.floor(Math.random() * sampleImages.length)];
    setPhotoUrlInput(chosen);
    setAttachedFiles(prev => [...prev, { name: `Grievance_Proof_IMG_${Math.floor(Math.random()*1000)}.jpg`, type: 'image', url: chosen }]);
    speakGuidance("Image file attached successfully as proof.");
  };

  const triggerVideoUploadSim = () => {
    const fakeVideoUrl = 'https://assets.mixkit.co/videos/preview/mixkit-road-flooding-with-muddy-brown-rainwater-40244-large.mp4';
    setVideoUrlInput(fakeVideoUrl);
    setAttachedFiles(prev => [...prev, { name: `WaterLeak_Proof_VID_${Math.floor(Math.random()*1000)}.mp4`, type: 'video', url: fakeVideoUrl }]);
    speakGuidance("Video proof attached successfully.");
  };

  // Chatbot logic
  const handleChatbotSendMessage = () => {
    if (!chatbotInput.trim() && chatAttachedFiles.length === 0) return;

    const userMsg = chatbotInput;
    const userMsgWithAttach = [...chatAttachedFiles];
    
    // Append user message
    setChatMessages(prev => [
      ...prev,
      {
        sender: 'user',
        text: userMsg,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        attachments: userMsgWithAttach
      }
    ]);

    setChatbotInput('');
    setChatAttachedFiles([]);
    setIsChatbotTyping(true);

    // Call API or run simulated chatbot response
    setTimeout(async () => {
      try {
        let detectedCat: ComplaintCategory = 'Water Supply';
        let lower = userMsg.toLowerCase();
        if (lower.includes('road') || lower.includes('path') || lower.includes('ரಸ್ತೆ') || lower.includes('சாலை') || lower.includes('रोड') || lower.includes('రహదారి')) {
          detectedCat = 'Roads & Connectivity';
        } else if (lower.includes('current') || lower.includes('power') || lower.includes('electricity') || lower.includes('बिजली') || lower.includes('மின்சாரம்') || lower.includes('విద్యుత్')) {
          detectedCat = 'Electricity & Power';
        } else if (lower.includes('garbage') || lower.includes('waste') || lower.includes('குப்பை') || lower.includes('कचरा') || lower.includes('చెత్త')) {
          detectedCat = 'Sanitation & Waste';
        } else if (lower.includes('doctor') || lower.includes('hospital') || lower.includes('clinic') || lower.includes('அரசு மருத்துவமனை') || lower.includes('अस्पताल') || lower.includes('ఆసుపత్రి')) {
          detectedCat = 'Healthcare Access';
        }

        // Add a mock response that references attachments
        let attachmentNotice = "";
        if (userMsgWithAttach.length > 0) {
          attachmentNotice = ` I see you attached **${userMsgWithAttach[0].name}** as a visual proof. I am running our civic vision analysis model to inspect it.`;
        }

        // Generate response
        let replyText = `Dhanyavaad! 🇮🇳 I have received your message regarding **${detectedCat}** in **${selectedVillage?.name}**.${attachmentNotice} I am automatically compiling your voice/text into a formal district complaint file for legislative review. Would you like to file this now?`;

        setChatMessages(prev => [
          ...prev,
          {
            sender: 'bot',
            text: replyText,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);

        // Auto append complaint simulation for smooth UX
        setInputText(userMsg || `Citizen reported issue regarding ${detectedCat}`);
        setSourceChannel('text');
        
      } catch (err) {
        console.error(err);
      } finally {
        setIsChatbotTyping(false);
      }
    }, 1500);
  };

  const attachChatPhotoSim = () => {
    const url = 'https://images.unsplash.com/photo-1595275372297-ef09d50739c4?auto=format&fit=crop&w=600&q=80';
    setChatAttachedFiles(prev => [...prev, { name: `Attachment_IMG_${Math.floor(Math.random()*100)}.jpg`, type: 'image', url }]);
    speakGuidance("Image proof attached to chatbot.");
  };

  // Hotspots and analysis variables
  const getGroupedSummary = () => {
    const groups: { category: ComplaintCategory, count: number, mainLocation: string, urgency: string }[] = [];
    const categories: ComplaintCategory[] = [
      'Water Supply', 'Roads & Connectivity', 'Electricity & Power', 'Sanitation & Waste', 
      'Healthcare Access', 'Education & Schools', 'Environment & Agriculture', 'Public Safety'
    ];

    categories.forEach(cat => {
      const catSubs = submissions.filter(s => s.category === cat);
      if (catSubs.length > 0) {
        // Find main village
        const vilCounts: Record<string, number> = {};
        catSubs.forEach(s => {
          const vil = villages.find(v => v.id === s.detectedVillageId);
          if (vil) {
            vilCounts[vil.name] = (vilCounts[vil.name] || 0) + 1;
          }
        });
        const mainLoc = Object.entries(vilCounts).sort((a,b) => b[1] - a[1])[0]?.[0] || 'Unknown';
        
        groups.push({
          category: cat,
          count: catSubs.length,
          mainLocation: mainLoc,
          urgency: catSubs.some(s => s.urgency === 'critical') ? 'Critical' : 'High'
        });
      }
    });
    return groups;
  };

  // Friendly Cartoon Citizen Avatars definition
  const cartoonCitizens: CartoonCitizen[] = [
    {
      id: 'meera',
      name: 'Meera (மீரா)',
      role: 'Village Youth Representative',
      avatarSvg: (
        <svg className="w-14 h-14" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="#ffedd5" stroke="#f97316" strokeWidth="2" />
          {/* Hair */}
          <path d="M 15 45 C 15 20, 85 20, 85 45 C 85 45, 90 60, 90 70 M 15 45 C 15 45, 10 60, 10 70" stroke="#451a03" strokeWidth="12" strokeLinecap="round" fill="none" />
          <circle cx="12" cy="72" r="6" fill="#f97316" />
          <circle cx="88" cy="72" r="6" fill="#f97316" />
          {/* Face */}
          <circle cx="50" cy="50" r="32" fill="#fed7aa" />
          {/* Bindi (Indian cartoon touch) */}
          <circle cx="50" cy="38" r="2.5" fill="#dc2626" />
          {/* Eyes */}
          <circle cx="38" cy="46" r="3.5" fill="#1e293b" />
          <circle cx="62" cy="46" r="3.5" fill="#1e293b" />
          {/* Smile */}
          <path d="M 40 58 Q 50 68 60 58" fill="none" stroke="#451a03" strokeWidth="3" strokeLinecap="round" />
          {/* Cheeks */}
          <circle cx="34" cy="54" r="3" fill="#fecdd3" />
          <circle cx="66" cy="54" r="3" fill="#fecdd3" />
          {/* Dress */}
          <path d="M 30 82 L 70 82 L 80 100 L 20 100 Z" fill="#ea580c" />
        </svg>
      ),
      themeColor: 'from-orange-500 to-amber-500',
      defaultSpeech: "வணக்கம்! நான் மீரா. எங்களது கிராமப் பள்ளிக் கூரையை சரிசெய்யவும், சுத்தமான குடிநீர் வசதி பெறவும் நாம் இணைந்து மனுக்களை சமர்ப்பிப்போம்!",
      tamilSpeech: "வணக்கம்! நான் மீரா. எங்களது கிராமப் பள்ளிக் கூரையை சரிசெய்யவும், சுத்தமான குடிநீர் வசதி பெறவும் நாம் இணைந்து மனுக்களை சமர்ப்பிப்போம்!",
      teluguSpeech: "నమస్కారం! నా పేరు మీరా. మా స్కూల్ క్లాస్‌రూమ్స్ మరియు రస్దల బాగు కోసం మనమందరం కలిసి అర్జీ పెట్టుకుందాం!",
      hindiSpeech: "नमस्ते! मैं मीरा हूँ। हमारे स्कूल की छत की मरम्मत और पीने के साफ़ पानी के लिए आइए मिलकर आवाज़ उठाएं!",
      quickTopic: "School & Sanitation Gaps",
      category: "Education & Schools"
    },
    {
      id: 'raju',
      name: 'Raju (राजू)',
      role: 'Local Farmer Lead',
      avatarSvg: (
        <svg className="w-14 h-14" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="#dcfce7" stroke="#22c55e" strokeWidth="2" />
          {/* Turban (Farmer turban) */}
          <path d="M 20 35 Q 50 10 80 35 C 80 35, 85 45, 75 45 Q 50 38 25 45 C 15 45, 20 35, 20 35 Z" fill="#22c55e" />
          <path d="M 30 20 Q 50 -5 70 20 Z" fill="#16a34a" />
          {/* Face */}
          <circle cx="50" cy="55" r="28" fill="#fed7aa" />
          {/* Eyes */}
          <circle cx="40" cy="50" r="3" fill="#1e293b" />
          <circle cx="60" cy="50" r="3" fill="#1e293b" />
          {/* Mustache (Proud Indian Farmer mustache) */}
          <path d="M 30 62 Q 50 62 70 62 C 75 58, 65 52, 50 58 C 35 52, 25 58, 30 62 Z" fill="#1e293b" />
          {/* Smile */}
          <path d="M 44 65 Q 50 70 56 65" fill="none" stroke="#fed7aa" strokeWidth="2" />
          {/* Clothes */}
          <path d="M 32 83 L 68 83 L 75 100 L 25 100 Z" fill="#15803d" />
        </svg>
      ),
      themeColor: 'from-emerald-500 to-green-600',
      defaultSpeech: "राम राम भाई! खेतों के लिए 12 घंटे बिजली ज़रूरी है। गोपालपुरम में ट्रांसफार्मर ख़राब होने से फसलें सूख रही हैं। आवाज़ उठाएं!",
      tamilSpeech: "வணக்கம் ஐயா! விவசாய கிணற்று மோட்டார்களுக்கு தடையற்ற மின்சாரம் தேவை. நமது கிராம மின்சார பிரச்சினையை இங்கு பதிவு செய்யுங்கள்!",
      teluguSpeech: "రామ్ రామ్ భయ్యా! మన పొలాలకు కరెంట్ మరియు నీటి సరఫరా ముఖ్యం. ట్రాన్స్ఫార్మర్ ప్రాబ్లమ్స్ ఉంటే ఇప్పుడే కంప్లైంట్ ఇవ్వండి!",
      hindiSpeech: "राम राम भाई! खेतों के लिए 12 घंटे बिजली ज़रूरी है। गोपालपुरम में ट्रांसफार्मर ख़राब होने से फसलें सूख रही हैं। आवाज़ उठाएं!",
      quickTopic: "Agriculture & Power Deficits",
      category: "Electricity & Power"
    },
    {
      id: 'apparao',
      name: 'Apparao (అప్పారావు)',
      role: 'Respected Village Elder',
      avatarSvg: (
        <svg className="w-14 h-14" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="#f0f9ff" stroke="#0ea5e9" strokeWidth="2" />
          {/* White Hair */}
          <path d="M 15 45 C 15 15, 85 15, 85 45 Z" fill="#e2e8f0" />
          {/* Face */}
          <circle cx="50" cy="52" r="28" fill="#ffedd5" />
          {/* Glasses */}
          <circle cx="40" cy="48" r="8" fill="none" stroke="#475569" strokeWidth="2.5" />
          <circle cx="60" cy="48" r="8" fill="none" stroke="#475569" strokeWidth="2.5" />
          <line x1="48" y1="48" x2="52" y2="48" stroke="#475569" strokeWidth="2.5" />
          {/* Wise Eyes */}
          <circle cx="40" cy="48" r="2" fill="#0f172a" />
          <circle cx="60" cy="48" r="2" fill="#0f172a" />
          {/* Smile */}
          <path d="M 42 64 Q 50 72 58 64" fill="none" stroke="#451a03" strokeWidth="2.5" strokeLinecap="round" />
          {/* White Beard/Mustache */}
          <path d="M 38 58 Q 50 68 62 58" fill="none" stroke="#e2e8f0" strokeWidth="3" />
          {/* Clothes */}
          <path d="M 32 80 L 68 80 L 75 100 L 25 100 Z" fill="#e2e8f0" />
        </svg>
      ),
      themeColor: 'from-sky-500 to-indigo-600',
      defaultSpeech: "అందరికీ నమస్కారం. కనకపుర హ్యాంలెట్ కి సరైన రోడ్డు లేదు. రోడ్డు సరిచేస్తేనే మన పిల్లలు సురక్షితంగా బడికి వెళ్తారు. మాట్లాడి రికార్డ్ చేయండి!",
      tamilSpeech: "வணக்கம் பெரியவர்களே! எங்களது கிராமங்களுக்கு சாலை வசதி மிகவும் அவசியம். அவசர காலங்களில் மருத்துவமனை செல்ல சாலைகள் தேவை!",
      teluguSpeech: "అందరికీ నమస్కారం. కనకపుర హ్యాంలెట్ కి సరైన రోడ్డు లేదు. రోడ్డు సరిచేస్తేనే మన పిల్లలు సురక్షితంగా బడికి వెళ్తారు. మాట్లాడి రికార్డ్ చేయండి!",
      hindiSpeech: "सभी को प्रणाम। हमारे गांवों में अच्छी पक्की सड़कें बहुत ज़रूरी हैं ताकि बीमार बुजुर्गों को समय पर अस्पताल पहुंचाया जा सके।",
      quickTopic: "Road Connection & Hospitals",
      category: "Roads & Connectivity"
    }
  ];

  return (
    <div id="app-container" className="flex flex-col min-h-screen bg-slate-100 font-sans text-slate-800">
      
      {/* Dynamic India Flag Colored Top Stripe */}
      <div className="h-1.5 w-full bg-gradient-to-r from-orange-500 via-white to-green-600"></div>

      {/* Header Banner */}
      <nav id="app-nav" className="flex flex-col md:flex-row items-center justify-between px-6 py-4 bg-white border-b border-slate-200 sticky top-0 z-50 shadow-md">
        <div className="flex items-center space-x-3 mb-3 md:mb-0">
          <div className="w-11 h-11 bg-gradient-to-tr from-orange-500 to-emerald-600 rounded-xl flex items-center justify-center text-white font-extrabold text-2xl shadow-md">
            🇮🇳
          </div>
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="text-xl font-black tracking-tight text-slate-800">CivicPulse India</span>
              <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-full font-bold">Wards GPS Active</span>
            </div>
            <span className="text-[11px] block text-slate-400 font-bold leading-none uppercase tracking-wider mt-0.5">National Multilingual Citizen-MP Direct Link</span>
          </div>
        </div>
        
        {/* Navigation & Section switchers */}
        <div className="flex flex-wrap items-center gap-3">
          
          <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-200 shadow-inner">
            <button 
              id="tab-citizen-btn"
              onClick={() => {
                setActiveTab('citizen');
                speakGuidance("Citizen filing view active. Talk to Raju, Meera, Apparao or write your reports.");
              }}
              className={`flex items-center space-x-1.5 px-5 py-2 text-xs font-black rounded-lg transition-all ${
                activeTab === 'citizen' 
                  ? 'bg-white text-indigo-700 shadow-sm border border-indigo-100' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <User className="w-3.5 h-3.5 text-orange-500" />
              <span>Citizen Civic Hub 🙋‍♂️</span>
            </button>
            
            <button 
              id="tab-mp-btn"
              onClick={() => {
                setActiveTab('mp');
                speakGuidance("Parliamentary oversight dashboard active. Interactive maps and groupings are ready.");
              }}
              className={`flex items-center space-x-1.5 px-5 py-2 text-xs font-black rounded-lg transition-all ${
                activeTab === 'mp' 
                  ? 'bg-white text-indigo-700 shadow-sm border border-indigo-100' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Shield className="w-3.5 h-3.5 text-emerald-600" />
              <span>MP Oversight & Analysis 🏛️</span>
            </button>
          </div>

          <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>

          {/* Accessible Blind/Voice Mode Trigger */}
          <button 
            id="accessibility-toggle-btn"
            onClick={toggleAccessibilityMic}
            className={`flex items-center space-x-2 text-xs font-black px-4 py-2.5 rounded-xl transition-all border ${
              accessibilityMode 
                ? 'bg-rose-50 text-rose-700 border-rose-300 animate-pulse shadow-sm' 
                : 'text-indigo-600 border-indigo-200 bg-indigo-50/50 hover:bg-indigo-50'
            }`}
            title="Press SPACEBAR anywhere on the page to activate/dictate"
          >
            <Mic className="w-4 h-4 text-rose-500" />
            <span>{accessibilityMode ? 'Voice: ON 🎙️' : 'Blind/Voice Assist'}</span>
          </button>
        </div>
      </nav>

      {/* Main Container */}
      <main className="flex-1 w-full max-w-[1700px] mx-auto p-4 md:p-6">
        
        {/* ========================================== */}
        {/* VIEW 1: CITIZEN CIVIC HUB (Friendly & Interactive) */}
        {/* ========================================== */}
        {activeTab === 'citizen' && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* Friendly Greeting Header featuring Cute Cartoon Citizens */}
            <div className="bg-gradient-to-r from-orange-500/10 via-white to-emerald-500/10 p-5 md:p-6 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 opacity-10 font-black text-9xl select-none pointer-events-none">🇮🇳</div>
              
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                
                {/* Cartoon Citizen Selection & Interaction Grid */}
                <div className="lg:col-span-4 flex flex-col space-y-3">
                  <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600">Click on your Village Mitra for advice:</span>
                  
                  <div className="flex space-x-3 justify-center lg:justify-start">
                    {cartoonCitizens.map((citizen) => {
                      const isActive = activeCartoonId === citizen.id;
                      return (
                        <button
                          key={citizen.id}
                          onClick={() => {
                            setActiveCartoonId(citizen.id);
                            // Choose speech based on active language
                            let speech = citizen.defaultSpeech;
                            if (selectedLanguage.includes('Tamil')) speech = citizen.tamilSpeech;
                            else if (selectedLanguage.includes('Telugu')) speech = citizen.teluguSpeech;
                            else if (selectedLanguage.includes('Hindi')) speech = citizen.hindiSpeech;
                            setSpeechBubbleText(speech);
                            speakGuidance(`${citizen.name} says: ${speech}`);
                          }}
                          className={`flex flex-col items-center p-2.5 rounded-2xl border transition-all ${
                            isActive 
                              ? 'border-indigo-600 bg-white ring-4 ring-indigo-50 scale-105 shadow-md' 
                              : 'border-slate-200 bg-slate-50/50 hover:bg-white hover:scale-102'
                          }`}
                        >
                          {citizen.avatarSvg}
                          <span className="text-xs font-black text-slate-800 mt-1">{citizen.name.split(' ')[0]}</span>
                          <span className="text-[9px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded mt-0.5 uppercase font-bold">{citizen.quickTopic.split(' ')[0]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Animated Speech Bubble */}
                <div className="lg:col-span-8 bg-white p-4 rounded-2xl border-2 border-indigo-500/30 relative shadow-sm flex items-start space-x-3">
                  <div className="absolute -left-3 top-1/2 transform -translate-y-1/2 w-0 h-0 border-t-[10px] border-t-transparent border-b-[10px] border-b-transparent border-r-[12px] border-r-white hidden lg:block"></div>
                  
                  <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center shrink-0">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-black text-indigo-700 uppercase">
                        {cartoonCitizens.find(c => c.id === activeCartoonId)?.name} ({cartoonCitizens.find(c => c.id === activeCartoonId)?.role})
                      </span>
                      <span className="text-[9px] bg-orange-100 text-orange-700 px-1.5 py-0.2 rounded font-bold uppercase">Guide</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-700 mt-1 leading-relaxed">
                      "{speechBubbleText}"
                    </p>
                    <div className="flex space-x-2 mt-2">
                      <button
                        onClick={() => {
                          const citizen = cartoonCitizens.find(c => c.id === activeCartoonId);
                          if (citizen) {
                            const templateIdx = VOICE_TEMPLATES.findIndex(t => t.category === citizen.category);
                            if (templateIdx !== -1) handleApplyVoiceTemplate(templateIdx);
                          }
                        }}
                        className="text-[10px] font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-2.5 py-1 rounded-md transition-all"
                      >
                        ⚡ Write with {cartoonCitizens.find(c => c.id === activeCartoonId)?.name.split(' ')[0]}'s Template
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* Structured 3-Column Citizen Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Column 1: Multi-Modal Complaint Filing Form */}
              <div className="lg:col-span-4 bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4">
                
                <div className="flex items-center space-x-2 text-xs font-bold text-indigo-600 uppercase tracking-widest pb-1 border-b border-slate-100">
                  <Sparkles className="w-4 h-4 text-orange-500 animate-spin" style={{ animationDuration: '4s' }} />
                  <span>1. Choose Language & Contact</span>
                </div>

                {/* Email Address */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    Your Registered Email (for status updates)
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      value={citizenEmail}
                      onChange={(e) => setCitizenEmail(e.target.value)}
                      className="w-full text-xs font-semibold bg-slate-50 border border-slate-200 rounded-xl p-2.5 pl-9 focus:ring-1 focus:ring-indigo-500 outline-none"
                      placeholder="Enter your email address"
                    />
                  </div>
                </div>

                {/* Regional Languages drop-down */}
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200/50">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1 mb-1.5">
                    <Languages className="w-3.5 h-3.5 text-indigo-500" />
                    <span>Select Input Language</span>
                  </label>
                  <select
                    value={selectedLanguage}
                    onChange={(e) => {
                      setSelectedLanguage(e.target.value);
                      speakGuidance(`Language set to ${e.target.value}`);
                      
                      // Change cartoon speech correspondingly
                      const citizen = cartoonCitizens.find(c => c.id === activeCartoonId);
                      if (citizen) {
                        if (e.target.value.includes('Tamil')) setSpeechBubbleText(citizen.tamilSpeech);
                        else if (e.target.value.includes('Telugu')) setSpeechBubbleText(citizen.teluguSpeech);
                        else if (e.target.value.includes('Hindi')) setSpeechBubbleText(citizen.hindiSpeech);
                      }
                    }}
                    className="w-full text-xs font-bold bg-white border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-indigo-500 outline-none cursor-pointer text-slate-700"
                  >
                    <option value="Tamil (தமிழ்)">Tamil (தமிழ்)</option>
                    <option value="Telugu (తెలుగు)">Telugu (తెలుగు)</option>
                    <option value="Hindi (हिन्दी)">Hindi (हिन्दी)</option>
                    <option value="Kannada (ಕನ್ನಡ)">Kannada (ಕನ್ನಡ)</option>
                    <option value="Malayalam (മലയാളം)">Malayalam (മലയാളം)</option>
                    <option value="Bengali (বাংলা)">Bengali (বাংলা)</option>
                    <option value="Marathi (मराठी)">Marathi (मराठी)</option>
                    <option value="Urdu (اردو)">Urdu (اردو)</option>
                    <option value="English (English)">English (Indian English)</option>
                  </select>
                </div>

                <div className="flex items-center space-x-2 text-xs font-bold text-indigo-600 uppercase tracking-widest pt-2 pb-1 border-b border-slate-100">
                  <MapPin className="w-4 h-4 text-indigo-500" />
                  <span>2. Select Indian Ward Location</span>
                </div>

                {/* Ward Profile select */}
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
                    Your Ward / Village Block
                  </label>
                  <select
                    value={selectedVillage?.id || ''}
                    onChange={(e) => {
                      const vil = villages.find(v => v.id === e.target.value);
                      if (vil) {
                        setSelectedVillage(vil);
                        setCustomLat(vil.lat);
                        setCustomLng(vil.lng);
                      }
                    }}
                    className="w-full text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl p-2.5 focus:ring-1 focus:ring-indigo-500 outline-none"
                  >
                    {villages.map(v => (
                      <option key={v.id} value={v.id}>{v.name} (Ward {v.id.replace('VILLAGE_0', '')})</option>
                    ))}
                  </select>
                </div>

                {/* Precise coordinates overrides */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={triggerLiveGeolocation}
                    className="col-span-2 flex items-center justify-center space-x-1.5 py-2 px-3 border border-indigo-200 bg-indigo-50/50 hover:bg-indigo-50 text-indigo-700 text-[10px] font-extrabold rounded-xl transition-all cursor-pointer shadow-xs"
                  >
                    <MapPin className="w-3.5 h-3.5 text-indigo-600 animate-bounce" />
                    <span>Auto-Detect My GPS</span>
                  </button>

                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Latitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={customLat !== null ? customLat : (selectedVillage?.lat || 17.5)}
                      onChange={(e) => setCustomLat(parseFloat(e.target.value))}
                      className="w-full text-[11px] bg-slate-50 border border-slate-200 rounded-lg p-1.5 focus:ring-1 focus:ring-indigo-500 outline-none font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">Longitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={customLng !== null ? customLng : (selectedVillage?.lng || 78.6)}
                      onChange={(e) => setCustomLng(parseFloat(e.target.value))}
                      className="w-full text-[11px] bg-slate-50 border border-slate-200 rounded-lg p-1.5 focus:ring-1 focus:ring-indigo-500 outline-none font-mono font-bold"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2 text-xs font-bold text-indigo-600 uppercase tracking-widest pt-2 pb-1 border-b border-slate-100">
                  <UploadCloud className="w-4 h-4 text-emerald-500" />
                  <span>3. Describe & Attach Proofs</span>
                </div>

                {/* File Upload Drop-Zone */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    Upload Photos or Videos (Proofs)
                  </label>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={triggerImageUploadSim}
                      className="flex flex-col items-center justify-center p-3 border-2 border-dashed border-slate-200 rounded-xl hover:border-indigo-400 transition-all text-slate-500 hover:text-indigo-600 hover:bg-indigo-50/30"
                    >
                      <Camera className="w-5 h-5 mb-1" />
                      <span className="text-[10px] font-bold">Add Photo Proof</span>
                    </button>

                    <button
                      type="button"
                      onClick={triggerVideoUploadSim}
                      className="flex flex-col items-center justify-center p-3 border-2 border-dashed border-slate-200 rounded-xl hover:border-indigo-400 transition-all text-slate-500 hover:text-indigo-600 hover:bg-indigo-50/30"
                    >
                      <Video className="w-5 h-5 mb-1 text-rose-500" />
                      <span className="text-[10px] font-bold">Add Video Proof</span>
                    </button>
                  </div>

                  {/* Attachment List Previews */}
                  {attachedFiles.length > 0 && (
                    <div className="bg-slate-50 p-2 rounded-xl border border-slate-200 space-y-1.5">
                      <span className="text-[9px] font-black uppercase text-slate-400 block">Attached proofs:</span>
                      {attachedFiles.map((file, i) => (
                        <div key={i} className="flex items-center justify-between bg-white px-2 py-1.5 rounded-lg border border-slate-100 text-[10px] font-bold">
                          <span className="flex items-center space-x-1.5 truncate">
                            {file.type === 'image' ? <Camera className="w-3.5 h-3.5 text-indigo-500" /> : <Video className="w-3.5 h-3.5 text-rose-500 animate-pulse" />}
                            <span className="truncate text-slate-700">{file.name}</span>
                          </span>
                          <button
                            onClick={() => setAttachedFiles(prev => prev.filter((_, idx) => idx !== i))}
                            className="text-rose-500 hover:text-rose-700 font-bold"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Complaint details textbox */}
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    Describe Complaint (or template text)
                  </label>
                  <textarea
                    rows={4}
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="எங்கள் தெருவில் மின்சார கம்பிகள் தாழ்வாக உள்ளன..."
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-3 focus:ring-1 focus:ring-indigo-500 outline-none leading-relaxed text-slate-800"
                  />
                </div>

                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handleTextSubmit}
                  className="w-full py-3 bg-gradient-to-r from-orange-500 to-emerald-600 text-white font-black text-xs rounded-xl hover:opacity-90 shadow-md flex items-center justify-center space-x-2 transition-all disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>TRANSLATING & UPLOADING PROOFS...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4 text-white" />
                      <span>SUBMIT COMPLAINT TO DISTRICT MP</span>
                    </>
                  )}
                </button>

              </div>

              {/* Column 2: AI Civic Mitra Chatbot (Rich Voice & Proof Interface) */}
              <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col h-[580px] overflow-hidden">
                
                {/* Chatbot Header */}
                <div className="bg-indigo-600 p-4 flex items-center justify-between shrink-0 text-white shadow-sm">
                  <div className="flex items-center space-x-2">
                    <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold animate-pulse">
                      🤖
                    </div>
                    <div>
                      <span className="text-xs font-black uppercase tracking-wider block">AI Bharat Civic Mitra</span>
                      <span className="text-[10px] text-indigo-200 block font-semibold">Active & Translating Regional Speech</span>
                    </div>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                </div>

                {/* Speech Recording Wave Overlay */}
                {isRecording && (
                  <div className="bg-rose-50 border-b border-rose-100 p-3 flex items-center justify-between shrink-0">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping"></span>
                      <span className="text-[10px] text-rose-800 font-extrabold uppercase">Recording Speech ({recordingSeconds}s)...</span>
                    </div>
                    <button
                      onClick={stopRecordingVoice}
                      className="px-2.5 py-1 bg-rose-600 text-white text-[10px] font-black rounded-md hover:bg-rose-700 transition-all"
                    >
                      STOP
                    </button>
                  </div>
                )}

                {/* Message display area */}
                <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50">
                  {chatMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex flex-col max-w-[85%] ${
                        msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'
                      }`}
                    >
                      <div
                        className={`p-3 rounded-2xl text-xs leading-relaxed font-medium shadow-xs ${
                          msg.sender === 'user'
                            ? 'bg-indigo-600 text-white rounded-tr-none'
                            : 'bg-white text-slate-800 rounded-tl-none border border-slate-100'
                        }`}
                      >
                        {msg.text}

                        {/* Attachments within message */}
                        {msg.attachments && msg.attachments.length > 0 && (
                          <div className="mt-2 space-y-1">
                            {msg.attachments.map((file, fIdx) => (
                              <div key={fIdx} className="bg-black/10 p-1.5 rounded-lg border border-white/10 flex items-center space-x-1">
                                {file.type === 'image' ? (
                                  <img src={file.url} className="w-16 h-12 object-cover rounded-md" alt="proof" />
                                ) : (
                                  <div className="w-16 h-12 bg-black/20 rounded-md flex items-center justify-center text-rose-300 font-mono text-[9px] font-bold uppercase">
                                    🎥 Video
                                  </div>
                                )}
                                <span className="text-[9px] text-white/90 truncate block max-w-[80px] font-mono">{file.name}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      <span className="text-[8px] text-slate-400 mt-1 font-bold">{msg.timestamp}</span>
                    </div>
                  ))}

                  {isChatbotTyping && (
                    <div className="flex items-center space-x-1.5 mr-auto max-w-[80%] bg-white p-3 rounded-2xl border border-slate-100 shadow-xs">
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce"></span>
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                      <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                      <span className="text-[10px] text-slate-400 font-bold ml-1">AI processing proof...</span>
                    </div>
                  )}
                </div>

                {/* Draft list in chatbot */}
                {chatAttachedFiles.length > 0 && (
                  <div className="bg-slate-50 p-2 border-t border-slate-100 flex items-center gap-1.5">
                    <span className="text-[9px] font-black uppercase text-slate-400">Attach to chat:</span>
                    {chatAttachedFiles.map((file, idx) => (
                      <span key={idx} className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center space-x-1">
                        <Camera className="w-3 h-3 text-indigo-500" />
                        <span className="truncate max-w-[60px]">{file.name}</span>
                        <button onClick={() => setChatAttachedFiles([])} className="text-rose-500 ml-1">✕</button>
                      </span>
                    ))}
                  </div>
                )}

                {/* Controls toolbar */}
                <div className="p-3 border-t border-slate-200 shrink-0 bg-white space-y-2">
                  <div className="flex space-x-1.5">
                    <button
                      onClick={isRecording ? stopRecordingVoice : startRecordingVoice}
                      className={`px-3 py-1.5 rounded-xl border text-[10px] font-black flex items-center space-x-1 transition-all ${
                        isRecording 
                          ? 'bg-rose-50 text-rose-700 border-rose-300' 
                          : 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100/70'
                      }`}
                    >
                      <Mic className="w-3.5 h-3.5 text-rose-600 animate-pulse" />
                      <span>{isRecording ? 'STOP' : 'DICTATE'}</span>
                    </button>

                    <button
                      onClick={attachChatPhotoSim}
                      className="px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-[10px] font-black flex items-center space-x-1 hover:bg-emerald-100"
                    >
                      <Camera className="w-3.5 h-3.5 text-emerald-600" />
                      <span>PROOF PHOTO</span>
                    </button>

                    <div className="flex-1"></div>
                  </div>

                  <div className="relative flex items-center">
                    <input
                      type="text"
                      value={chatbotInput}
                      onChange={(e) => setChatbotInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleChatbotSendMessage();
                      }}
                      placeholder="Type query or report details..."
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl p-2.5 pr-10 focus:ring-1 focus:ring-indigo-500 outline-none leading-relaxed text-slate-800"
                    />
                    <button
                      onClick={handleChatbotSendMessage}
                      className="absolute right-2 text-indigo-600 hover:text-indigo-800 font-bold p-1 hover:bg-indigo-50 rounded-lg transition-all"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>

              </div>

              {/* Column 3: My Grievances Tracker (Legislative Progress timeline) */}
              <div className="lg:col-span-4 bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-4">
                
                <div className="flex items-center justify-between pb-1 border-b border-slate-100">
                  <div className="flex items-center space-x-2 text-xs font-bold text-indigo-600 uppercase tracking-widest">
                    <Activity className="w-4 h-4 text-emerald-500" />
                    <span>My Submitted Grievances</span>
                  </div>
                  <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded font-bold">{submissions.length} Total</span>
                </div>

                <div className="space-y-3.5 overflow-y-auto max-h-[500px] pr-1">
                  {submissions.map((sub, idx) => {
                    const village = villages.find(v => v.id === sub.detectedVillageId);
                    
                    let statusColor = 'bg-amber-100 text-amber-700';
                    let statusLabel = 'Under Review';
                    if (sub.status === 'dispatched_to_council') {
                      statusColor = 'bg-indigo-100 text-indigo-700';
                      statusLabel = 'MP Dispatched';
                    } else if (sub.status === 'resolved') {
                      statusColor = 'bg-emerald-100 text-emerald-700';
                      statusLabel = 'Resolved';
                    }

                    return (
                      <div
                        key={sub.id}
                        onClick={() => {
                          setActiveSubmission(sub);
                          speakGuidance(`Grievance ${sub.id} selected. Filed under ${sub.category}.`);
                        }}
                        className={`p-3 rounded-2xl border text-left cursor-pointer transition-all ${
                          activeSubmission?.id === sub.id 
                            ? 'border-indigo-600 bg-indigo-50/10 shadow-xs' 
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div className="space-y-1">
                            <span className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-bold uppercase">
                              {sub.category}
                            </span>
                            <span className="text-[9px] text-slate-400 block font-bold mt-1">ID: #{sub.id}</span>
                            <h4 className="text-xs font-extrabold text-slate-800 leading-tight block">
                              {village?.name}
                            </h4>
                          </div>

                          <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${statusColor}`}>
                            {statusLabel}
                          </span>
                        </div>

                        <p className="text-[11px] text-slate-500 line-clamp-2 mt-2 leading-relaxed">
                          "{sub.translatedText}"
                        </p>

                        <div className="flex justify-between items-center mt-2.5 pt-2 border-t border-slate-100 text-[10px] text-slate-400 font-bold">
                          <span>📅 {new Date(sub.createdAt).toLocaleDateString()}</span>
                          <span className="text-indigo-600 flex items-center space-x-0.5">
                            <span>Track Details</span>
                            <ChevronRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>

            </div>

          </div>
        )}

        {/* ========================================== */}
        {/* VIEW 2: ADMINISTRATIVE & MP OVERSIGHT DASHBOARD */}
        {/* ========================================== */}
        {activeTab === 'mp' && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* Dashboard Sub Header */}
            <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-6 rounded-3xl border border-slate-800 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-black uppercase bg-indigo-500 text-white px-2.5 py-0.5 rounded-md">
                    Central Command System
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  <span className="text-[10px] text-emerald-300 font-extrabold uppercase">District 78 GIS Connected</span>
                </div>
                <h1 className="text-2xl font-black tracking-tight mt-1">Administrative Strategic Priorities</h1>
                <p className="text-xs text-slate-400 mt-1">
                  We cross-reference citizen complaints with regional multidimensional poverty indices and literacy rates to calculate target development works.
                </p>
              </div>

              {/* Statistics summaries */}
              <div className="flex space-x-3 text-xs shrink-0">
                <button
                  onClick={() => setShowReportModal(true)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all shadow-md flex items-center space-x-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Generate Official Report</span>
                </button>
              </div>
            </div>

            {/* SECTION: Map Hotspot Visuals & Spatial Analysis Groupings */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              
              {/* GIS Map & Coordinates Visualizer */}
              <div className="xl:col-span-8 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div>
                    <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest">Geographic Hotspot & Spatial Cluster Map</h3>
                    <span className="text-[11px] text-slate-500 font-bold block mt-0.5">Complaints are mapped into exact administrative coordinates in Andhra/Telangana zones</span>
                  </div>

                  <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200 shrink-0">
                    <button
                      onClick={() => setMapView('pins')}
                      className={`px-3 py-1 rounded-md text-[10px] font-black transition-all ${mapView === 'pins' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'}`}
                    >
                      PINS VIEW
                    </button>
                    <button
                      onClick={() => setMapView('heatmap')}
                      className={`px-3 py-1 rounded-md text-[10px] font-black transition-all ${mapView === 'heatmap' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500'}`}
                    >
                      HEATMAP
                    </button>
                  </div>
                </div>

                {/* SVG Map Render container */}
                <div className="h-[350px] bg-slate-100 rounded-2xl relative overflow-hidden border border-slate-200">
                  {/* Dynamic Map BG */}
                  <div className="absolute inset-0 bg-[#f8fafc]">
                    <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
                      {/* Ward Boundaries */}
                      <path d="M 65,0 L 100,0 L 100,50 L 65,35 Z" fill="#22c55e" fillOpacity="0.04" stroke="#bbf7d0" strokeWidth="0.3" strokeDasharray="1,1" />
                      <path d="M 65,35 L 100,50 L 100,80 L 55,75 Z" fill="#6366f1" fillOpacity="0.04" stroke="#c7d2fe" strokeWidth="0.3" strokeDasharray="1,1" />
                      <path d="M 35,40 L 65,35 L 55,75 L 35,70 Z" fill="#eab308" fillOpacity="0.04" stroke="#fef08a" strokeWidth="0.3" strokeDasharray="1,1" />
                      <path d="M 0,60 L 35,40 L 35,100 L 0,100 Z" fill="#a855f7" fillOpacity="0.04" stroke="#e9d5ff" strokeWidth="0.3" strokeDasharray="1,1" />
                      <path d="M 35,70 L 55,75 L 100,80 L 100,100 L 35,100 Z" fill="#ec4899" fillOpacity="0.04" stroke="#fbcfe8" strokeWidth="0.3" strokeDasharray="1,1" />
                      <path d="M 0,0 L 65,0 L 35,40 L 0,60 Z" fill="#06b6d4" fillOpacity="0.04" stroke="#a5f3fc" strokeWidth="0.3" strokeDasharray="1,1" />

                      {/* River */}
                      <path d="M -5,25 Q 35,45 60,35 T 105,75" fill="none" stroke="#e0f2fe" strokeWidth="3" />
                      <path d="M -5,25 Q 35,45 60,35 T 105,75" fill="none" stroke="#bae6fd" strokeWidth="1.2" />

                      {/* Roads / State Highway */}
                      <path d="M 12,90 Q 33,76 44,60.5 T 71.4,43.85 T 90,10" fill="none" stroke="#cbd5e1" strokeWidth="2.5" />
                      <path d="M 12,90 Q 33,76 44,60.5 T 71.4,43.85 T 90,10" fill="none" stroke="#fef08a" strokeWidth="0.5" strokeDasharray="2,2" />

                      {/* Wards Background texts */}
                      <g opacity="0.1" className="text-[5px] font-black uppercase fill-slate-500 font-sans">
                        <text x="5" y="55">Ward 1 (Anandapuram)</text>
                        <text x="70" y="65">Ward 2 (Peddapuram)</text>
                        <text x="78" y="25">Ward 3 (Kanakpura)</text>
                        <text x="40" y="90">Ward 4 (Shanti Nagar)</text>
                        <text x="42" y="45">Ward 5 (Gopalapuram)</text>
                        <text x="12" y="18">Ward 6 (Saraswathi)</text>
                      </g>
                    </svg>
                  </div>

                  {/* Heatmap Layer Overlays */}
                  {mapView === 'heatmap' && (
                    <div className="absolute inset-0 pointer-events-none mix-blend-multiply opacity-75">
                      {villages.map((vil) => {
                        const subCount = getSubmissionsByVillageCount(vil.id);
                        if (subCount === 0) return null;
                        
                        const topPercent = 100 - Math.min(90, Math.max(10, ((vil.lat - 17.4) / 0.2) * 100));
                        const leftPercent = Math.min(90, Math.max(10, ((vil.lng - 78.4) / 0.3) * 100));
                        const size = subCount * 50;

                        return (
                          <div
                            key={`heat-${vil.id}`}
                            style={{
                              top: `${topPercent}%`,
                              left: `${leftPercent}%`,
                              width: `${size}px`,
                              height: `${size}px`,
                              transform: 'translate(-50%, -50%)',
                              filter: 'blur(16px)'
                            }}
                            className={`absolute rounded-full ${
                              subCount >= 3 ? 'bg-rose-500' : 'bg-amber-400'
                            }`}
                          />
                        );
                      })}
                    </div>
                  )}

                  {/* Map Pins overlay with detailed click state */}
                  {mapView === 'pins' && (
                    <>
                      {villages.map((vil) => {
                        const subCount = getSubmissionsByVillageCount(vil.id);
                        const isSelected = selectedVillage?.id === vil.id;
                        const topPercent = 100 - Math.min(90, Math.max(10, ((vil.lat - 17.4) / 0.2) * 100));
                        const leftPercent = Math.min(90, Math.max(10, ((vil.lng - 78.4) / 0.3) * 100));

                        return (
                          <div
                            key={`map-pin-${vil.id}`}
                            style={{ top: `${topPercent}%`, left: `${leftPercent}%` }}
                            onClick={() => {
                              setSelectedVillage(vil);
                              speakGuidance(`Grievances for ${vil.name} mapped.`);
                            }}
                            className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer z-30 group"
                          >
                            <div className={`p-2 rounded-full shadow-lg flex items-center justify-center transition-all ${
                              isSelected 
                                ? 'bg-indigo-600 text-white scale-125 ring-4 ring-indigo-200' 
                                : subCount >= 3 
                                  ? 'bg-rose-500 text-white' 
                                  : 'bg-white text-slate-800 border border-slate-200'
                            }`}>
                              <MapPin className="w-4 h-4" />
                            </div>

                            {/* Label overlay */}
                            <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-1.5 bg-slate-900 text-white text-[10px] px-2.5 py-1 rounded-lg font-bold shadow-md whitespace-nowrap opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                              <span>{vil.name}</span>
                              <span className="block text-[8px] text-indigo-300 font-mono mt-0.5">{subCount} active reports</span>
                            </div>
                          </div>
                        );
                      })}
                    </>
                  )}
                </div>

                {/* Selected Village Demographic Card */}
                {selectedVillage && (
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col md:flex-row justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[9px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded font-black uppercase">
                        Ward #{selectedVillage.id.replace('VILLAGE_0', '')} Demographic Profile
                      </span>
                      <h4 className="text-sm font-black text-slate-800">{selectedVillage.name}</h4>
                      <p className="text-xs text-slate-500">
                        Poverty Index: <strong className="text-slate-700">{Math.round(selectedVillage.povertyIndex * 100)}%</strong> | Literacy: <strong className="text-slate-700">{selectedVillage.literacyRate}%</strong> | Pop: <strong className="text-slate-700">{selectedVillage.population.toLocaleString()}</strong>
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="bg-white px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
                        <span className="text-slate-400 block text-[9px] font-bold uppercase">Road Access</span>
                        <span className="font-extrabold text-slate-800">{selectedVillage.roadConnectivity}%</span>
                      </div>
                      <div className="bg-white px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
                        <span className="text-slate-400 block text-[9px] font-bold uppercase">Water Quality</span>
                        <span className="font-extrabold text-indigo-600">{selectedVillage.waterQualityIndex}%</span>
                      </div>
                      <div className="bg-white px-3 py-1.5 rounded-xl border border-slate-200 text-xs">
                        <span className="text-slate-400 block text-[9px] font-bold uppercase">Grid Supply</span>
                        <span className="font-extrabold text-amber-600">{selectedVillage.powerReliability} hr</span>
                      </div>
                    </div>
                  </div>
                )}

              </div>

              {/* Grouped Complaints & Spatial Concentration List */}
              <div className="xl:col-span-4 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div>
                  <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest">Mark & Group Complaints</h3>
                  <span className="text-[11px] text-slate-500 font-bold block mt-0.5">Where are most infrastructure issues logged from?</span>
                </div>

                <div className="space-y-3">
                  {getGroupedSummary().map((group, idx) => {
                    let catIcon = <Activity className="w-4 h-4" />;
                    let iconBg = 'bg-slate-100 text-slate-700';

                    if (group.category === 'Roads & Connectivity') {
                      catIcon = <Compass className="w-4 h-4" />;
                      iconBg = 'bg-slate-100 text-slate-800 border-l-4 border-l-slate-600';
                    } else if (group.category === 'Water Supply') {
                      catIcon = <Globe className="w-4 h-4" />;
                      iconBg = 'bg-indigo-50 text-indigo-700 border-l-4 border-l-indigo-500';
                    } else if (group.category === 'Electricity & Power') {
                      catIcon = <Sparkles className="w-4 h-4" />;
                      iconBg = 'bg-amber-50 text-amber-700 border-l-4 border-l-amber-500';
                    } else if (group.category === 'Sanitation & Waste') {
                      catIcon = <Trash2 className="w-4 h-4" />;
                      iconBg = 'bg-emerald-50 text-emerald-700 border-l-4 border-l-emerald-500';
                    } else if (group.category === 'Healthcare Access') {
                      catIcon = <Activity className="w-4 h-4" />;
                      iconBg = 'bg-rose-50 text-rose-700 border-l-4 border-l-rose-500';
                    } else if (group.category === 'Education & Schools') {
                      catIcon = <FileText className="w-4 h-4" />;
                      iconBg = 'bg-cyan-50 text-cyan-700 border-l-4 border-l-cyan-500';
                    }

                    return (
                      <div key={idx} className={`p-3 rounded-2xl border border-slate-150 flex items-start space-x-3 transition-all ${iconBg}`}>
                        <div className="p-2 bg-white rounded-xl shadow-xs shrink-0 mt-0.5">
                          {catIcon}
                        </div>
                        <div className="flex-1 space-y-1 text-xs">
                          <div className="flex justify-between items-center">
                            <span className="font-extrabold text-slate-800">{group.category}</span>
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-white/80 border border-slate-200">
                              {group.count} Logged
                            </span>
                          </div>
                          
                          <p className="text-[11px] text-slate-500">
                            Spatial Hotspot: <strong className="text-slate-800">{group.mainLocation}</strong>
                          </p>

                          <div className="flex items-center space-x-1.5 pt-1 text-[10px] text-rose-600 font-bold">
                            <span className="w-1.5 h-1.5 bg-rose-500 rounded-full animate-ping inline-block"></span>
                            <span>{group.urgency} Urgency Gaps</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>

            </div>

            {/* SECTION 2: AI Priority Recommendations & Policy Drafting */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              
              {/* Ranked priority recommendations */}
              <div className="xl:col-span-6 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col space-y-4">
                <div>
                  <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest">Ranked Priority Development Works</h3>
                  <span className="text-[11px] text-slate-500 font-bold block mt-0.5">Prioritized using public dataset gaps & citizen voice demand volume</span>
                </div>

                <div className="space-y-3 overflow-y-auto max-h-[350px]">
                  {recommendations.map((rec) => {
                    const targetVillage = villages.find(v => v.id === rec.targetVillageId);
                    const isSelected = selectedRec?.id === rec.id;

                    return (
                      <div
                        key={rec.id}
                        onClick={() => {
                          setSelectedRec(rec);
                          speakGuidance(`Recommendation: ${rec.title}. Priority score ${rec.priorityScore}.`);
                        }}
                        className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all ${
                          isSelected 
                            ? 'border-indigo-600 bg-indigo-50/10 shadow-xs' 
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div className="space-y-1">
                            <span className="text-[9px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-black uppercase">
                              {rec.category}
                            </span>
                            <h4 className="text-xs font-extrabold text-slate-800 leading-tight block">{rec.title}</h4>
                            <span className="text-[10px] text-slate-500 block">
                              Village Target: {targetVillage?.name}
                            </span>
                          </div>

                          <div className="text-right">
                            <span className="text-xs font-extrabold px-2 py-1 bg-indigo-100 text-indigo-700 rounded-md">
                              Priority: {rec.priorityScore}%
                            </span>
                            <span className="text-[9px] text-slate-400 block mt-1.5 font-bold">
                              {rec.citizenDemandVolume} Citations
                            </span>
                          </div>
                        </div>

                        <div className="mt-3 pt-2 border-t border-slate-150 flex justify-between items-center text-[10px] font-bold">
                          <div className="flex space-x-3 text-slate-500">
                            <span>Est. Capital: <strong className="text-slate-800">${rec.estimatedCost.toLocaleString()}</strong></span>
                            <span>Poverty Weight: <strong className="text-slate-800">+{rec.demographicFactorWeight}x</strong></span>
                          </div>
                          
                          <span className={`px-2 py-0.5 rounded-full text-[9px] ${
                            rec.status === 'budget_allocated' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {rec.status === 'budget_allocated' ? '✓ Funds Dispatched' : 'Proposed'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Policy Generator Card */}
              <div className="xl:col-span-6 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
                <div className="p-4 bg-indigo-600 flex justify-between items-center text-white shrink-0">
                  <div className="flex items-center space-x-2">
                    <Sparkles className="w-4 h-4 text-orange-400" />
                    <span className="text-xs font-black uppercase tracking-wider">AI Policy Draft & Authorization</span>
                  </div>
                  {selectedRec && (
                    <span className="text-[9px] bg-indigo-500 px-2 py-0.5 rounded font-mono">
                      ID: #{selectedRec.id}
                    </span>
                  )}
                </div>

                {selectedRec ? (
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-3 flex-1 overflow-y-auto max-h-[220px]">
                      <div className="border-l-4 border-indigo-500 pl-3">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase">Core Objective Justification</h4>
                        <p className="text-xs text-slate-600 italic mt-0.5 font-medium leading-relaxed">
                          {selectedRec.coreJustification}
                        </p>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[9px] text-slate-400 font-extrabold uppercase">Legislative Implementation Blueprint</span>
                        <pre className="text-[11px] bg-slate-50 text-slate-700 p-3 rounded-xl border border-slate-100 overflow-x-auto font-mono whitespace-pre-wrap leading-relaxed">
                          {selectedRec.formalActionPlan}
                        </pre>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-3 space-y-3 shrink-0">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => playProposalAudio(selectedRec.formalActionPlan)}
                          className={`flex-1 py-2 rounded-xl text-xs font-black flex items-center justify-center space-x-1.5 transition-all ${
                            isPlayingAudio ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                          }`}
                        >
                          {isPlayingAudio ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                          <span>{isPlayingAudio ? 'Stop Synthesis' : 'Speak Action Plan'}</span>
                        </button>

                        <button
                          disabled={selectedRec.status === 'budget_allocated'}
                          onClick={() => handleDispatchFunds(selectedRec.id)}
                          className={`flex-1 py-2 text-white font-black rounded-xl text-xs flex items-center justify-center space-x-1.5 transition-all ${
                            selectedRec.status === 'budget_allocated' ? 'bg-emerald-600' : 'bg-indigo-600 hover:bg-indigo-700 shadow-md'
                          }`}
                        >
                          <FileCheck className="w-3.5 h-3.5" />
                          <span>{selectedRec.status === 'budget_allocated' ? '✓ Capital Dispatched' : 'Sign & Allocate Funds'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center p-12 text-xs text-slate-400 italic">
                    <span>Select a priority development recommendation from the left list to review AI action plans.</span>
                  </div>
                )}
              </div>

            </div>

            {/* SECTION 3: Live Public Ledger */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div>
                  <h3 className="text-xs font-black text-indigo-600 uppercase tracking-widest">Public Complaints Registry File Cabinet</h3>
                  <span className="text-[11px] text-slate-500 font-bold block mt-0.5">All translated records logged directly under parliamentary records</span>
                </div>

                <div className="flex space-x-2 text-xs">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-lg p-2 font-bold text-slate-700 outline-none shadow-xs"
                  >
                    <option value="All">All Categories</option>
                    <option value="Water Supply">Water Supply</option>
                    <option value="Roads & Connectivity">Roads & Connectivity</option>
                    <option value="Electricity & Power">Electricity & Power</option>
                    <option value="Sanitation & Waste">Sanitation & Waste</option>
                    <option value="Healthcare Access">Healthcare Access</option>
                    <option value="Education & Schools">Education & Schools</option>
                  </select>
                </div>
              </div>

              {/* Public Ledger list review */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                <div className="lg:col-span-5 border border-slate-200 rounded-2xl overflow-hidden max-h-[350px] overflow-y-auto">
                  <div className="divide-y divide-slate-100 bg-white">
                    {filteredSubmissions.map((sub) => {
                      const isActive = activeSubmission?.id === sub.id;
                      return (
                        <div
                          key={`ledger-${sub.id}`}
                          onClick={() => setActiveSubmission(sub)}
                          className={`p-3 text-left cursor-pointer transition-all ${isActive ? 'bg-indigo-50/50' : 'hover:bg-slate-50'}`}
                        >
                          <div className="flex justify-between">
                            <span className="text-[9px] font-black text-indigo-600">{sub.category}</span>
                            <span className="text-[9px] font-bold text-slate-400">ID: {sub.id}</span>
                          </div>
                          <h4 className="text-xs font-black text-slate-800 mt-1">
                            {villages.find(v => v.id === sub.detectedVillageId)?.name}
                          </h4>
                          <p className="text-[11px] text-slate-500 line-clamp-1 mt-1 italic">
                            "{sub.originalTranscript}"
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="lg:col-span-7 bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                  {activeSubmission ? (
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[9px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded font-black uppercase">
                            Official Registry File
                          </span>
                          <h4 className="text-sm font-black text-slate-800 mt-1">
                            Grievance File #{activeSubmission.id}
                          </h4>
                        </div>

                        <button
                          onClick={() => playProposalAudio(activeSubmission.translatedText)}
                          className="px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-[10px] font-bold flex items-center space-x-1"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Speak</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed font-semibold">
                        <div className="bg-white p-3 rounded-xl border border-slate-100">
                          <span className="text-[9px] text-slate-400 font-extrabold block mb-1">ORIGINAL COMPLAINT INPUT</span>
                          <p className="italic">"{activeSubmission.originalTranscript}"</p>
                        </div>
                        <div className="bg-white p-3 rounded-xl border border-slate-100 text-indigo-900">
                          <span className="text-[9px] text-slate-400 font-extrabold block mb-1">ENGLISH TRANSLATION</span>
                          <p>"{activeSubmission.translatedText}"</p>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[9px] text-slate-400 font-extrabold uppercase">Generated Administrative Proposal Draft</span>
                        <div className="bg-white p-3.5 rounded-xl border border-slate-100 max-h-[150px] overflow-y-auto text-xs leading-relaxed font-sans font-medium">
                          {activeSubmission.formalPolicyProposal}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-48 text-slate-400 text-xs italic">
                      <span>Select a grievance record from the registry box to review.</span>
                    </div>
                  )}
                </div>

              </div>

            </div>

          </div>
        )}

      </main>

      {/* Footer Status bar */}
      <footer className="bg-white border-t border-slate-200 px-6 py-3.5 text-[11px] text-slate-400 font-bold flex flex-col sm:flex-row justify-between items-center gap-2 mt-auto">
        <div className="flex space-x-4 items-center">
          <span className="flex items-center space-x-1 text-slate-500">
            <Shield className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
            <span>AI: v3.5-flash / v3.1-tts</span>
          </span>
          <span>•</span>
          <span>W3C Speech Compliant</span>
          <span>•</span>
          <span>India Parliamentary Data Safe</span>
        </div>
        <div className="flex items-center space-x-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
          <span className="text-emerald-600 font-black">SYSTEM SECURED (INDIA NATIONAL INFRASTRUCTURE CLOUD)</span>
        </div>
      </footer>

      {/* Spatial Prioritization Administrative Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 max-h-[90vh] flex flex-col overflow-hidden">
            
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-900 text-white flex justify-between items-center shrink-0">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-indigo-400" />
                <span className="text-xs font-black uppercase tracking-widest text-indigo-200">Official Constituency Priority Report</span>
              </div>
              <button 
                onClick={() => setShowReportModal(false)}
                className="text-slate-400 hover:text-white transition-all text-xs font-bold cursor-pointer"
              >
                ✕ Close Preview
              </button>
            </div>

            {/* Document Body */}
            <div id="printable-report-body" className="p-8 overflow-y-auto space-y-6 text-slate-800 font-sans leading-relaxed">
              
              <div className="text-center border-b-2 border-slate-900 pb-5">
                <h1 className="text-xl font-black uppercase tracking-widest text-slate-900">
                  Constituency Development & Priority Allocation Review
                </h1>
                <p className="text-xs text-slate-500 uppercase tracking-wider mt-1.5 font-bold">
                  Integrated Spatial Coordinate Clustering & Demographic Gap Audit - Republic of India
                </p>
                <div className="flex justify-center space-x-6 text-[10px] text-slate-400 uppercase tracking-widest mt-4 font-bold font-mono">
                  <span>Report ID: GOI-MP-SPATIAL-2026</span>
                  <span>•</span>
                  <span>Oversight Zone: Ward Cluster #78</span>
                  <span>•</span>
                  <span>Date: {new Date().toLocaleDateString()}</span>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">1. Executive Spatial Gaps Summary</h3>
                <p className="text-xs text-slate-600 leading-relaxed font-medium">
                  This report compiles high-precision GPS coordinate hotspots captured directly from Indian citizen voice, photo, video, and text submissions. By cross-referencing geographic clusters of similar complaints with public demographic datasets (Multidimensional Poverty Index, Literacy rates, and baseline Infrastructure indices), the system highlights Wards with critical gaps that demand immediate funding allocation.
                </p>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">2. Integrated Ward Clustering Metrics</h3>
                <div className="overflow-x-auto border border-slate-200 rounded-xl">
                  <table className="w-full text-[11px] text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[9px] tracking-wider">
                        <th className="p-3">Ward Cluster / Name</th>
                        <th className="p-3">Primary Issue Cluster</th>
                        <th className="p-3 text-center">Grievances Logged</th>
                        <th className="p-3 text-center">Poverty Index</th>
                        <th className="p-3 text-center">Deficit Metric</th>
                        <th className="p-3 text-right">Computed Priority Score</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                      {villages.map((v) => {
                        const subCount = getSubmissionsByVillageCount(v.id);
                        const priorityScore = getVillagePriorityScore(v);
                        
                        const vilSubs = submissions.filter(s => s.detectedVillageId === v.id);
                        let mainIssue = 'Infrastructure Gap';
                        if (vilSubs.length > 0) {
                          const counts: Record<string, number> = {};
                          vilSubs.forEach(s => counts[s.category] = (counts[s.category] || 0) + 1);
                          mainIssue = Object.entries(counts).sort((a,b) => b[1] - a[1])[0]?.[0] || 'Infrastructure Gap';
                        }

                        let deficitVal = `${v.waterQualityIndex}% Water Quality`;
                        if (mainIssue.includes('Road')) deficitVal = `${v.roadConnectivity}% Roads`;
                        if (mainIssue.includes('Power')) deficitVal = `${v.powerReliability} hrs/day Grid`;

                        return (
                          <tr key={`report-row-${v.id}`} className="hover:bg-slate-50/50">
                            <td className="p-3 font-extrabold text-slate-900">{v.name}</td>
                            <td className="p-3 text-slate-600">{mainIssue}</td>
                            <td className="p-3 text-center font-bold text-slate-900">{subCount} complaints</td>
                            <td className="p-3 text-center text-rose-600">{Math.round(v.povertyIndex * 100)}% Poverty</td>
                            <td className="p-3 text-center font-semibold text-indigo-700">{deficitVal}</td>
                            <td className="p-3 text-right text-xs font-black text-slate-900 font-mono">{priorityScore.toFixed(0)}/100</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Action items based on spatial hotspots */}
              <div className="space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-400">3. Spatial Area Strategic Recommendations</h3>
                <div className="space-y-2.5">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start space-x-3">
                    <span className="w-5 h-5 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-full flex items-center justify-center shrink-0 mt-0.5 font-mono">1</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 uppercase">Immediate Road & Bridge Connectivity Scheme (Ward 3 - Kanakpura)</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                        High priority score triggered by extreme 88% Poverty Index combined with a critical 15% road connectivity gap. Action required: Dispatch public works funds to authorize the concrete road.
                      </p>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start space-x-3">
                    <span className="w-5 h-5 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-full flex items-center justify-center shrink-0 mt-0.5 font-mono">2</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 uppercase">Drinking Water Filtration & RO Plant (Ward 2 - Peddapuram)</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                        High priority score triggered by high citizen demand density and low 38% Water Quality Index. Action required: Install RO filtration unit.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-10 pt-10 border-t border-slate-200 text-xs text-slate-500 uppercase tracking-wider font-bold">
                <div>
                  <span className="block border-b border-slate-300 pb-1 font-mono text-[9px] text-slate-400">APPROVED FOR LEGISLATIVE ACTION BY:</span>
                  <span className="block text-slate-800 font-extrabold mt-3">Member of Parliament (MP) Oversight Board</span>
                  <span className="block text-[10px] text-slate-400 mt-0.5 font-semibold font-mono">Digital Signature: IN-MP-COUNCIL-AISTUDIO</span>
                </div>
                <div className="text-right font-bold">
                  <span className="block border-b border-slate-300 pb-1 font-mono text-[9px] text-slate-400">OFFICIAL GOVERNMENT SEAL DATE:</span>
                  <span className="block text-slate-800 font-extrabold mt-3">{new Date().toLocaleDateString()}</span>
                  <span className="block text-[10px] text-slate-400 mt-0.5 font-semibold">Status: Sealed & Dispatched</span>
                </div>
              </div>

            </div>

            {/* Modal Footer Controls */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end space-x-3 shrink-0">
              <button 
                onClick={() => setShowReportModal(false)}
                className="px-4 py-2 bg-slate-200 text-slate-700 hover:bg-slate-300 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Close Preview
              </button>
              <button 
                onClick={() => {
                  window.print();
                  speakGuidance("Opening printing console.");
                }}
                className="px-5 py-2 bg-indigo-600 text-white hover:bg-indigo-700 text-xs font-bold rounded-xl transition-all shadow-sm flex items-center space-x-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-white" />
                <span>Print Official Report</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
