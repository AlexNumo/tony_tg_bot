import { useState, useRef, useEffect, FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, Bot, User as UserIcon, Check, CheckCheck, Play, Pause, FileText, 
  Download, Globe, ChevronRight, RefreshCw, CreditCard, Sparkles, Info
} from 'lucide-react';
import { ChatMessage, UserStatus, Lesson } from '../types';
import { lessonsData } from '../data/lessonsData';

interface TelegramSimulatorProps {
  userStatus: UserStatus;
  setUserStatus: (status: UserStatus) => void;
  currentDay: number;
  setCurrentDay: (day: number) => void;
  onPurchaseSuccess: (pkgId: UserStatus) => void;
}

export default function TelegramSimulator({
  userStatus,
  setUserStatus,
  currentDay,
  setCurrentDay,
  onPurchaseSuccess
}: TelegramSimulatorProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-system',
      sender: 'system',
      text: 'Для початку симуляції натисніть кнопку СТАРТ або введіть /start',
      timestamp: '16:00'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [audioProgress, setAudioProgress] = useState<{ [key: string]: number }>({});
  const [showWebPage, setShowWebPage] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const audioIntervalRef = useRef<{ [key: string]: NodeJS.Timeout }>({});

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Audio simulation player
  const toggleAudio = (msgId: string) => {
    if (activeAudioId === msgId) {
      clearInterval(audioIntervalRef.current[msgId]);
      setActiveAudioId(null);
    } else {
      if (activeAudioId) {
        clearInterval(audioIntervalRef.current[activeAudioId]);
      }
      setActiveAudioId(msgId);
      if (!audioProgress[msgId]) {
        setAudioProgress(prev => ({ ...prev, [msgId]: 0 }));
      }
      
      const interval = setInterval(() => {
        setAudioProgress(prev => {
          const current = prev[msgId] || 0;
          if (current >= 100) {
            clearInterval(interval);
            setActiveAudioId(null);
            return { ...prev, [msgId]: 100 };
          }
          return { ...prev, [msgId]: current + 2 };
        });
      }, 200);
      audioIntervalRef.current[msgId] = interval;
    }
  };

  const getTimestamp = () => {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Bot logic
  const handleStartCommand = (customStatus?: UserStatus) => {
    const statusToCheck = customStatus || userStatus;
    const time = getTimestamp();
    const welcomeMsg: ChatMessage = {
      id: `bot-start-${Date.now()}`,
      sender: 'bot',
      text: `✨ <b>Вітаємо у боті курсу «Точка переходу» Антоніни Пашко!</b> ✨\n\nТут ви будете отримувати важливі матеріали, аудіо-практики, відео-уроки та робочі зошити.\n\n<b>Про практикум:</b>\n• 7+1 днів глибинної роботи\n• 15-30 хвилин на день у вашому власному темпі\n• Реальний внутрішній зсув без напруги та надриву\n\n🔑 <b>Ваш поточний статус:</b> ${
        statusToCheck === 'free' 
          ? '🔴 Безкоштовний доступ (Ознайомча версія)' 
          : `🟢 Преміум (${statusToCheck.toUpperCase()})`
      }\n\nДля отримання щоденних занять та повних матеріалів курсу, будь ласка, оберіть формат участі та оплатіть курс.`,
      timestamp: time
    };

    const offerMsg: ChatMessage = {
      id: `bot-offer-${Date.now()}`,
      sender: 'bot',
      text: `<b>✨ ОБЕРИ ФОРМАТ, У ЯКОМУ ТОБІ БУДЕ БЕЗПЕЧНО РУХАТИСЯ ✨</b>\n\nНе залишайся осторонь трансформації! Ознайомся з тарифами 7-денного онлайн-практикуму <b>«Точка переходу»</b>:\n\n📦 <b>САМОСТІЙНО (Базовий)</b>\n• <i>Повне самостійне проходження практикуму у своєму темпі.</i>\n• <b>Що входить:</b> 8 відео-уроків, 8 аудіопрактик, робочий зошит, доступ назавжди.\n• 🔥 <b>Ціна: 20€</b> (замість <s>100€</s>)\n\n🤝 <b>ЗІ СПІКЕРОМ (Супровід)</b>\n• <i>Все з базового пакета плюс живий контакт і підтримка протягом тижня.</i>\n• <b>Що входить:</b> Telegram-група з учасницями, голосові відповіді від Антоніни, 1 особиста Zoom-сесія, розбір запитів.\n• 🔥 <b>Ціна: 125€</b> (замість <s>200€</s>) — 🚨 <i>Залишилось місць: <b>12</b></i>\n\n💎 <b>ІНДИВІДУАЛЬНО (VIP Супровід)</b>\n• <i>Максимальна трансформація та особиста робота тет-а-тет зі спікером.</i>\n• <b>Що входить:</b> 4 особисті Zoom-сесії, особистий супровід 24/7, індивідуальна карта практик.\n• 🔥 <b>Ціна: 400€</b> (замість <s>600€</s>) — 🚨 <i>Залишилось місць: <b>3</b></i>\n\n🎁 <b>РАЗОМ ІЗ КУРСОМ ТИ ОТРИМУЄШ 3 БОНУСИ:</b>\n1️⃣ Авторська медитація <b>«Повернення до себе»</b>\n2️⃣ PDF-гайд <b>«Сила без напруги»</b>\n3️⃣ PDF-інтенсив <b>«7 ознак, що ти заслуговуєш свою цінність»</b>\n\n👇 <b>Обери свій формат нижче на кнопках:</b>`,
      timestamp: time,
      mediaType: 'packages',
      buttons: [
        { text: '✨ 🌐 ВІДКРИТИ САЙТ ПРЯМО ТУТ 🌐 ✨', action: 'open_website', isWebApp: true },
        { text: '💳 Оплатити Самостійно — 20€', action: 'buy_base' },
        { text: '🤝 Оплатити Супровід — 125€', action: 'buy_support' },
        { text: '💎 Оплатити VIP Супровід — 400€', action: 'buy_vip' },
        { text: '💬 Написати Антоніні в Instagram', action: 'instagram', url: 'https://www.instagram.com/tonypashko' }
      ]
    };

    setMessages(prev => [...prev, welcomeMsg, offerMsg]);
  };

  const simulatePaymentSuccess = (pkgId: UserStatus) => {
    const time = getTimestamp();
    const paymentMsg: ChatMessage = {
      id: `bot-payment-${Date.now()}`,
      sender: 'bot',
      mediaType: 'success',
      text: `🎉 <b>ОПЛАТА УСПІШНА! Ласкаво просимо в «Точку переходу»!</b> 🎉\n\nВітаємо! Ваш платіж зараховано, а преміум-доступ до матеріалів <b>активовано назавжди</b>.\n\n<b>Ви придбали пакет:</b> ${
        pkgId === 'base' ? '📦 Базовий (Самостійно)' : pkgId === 'support' ? '🤝 Супровід (Зі спікером)' : '💎 VIP Супровід'
      }.\n\n<b>Відтепер ви будете отримувати:</b>\n• 🎬 8 авторських відео-уроків Антоніни Пашко\n• 🎵 8 трансформаційних аудіо-практик у високій якості\n• 📄 Робочі зошити для щоденної чесної розмови із собою\n\n🚀 Перше заняття (День 1) вже надіслано вам нижче!`,
      timestamp: time
    };

    setMessages(prev => [...prev, paymentMsg]);
    onPurchaseSuccess(pkgId);
    
    // Auto-send day 1
    setTimeout(() => {
      sendDayMaterial(1, true);
    }, 1500);
  };

  const sendDayMaterial = (dayNum: number, bypassStatusCheck = false) => {
    const isPaid = bypassStatusCheck || userStatus !== 'free';
    const time = getTimestamp();
    const lesson: Lesson | undefined = lessonsData.find(l => l.day === dayNum);

    if (!lesson) return;

    if (!isPaid) {
      // Free user trigger block
      const blockedMsg: ChatMessage = {
        id: `bot-blocked-${Date.now()}`,
        sender: 'bot',
        text: `🔒 <b>Матеріал [День ${dayNum}: ${lesson.title}] заблоковано.</b>\n\nДля отримання повного доступу до 8 днів практикуму, включаючи відео-уроки, аудіо-практики та робочі зошити, придбайте один із пакетів участі.\n\nКористувачі без активної підписки отримують лише ознайомчі матеріали.`,
        timestamp: time,
        buttons: [
          { text: '💳 Переглянути тарифи оплати', action: 'show_tariffs' }
        ]
      };
      setMessages(prev => [...prev, blockedMsg]);
      return;
    }

    // Paid user gets the lesson material
    setCurrentDay(dayNum);
    
    const textMsg: ChatMessage = {
      id: `bot-lesson-text-${dayNum}-${Date.now()}`,
      sender: 'bot',
      text: `🎬 <b>День ${dayNum}. ${lesson.title}</b>\n\n${lesson.description}\n\n${lesson.fullDescription}\n\n👇 Завантажуйте робочий зошит, дивіться відео та слухайте аудіо-практику:`,
      timestamp: time,
      protectContent: true
    };

    const videoMsg: ChatMessage = {
      id: `bot-lesson-video-${dayNum}-${Date.now()}`,
      sender: 'bot',
      mediaType: 'video',
      videoFileId: lesson.videoFileId,
      text: `🎬 <b>Відео-урок День ${dayNum}</b>\nТривалість: ${lesson.videoDuration}\nФайл: <code>${lesson.videoFileId}</code>`,
      timestamp: time,
      protectContent: true
    };

    const audioMsg: ChatMessage = {
      id: `bot-lesson-audio-${dayNum}-${Date.now()}`,
      sender: 'bot',
      mediaType: 'audio',
      mediaTitle: `🎵 День ${dayNum}. Аудіо-практика`,
      mediaSubtitle: lesson.audioFileName,
      text: lesson.practiceTitle,
      timestamp: time,
      protectContent: true
    };

    // PDF files
    const pdfMessages: ChatMessage[] = lesson.pdfFiles.map((pdfName, idx) => ({
      id: `bot-lesson-pdf-${dayNum}-${idx}-${Date.now()}`,
      sender: 'bot',
      mediaType: 'pdf',
      mediaTitle: pdfName,
      mediaSubtitle: 'Робочий зошит PDF',
      text: `📄 Завдання в зошиті: ${lesson.title}`,
      timestamp: time,
      protectContent: true
    }));

    setMessages(prev => [...prev, textMsg, videoMsg, audioMsg, ...pdfMessages]);
  };

  const handleSendMessage = (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: inputText,
      timestamp: getTimestamp()
    };

    setMessages(prev => [...prev, userMsg]);
    const cmd = inputText.trim().toLowerCase();
    setInputText('');

    // Simulated responses
    setTimeout(() => {
      const time = getTimestamp();
      if (cmd === '/start' || cmd === 'старт') {
        handleStartCommand();
      } else if (cmd === '/help' || cmd === 'допомога') {
        const helpMsg: ChatMessage = {
          id: `bot-help-${Date.now()}`,
          sender: 'bot',
          text: `🤖 <b>Помічник бота «Точка переходу»:</b>\n\n• /start — перезапустити бота та відкрити тарифи\n• /day1 ... /day8 — надіслати матеріали відповідного дня (доступно тільки для оплачених користувачів)\n• Для індивідуальних питань звертайтеся до Антоніни: @tonypashko`,
          timestamp: time
        };
        setMessages(prev => [...prev, helpMsg]);
      } else if (cmd.startsWith('/day')) {
        const dNum = parseInt(cmd.replace('/day', ''));
        if (dNum >= 1 && dNum <= 8) {
          sendDayMaterial(dNum);
        } else {
          setMessages(prev => [...prev, {
            id: `bot-err-${Date.now()}`,
            sender: 'bot',
            text: `❌ Невірний день. Виберіть від /day1 до /day8.`,
            timestamp: time
          }]);
        }
      } else {
        // Echo psychological support greeting
        const echoMsg: ChatMessage = {
          id: `bot-echo-${Date.now()}`,
          sender: 'bot',
          text: `✨ <b>Дякую за твоє повідомлення!</b>\n\n<i>«З тобою все гаразд. Це не криза, це твоя точка переходу.»</i>\n\nНаш бот зараз працює в автоматичному режимі видачі матеріалів практикуму. \n\nЯкщо у вас виникли технічні проблеми або ви бажаєте особистий VIP-супровід Антоніни, напишіть у приватні повідомлення @tonypashko в Instagram.`,
          timestamp: time,
          buttons: [
            { text: '📸 Instagram @tonypashko', action: 'instagram_link', url: 'https://www.instagram.com/tonypashko' }
          ]
        };
        setMessages(prev => [...prev, echoMsg]);
      }
    }, 1000);
  };

  const handleButtonAction = (action: string) => {
    if (action === 'open_website') {
      setShowWebPage(true);
    } else if (action === 'buy_base') {
      simulatePaymentSuccess('base');
    } else if (action === 'buy_support') {
      simulatePaymentSuccess('support');
    } else if (action === 'buy_vip') {
      simulatePaymentSuccess('vip');
    } else if (action === 'show_tariffs') {
      handleStartCommand();
    }
  };

  const resetChat = () => {
    setMessages([
      {
        id: 'system-reset',
        sender: 'system',
        text: 'Чат скинуто. Натисніть кнопку СТАРТ для запуску бота.',
        timestamp: getTimestamp()
      }
    ]);
  };

  return (
    <div id="bot-simulator-container" className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-140px)]">
      {/* Simulation Tools Column */}
      <div id="simulation-tools" className="lg:col-span-1 bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between text-slate-100 overflow-y-auto">
        <div>
          <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-3">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <h3 className="font-display font-semibold text-lg text-white">Панель тестування</h3>
          </div>

          {/* User Subscription Status Switch */}
          <div className="space-y-3 mb-6">
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase block">Статус підписки</span>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => { setUserStatus('free'); handleStartCommand('free'); }}
                className={`py-2 px-3 text-xs rounded-lg font-medium transition-all ${
                  userStatus === 'free' 
                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500' 
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-transparent'
                }`}
              >
                Безкоштовно (Free)
              </button>
              <button 
                onClick={() => { setUserStatus('base'); handleStartCommand('base'); }}
                className={`py-2 px-3 text-xs rounded-lg font-medium transition-all ${
                  userStatus === 'base' 
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500' 
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-transparent'
                }`}
              >
                Базовий (Base)
              </button>
              <button 
                onClick={() => { setUserStatus('support'); handleStartCommand('support'); }}
                className={`py-2 px-3 text-xs rounded-lg font-medium transition-all ${
                  userStatus === 'support' 
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500' 
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-transparent'
                }`}
              >
                Супровід (Support)
              </button>
              <button 
                onClick={() => { setUserStatus('vip'); handleStartCommand('vip'); }}
                className={`py-2 px-3 text-xs rounded-lg font-medium transition-all ${
                  userStatus === 'vip' 
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500' 
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-transparent'
                }`}
              >
                VIP Супровід
              </button>
            </div>
            <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-800 text-xs text-slate-400 flex items-start gap-2">
              <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <p>Зміна статусу імітує оплату від користувача і миттєво відкриває доступ до занять.</p>
            </div>
          </div>

          {/* Lesson Broadcast Trigger */}
          <div className="space-y-3 mb-6">
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase block">Емуляція розкладу занять</span>
            <div className="grid grid-cols-4 gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((day) => (
                <button
                  key={day}
                  onClick={() => sendDayMaterial(day)}
                  className={`py-1.5 text-xs rounded-md font-semibold transition-all border ${
                    currentDay === day && userStatus !== 'free'
                      ? 'bg-amber-500 text-slate-950 border-amber-500'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                  }`}
                >
                  День {day}
                </button>
              ))}
            </div>
            <button
              onClick={() => sendDayMaterial(currentDay)}
              className="w-full mt-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-semibold py-2.5 px-4 rounded-lg text-xs transition-all flex items-center justify-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Надіслати вибране заняття
            </button>
          </div>

          {/* Quick Shortcuts */}
          <div className="space-y-2 mb-4">
            <span className="text-xs font-semibold text-slate-400 tracking-wider uppercase block">Швидкі команди</span>
            <div className="flex gap-2">
              <button
                onClick={() => { setInputText('/start'); }}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-1.5 px-2 rounded-lg text-xs font-mono border border-slate-700 transition-all text-center"
              >
                /start
              </button>
              <button
                onClick={() => { setInputText('/help'); }}
                className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-1.5 px-2 rounded-lg text-xs font-mono border border-slate-700 transition-all text-center"
              >
                /help
              </button>
            </div>
          </div>
        </div>

        <button
          onClick={resetChat}
          className="w-full bg-slate-800 hover:bg-rose-950 hover:text-rose-200 hover:border-rose-900 border border-slate-700 text-slate-400 font-medium py-2 px-4 rounded-lg text-xs transition-all flex items-center justify-center gap-1"
        >
          <RefreshCw className="w-3 h-3" />
          Скинути історію чату
        </button>
      </div>

      {/* Main Telegram Chat Window */}
      <div id="telegram-chat-window" className="lg:col-span-3 bg-slate-950 border border-slate-800 rounded-xl flex flex-col justify-between overflow-hidden shadow-2xl relative">
        {/* Telegram Header */}
        <div className="bg-[#17212b] border-b border-slate-800 px-4 py-3 flex items-center justify-between z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center text-slate-950 font-display font-bold text-base shadow-md">
              ТП
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h4 className="font-sans font-semibold text-sm text-white">Точка переходу | Практикум</h4>
                <Bot className="w-3.5 h-3.5 text-sky-400" />
              </div>
              <span className="text-[11px] text-emerald-400 font-medium">online</span>
            </div>
          </div>
          <div className="flex items-center gap-3 text-slate-400 text-xs font-mono bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
            <span>Захист:</span>
            <span className="text-emerald-400 font-semibold flex items-center gap-1">АКТИВНИЙ <Check className="w-3.5 h-3.5" /></span>
          </div>
        </div>

        {/* Message Panel */}
        <div className="flex-1 overflow-y-auto p-4 tg-chat-bg space-y-4">
          <AnimatePresence initial={false}>
            {messages.map((msg) => {
              if (msg.sender === 'system') {
                return (
                  <div key={msg.id} className="flex justify-center my-2">
                    <span className="bg-[#17212b]/90 text-slate-300 text-[11px] px-3 py-1.5 rounded-full border border-slate-800/50 shadow text-center max-w-[85%] font-medium">
                      {msg.text}
                    </span>
                  </div>
                );
              }

              const isBot = msg.sender === 'bot';

              return (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex ${isBot ? 'justify-start' : 'justify-end'} relative`}
                >
                  {/* Bot Logo in Chat */}
                  {isBot && (
                    <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 text-amber-500 flex items-center justify-center text-[10px] font-bold absolute -left-1 bottom-0 z-10 shadow">
                      AP
                    </div>
                  )}

                  <div className={`max-w-[80%] lg:max-w-[70%] rounded-2xl p-3 shadow-lg ${
                    isBot 
                      ? 'bg-[#182533] text-slate-100 rounded-bl-none ml-8 border border-slate-800/80' 
                      : 'bg-[#2b5278] text-white rounded-br-none border border-sky-900/50'
                  }`}>
                    
                    {/* Media renderers */}
                    {msg.mediaType === 'success' && (
                      <div className="mb-3 bg-slate-900/50 rounded-xl p-3 border border-emerald-500/30 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                          <CheckCheck className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-[10px] font-semibold text-emerald-400 tracking-wider uppercase block">Оплату підтверджено</span>
                          <span className="text-xs text-slate-300 font-medium">Преміум-матеріали розблоковано</span>
                        </div>
                      </div>
                    )}

                    {/* Rich text message */}
                    <div 
                      className="text-xs lg:text-[13px] leading-relaxed whitespace-pre-wrap select-text selection:bg-amber-500 selection:text-slate-900"
                      dangerouslySetInnerHTML={{ __html: msg.text }}
                    />

                    {/* Audio Player Card */}
                    {msg.mediaType === 'audio' && (
                      <div className="mt-3 bg-slate-900/60 rounded-xl p-3 border border-slate-800 flex items-center gap-3 select-none">
                        <button 
                          onClick={() => toggleAudio(msg.id)}
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all ${
                            activeAudioId === msg.id 
                              ? 'bg-amber-500 text-slate-900 hover:bg-amber-400' 
                              : 'bg-slate-800 text-slate-100 hover:bg-slate-700'
                          }`}
                        >
                          {activeAudioId === msg.id ? (
                            <Pause className="w-4 h-4 fill-current" />
                          ) : (
                            <Play className="w-4 h-4 fill-current ml-0.5" />
                          )}
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-[11px] font-semibold text-white truncate">{msg.mediaTitle}</span>
                            <span className="text-[9px] text-slate-400 font-mono">12:40</span>
                          </div>
                          {/* Progress bar */}
                          <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-amber-500 transition-all duration-300"
                              style={{ width: `${audioProgress[msg.id] || 0}%` }}
                            />
                          </div>
                          <span className="text-[9px] text-slate-400 block mt-1 truncate">{msg.mediaSubtitle}</span>
                        </div>
                      </div>
                    )}

                    {/* Video Card */}
                    {msg.mediaType === 'video' && (
                      <div className="mt-3 bg-slate-900/70 rounded-xl border border-slate-800 overflow-hidden">
                        <div className="aspect-video w-full bg-slate-900 flex flex-col items-center justify-center relative border-b border-slate-800/50">
                          <div className="w-12 h-12 rounded-full bg-slate-950/80 text-amber-500 border border-slate-800 flex items-center justify-center hover:scale-105 transition-all cursor-pointer">
                            <Play className="w-5 h-5 fill-current ml-0.5" />
                          </div>
                          <span className="text-[10px] text-slate-400 mt-2 font-mono bg-slate-950 px-2 py-0.5 rounded-full border border-slate-800">
                            Vite Video Stream Player
                          </span>
                        </div>
                        <div className="p-2 flex items-center justify-between">
                          <span className="text-[10px] font-mono text-slate-400 shrink-0 truncate max-w-[180px]">file_id: {msg.videoFileId?.substring(0, 15)}...</span>
                          <span className="text-[10px] text-amber-400 font-medium flex items-center gap-1"><Sparkles className="w-3 h-3" /> 1080p Ultra</span>
                        </div>
                      </div>
                    )}

                    {/* PDF Card */}
                    {msg.mediaType === 'pdf' && (
                      <div className="mt-3 bg-slate-900/60 rounded-xl p-3 border border-slate-800 flex items-center justify-between select-none">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center shrink-0 border border-rose-500/20">
                            <FileText className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-[11px] font-semibold text-white block truncate">{msg.mediaTitle}</span>
                            <span className="text-[9px] text-slate-400 block">{msg.mediaSubtitle || 'Завдання в PDF'} • 1.4 MB</span>
                          </div>
                        </div>
                        <button className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all">
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    {/* Buttons under message */}
                    {msg.buttons && msg.buttons.length > 0 && (
                      <div className="mt-4 space-y-2 select-none">
                        {msg.buttons.map((btn, bIdx) => (
                          <button
                            key={bIdx}
                            onClick={() => {
                              if (btn.url) {
                                window.open(btn.url, '_blank');
                              } else {
                                handleButtonAction(btn.action);
                              }
                            }}
                            className={`w-full text-center py-2.5 px-3 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-1.5 ${
                              btn.isWebApp
                                ? 'bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 text-white shadow-md border border-sky-400/20'
                                : btn.action.startsWith('buy_')
                                ? 'bg-slate-900 hover:bg-slate-850 text-slate-100 hover:text-white border border-slate-700 hover:border-slate-600'
                                : 'bg-[#1e2c3a] hover:bg-[#253648] text-sky-400 border border-sky-500/10'
                            }`}
                          >
                            {btn.isWebApp && <Globe className="w-3.5 h-3.5 animate-pulse" />}
                            {btn.action.startsWith('buy_') && <CreditCard className="w-3.5 h-3.5 text-amber-500" />}
                            {btn.text}
                            <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-50" />
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Protection watermark */}
                    {msg.protectContent && (
                      <div className="mt-2 pt-1 border-t border-slate-800/40 flex items-center justify-between text-[8px] text-slate-500 font-mono">
                        <span>🔒 Копіювання заборонено (protect_content)</span>
                        <span>AP_SEC_V3</span>
                      </div>
                    )}

                    {/* Message metadata */}
                    <div className="flex justify-end items-center gap-1 mt-1 text-[9px] text-slate-400">
                      <span>{msg.timestamp}</span>
                      {isBot ? null : <CheckCheck className="w-3.5 h-3.5 text-sky-400" />}
                    </div>

                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
          <div ref={chatEndRef} />
        </div>

        {/* Telegram Input Bar */}
        <form onSubmit={handleSendMessage} className="bg-[#17212b] border-t border-slate-800 px-4 py-3 flex items-center gap-3">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Введіть повідомлення або команду (напр. /start, /help)..."
            className="flex-1 bg-[#0f1721] text-slate-100 placeholder-slate-400 rounded-xl px-4 py-2.5 text-xs lg:text-[13px] border border-slate-800 focus:outline-none focus:border-sky-500 transition-all font-sans"
          />
          <button
            type="submit"
            className="w-9 h-9 rounded-full bg-sky-500 hover:bg-sky-600 text-white flex items-center justify-center shrink-0 transition-all hover:scale-105"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>

        {/* WebApp Simulation Iframe Modal */}
        {showWebPage && (
          <div className="absolute inset-0 bg-slate-950/80 flex flex-col justify-end z-50">
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              className="bg-[#182026] w-full h-[90%] rounded-t-2xl flex flex-col overflow-hidden shadow-2xl border-t border-slate-800"
            >
              <div className="bg-[#1c262f] px-4 py-3 flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-sky-400" />
                  <span className="text-xs font-semibold text-slate-100">Telegram WebApp — www.tonypashko.com</span>
                </div>
                <button 
                  onClick={() => setShowWebPage(false)}
                  className="text-slate-400 hover:text-white text-xs font-semibold px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 transition-all"
                >
                  Закрити
                </button>
              </div>

              {/* Simulated Landing Page inside the WebApp */}
              <div className="flex-1 overflow-y-auto p-5 space-y-6 text-slate-300">
                <div className="text-center space-y-2">
                  <span className="bg-amber-500/20 text-amber-400 text-[10px] px-2.5 py-1 rounded-full font-semibold uppercase tracking-wider">
                    7+1 денний практикум
                  </span>
                  <h2 className="font-display font-bold text-2xl text-white">Точка переходу</h2>
                  <p className="text-xs text-slate-400 italic">Антоніна Пашко • Психолог, Коуч та Енергопрактик</p>
                </div>

                <div className="bg-slate-900/50 p-4 rounded-xl border border-slate-800 text-xs leading-relaxed space-y-2">
                  <p className="font-medium text-white">Для кого цей курс?</p>
                  <p>Для жінок, у яких зовні все ніби добре, але всередині все частіше з'являється чесне відчуття: <b>так більше не хочу</b>.</p>
                  <p>Це не криза. Це твоя точка переходу. Зупинка і чесна розмова із собою.</p>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold text-xs text-slate-400 uppercase tracking-wider">Пакети участі</h4>
                  
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-sm text-white">Самостійно (Базовий)</span>
                      <span className="text-sm font-bold text-amber-400">20€</span>
                    </div>
                    <p className="text-[11px] text-slate-400">8 відео-уроків, 8 аудіо-практик, робочий зошит, доступ назавжди.</p>
                    <button 
                      onClick={() => { simulatePaymentSuccess('base'); setShowWebPage(false); }}
                      className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-2 rounded-lg text-xs transition-all"
                    >
                      Оплатити 20€
                    </button>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-sm text-white">Зі спікером (Супровід)</span>
                      <span className="text-sm font-bold text-cyan-400">125€</span>
                    </div>
                    <p className="text-[11px] text-slate-400">Telegram-група, розбори запитів, відповіді від Антоніни, 1 Zoom сесія.</p>
                    <button 
                      onClick={() => { simulatePaymentSuccess('support'); setShowWebPage(false); }}
                      className="w-full bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold py-2 rounded-lg text-xs transition-all"
                    >
                      Оплатити 125€
                    </button>
                  </div>

                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-sm text-white">Індивідуально (VIP)</span>
                      <span className="text-sm font-bold text-purple-400">400€</span>
                    </div>
                    <p className="text-[11px] text-slate-400">4 особисті сесії в Zoom, підтримка в чаті 24/7, індивідуальна карта.</p>
                    <button 
                      onClick={() => { simulatePaymentSuccess('vip'); setShowWebPage(false); }}
                      className="w-full bg-purple-500 hover:bg-purple-600 text-white font-bold py-2 rounded-lg text-xs transition-all"
                    >
                      Оплатити 400€
                    </button>
                  </div>
                </div>

                <div className="text-center text-[10px] text-slate-500 pb-4">
                  © 2026 · Точка переходу · Усі права захищено
                </div>
              </div>
            </motion.div>
          </div>
        )}

      </div>
    </div>
  );
}
