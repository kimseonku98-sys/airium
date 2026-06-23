import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { X, Mail, Lock, User, Phone, CheckCircle, ExternalLink, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const { 
    loginWithGoogle, 
    loginWithEmail, 
    registerWithEmail, 
    error, 
    clearError 
  } = useAuth();

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await loginWithEmail(email, password);
      } else {
        await registerWithEmail(email, password, name, phone);
      }
      onClose(); // Close modal upon success
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  // Mock social logins Kakao & Naver to give native look & feel
  const handleMockSocial = (provider: 'kakao' | 'naver') => {
    alert(`${provider === 'kakao' ? '카카오톡' : '네이버'} 간편 인증 로그인 창을 모사합니다. 실제 안심 서비스 배포 환경에서는 해당 위젯이 전방 연동됩니다. 우선은 구글 로그인 버튼을 사용해주시면 실제 파이어베이스 서버 세션 연동이 보장됩니다!`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" id="auth-modal-screen">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="relative bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[90vh]"
      >
        {/* Header banner */}
        <div className="bg-sky-50 px-6 py-5 border-b border-sky-100/50 flex items-center justify-between">
          <div>
            <h3 className="font-display font-black text-slate-800 text-base sm:text-lg flex items-center space-x-1.5">
              <Sparkles className="w-5 h-5 text-sky-500 animate-spin" />
              <span>AIRIUM 안심 회원 채널</span>
            </h3>
            <p className="text-slate-400 text-[10px] sm:text-xs">이메일 또는 간편로그인으로 간편 예약</p>
          </div>
          <button
            id="auth-modal-close"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-450 transition-colors"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Form Body scroll container */}
        <div className="p-6 overflow-y-auto space-y-5" id="auth-form-fields">
          
          {error && (
            <div className="p-3.5 bg-rose-55 rounded-xl border border-rose-100 text-xs font-semibold text-rose-500 bg-rose-50/50 relative">
              <p>{error}</p>
              <button onClick={clearError} className="absolute right-3 top-3 text-[10px] text-rose-400 hover:text-rose-600 font-bold">X</button>
            </div>
          )}

          {/* Social Sign In Block */}
          <div className="space-y-2.5">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block text-center">원클릭 안심 간편인증</span>
            
            <div className="grid grid-cols-1 gap-2">
              {/* Google Social login - REAL API INTEGRATION */}
              <button
                id="btn-google-auth"
                type="button"
                onClick={loginWithGoogle}
                className="w-full py-3 bg-white border border-slate-200 hover:border-slate-350 text-slate-700 font-bold text-xs rounded-xl transition-all shadow-sm flex items-center justify-center space-x-2 cursor-pointer"
              >
                <img src="https://www.gstatic.com/images/branding/product/1x/gsa_64dp.png" className="w-4 h-4" />
                <span>구글 계정으로 시작하기 [즉각 작동]</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                {/* Kakao login */}
                <button
                  id="btn-kakao-auth"
                  type="button"
                  onClick={() => handleMockSocial('kakao')}
                  className="py-3 bg-yellow-400 hover:bg-yellow-500 text-slate-900 font-extrabold text-xs rounded-xl flex items-center justify-center space-x-1.5 cursor-pointer shadow-sm"
                >
                  <span className="font-black">TALK</span>
                  <span>카카오 로그인</span>
                </button>

                {/* Naver login */}
                <button
                  id="btn-naver-auth"
                  type="button"
                  onClick={() => handleMockSocial('naver')}
                  className="py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl flex items-center justify-center space-x-1.5 cursor-pointer shadow-sm"
                >
                  <span className="font-extrabold">N</span>
                  <span>네이버 로그인</span>
                </button>
              </div>
            </div>
          </div>

          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-slate-100"></div>
            <span className="flex-shrink mx-4 text-[9px] text-slate-400 uppercase tracking-wider font-bold">이메일 로그인 채널</span>
            <div className="flex-grow border-t border-slate-100"></div>
          </div>

          {/* Traditional Form auth */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500">고객 성명</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                    <input
                      id="signup-input-name"
                      type="text"
                      placeholder="김도현"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-9 pr-4 py-3 border border-slate-200 focus:border-sky-500 outline-none rounded-xl text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500">휴대폰 번호 (예약 시 대문 자동 사용)</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                    <input
                      id="signup-input-phone"
                      type="tel"
                      placeholder="010-XXXX-XXXX"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-9 pr-4 py-3 border border-slate-200 focus:border-sky-500 outline-none rounded-xl text-xs"
                    />
                  </div>
                </div>
              </>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500">이메일 주소</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  id="auth-input-email"
                  type="email"
                  placeholder="name@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-3 border border-slate-200 focus:border-sky-500 outline-none rounded-xl text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500">비밀번호 {mode === 'signup' && '(6자 이상 작성 필요)'}</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                <input
                  id="auth-input-password"
                  type="password"
                  placeholder="••••••••"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-4 py-3 border border-slate-200 focus:border-sky-500 outline-none rounded-xl text-xs"
                />
              </div>
            </div>

            <button
              id="auth-btn-submit"
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-md mt-2 flex items-center justify-center space-x-2"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>진행 중...</span>
                </>
              ) : (
                <span>{mode === 'login' ? '로그인 하기' : '간편 안심 회원 완료'}</span>
              )}
            </button>
          </form>

        </div>

        {/* Toggle Mode footer */}
        <div className="bg-slate-50 px-6 py-4.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>{mode === 'login' ? '아직 회원이 아니신가요?' : '이미 계정이 있으신가요?'}</span>
          <button
            id="auth-btn-toggle-mode"
            onClick={() => {
              setMode(mode === 'login' ? 'signup' : 'login');
              clearError();
            }}
            className="font-bold text-sky-500 hover:text-sky-600 transition-colors"
          >
            {mode === 'login' ? '안심 지향 가입' : '이메일 로그인'}
          </button>
        </div>

      </motion.div>
    </div>
  );
}
