import React from 'react';
import { motion } from 'motion/react';
import { Calendar, CheckCircle, FlameKindling, Info, Sparkles, Receipt, Wind, ShieldCheck, Snowflake } from 'lucide-react';

interface HeroProps {
  onBookClick: () => void;
  onPricingClick: () => void;
}

export default function Hero({ onBookClick, onPricingClick }: HeroProps) {
  const trustFactors = [
    "가정방문 전문",
    "에어컨 분해 세척",
    "예약 일정 선택 가능",
    "청소 전·후 사진 제공",
    "친환경 세척제 사용"
  ];

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-sky-50 via-sky-50/20 to-white pt-10 pb-16 sm:py-24" id="home-hero">
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-sky-200/40 blur-3xl -z-10" />
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-sky-100/50 blur-3xl -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Headline Text */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left" id="hero-text-container">
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center space-x-1.5 bg-sky-100/80 px-3 py-1.2 rounded-full text-sky-700 text-xs font-bold uppercase tracking-wider"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Breathe Better, Live Better</span>
            </motion.div>

            <motion.h1 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-display font-black text-slate-800 leading-tight tracking-tight"
            >
              에어컨을 켜는 순간,<br />
              <span className="text-sky-500 text-gradient">우리 가족의 공기</span>를<br />
              확인하세요.
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-slate-600 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal"
            >
              에어컨 내부에는 눈에 보이지 않지만 수많은 곰팡이와 세균이 쌓여가고 있습니다. 
              <strong className="text-slate-800"> AIRIUM</strong>은 꼼꼼한 완전 분해 세척을 통해 보이지 않는 오염까지 완벽하게 박멸합니다.
            </motion.p>

            {/* Action buttons */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2"
              id="hero-actions"
            >
              <button
                id="btn-hero-book"
                onClick={onBookClick}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-sky-500 hover:bg-sky-600 text-white font-bold px-8 py-4 rounded-2xl shadow-lg shadow-sky-200 hover:shadow-sky-300 transform hover:-translate-y-0.5 transition-all cursor-pointer text-base"
              >
                <Calendar className="w-5 h-5" />
                <span>지금 즉시 예약하기</span>
              </button>
              
              <button
                id="btn-hero-pricing"
                onClick={onPricingClick}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 hover:border-slate-300 font-bold px-8 py-4 rounded-2xl shadow-sm transform hover:-translate-y-0.5 transition-all cursor-pointer text-base"
              >
                <Receipt className="w-5 h-5 text-slate-400" />
                <span>세척 비용 한눈에 보기</span>
              </button>
            </motion.div>

            {/* Trust factors */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="pt-6 sm:pt-8"
            >
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3.5 text-center lg:text-left">AIRIUM 안심 서비스 보증</p>
              <div className="flex flex-wrap justify-center lg:justify-start gap-x-6 gap-y-3" id="hero-trust-list">
                {trustFactors.map((factor, idx) => (
                  <div key={idx} className="flex items-center space-x-1.5 text-slate-600 text-xs sm:text-sm font-semibold">
                    <CheckCircle className="w-4 h-4 text-sky-500 flex-shrink-0" />
                    <span>{factor}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Visual Presentation Area - Premium Pure CSS Airflow Illustration */}
          <div className="lg:col-span-5 relative" id="hero-image-container">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative mx-auto max-w-sm sm:max-w-md lg:max-w-none"
            >
              {/* Premium Card Display Box */}
              <div className="relative overflow-hidden rounded-3xl bg-slate-900 text-white p-6 border border-slate-800 shadow-2xl min-h-[350px] flex flex-col justify-between">
                
                {/* Micro tech pattern grid overlay */}
                <div className="absolute inset-0 bg-grid-white/[0.02] pointer-events-none" />
                <div className="absolute top-0 right-0 w-36 h-36 bg-sky-500/10 rounded-full filter blur-2xl pointer-events-none" />

                {/* Card Header information */}
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                  <div className="flex items-center space-x-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-mono tracking-widest text-slate-400 font-bold">AIRIUM HYGIENE SMART CARE</span>
                  </div>
                  <span className="text-[10px] bg-sky-500/20 text-sky-300 font-bold px-2 py-0.5 rounded-full">실시간 가동 분석</span>
                </div>

                {/* Styled Modern White Wall Air Conditioner Unit Chassis */}
                <div className="relative my-6 flex flex-col items-center">
                  
                  {/* Air conditioner body */}
                  <div className="relative w-full max-w-[280px] h-[72px] bg-gradient-to-b from-white to-slate-100 rounded-xl shadow-lg border border-slate-200/80 p-2 flex flex-col justify-between z-10">
                    {/* Metal detail line */}
                    <div className="w-full h-[1.5px] bg-slate-300/60 mt-1" />
                    
                    {/* Brand logo & LED panel */}
                    <div className="flex items-center justify-between px-2 pb-1">
                      <span className="text-[9px] font-black font-display text-slate-400 tracking-wider">AIRIUM</span>
                      <div className="flex items-center space-x-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span className="text-[8px] font-mono text-emerald-600 font-extrabold">18°C</span>
                      </div>
                    </div>

                    {/* AC open louver blade at bottom */}
                    <div className="absolute left-3 right-3 bottom-0 h-1.5 bg-slate-200 rounded-t-sm border-t border-slate-300" />
                  </div>

                  {/* Wind / Airflow Waves - Animated using Framer Motion */}
                  <div className="absolute top-[72px] w-full flex flex-col items-center justify-start space-y-1.5 pt-4 z-0 pointer-events-none">
                    
                    {/* Animated Ripple 1 */}
                    <motion.div 
                      animate={{ 
                        opacity: [0, 0.45, 0],
                        y: [0, 25, 35],
                        scaleX: [0.85, 1.05, 1.15]
                      }}
                      transition={{ 
                        duration: 3, 
                        repeat: Infinity,
                        ease: "easeOut"
                      }}
                      className="w-[180px] h-3.5 bg-gradient-to-b from-sky-450/20 to-sky-400/5 rounded-full border-t border-sky-400/20 flex items-center justify-center"
                    >
                      <Wind className="w-3 h-3 text-sky-400/40" />
                    </motion.div>

                    {/* Animated Ripple 2 */}
                    <motion.div 
                      animate={{ 
                        opacity: [0, 0.35, 0],
                        y: [0, 35, 55],
                        scaleX: [0.75, 1.0, 1.1]
                      }}
                      transition={{ 
                        duration: 3.5, 
                        repeat: Infinity,
                        delay: 1.2,
                        ease: "easeOut"
                      }}
                      className="w-[150px] h-3 bg-gradient-to-b from-sky-305/15 to-sky-400/5 rounded-full border-t border-sky-300/15 flex items-center justify-center"
                    >
                      <Snowflake className="w-2.5 h-2.5 text-sky-400/30" />
                    </motion.div>

                  </div>
                </div>

                {/* Spec Indicators & Status (Replace plate checklist) */}
                <div className="grid grid-cols-2 gap-2 text-xs pt-4 border-t border-slate-800/60 z-10" id="ac-specs-panel">
                  <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-850/40 space-y-0.5">
                    <span className="text-[9px] text-slate-500 font-bold block">유해 세균 분해율</span>
                    <span className="text-emerald-400 font-extrabold font-mono text-[11px] flex items-center space-x-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      <span>99.9% 멸균</span>
                    </span>
                  </div>
                  <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-850/40 space-y-0.5">
                    <span className="text-[9px] text-slate-500 font-bold block">유입 미세먼지</span>
                    <span className="text-sky-400 font-extrabold font-mono text-[11px] flex items-center space-x-1">
                      <Wind className="w-3.5 h-3.5 text-sky-400 animate-spin-slow" />
                      <span>0.00% Zero</span>
                    </span>
                  </div>
                </div>

                {/* Static Caption Footer Card */}
                <div className="mt-4 bg-gradient-to-r from-sky-500 to-sky-600 p-3 rounded-2xl border border-sky-400/10 flex items-center space-x-3 shadow-md z-10">
                  <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white flex-shrink-0">
                    <CheckCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[9px] text-white/70 font-semibold tracking-tight uppercase">Air Quality Guaranteed</p>
                    <p className="font-display font-black text-white text-xs sm:text-[13px]">99.8% 안심 밀착 살균 케어 실현</p>
                  </div>
                </div>

              </div>

              {/* Float indicators */}
              <div className="absolute -top-4 -left-4 bg-sky-500 text-white font-bold text-xs px-3.5 py-1.5 rounded-full shadow-lg z-20">
                가정 케어 No.1
              </div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
