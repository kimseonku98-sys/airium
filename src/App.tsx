import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Header from './components/Header';
import Hero from './components/Hero';
import EmpatheticSection from './components/EmpatheticSection';
import BeforeAfter from './components/BeforeAfter';
import ServicesInfo from './components/ServicesInfo';
import Reviews from './components/Reviews';
import BookingForm from './components/BookingForm';
import AdminPanel from './components/AdminPanel';
import LoginModal from './components/LoginModal';
import KakaoConsult from './components/KakaoConsult';
import SmsSimulator from './components/SmsSimulator';
import { Wind, ShieldCheck, Heart, Sparkles, AlertCircle, Calendar, ArrowRight, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

function AppContent() {
  const { currentUser, userProfile } = useAuth();
  
  // Views: 'home', 'booking', 'admin'
  const [view, setView] = useState<'home' | 'booking' | 'admin'>('home');
  const [selectedAcType, setSelectedAcType] = useState<'wall' | 'stand' | 'system' | null>(null);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [successBookingId, setSuccessBookingId] = useState<string | null>(null);

  // Smooth scroll trigger
  const handlePricingScroll = () => {
    const target = document.getElementById('services-details-section');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectServiceAc = (type: 'wall' | 'stand' | 'system') => {
    setSelectedAcType(type);
    setView('booking');
    setSuccessBookingId(null);
  };

  const handleBookingComplete = (bookingId: string) => {
    setSuccessBookingId(bookingId);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased text-slate-700 selection:bg-sky-500 selection:text-white pb-safe">
      <Header 
        onNavigate={(targetView) => {
          setView(targetView);
          // Reset states upon navigation
          setSuccessBookingId(null);
          setSelectedAcType(null);
        }}
        currentView={view}
        onOpenLogin={() => setIsLoginOpen(true)}
      />

      {/* Main core view workspace */}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div
              key="home-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-0"
            >
              <Hero 
                onBookClick={() => {
                  setView('booking');
                  setSuccessBookingId(null);
                }}
                onPricingClick={handlePricingScroll}
              />
              
              <EmpatheticSection />
              
              <BeforeAfter />
              
              <ServicesInfo onSelectType={handleSelectServiceAc} />
              
              <Reviews />

              {/* Call to action conversion section */}
              <section className="bg-gradient-to-r from-sky-500 to-sky-600 text-white py-16 sm:py-20 text-center relative overflow-hidden" id="booking-cta-section">
                <div className="absolute inset-0 bg-grid-white/[0.05] -z-10" />
                <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
                  <span className="text-xs font-bold bg-white/20 text-white px-3 py-1 rounded-full uppercase tracking-wider">Fast Booking</span>
                  <h2 className="text-3xl sm:text-4xl font-display font-black leading-tight">
                    지금 오염까지 밀착 예약하고,<br />
                    상쾌하게 깨지않는 쾌적함을 되찾으세요!
                  </h2>
                  <p className="text-white/80 text-sm sm:text-base max-w-lg mx-auto font-medium">
                    원하는 날짜와 시간대 예약만 터치 완료하면, 1급 배속 매칭 담당 기사가 방문을 확정해 드립니다.
                  </p>
                  <div>
                    <button
                      id="cta-enroll-booking"
                      onClick={() => {
                        setView('booking');
                        setSuccessBookingId(null);
                      }}
                      className="px-8 py-4 bg-white text-sky-650 hover:bg-slate-50 text-sky-600 font-extrabold rounded-2xl shadow-xl shadow-sky-700/20 transform hover:-translate-y-0.5 transition-all inline-flex items-center space-x-2 cursor-pointer text-sm"
                    >
                      <span>1분 만에 수속 예약 시작하기</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </section>
            </motion.div>
          )}

          {view === 'booking' && (
            <motion.div
              key="booking-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16"
              id="booking-workspace"
            >
              {successBookingId ? (
                /* Magnificent booking success overview screen */
                <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8" id="booking-success-screen">
                  
                  {/* Left: success content */}
                  <div className="md:col-span-7 bg-white rounded-3xl border border-slate-100 p-8 text-center space-y-6 shadow-xl flex flex-col justify-center">
                    <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-500 mx-auto">
                      <ShieldCheck className="w-9 h-9 animate-bounce" />
                    </div>
                    
                    <div className="space-y-2">
                      <span className="text-xs font-bold text-sky-600 uppercase tracking-widest block">Booking Complete</span>
                      <h3 className="text-2xl font-display font-black text-slate-800">예약 접수가 완료되었습니다!</h3>
                      <p className="text-xs text-slate-400">
                        에어리움 기사 매칭 시스템에 접수번호가 성공적으로 바인딩되었습니다.
                      </p>
                    </div>

                    <div className="bg-slate-50 p-4.5 rounded-2xl border border-slate-100/80 font-mono space-y-1">
                      <span className="text-[10px] text-slate-400 font-bold block">예약번호</span>
                      <strong className="text-lg text-slate-800 font-extrabold">{successBookingId}</strong>
                    </div>

                    <div className="pt-2">
                      <button
                        id="btn-return-home"
                        onClick={() => {
                          setView('home');
                          setSuccessBookingId(null);
                          setSelectedAcType(null);
                        }}
                        className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 mx-auto cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        <span>홈 화면으로 이동</span>
                      </button>
                    </div>
                  </div>

                  {/* Right: SMS emulator for recommendation #4 */}
                  <div className="md:col-span-5 flex items-center justify-center">
                    <SmsSimulator 
                      lastBookingId={successBookingId}
                      customerName={userProfile?.name}
                      customerPhone={userProfile?.phone}
                      dateTime="내일 예정 시간"
                    />
                  </div>

                </div>
              ) : (
                <div className="space-y-8">
                  <div className="text-center space-y-2">
                    <span className="text-xs font-bold text-sky-600 bg-sky-50 px-3 py-1 rounded-full uppercase tracking-wider">Fast Scheduler</span>
                    <h2 className="text-3xl font-display font-black text-slate-800">에어컨 분해 세척 예약</h2>
                    <p className="text-slate-500 text-xs sm:text-sm max-w-md mx-auto">설치 형태별 알맞은 기종 및 일정 시간대를 입력하시면 간편 등록됩니다.</p>
                  </div>

                  <BookingForm 
                    initialAcType={selectedAcType}
                    onBookingSuccess={handleBookingComplete}
                    onOpenLogin={() => setIsLoginOpen(true)}
                  />
                </div>
              )}
            </motion.div>
          )}

          {view === 'admin' && (
            <motion.div
              key="admin-view"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16"
              id="admin-workspace"
            >
              <AdminPanel />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Floating high-quality widgets */}
      <KakaoConsult />

      <LoginModal 
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
      />

      {/* Footer bar */}
      <footer className="bg-slate-900 text-white/95 border-t border-slate-800 py-12 px-4 sm:px-6 lg:px-8 font-sans">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          <div className="md:col-span-4 space-y-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center text-white font-bold">
                <Wind className="w-5 h-5" />
              </div>
              <span className="font-display font-extrabold text-xl tracking-wider">AIRIUM</span>
            </div>
            <p className="text-xs text-white/60 leading-relaxed">
              에어리움(AIRIUM)은 완전 분해 전문 살균 세척 보급을 통해, 고객의 가정과 매장에 청량하고 건강한 실내 정화 공기 패러다임을 제안합니다.
            </p>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white/50">고객상담 및 수주센터</h4>
            <p className="text-xl font-mono font-black text-sky-400">1544-7935</p>
            <div className="text-[11px] text-white/60 space-y-1">
              <p>평일: 09:00 - 18:00 (토/일요일 톡 채널 자동 접수)</p>
              <p>이메일: cs@airiumclean.co.kr</p>
            </div>
          </div>

          <div className="md:col-span-4 space-y-3 text-xs text-white/50 leading-relaxed md:text-right">
            <p>상호명: (주)에어리움케어  | 대표이사: 김선구</p>
            <p>사업자등록번호: 220-88-99991 | 소설 통신판매업 신고 완료</p>
            <p className="pt-2 text-[10px] text-white/30 font-mono">
              © {new Date().getFullYear()} AIRIUM. All rights reserved. Registered client model.
            </p>
          </div>

        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
