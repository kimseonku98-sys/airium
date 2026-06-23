import React, { useState } from 'react';
import { MessageCircle, X, Send, ChevronRight, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function KakaoConsult() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Array<{ sender: 'airium' | 'user'; text: string; time: string }>>([
    {
      sender: 'airium',
      text: "안녕하세요! 가정방문 에어컨 완전분해 세척 전문 'AIRIUM' 안심케어 센터입니다. 💚\n\n무엇을 도와드릴까요?",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputValue, setInputValue] = useState('');

  const quickQuestions = [
    { text: "벽걸이 세척 소요시간이 궁금해요", reply: "벽걸이 에어컨 정밀 세척은 대당 보통 1시간 ~ 1시간 30분가량 소요됩니다!" },
    { text: "예약 일정을 변경하고 싶어요", reply: "예약 일시 변경은 예약 번호 및 성명을 남겨주시면 상담원이 실시간 수정을 도와드리고 있습니다." },
    { text: "친환경 약품을 정말 사용하나요?", reply: "네! 에어리움은 영유아나 임산부 호흡기에도 절대 안전한 FDA 및 환경부 인증 친환경 핀세정제를 사용하여 걱정 없으십니다." }
  ];

  const handleSend = (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg = { sender: 'user' as const, text: textToSend, time: userTime };
    
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');

    // Auto smart response
    setTimeout(() => {
      const match = quickQuestions.find(qq => qq.text === textToSend);
      const replyText = match 
        ? match.reply 
        : `${textToSend} 관련 문의가 정상 접수되었습니다. 담당 마스터 엔지니어가 곧 친절히 1:1 답변을 남겨드릴 예정입니다! (오전 9시 - 오후 6시 연중무휴)`;
        
      setMessages(prev => [...prev, {
        sender: 'airium',
        text: replyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    }, 1000);
  };

  return (
    <>
      {/* Floating fixed Yellow circle badge */}
      <div className="fixed bottom-6 right-6 z-40" id="kakao-floating-btn shadow-2xl">
        <motion.button
          id="btn-kakao-toggle"
          whileHover={{ scale: 1.1, rotate: 5 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setIsOpen(!isOpen)}
          className="w-14 h-14 rounded-full bg-yellow-400 text-slate-800 shadow-xl shadow-yellow-200 hover:shadow-yellow-300 flex items-center justify-center cursor-pointer transition-all border border-yellow-350"
        >
          <MessageCircle className="w-7 h-7 fill-slate-800" />
          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-rose-500"></span>
          </span>
        </motion.button>
      </div>

      {/* Simulated Chat Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="kakao-chat-modal"
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            className="fixed bottom-24 right-6 z-50 w-[350px] max-w-[calc(100vw-32px)] bg-slate-900 text-white rounded-3xl overflow-hidden shadow-2xl border border-slate-800 flex flex-col h-[500px]"
          >
            {/* Header */}
            <div className="bg-yellow-400 text-slate-850 px-5 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                  <MessageCircle className="w-5 h-5 fill-white" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">AIRIUM 1:1 카톡문의</h4>
                  <p className="text-[10px] text-slate-700 font-semibold">24시간 자동 접수 및 정오 답변</p>
                </div>
              </div>
              <button
                id="btn-close-kakao"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-yellow-500/20 text-slate-850 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Bubble list */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-950 font-sans" id="kakao-messages-box">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex items-start ${msg.sender === 'user' ? 'justify-end' : ''}`}>
                  {msg.sender === 'airium' && (
                    <div className="w-8 h-8 rounded-lg bg-yellow-400 flex items-center justify-center text-slate-900 font-extrabold text-xs flex-shrink-0 mr-2.5">
                      A
                    </div>
                  )}
                  <div className={`max-w-[70%] space-y-1`}>
                    <div className={`p-3 rounded-2xl text-xs leading-relaxed whitespace-pre-line font-medium ${
                      msg.sender === 'user' 
                        ? 'bg-yellow-400 text-slate-900 rounded-tr-none' 
                        : 'bg-slate-800 text-slate-100 rounded-tl-none'
                    }`}>
                      {msg.text}
                    </div>
                    <span className="text-[9px] text-slate-500 block text-right font-mono">{msg.time}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Helper Quick Choices */}
            <div className="px-4 py-2 border-t border-slate-900 bg-slate-950/90 overflow-x-auto whitespace-nowrap flex space-x-1.5 select-none scrollbar-none">
              {quickQuestions.map((qq, idx) => (
                <button
                  key={idx}
                  id={`quick-reply-btn-${idx}`}
                  onClick={() => handleSend(qq.text)}
                  className="inline-block px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-full text-[10px] font-bold text-yellow-400 hover:bg-slate-700 transition"
                >
                  {qq.text}
                </button>
              ))}
            </div>

            {/* Form submit input wrapper */}
            <form
              id="kakao-form-submit"
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(inputValue);
              }}
              className="p-3 bg-slate-900 border-t border-slate-800 flex items-center space-x-2"
            >
              <input
                id="input-kakao-chat"
                type="text"
                placeholder="답변 내용을 작성해 주세요..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="flex-1 px-4 py-2 bg-slate-950 border border-slate-800 focus:outline-none focus:border-yellow-400 rounded-xl text-xs text-white"
              />
              <button
                id="btn-kakao-send"
                type="submit"
                className="p-2 bg-yellow-400 hover:bg-yellow-500 text-slate-900 rounded-xl transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4 fill-slate-900 text-slate-900" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
