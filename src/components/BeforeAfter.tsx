import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Sparkles, ChevronsLeftRight } from 'lucide-react';

export default function BeforeAfter() {
  const [sliderPosition, setSliderPosition] = useState(50); // 0 to 100 percentage
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Handle touch and mouse moves to determine slider position
  const handleMove = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percentage);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    if (e.touches[0]) {
      handleMove(e.touches[0].clientX);
    }
  };

  return (
    <section className="bg-white py-16 sm:py-24 overflow-hidden" id="before-after-section">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Section Header */}
        <div className="text-center space-y-3 mb-10">
          <span className="text-xs font-bold text-sky-600 bg-sky-50 px-3 py-1 rounded-full uppercase tracking-wider">Before & After</span>
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-800">청소 전후 극적인 변화</h2>
          <p className="text-slate-500 text-sm sm:text-base max-w-lg mx-auto">
            "겉은 깨끗해 보여도 에어컨 내부 깊숙한 곳은 완전히 다릅니다."
          </p>
        </div>

        {/* Interactive Slider Bracket */}
        <div 
          ref={containerRef}
          className="relative aspect-video max-w-2xl mx-auto rounded-3xl overflow-hidden shadow-2xl border border-slate-200 select-none cursor-ew-resize"
          onMouseMove={handleMouseMove}
          onMouseDown={() => setIsDragging(true)}
          onMouseUp={() => setIsDragging(false)}
          onMouseLeave={() => setIsDragging(false)}
          onTouchMove={handleTouchMove}
          onTouchStart={() => setIsDragging(true)}
          onTouchEnd={() => setIsDragging(false)}
          id="before-after-slider-container"
        >
          {/* Before Image (Moldy AC interior blower wheel) */}
          <div className="absolute inset-0 w-full h-full bg-slate-100">
            <img 
              src="https://images.unsplash.com/photo-1542013936693-8848e574047a?q=80&w=800&auto=format&fit=crop" 
              alt="청소 전 오염된 기기 내부"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover filter brightness-75 contrast-125"
            />
            {/* Dark tint simulation for before block */}
            <div className="absolute inset-0 bg-red-900/10" />
            <div className="absolute left-6 top-6 bg-rose-600 text-white font-bold text-xs sm:text-sm px-2.5 py-1 rounded-lg">
              청소 전 [오염 및 세균 곰팡이]
            </div>
          </div>

          {/* After Image (Pristine clean blower wheel) */}
          <div 
            className="absolute inset-y-0 right-0 left-0 h-full overflow-hidden"
            style={{ width: `${100 - sliderPosition}%`, left: `${sliderPosition}%` }}
          >
            <img 
              src="https://images.unsplash.com/photo-1517646287270-a5a9ca602e5c?q=80&w=800&auto=format&fit=crop" 
              alt="청소 후 깨끗한 기기 내부"
              referrerPolicy="no-referrer"
              className="absolute inset-y-0 right-0 w-full h-full object-cover filter saturate-110"
              style={{ width: containerRef.current?.getBoundingClientRect().width || 640, maxWidth: 'none' }}
            />
            {/* Light blue/green boost for after image */}
            <div className="absolute inset-0 bg-sky-200/5" />
            <div className="absolute right-6 top-6 bg-sky-500 text-white font-bold text-xs sm:text-sm px-2.5 py-1 rounded-lg">
              청소 후 [완전 분해 살균 세척 완료]
            </div>
          </div>

          {/* Sweep bar slider line */}
          <div 
            className="absolute inset-y-0 w-1 bg-white shadow-2xl flex items-center justify-center pointer-events-none"
            style={{ left: `${sliderPosition}%` }}
          >
            <div className="w-10 h-10 rounded-full bg-white text-slate-800 shadow-xl border border-slate-200 flex items-center justify-center flex-shrink-0">
              <ChevronsLeftRight className="w-5 h-5 text-sky-500" />
            </div>
          </div>
        </div>

        {/* Caption slider tips */}
        <p className="text-center text-xs font-semibold text-slate-400 mt-5 flex items-center justify-center space-x-1">
          <Sparkles className="w-4 h-4 text-emerald-500 animate-spin" />
          <span>위 슬라이더의 중앙 핸들을 좌우로 드래그하여 청소 전후의 드라마틱한 차이를 육안으로 확인해보세요!</span>
        </p>

        {/* Copy text block */}
        <div className="mt-10 max-w-xl mx-auto space-y-4 text-center">
          <p className="text-lg font-bold text-slate-700 italic">
            "에어컨 분해 시 발견되는 비주얼은 상상 초월입니다.<br />
             정밀 세척은 선택이 아닌 필수입니다."
          </p>
          <div className="flex justify-center space-x-8 text-xs font-semibold text-slate-500">
            <div>
              <span className="block text-xl font-bold text-rose-500">2,500+</span>
              <span>누적 청소 대수</span>
            </div>
            <div className="border-r border-slate-200" />
            <div>
              <span className="block text-xl font-bold text-sky-500">99.2%</span>
              <span>독주 만족도</span>
            </div>
            <div className="border-r border-slate-200" />
            <div>
              <span className="block text-xl font-bold text-emerald-500">100%</span>
              <span>피해보상 가입</span>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
