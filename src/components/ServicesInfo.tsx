import React from 'react';
import { motion } from 'motion/react';
import { Layers, Fan, Snowflake, ChevronRight, Zap } from 'lucide-react';

interface ServicesInfoProps {
  onSelectType: (type: 'wall' | 'stand' | 'system') => void;
}

export default function ServicesInfo({ onSelectType }: ServicesInfoProps) {
  const serviceList = [
    {
      id: 'wall' as const,
      title: "벽걸이 에어컨",
      desc: "룸, 안방, 소형 오피스텔에 특화된 정밀 세척 솔루션",
      price: "80,000원",
      time: "약 1시간 ~ 1시간 30분 소요",
      steps: ["안전 살포 및 부품 완전 분해", "고압 친환경 워싱 케어", "고온 스팀 살균 및 완전 건조", "정밀 작동 테스트 및 조립"],
      icon: Snowflake,
      badge: "가장 인기"
    },
    {
      id: 'stand' as const,
      title: "스탠드 에어컨",
      desc: "거실용 슬림형, 사각 일반형 패밀리 스탠드 에어컨 밀착 관리",
      price: "120,000원",
      time: "약 1시간 30분 ~ 2시간 소요",
      steps: ["전면 커버 및 송풍팬 전원 분해", "열교환기 냉각핀 집중 고압 분사", "중앙 송풍구 미세 곰팡이 제거", "완전 조립 후 가동 안정성 확인"],
      icon: Fan,
      badge: "거실 청결 필수"
    },
    {
      id: 'system' as const,
      title: "시스템 에어컨(천장형)",
      desc: "공간을 절약하는 1way / 2way / 4way 다채널 가전 기기 맞춤 케어",
      price: "150,000원 ~",
      time: "약 1시간 30분 ~ 2시간 30분 소요",
      steps: ["천장 패널 및 드레인 판넬 전면 하강", "프론트 판넬 고압 세척", "전용 클리닝 백 설치 후 본체 세척", "약재 처리 후 송풍 원복 처리 및 조립"],
      icon: Layers,
      badge: "가정 시스템 에어컨 전담"
    }
  ];

  return (
    <section className="bg-slate-50 py-16 sm:py-24" id="services-details-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center space-y-3 mb-16">
          <span className="text-xs font-bold text-sky-600 bg-sky-50 px-3 py-1 rounded-full uppercase tracking-wider">Our Services</span>
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-800">AIRIUM 맞춤형 서비스 소개</h2>
          <p className="text-slate-500 text-sm sm:text-base max-w-xl mx-auto">
            에어컨 기기별 구조적 특성을 완전하게 파악한 마스터 엔지니어가 직접 정석대로 케어합니다.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8" id="services-card-grid">
          {serviceList.map((service, idx) => {
            const IconComponent = service.icon;
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: idx * 0.1 }}
                className="bg-white rounded-3xl border border-slate-100 hover:border-sky-200 p-6 flex flex-col justify-between shadow-sm hover:shadow-xl transition-all relative group"
                id={`service-card-${service.id}`}
              >
                {service.badge && (
                  <span className="absolute top-4 right-4 bg-sky-100 text-sky-700 text-[10px] font-extrabold px-2.5 py-1 rounded-full">
                    {service.badge}
                  </span>
                )}

                <div>
                  {/* Icon wrap */}
                  <div className="w-12 h-12 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-500 mb-6 group-hover:scale-110 transition-transform">
                    <IconComponent className="w-6 h-6" />
                  </div>

                  <h3 className="text-xl font-bold text-slate-800 mb-2">{service.title}</h3>
                  <p className="text-slate-500 text-xs sm:text-sm leading-relaxed mb-4">{service.desc}</p>
                  
                  {/* Price */}
                  <div className="border-b border-dashed border-slate-100 pb-4 mb-4 flex items-baseline space-x-1.5">
                    <span className="text-xs text-slate-400 font-semibold">세척비용</span>
                    <span className="text-2xl font-black text-sky-600">{service.price}</span>
                  </div>

                  {/* Cleaning steps */}
                  <div className="space-y-3 mb-6">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">세척 프로세스 단계</p>
                    {service.steps.map((step, sIdx) => (
                      <div key={sIdx} className="flex items-center space-x-2 text-slate-600 text-xs font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-sky-400 flex-shrink-0" />
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-50">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold">
                    <span>소요 시간</span>
                    <span>{service.time}</span>
                  </div>

                  <button
                    id={`btn-select-ac-${service.id}`}
                    onClick={() => onSelectType(service.id)}
                    className="w-full py-3 bg-slate-900 group-hover:bg-sky-500 text-white font-bold rounded-xl text-xs hover:-translate-y-0.5 transition-all flex items-center justify-center space-x-1 cursor-pointer"
                  >
                    <span>{service.title} 세척 예약</span>
                    <ChevronRight className="w-4 h-4 ml-0.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
        
        {/* why airium block */}
        <div className="mt-16 bg-white rounded-3xl border border-slate-100 p-8 sm:p-12 shadow-sm" id="why-airium-block">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-4 space-y-4 text-center lg:text-left">
              <span className="text-xs font-bold text-emerald-500 bg-emerald-50 px-3.2 py-1 rounded-full uppercase tracking-wider">Core Values</span>
              <h3 className="text-2xl sm:text-3xl font-display font-black text-slate-800">왜 AIRIUM인가?</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                보이지 않는 오염까지 완제품처럼 정갈하게 돌보는 것, 이것이 에어리움의 기본입니다.
              </p>
            </div>
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-6" id="why-principles-grid">
              
              <div className="p-5 bg-slate-50 rounded-2xl flex items-start space-x-4">
                <span className="text-2xl font-black text-sky-200">01</span>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm sm:text-base">정해진 절차대로 분해</h4>
                  <p className="text-xs text-slate-500 mt-1 sm:mt-1.5 leading-relaxed">대충 약품을 겉에만 뿌려 오염을 감추지 않습니다. 완전하게 분해한 후에 정갈하게 고압 세척합니다.</p>
                </div>
              </div>

              <div className="p-5 bg-slate-50 rounded-2xl flex items-start space-x-4">
                <span className="text-2xl font-black text-sky-200">02</span>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm sm:text-base">청소 전·후 완벽 공유</h4>
                  <p className="text-xs text-slate-500 mt-1 sm:mt-1.5 leading-relaxed">안심하고 확인하실 수 있도록 청소 이전과 이후의 내부 위생 상태를 현명한 비교 사진으로 공유드립니다.</p>
                </div>
              </div>

              <div className="p-5 bg-slate-50 rounded-2xl flex items-start space-x-4">
                <span className="text-2xl font-black text-sky-200">03</span>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm sm:text-base">예약 시간 엄격 준수</h4>
                  <p className="text-xs text-slate-500 mt-1 sm:mt-1.5 leading-relaxed">바쁜 고객님의 소중한 스케줄을 위해 정해진 약속 분 단위를 칼같이 엄격하며 정확하게 맞춰 가정 방문합니다.</p>
                </div>
              </div>

              <div className="p-5 bg-slate-50 rounded-2xl flex items-start space-x-4">
                <span className="text-2xl font-black text-sky-200">04</span>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm sm:text-base">깔끔한 마무리 마감</h4>
                  <p className="text-xs text-slate-500 mt-1 sm:mt-1.5 leading-relaxed">세척 과정에서 발생한 주변 이물이나 뒷정리를 화장실 배수구까지 쾌적하고 티끌 없이 원상 마감해드립니다.</p>
                </div>
              </div>

            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
