import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Download,
  ImagePlus,
  Loader2,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  Trash2,
  UserCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  AdvisoryResult,
  ChatHistoryTurn,
  FarmerProfile,
  KnowledgeArticle,
  SupportedLanguage,
} from '../types';
import { ApiErrorWithFallback, apiFetch, compressImageFile, HtmlApiResponseError } from '../utils/api';
import {
  downloadClassifiedDemoDatasetZip,
  findBestDatasetArticleForImage,
} from '../utils/imageMatcher';
import {
  buildClientDatasetFallback,
  getCachedEscalations,
  saveCachedEscalations,
} from '../utils/localFallback';
import { KrishiLogo } from './KrishiLogo';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'error';
  text: string;
  imagePreview?: string;
  advisory?: AdvisoryResult;
  escalatedTicketId?: string;
  failedPayload?: {
    message: string;
    imageBase64?: string;
    imageMimeType?: string;
    sampleId?: string;
    matchedArticleId?: string;
  };
  timestamp: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface FarmerChatViewProps {
  districts: string[];
  crops: string[];
  seasons: string[];
  soils: string[];
  articles: KnowledgeArticle[];
  farmers: FarmerProfile[];
  activeFarmer: FarmerProfile | null;
  initialContext?: {
    crop: string;
    district: string;
    season: string;
    soilType: string;
    language: SupportedLanguage;
  } | null;
  onSelectFarmer: (farmer: FarmerProfile | null) => void;
  onSwitchFarmer: () => void;
  onEscalated: () => void;
  resetSignal: number;
  backendAvailable?: boolean;
}

export const FarmerChatView: React.FC<FarmerChatViewProps> = ({
  districts,
  crops,
  seasons,
  soils,
  articles,
  farmers,
  activeFarmer,
  initialContext,
  onSelectFarmer,
  onSwitchFarmer,
  onEscalated,
  resetSignal,
  backendAvailable = false,
}) => {
  const [district, setDistrict] = useState(
    initialContext?.district || activeFarmer?.district || districts[0] || 'Bhopal'
  );
  const [crop, setCrop] = useState(
    initialContext?.crop || activeFarmer?.primaryCrop || crops[0] || 'Wheat (Gehun)'
  );
  const [season, setSeason] = useState(
    initialContext?.season || seasons[0] || 'Rabi (Winter / Nov–Mar)'
  );
  const [soilType, setSoilType] = useState(
    initialContext?.soilType || activeFarmer?.soilType || soils[0] || 'Black Cotton Soil (Kali Mitti)'
  );
  const [language, setLanguage] = useState<SupportedLanguage>(
    initialContext?.language || activeFarmer?.preferredLanguage || 'hi'
  );

  const [inputText, setInputText] = useState('');
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [pendingMime, setPendingMime] = useState<string>('image/jpeg');
  const [pendingSampleId, setPendingSampleId] = useState<string | undefined>(undefined);
  const [pendingFileName, setPendingFileName] = useState<string | undefined>(undefined);
  const [pendingMatchedId, setPendingMatchedId] = useState<string | undefined>(undefined);
  const [downloadingZip, setDownloadingZip] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [escalatingMsgId, setEscalatingMsgId] = useState<string | null>(null);

  const [isListening, setIsListening] = useState(false);
  const [speechNote, setSpeechNote] = useState<string | null>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const prevResetSignalRef = useRef(resetSignal);

  const sampleArticles = articles.filter((a) => Boolean(a.sampleImageUrl));

  useEffect(() => {
    if (activeFarmer) {
      setDistrict(activeFarmer.district);
      setCrop(activeFarmer.primaryCrop);
      setSoilType(activeFarmer.soilType);
      setLanguage(activeFarmer.preferredLanguage);
    }
  }, [activeFarmer]);

  useEffect(() => {
    const isExplicitNewChat = prevResetSignalRef.current !== resetSignal;
    prevResetSignalRef.current = resetSignal;

    if (isExplicitNewChat) {
      setInputText('');
      setPendingImage(null);
      setPendingSampleId(undefined);
      setPendingFileName(undefined);
      setPendingMatchedId(undefined);
      setSpeechNote(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }

    const farmerGreeting = activeFarmer
      ? `${activeFarmer.name} · ${activeFarmer.district}, MP`
      : 'Bhopal, Madhya Pradesh';
    setMessages([
      {
        id: 'welcome-msg',
        role: 'assistant',
        timestamp: new Date().toISOString(),
        text:
          language === 'hi'
            ? `नमस्ते ${activeFarmer ? activeFarmer.name : 'किसान भाई'}! मैं कृषि सहायक चैटबॉट हूँ (${farmerGreeting})। फसल की फोटो भेजें, बोलकर पूछें, या दाईं ओर दिए गए सैंपल फोटो पर क्लिक करें।`
            : `Namaste ${activeFarmer ? activeFarmer.name : 'Farmer'}! I am KrishiSahayak (${farmerGreeting}). Upload a crop leaf photo, speak using the mic, type your question, or click any sample crop photo on the right.`,
      },
    ]);
  }, [activeFarmer?.id, resetSignal]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) recognitionRef.current.stop();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, []);

  const fetchImageAsBase64 = async (url: string): Promise<{ base64: string; mime: string } | null> => {
    try {
      const res = await fetch(url);
      if (!res.ok) return null;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.startsWith('image/')) return null;
      const blob = await res.blob();
      const mime = blob.type || 'image/jpeg';
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
        reader.readAsDataURL(blob);
      });
      return base64 ? { base64, mime } : null;
    } catch {
      return null;
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMsgId(null);
  };

  const handleSpeak = (msg: ChatMessage) => {
    if (!('speechSynthesis' in window)) return;
    if (speakingMsgId === msg.id) {
      stopSpeaking();
      return;
    }
    stopSpeaking();

    const textToSpeak = msg.advisory
      ? `${msg.advisory.detectedIssue}. ${msg.advisory.localizedSummary}. ${msg.advisory.immediateActionSteps.join('. ')}`
      : msg.text;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    utterance.rate = 0.95;
    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);
    setSpeakingMsgId(msg.id);
    window.speechSynthesis.speak(utterance);
  };

  const handleToggleMic = () => {
    setSpeechNote(null);
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecCtor =
      (
        window as unknown as {
          SpeechRecognition?: new () => SpeechRecognitionInstance;
          webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
        }
      ).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionInstance }).webkitSpeechRecognition;

    if (!SpeechRecCtor) {
      setSpeechNote('Voice input requires Chrome or Edge browser.');
      return;
    }

    const recognition = new SpeechRecCtor();
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setInputText((prev) => (prev ? `${prev.trim()} ${transcript}` : transcript));
      }
    };
    recognition.onerror = (event) => {
      setSpeechNote(`Mic status: ${event.error}. You can continue typing below.`);
      setIsListening(false);
    };
    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setSpeechNote('Please select an image smaller than 15 MB.');
      return;
    }
    setPendingSampleId(undefined);
    setPendingFileName(file.name);
    setPendingMatchedId(undefined);
    try {
      const { base64, mimeType } = await compressImageFile(file, 850);
      setPendingMime(mimeType);
      setPendingImage(base64);
      setSpeechNote(null);

      const match = await findBestDatasetArticleForImage(base64, file.name, articles);
      if (match.articleId) {
        setPendingMatchedId(match.articleId);
        const found = articles.find((a) => a.id === match.articleId);
        if (found) {
          setCrop(found.crop);
        }
      }
    } catch {
      setSpeechNote('Could not read selected image.');
    }
  };

  const buildHistoryTurns = (currentMessages: ChatMessage[]): ChatHistoryTurn[] => {
    return currentMessages
      .filter((m) => m.id !== 'welcome-msg' && m.role !== 'error')
      .slice(-6)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        text: m.advisory ? `${m.advisory.detectedIssue}: ${m.advisory.localizedSummary}` : m.text,
      }));
  };

  const sendMessage = async (opts?: {
    overrideText?: string;
    overrideImage?: string;
    overrideMime?: string;
    overrideSampleId?: string;
    overrideMatchedId?: string;
    overrideCrop?: string;
    overrideDistrict?: string;
    skipUserBubble?: boolean;
  }) => {
    const msgText = (opts?.overrideText ?? inputText).trim();
    const imgData = opts?.overrideImage ?? pendingImage ?? undefined;
    const imgMime = opts?.overrideMime ?? pendingMime;
    const smpId = opts?.overrideSampleId ?? pendingSampleId;
    let resolvedMatchId = smpId || opts?.overrideMatchedId || pendingMatchedId;
    if (!resolvedMatchId && imgData) {
      const quickMatch = await findBestDatasetArticleForImage(imgData, pendingFileName, articles);
      resolvedMatchId = quickMatch.articleId;
    }
    const matchedArticleObj = resolvedMatchId
      ? articles.find((a) => a.id === resolvedMatchId)
      : undefined;
    const activeCrop = opts?.overrideCrop ?? matchedArticleObj?.crop ?? crop;
    const activeDistrict = opts?.overrideDistrict ?? district;

    if (!msgText && !imgData) return;

    stopSpeaking();

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      text: msgText || (language === 'hi' ? 'फसल की फोटो जांचें' : 'Please inspect this crop photo'),
      imagePreview: imgData,
      timestamp: new Date().toISOString(),
    };

    const updatedMessages = opts?.skipUserBubble ? messages : [...messages, userMsg];
    if (!opts?.skipUserBubble) {
      setMessages(updatedMessages);
      setInputText('');
      setPendingImage(null);
      setPendingSampleId(undefined);
      setPendingFileName(undefined);
      setPendingMatchedId(undefined);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }

    const hasPhotoOrSample = Boolean(imgData || smpId || resolvedMatchId);
    const useLocalKnowledgeRoute = hasPhotoOrSample || !backendAvailable;
    const historyTurns = buildHistoryTurns(updatedMessages);
    setSending(true);

    try {
      if (useLocalKnowledgeRoute && !backendAvailable) {
        const localAdv = buildClientDatasetFallback({
          crop: activeCrop,
          query: msgText,
          district: activeDistrict,
          season,
          soilType,
          language,
          sampleId: smpId,
          matchedArticleId: resolvedMatchId,
          articles,
          history: historyTurns,
        });
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            role: 'assistant',
            text: localAdv.localizedSummary,
            advisory: localAdv,
            timestamp: localAdv.timestamp,
          },
        ]);
        return;
      }

      const endpoint = useLocalKnowledgeRoute ? '/api/dataset/match' : '/api/advisory';
      const advisory = await apiFetch<AdvisoryResult>(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farmerId: activeFarmer?.id,
          farmerName: activeFarmer?.name,
          message: msgText,
          crop: activeCrop,
          district: activeDistrict,
          season,
          soilType,
          language,
          imageBase64: imgData,
          imageMimeType: imgData ? imgMime : undefined,
          sampleId: smpId,
          matchedArticleId: resolvedMatchId,
          history: historyTurns,
        }),
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          role: 'assistant',
          text: advisory.localizedSummary,
          advisory,
          timestamp: advisory.timestamp,
        },
      ]);
    } catch (err) {
      if (useLocalKnowledgeRoute || err instanceof HtmlApiResponseError || err instanceof TypeError) {
        const localAdv = buildClientDatasetFallback({
          crop: activeCrop,
          query: msgText,
          district: activeDistrict,
          season,
          soilType,
          language,
          sampleId: smpId,
          matchedArticleId: resolvedMatchId,
          articles,
          history: historyTurns,
        });
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            role: 'assistant',
            text: localAdv.localizedSummary,
            advisory: localAdv,
            timestamp: localAdv.timestamp,
          },
        ]);
        return;
      }

      const fallbackAdvisory =
        err instanceof ApiErrorWithFallback ? err.fallbackAdvisory : undefined;

      const errText = err instanceof Error ? err.message : 'Unable to reach server.';

      const newMessages: ChatMessage[] = [
        {
          id: `err-${Date.now()}`,
          role: 'error',
          text: errText,
          failedPayload: {
            message: msgText,
            imageBase64: imgData,
            imageMimeType: imgMime,
            sampleId: smpId,
            matchedArticleId: resolvedMatchId,
          },
          timestamp: new Date().toISOString(),
        },
      ];

      if (fallbackAdvisory) {
        newMessages.push({
          id: `bot-fb-${Date.now() + 1}`,
          role: 'assistant',
          text: fallbackAdvisory.localizedSummary,
          advisory: fallbackAdvisory,
          timestamp: fallbackAdvisory.timestamp,
        });
      }

      setMessages((prev) => [...prev, ...newMessages]);
    } finally {
      setSending(false);
    }
  };

  const handleSampleCardClick = async (art: KnowledgeArticle) => {
    setCrop(art.crop);
    setDistrict(art.highRiskDistricts[0] || 'Bhopal');
    const queryText = language === 'hi' ? art.sampleQueryHi || art.titleHi : art.sampleQueryEn || art.title;
    let imgResult: { base64: string; mime: string } | null = null;
    if (art.sampleImageUrl) {
      imgResult = await fetchImageAsBase64(art.sampleImageUrl);
    }

    await sendMessage({
      overrideText: queryText,
      overrideImage: imgResult?.base64,
      overrideMime: imgResult?.mime,
      overrideSampleId: art.id,
      overrideCrop: art.crop,
      overrideDistrict: art.highRiskDistricts[0] || 'Bhopal',
    });
  };

  const handleEscalateFromChat = async (msg: ChatMessage) => {
    if (!msg.advisory) return;
    setEscalatingMsgId(msg.id);
    try {
      const data = await apiFetch<{ ticket?: { id?: string } }>('/api/escalations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          farmerName: activeFarmer?.name || 'Farmer (Bhopal, MP)',
          district,
          crop,
          season,
          language,
          query: msg.advisory.detectedIssue,
          aiSummary: msg.advisory.localizedSummary,
          detectedIssue: msg.advisory.detectedIssue,
          severity: msg.advisory.severity,
          hasImage: true,
        }),
      });
      if (data.ticket?.id) {
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, escalatedTicketId: data.ticket?.id } : m))
        );
        onEscalated();
      }
    } catch (err) {
      if (err instanceof HtmlApiResponseError || err instanceof TypeError) {
        const localId = `ESC-${Math.floor(2500 + Math.random() * 7499)}`;
        const localTicket = {
          id: localId,
          createdAt: new Date().toISOString(),
          farmerName: activeFarmer?.name || 'Farmer (Bhopal, MP)',
          district,
          crop,
          season,
          language,
          query: msg.advisory.detectedIssue,
          aiSummary: msg.advisory.localizedSummary,
          detectedIssue: msg.advisory.detectedIssue,
          severity: msg.advisory.severity,
          status: 'Pending' as const,
          hasImage: true,
        };
        saveCachedEscalations([localTicket, ...getCachedEscalations()]);
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, escalatedTicketId: localId } : m))
        );
        onEscalated();
      }
    } finally {
      setEscalatingMsgId(null);
    }
  };

  const activeInitials = activeFarmer
    ? activeFarmer.name
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'KF';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
      {/* Primary Conversational Chatbot Column */}
      <section className="lg:col-span-8 bg-white border border-slate-200 rounded-xl flex flex-col h-[75vh] sm:h-[640px] lg:h-[calc(100vh-8.5rem)] min-h-[480px] overflow-hidden">
        {/* Clean Chat Top Bar */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-3 bg-white">
          <div className="flex items-center gap-3 min-w-0">
            <KrishiLogo size={32} className="shrink-0" />
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-900 truncate">
                KrishiSahayak Assistant
              </div>
              <div className="text-xs text-slate-500 truncate">
                {crop} · {district}, Madhya Pradesh
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
            {(['en', 'hi'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  language === lang
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {lang === 'en' ? 'English' : 'हिन्दी'}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Chat Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5 bg-slate-50/60">
          {messages.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex items-end justify-end gap-2.5">
                  <div className="max-w-[85%] sm:max-w-[75%] bg-emerald-700 text-white rounded-2xl rounded-br-sm px-4 py-3 space-y-2">
                    {msg.imagePreview && (
                      <img
                        src={msg.imagePreview}
                        alt="Uploaded crop symptom"
                        className="w-full max-w-[260px] h-36 object-cover rounded-lg border border-emerald-600"
                      />
                    )}
                    <p className="text-sm leading-relaxed">{msg.text}</p>
                    <div className="text-[11px] text-emerald-100 text-right tabular-nums">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                  <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 text-[11px] font-semibold flex items-center justify-center shrink-0">
                    {activeInitials}
                  </div>
                </div>
              );
            }

            if (msg.role === 'error') {
              return (
                <div key={msg.id} className="flex items-start gap-2.5">
                  <KrishiLogo size={28} className="shrink-0 mt-0.5" />
                  <div className="max-w-[90%] sm:max-w-[80%] bg-red-50 border border-red-200 rounded-2xl rounded-tl-sm p-4 space-y-3">
                    <div className="flex items-start gap-2 text-xs text-red-800">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{msg.text}</span>
                    </div>
                    {msg.failedPayload && (
                      <div>
                        <button
                          type="button"
                          disabled={sending}
                          onClick={() =>
                            sendMessage({
                              overrideText: msg.failedPayload?.message,
                              overrideImage: msg.failedPayload?.imageBase64,
                              overrideMime: msg.failedPayload?.imageMimeType,
                              overrideSampleId: msg.failedPayload?.sampleId,
                              overrideMatchedId: msg.failedPayload?.matchedArticleId,
                              skipUserBubble: true,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-red-200 rounded-lg text-xs font-medium text-red-800 hover:bg-red-100 whitespace-nowrap"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Retry
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="flex items-start gap-2.5">
                <KrishiLogo size={28} className="shrink-0 mt-0.5" />
                <div className="max-w-[92%] sm:max-w-[84%] bg-white border border-slate-200 rounded-2xl rounded-tl-sm p-4 sm:p-5 space-y-4">
                  {msg.advisory ? (
                    <>
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pb-3 border-b border-slate-100">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1 tabular-nums">
                            <span>{msg.advisory.issueCategory}</span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                msg.advisory.severity === 'High'
                                  ? 'text-red-700 font-medium'
                                  : msg.advisory.severity === 'Medium'
                                  ? 'text-amber-700 font-medium'
                                  : 'text-emerald-700 font-medium'
                              }
                            >
                              {msg.advisory.severity} Severity
                            </span>
                          </div>
                          <h3 className="text-base font-semibold text-slate-900">
                            {msg.advisory.detectedIssue}
                          </h3>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleSpeak(msg)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                          >
                            {speakingMsgId === msg.id ? (
                              <VolumeX className="w-3.5 h-3.5" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" />
                            )}
                            {speakingMsgId === msg.id ? 'Stop' : 'Listen'}
                          </button>

                          {msg.escalatedTicketId ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg whitespace-nowrap">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Sent ({msg.escalatedTicketId})
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleEscalateFromChat(msg)}
                              disabled={escalatingMsgId === msg.id}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-slate-900 hover:bg-slate-800 text-white rounded-lg whitespace-nowrap disabled:opacity-60"
                            >
                              <ArrowUpRight className="w-3.5 h-3.5" />
                              {escalatingMsgId === msg.id ? 'Sending...' : 'Ask Officer'}
                            </button>
                          )}
                        </div>
                      </div>

                      <p className="text-sm text-slate-800 leading-relaxed">
                        {msg.advisory.localizedSummary}
                      </p>

                      {msg.advisory.immediateActionSteps.length > 0 && (
                        <div>
                          <div className="text-xs font-semibold text-slate-500 mb-1.5">
                            {language === 'hi' ? 'अभी क्या करें' : 'Action Steps'}
                          </div>
                          <ol className="space-y-1.5">
                            {msg.advisory.immediateActionSteps.map((step, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs sm:text-sm text-slate-800">
                                <span className="font-mono text-xs text-emerald-800 font-semibold mt-0.5 tabular-nums">
                                  0{i + 1}.
                                </span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                          <div className="text-xs font-semibold text-emerald-800 mb-1">
                            {language === 'hi' ? 'जैविक / घरेलू उपचार' : 'Organic / Natural Remedy'}
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed">
                            {msg.advisory.organicRemedy}
                          </p>
                        </div>
                        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                          <div className="text-xs font-semibold text-slate-800 mb-1">
                            {language === 'hi' ? 'दवा / छिड़काव सलाह' : 'Spray / Chemical Advice'}
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed">
                            {msg.advisory.chemicalTreatment}
                          </p>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-2">
                      <p className="text-sm text-slate-800 leading-relaxed">{msg.text}</p>
                      <button
                        type="button"
                        onClick={() => handleSpeak(msg)}
                        className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800"
                      >
                        {speakingMsgId === msg.id ? (
                          <VolumeX className="w-3.5 h-3.5" />
                        ) : (
                          <Volume2 className="w-3.5 h-3.5" />
                        )}
                        {speakingMsgId === msg.id ? 'Stop Audio' : 'Listen'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {sending && (
            <div className="flex items-start gap-2.5">
              <KrishiLogo size={28} className="shrink-0 mt-0.5" />
              <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-2 text-xs text-slate-600">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-700" />
                <span>{language === 'hi' ? 'आपकी फसल की जांच हो रही है...' : 'Analyzing crop details...'}</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Bottom Composer */}
        <div className="border-t border-slate-200 bg-white p-3 sm:p-4 space-y-2">
          {pendingImage && (
            <div className="flex items-center justify-between gap-3 p-2 bg-slate-50 border border-slate-200 rounded-lg">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={pendingImage}
                  alt="Attached crop"
                  className="w-12 h-10 object-cover rounded border border-slate-200 shrink-0"
                />
                <span className="text-xs text-slate-700 truncate">Crop photo attached</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPendingImage(null);
                  setPendingSampleId(undefined);
                  setPendingFileName(undefined);
                  setPendingMatchedId(undefined);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="p-1 text-red-600 hover:text-red-700"
                aria-label="Remove attached photo"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}

          {speechNote && <p className="text-xs text-amber-700">{speechNote}</p>}

          {/* Quick Prompt Suggestions */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(language === 'hi'
              ? [
                  'पत्तियों पर पीले धब्बे दिख रहे हैं',
                  'फसल में कीड़े लग गए हैं',
                  'खाद और सिंचाई की सही सलाह दें',
                ]
              : [
                  'Yellow spots on leaves',
                  'Insects or pests on crop',
                  'Fertilizer and watering schedule',
                ]
            ).map((quickText) => (
              <button
                key={quickText}
                type="button"
                disabled={sending}
                onClick={() => sendMessage({ overrideText: quickText })}
                className="px-2.5 py-1 text-[11px] font-medium bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 text-slate-700 rounded-md transition-colors whitespace-nowrap"
              >
                {quickText}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,.jpe,.jpg,.jpeg,.png,.webp"
              onChange={handleFileChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Upload Crop Photo"
              className="p-2.5 border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 shrink-0"
              aria-label="Upload crop photo"
            >
              <ImagePlus className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleToggleMic}
              title="Speak Crop Question"
              className={`p-2.5 border rounded-lg shrink-0 transition-colors ${
                isListening
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : 'border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
              aria-label="Speak crop question"
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={
                language === 'hi'
                  ? 'फसल की समस्या लिखें या फोटो भेजें...'
                  : 'Type your crop question or follow-up...'
              }
              className="flex-1 min-w-0 px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-none focus:border-emerald-700"
            />

            <button
              type="submit"
              disabled={sending || (!inputText.trim() && !pendingImage)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:bg-emerald-700/50 text-white text-xs sm:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <Send className="w-4 h-4" />
              <span>{language === 'hi' ? 'भेजें' : 'Send'}</span>
            </button>
          </form>
        </div>
      </section>

      {/* Right Context & Quick Photo Test Column */}
      <aside className="lg:col-span-4 space-y-5">
        <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
              <UserCheck className="w-4 h-4 text-emerald-700" />
              <span>Farmer & Crop Profile</span>
            </div>
            <button
              type="button"
              onClick={onSwitchFarmer}
              className="text-xs font-medium text-emerald-700 hover:text-emerald-800 whitespace-nowrap"
            >
              Switch Farmer
            </button>
          </div>

          <div>
            <label htmlFor="active-farmer-select" className="block text-xs text-slate-500 mb-1">
              Active Farmer
            </label>
            <select
              id="active-farmer-select"
              value={activeFarmer?.id || ''}
              onChange={(e) => {
                const found = farmers.find((f) => f.id === e.target.value) || null;
                onSelectFarmer(found);
              }}
              className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-none focus:border-emerald-700"
            >
              <option value="">Select Farmer</option>
              {farmers.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} · {f.district} ({f.landAcres} ac)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="chat-district" className="block text-xs text-slate-500 mb-1">
                District (MP)
              </label>
              <select
                id="chat-district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-none focus:border-emerald-700"
              >
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="chat-crop" className="block text-xs text-slate-500 mb-1">
                Crop
              </label>
              <select
                id="chat-crop"
                value={crop}
                onChange={(e) => setCrop(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-none focus:border-emerald-700"
              >
                {crops.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="chat-season" className="block text-xs text-slate-500 mb-1">
                Season
              </label>
              <select
                id="chat-season"
                value={season}
                onChange={(e) => setSeason(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-none focus:border-emerald-700"
              >
                {seasons.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="chat-soil" className="block text-xs text-slate-500 mb-1">
                Soil Type
              </label>
              <select
                id="chat-soil"
                value={soilType}
                onChange={(e) => setSoilType(e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-none focus:border-emerald-700"
              >
                {soils.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Quick Sample Crop Photos for One-Click Testing */}
        {sampleArticles.length > 0 && (
          <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-xs font-semibold text-slate-900">Sample Crop Photos</h2>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  {sampleArticles.length} ready field samples
                </span>
              </div>
              <button
                type="button"
                disabled={downloadingZip}
                onClick={async () => {
                  setDownloadingZip(true);
                  try {
                    await downloadClassifiedDemoDatasetZip(articles);
                  } finally {
                    setDownloadingZip(false);
                  }
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium border border-slate-200 rounded-lg text-emerald-800 hover:bg-emerald-50 whitespace-nowrap disabled:opacity-60"
              >
                <Download className="w-3 h-3" />
                {downloadingZip ? 'Zipping...' : 'Download ZIP'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 max-h-[360px] overflow-y-auto pr-1">
              {sampleArticles.map((art) => (
                <button
                  key={art.id}
                  type="button"
                  disabled={sending}
                  onClick={() => handleSampleCardClick(art)}
                  className="group text-left border border-slate-200 rounded-lg overflow-hidden hover:border-emerald-700 transition-colors bg-white disabled:opacity-60"
                >
                  <div className="h-20 bg-slate-100 overflow-hidden flex items-center justify-center">
                    {art.sampleImageUrl && !failedImages[art.id] ? (
                      <img
                        src={art.sampleImageUrl}
                        alt={art.title}
                        referrerPolicy="no-referrer"
                        onError={() => setFailedImages((p) => ({ ...p, [art.id]: true }))}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <ImagePlus className="w-5 h-5 text-slate-400" />
                    )}
                  </div>
                  <div className="p-2">
                    <div className="text-xs font-medium text-slate-900 truncate group-hover:text-emerald-800">
                      {language === 'hi' ? art.titleHi : art.title}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {art.seasonGroup || 'MP'} · {art.crop}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </aside>
    </div>
  );
};
