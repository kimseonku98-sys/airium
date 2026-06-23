import React, { useState } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, Eye, ShieldAlert, BadgeInfo } from 'lucide-react';

export default function EmpatheticSection() {
  const [selectedSymptom, setSelectedSymptom] = useState<number | null>(null);

  const symptoms = [
    {
      title: "에어컨 가동 시 시큼하고 퀴퀴한 곰팡이 냄새가 날 때",
      description: "내부의 열교환기(냉각핀)와 스펀지 부위에 축축한 습기로 가득 차 발생한 곰팡이가 송풍 시 그대로 토출되고 있다는 적신호입니다.",
      risk: "최상급 위험 (호흡기 유해세열 토출)"
    },
    {
      title: "송풍 날개 주위나 내부에 검진 미세 먼지와 검은 곰팡이가 보일 때",
      description: "에어컨 송풍 팬과 바디 웰 주변에 먼지가 단단하게 고착되고 곰팡이 포자가 응집되어 가동 시 미세 알갱이가 함께 날리는 심각한 단계입니다.",
      risk: "영업/가정 안심 점검 시급"
    },
    {
      title: "온도를 최대로 낮춰도 찬바람이 무척 약하고 시원하지 않을 때",
      description: "열교환기와 미세 필터 구멍이 유기 슬러지와 미세먼지로 꽉 막혀 있으면 열전달이 차단되어 바람 능력이 격감하고 컴프레서 과부하로 인한 전기요금 상승의 직접적 원인이 됩니다.",
      risk: "풍량 및 냉방효율 급락"
    },
    {
      title: "에어컨 본체 아래방향이나 틈새로 기기 물샘(누수)이 보일 때",
      description: "응축수가 고여 흘러나가는 물받이판(드레인 팬)과 퇴수 전용 드레인 호스가 찐득한 오염 슬러지 및 먼지로 폐쇄되어 물배출을 차단해 거꾸로 물이 역류해 발생하는 긴급 현상입니다.",
      risk: "실외 기물 2차 모터 누전 위험"
    },
    {
      title: "가동 작동 중 덜덜 덜컹거리는 부자연스러운 이음 및 소음이 들릴 때",
      description: "고속 회전하는 송풍팬에 오랜 미세먼지와 곰팡이가 편향 고착되면 회전 날개 축의 무게 밸런스가 한 방향으로 깨져 덜덜거리는 심각한 모터 진동음이나 이상 기계 소리가 발생합니다.",
      risk: "기기 결함 및 수명 단축"
    },
    {
      title: "에어컨을 작동시키면 비염, 잔기침, 눈 따가움 등 알레르기가 시작될 때",
      description: "에어컨 내부 가습 필드에서 번식한 트리코스포론, 레지오넬라 등의 병원성 무형 세균들이 실내 공기를 가득 퍼뜨려 체내 면역 기관에 전수 진입하여 호흡기 손상을 동반합니다.",
      risk: "가족 면역 기관 적신호"
    }
  ];

  return (
    <section className="bg-slate-50 py-16 sm:py-24" id="empathy-symptoms">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="text-center space-y-3 mb-12">
          <span className="text-xs font-bold text-rose-500 bg-rose-50 px-3.2 py-1 rounded-full uppercase tracking-wider">Symptom Check</span>
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-800">이런 증상이 있으신가요?</h2>
          <p className="text-slate-500 text-sm sm:text-base max-w-lg mx-auto">
            매일 마시는 가정의 실내 무형 공기, 한 번이라도 제대로 체감해보셨나요?
          </p>
        </div>

        {/* Symptoms selection list */}
        <div className="space-y-4" id="symptoms-list">
          {symptoms.map((sym, idx) => (
            <motion.div
              key={idx}
              id={`symptom-card-${idx}`}
              whileHover={{ scale: 1.01 }}
              onClick={() => setSelectedSymptom(selectedSymptom === idx ? null : idx)}
              className={`p-5 rounded-2xl border transition-all cursor-pointer ${
                selectedSymptom === idx 
                  ? 'bg-white border-rose-300 shadow-lg shadow-rose-50/50' 
                  : 'bg-white border-slate-100 hover:border-slate-300 shadow-sm'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3.5">
                  <span className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm ${
                    selectedSymptom === idx 
                      ? 'bg-rose-500 text-white' 
                      : 'bg-slate-100 text-slate-600'
                  }`}>
                    0{idx + 1}
                  </span>
                  <span className={`text-sm sm:text-base font-bold ${
                    selectedSymptom === idx ? 'text-slate-900' : 'text-slate-700'
                  }`}>
                    {sym.title}
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`hidden sm:inline-block text-xs font-semibold px-2 py-0.5 rounded ${
                    selectedSymptom === idx ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-400'
                  }`}>
                    {sym.risk}
                  </span>
                  <span className="text-slate-400 text-xs">
                    {selectedSymptom === idx ? '닫기' : '원인 보기'}
                  </span>
                </div>
              </div>

              {/* Symptom detail reveal */}
              {selectedSymptom === idx && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-4 pt-4 border-t border-rose-100 text-slate-600 text-sm leading-relaxed"
                >
                  <p>{sym.description}</p>
                  <div className="mt-2.5 flex items-center space-x-2 bg-rose-50/50 p-2.5 rounded-lg border border-rose-100 max-w-sm">
                    <AlertCircle className="w-4 h-4 text-rose-500 flex-shrink-0" />
                    <span className="text-xs font-bold text-rose-700">관리 소홀 시 교체 및 수리 연계 비용이 누증됩니다.</span>
                  </div>
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Highlight footer */}
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-8 text-center p-6 bg-rose-50 border border-rose-100 rounded-3xl"
          id="empathy-warning-card"
        >
          <div className="flex items-center justify-center space-x-2 text-rose-600 font-bold text-sm sm:text-base">
            <ShieldAlert className="w-5 h-5 flex-shrink-0 animate-bounce" />
            <span>단 하나라도 해당된다면 내부 영구 오염물 분점검이 긴급합니다!</span>
          </div>
          <p className="text-slate-500 text-xs mt-1 leading-relaxed">
            필터 청소만으로는 내부 밀폐 필드의 온전한 번식과 포자를 막지 못합니다. 전문 분해 세척이 유일무이한 답입니다.
          </p>
        </motion.div>

      </div>
    </section>
  );
}
