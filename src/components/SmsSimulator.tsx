import React, { useState } from 'react';
import { Smartphone, CheckCircle, MessageSquare, ShieldAlert, Sparkles, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SmsSimulatorProps {
  lastBookingId?: string | null;
  customerName?: string;
  customerPhone?: string;
  dateTime?: string;
}

export default function SmsSimulator({ lastBookingId, customerName, customerPhone, dateTime }: SmsSimulatorProps) {
  const [activeTab, setActiveTab] = useState<'receipt' | 'confirm' | 'reminder'>('receipt');

  const name = customerName || "홍길동";
  const bId = lastBookingId || "AIR-20260801-001";
  const dateStr = dateTime || "2026-08-01 14:00";

  const notifications = {
    receipt: {
      title: "알림톡 / 예약 접수 알림",
      subtitle: "[AIRIUM] 안심 예약 접수 안내",
      body: `안녕하세요, ${name} 고객님! 🌿
에어컨 완전분해 세척 '에어리움'입니다.

고객님의 안심 위생 서비스 접수가 무사히 완료되어 안내해 드립니다.

■ 예약번호: ${bId}
■ 에어컨 기종: 벽걸이 / 스탠드 정밀 클리닝
■ 예정일시: ${dateStr}
■ 방문주소: 신청 주소지

본 매칭은 마스터 엔지니어가 접수 타당성을 면밀히 검수한 후, 10분 내에 문자로 최종 [예약 확정] 처리를 도외 드립니다.

늘 쾌적한 안심 살균을 약속드립니다.`
    },
    confirm: {
      title: "알림톡 / 예약 확정 안내",
      subtitle: "[AIRIUM] 예약 및 매칭 최종 전원 확정",
      body: `안녕하세요, ${name} 고객님! 🌿
가족의 공기를 살리는 '에어리움'입니다.

신청해주신 일정에 담당 기기 엔지니어가 정상 배정되어 세척 일정이 최종 확정되었습니다!

■ 예약번호: ${bId}
■ 확정일자: ${dateStr}
■ 엔지니어: 김도훈 팀장 (배상책임 1억 원 가입자)
■ 준비사항: 원활한 세척 가동을 위해 작동 반경 주변의 가구를 소량 정돈해 주시면 감사하겠습니다.

약속 일시 가구 방문 정시를 엄격하여 찾아뵙겠습니다!`
    },
    reminder: {
      title: "알림톡 / 방문 하루 전 리마인드",
      subtitle: "[AIRIUM] 에어리움 D-1 방문 리마인드",
      body: `안녕하세요, ${name} 고객님! 😊
내일은 에어리움 엔지니어 방문 클리닝 일입니다.

안심 세척을 통해 공기질이 완벽 원상 복원되오니 가족의 맑은 숨결을 기대해 주세요!

■ 예약번호: ${bId}
■ 방문일정: 내일 (${dateStr})
■ 주차안내: 주차가 부재한 밀폐 빌딩의 경우, 방문 30분 전 미리 주차 협조 부탁드립니다.

내일 산뜻하고 깔끔한 위생 관리로 찾아뵙겠습니다. 감사합니다.`
    }
  };

  return (
    <div className="bg-slate-900 text-white rounded-3xl p-6.5 border border-slate-800 shadow-2xl relative overflow-hidden max-w-sm mx-auto" id="sms-simulator-panel">
      {/* Phone reflection glare overlay */}
      <div className="absolute top-0 right-0 w-44 h-96 bg-white/2 filter blur-2xl transform rotate-45 pointer-events-none" />

      {/* Header bar */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
        <div className="flex items-center space-x-2">
          <Smartphone className="w-5 h-5 text-sky-400" />
          <span className="text-xs font-mono font-bold tracking-wider text-slate-400">AIR-TALK SIMULATOR</span>
        </div>
        <span className="text-[10px] bg-sky-500/20 text-sky-300 font-bold px-2 py-0.5 rounded-full">
          알림 서비스 자동화 (4순위)
        </span>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-1 mb-5" id="sms-tab-buttons">
        {(['receipt', 'confirm', 'reminder'] as const).map((tab) => (
          <button
            key={tab}
            id={`sms-tab-btn-${tab}`}
            onClick={() => setActiveTab(tab)}
            className={`py-1.8 text-[10px] font-black rounded-lg transition-all border cursor-pointer ${
              activeTab === tab 
                ? 'bg-yellow-400 border-yellow-400 text-slate-900' 
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            {tab === 'receipt' ? '예약 접수' : tab === 'confirm' ? '예약 확정' : '방문 전날'}
          </button>
        ))}
      </div>

      {/* Smartphone Message Body */}
      <div className="bg-slate-950 rounded-2xl p-4 border border-slate-850 h-[300px] overflow-y-auto font-sans relative" id="sms-body-view">
        <div className="flex items-center space-x-2 border-b border-slate-850/50 pb-2 mb-3.5">
          <div className="w-6 h-6 rounded bg-yellow-400 text-slate-900 text-[10px] font-black flex items-center justify-center flex-shrink-0">
            A
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-350 block">에어리움 알림톡</span>
            <span className="text-[9px] text-slate-500 block">검증 완료 알림 채널</span>
          </div>
        </div>

        <div className="space-y-3">
          <div className="text-[10px] font-mono text-slate-500 text-center uppercase tracking-widest">{new Date().toDateString()}</div>
          
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3.5 bg-slate-900 rounded-xl border border-slate-800 text-[11px] leading-relaxed select-text space-y-2 whitespace-pre-line text-slate-300"
          >
            <p className="font-bold text-yellow-400 border-b border-slate-850 pb-2 mb-2">
              {notifications[activeTab].subtitle}
            </p>
            <div>{notifications[activeTab].body}</div>
          </motion.div>
        </div>
      </div>

      <p className="text-[10px] text-slate-500 text-center mt-4 leading-relaxed">
        고객 예약 상태(신청 → 확정 → 조립 및 방문) 변동 시<br />
        기입된 번호로 카카오 비즈톡 등이 즉각 자동 전수 전송됩니다.
      </p>
    </div>
  );
}
