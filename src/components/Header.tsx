import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Wind, User, LogOut, Menu, X, ShieldAlert, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HeaderProps {
  onNavigate: (view: 'home' | 'booking' | 'admin') => void;
  currentView: 'home' | 'booking' | 'admin';
  onOpenLogin: () => void;
}

export default function Header({ onNavigate, currentView, onOpenLogin }: HeaderProps) {
  const { userProfile, logout, currentUser } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (view: 'home' | 'booking' | 'admin') => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-100 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20" id="header-container">
          {/* Logo */}
          <div 
            className="flex items-center space-x-2 cursor-pointer group"
            id="logo-button"
            onClick={() => handleNav('home')}
          >
            <div className="w-10 h-10 rounded-xl bg-sky-500 flex items-center justify-center text-white shadow-md shadow-sky-200 group-hover:scale-105 transition-all duration-300">
              <Wind className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="font-display text-2xl font-black text-slate-800 tracking-wider">AIRIUM</span>
              <p className="text-[9px] text-sky-600 font-medium tracking-tight -mt-1 hidden sm:block">BREATHE BETTER · LIVE BETTER</p>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-8" id="desktop-navigation">
            <button 
              id="nav-home"
              onClick={() => handleNav('home')}
              className={`text-sm font-semibold tracking-wide transition-all ${
                currentView === 'home' 
                  ? 'text-sky-600 border-b-2 border-sky-500 pb-1' 
                  : 'text-slate-600 hover:text-sky-500'
              }`}
            >
              서비스 소개
            </button>
            <button 
              id="nav-booking"
              onClick={() => handleNav('booking')}
              className={`text-sm font-semibold tracking-wide transition-all ${
                currentView === 'booking' 
                  ? 'text-sky-600 border-b-2 border-sky-500 pb-1' 
                  : 'text-slate-600 hover:text-sky-500'
              }`}
            >
              예약하기
            </button>
            {userProfile?.role === 'admin' && (
              <button 
                id="nav-admin"
                onClick={() => handleNav('admin')}
                className={`flex items-center space-x-1 text-sm font-bold tracking-wide transition-all ${
                  currentView === 'admin' 
                    ? 'text-sky-600 border-b-2 border-sky-500 pb-1' 
                    : 'text-slate-600 hover:text-sky-500'
                }`}
              >
                <ShieldAlert className="w-4 h-4" />
                <span>관리자 모드</span>
              </button>
            )}
          </nav>

          {/* Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {currentUser ? (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
                  <div className="w-6 h-6 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 text-xs font-bold">
                    {userProfile?.name?.charAt(0) || currentUser.displayName?.charAt(0) || 'U'}
                  </div>
                  <span className="text-xs font-semibold text-slate-700">
                    {userProfile?.name || currentUser.displayName || '고객님'}
                    <span className="text-[10px] text-slate-400 ml-1">
                      ({userProfile?.role === 'admin' ? '관리자' : '일반회원'})
                    </span>
                  </span>
                </div>
                <button
                  id="button-logout"
                  onClick={logout}
                  className="p-2 text-slate-400 hover:text-rose-500 rounded-lg transition-colors cursor-pointer"
                  title="로그아웃"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <motion.button
                id="button-login-open"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onOpenLogin}
                className="flex items-center space-x-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer shadow-md transition-all duration-200"
              >
                <User className="w-4 h-4" />
                <span>로그인 / 회원가입</span>
              </motion.button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center space-x-2">
            {currentUser && (
              <div className="w-8 h-8 rounded-full bg-sky-100 flex items-center justify-center text-sky-600 text-xs font-bold border border-sky-200">
                {userProfile?.name?.charAt(0) || 'U'}
              </div>
            )}
            <button
              id="button-mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-600 hover:text-sky-600 focus:outline-none"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            id="mobile-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-slate-100 overflow-hidden shadow-inner"
          >
            <div className="px-4 pt-2 pb-6 space-y-3">
              <button
                id="mob-nav-home"
                onClick={() => handleNav('home')}
                className={`block w-full text-left py-2 text-sm font-semibold ${
                  currentView === 'home' ? 'text-sky-600 font-bold' : 'text-slate-600'
                }`}
              >
                서비스 소개
              </button>
              <button
                id="mob-nav-booking"
                onClick={() => handleNav('booking')}
                className={`block w-full text-left py-2 text-sm font-semibold ${
                  currentView === 'booking' ? 'text-sky-600 font-bold' : 'text-slate-600'
                }`}
              >
                예약하기
              </button>
              {userProfile?.role === 'admin' && (
                <button
                  id="mob-nav-admin"
                  onClick={() => handleNav('admin')}
                  className={`flex items-center space-x-2 w-full text-left py-2 text-sm font-bold text-sky-600`}
                >
                  <ShieldAlert className="w-4 h-4" />
                  <span>관리자 모드</span>
                </button>
              )}
              
              <div className="pt-4 border-t border-slate-100">
                {currentUser ? (
                  <div className="space-y-3">
                    <p className="text-xs font-semibold text-slate-500">
                      반갑습니다, <strong className="text-slate-800">{userProfile?.name || '고객님'}</strong>
                    </p>
                    <button
                      id="mob-button-logout"
                      onClick={() => {
                        logout();
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center justify-center space-x-2 w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-xl text-xs font-bold"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>로그아웃</span>
                    </button>
                  </div>
                ) : (
                  <button
                    id="mob-button-login-open"
                    onClick={() => {
                      onOpenLogin();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center justify-center space-x-2 w-full bg-slate-900 text-white py-2.5 rounded-xl text-xs font-bold"
                  >
                    <User className="w-4 h-4" />
                    <span>로그인 / 회원가입</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
