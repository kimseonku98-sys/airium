import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { collection, query, where, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import { Booking, BookingStatus } from '../types';
import { Calendar as CalendarIcon, User, Phone, MapPin, ListPlus, CreditCard, Sparkles, Check, CheckSquare, TriangleAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface BookingFormProps {
  initialAcType?: 'wall' | 'stand' | 'system' | null;
  onBookingSuccess: (bookingId: string) => void;
  onOpenLogin: () => void;
}

export default function BookingForm({ initialAcType, onBookingSuccess, onOpenLogin }: BookingFormProps) {
  const { currentUser, userProfile } = useAuth();

  // Booking states
  const [step, setStep] = useState(1);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [acType, setAcType] = useState<'wall' | 'stand' | 'system'>('wall');
  const [quantity, setQuantity] = useState(1);
  
  // Date and slots tracking
  const [selectedDate, setSelectedDate] = useState<string>(''); // YYYY-MM-DD
  const [selectedTime, setSelectedTime] = useState<string>(''); // HH:MM
  const [reservedHours, setReservedHours] = useState<string[]>([]); // Slots already booked on selectedDate
  const [requirements, setRequirements] = useState<string[]>([]);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [note, setNote] = useState('');
  
  // Custom mock payments (No-Show prevention deposit)
  const [paymentOption, setPaymentOption] = useState<'kakaopay' | 'tosspay' | 'card'>('kakaopay');
  const [isPaying, setIsPaying] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);

  // Calendar states
  const today = new Date();
  const [currMonth, setCurrMonth] = useState(today.getMonth());
  const [currYear, setCurrYear] = useState(today.getFullYear());

  // Base prices
  const PRICES = {
    wall: 80000,
    stand: 120000,
    system: 150000
  };

  const depositRate = 10000; // Fixed deposit per quantity to prevent no-shows

  const availableHours = [
    "09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00", "17:00"
  ];

  // Pre-populate user profile data
  useEffect(() => {
    if (userProfile) {
      setCustomerName(userProfile.name);
      setCustomerPhone(userProfile.phone);
    }
  }, [userProfile]);

  useEffect(() => {
    if (initialAcType) {
      setAcType(initialAcType);
    }
  }, [initialAcType]);

  // Load booked slots on selectedDate to prevent duplicates (중복 예약 불가)
  useEffect(() => {
    if (!selectedDate) return;

    const fetchBookedSlots = async () => {
      try {
        const bookingsCol = collection(db, 'bookings');
        const q = query(
          bookingsCol, 
          where('date', '==', selectedDate),
          where('status', 'in', ['pending', 'confirmed', 'completed'])
        );
        const querySnapshot = await getDocs(q);
        
        const booked: string[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          if (data.time) {
            booked.push(data.time);
          }
        });
        setReservedHours(booked);
      } catch (err) {
        console.error("Error checking duplicate slots:", err);
      }
    };

    fetchBookedSlots();
  }, [selectedDate]);

  // Handle requirement tags toggles
  const handleToggleRequirement = (val: string) => {
    if (requirements.includes(val)) {
      setRequirements(requirements.filter(r => r !== val));
    } else {
      setRequirements([...requirements, val]);
    }
  };

  const handleToggleSymptom = (val: string) => {
    if (selectedSymptoms.includes(val)) {
      setSelectedSymptoms(selectedSymptoms.filter(s => s !== val));
    } else {
      setSelectedSymptoms([...selectedSymptoms, val]);
    }
  };

  // Generate modern custom month grid for calendar
  const getDaysInMonth = (month: number, year: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (month: number, year: number) => {
    return new Date(year, month, 1).getDay();
  };

  const totalDays = getDaysInMonth(currMonth, currYear);
  const firstDayIndex = getFirstDayOfMonth(currMonth, currYear);

  const daysArray: (number | null)[] = [];
  for (let i = 0; i < firstDayIndex; i++) {
    daysArray.push(null);
  }
  for (let i = 1; i <= totalDays; i++) {
    daysArray.push(i);
  }

  const navigateMonth = (direction: 'next' | 'prev') => {
    if (direction === 'next') {
      if (currMonth === 11) {
        setCurrMonth(0);
        setCurrYear(currYear + 1);
      } else {
        setCurrMonth(currMonth + 1);
      }
    } else {
      const isPastMonth = currYear === today.getFullYear() && currMonth <= today.getMonth();
      if (isPastMonth) return; // Prevent going to past months

      if (currMonth === 0) {
        setCurrMonth(11);
        setCurrYear(currYear - 1);
      } else {
        setCurrMonth(currMonth - 1);
      }
    }
  };

  // Standardize selected date ISO format
  const handleSelectDay = (day: number) => {
    const formattedMonth = String(currMonth + 1).padStart(2, '0');
    const formattedDay = String(day).padStart(2, '0');
    const clickedDate = `${currYear}-${formattedMonth}-${formattedDay}`;

    // Block past dates
    const parsedClicked = new Date(currYear, currMonth, day);
    const parsedToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (parsedClicked < parsedToday) return;

    setSelectedDate(clickedDate);
    setSelectedTime(''); // reset time
  };

  // Submit Booking logic
  const handleFinalSubmit = async () => {
    if (!currentUser) return;
    setIsPaying(true);
    setPayError(null);

    try {
      // 1. Simulate the recommended Feature #2 deposit payment delay for immersive experience
      await new Promise(resolve => setTimeout(resolve, 1500));

      const formattedDateSecret = selectedDate.replace(/-/g, '');
      const bookingsColRef = collection(db, 'bookings');
      
      // Compute the count on selectedDate to generate perfect "AIR-YYYYMMDD-XXX" index
      const dayBookingsQuery = query(bookingsColRef, where('date', '==', selectedDate));
      const snapshot = await getDocs(dayBookingsQuery);
      const index = snapshot.size + 1;
      const parsedIndex = String(index).padStart(3, '0');
      const uniqueId = `AIR-${formattedDateSecret}-${parsedIndex}`;

      const finalReqString = [
        ...requirements,
        ...(note.trim() ? [note.trim()] : [])
      ].join(', ');

      const bookingRecord: Omit<Booking, 'createdAt'> & { createdAt: any } = {
        bookingId: uniqueId,
        userId: currentUser.uid,
        customerName,
        customerPhone,
        address,
        acType,
        quantity,
        date: selectedDate,
        time: selectedTime,
        status: 'pending', // Initially pending visit confirmation
        amountPaid: quantity * depositRate, // Deposit amount stored
        requirements: finalReqString,
        symptoms: selectedSymptoms,
        beforePhotos: [],
        afterPhotos: [],
        createdAt: serverTimestamp()
      };

      try {
        await addDoc(bookingsColRef, bookingRecord);
        setIsPaying(false);
        onBookingSuccess(uniqueId);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'bookings');
      }
    } catch (err: any) {
      console.error(err);
      setPayError("예약 처리 중 통신 오류가 발생했습니다. 다시 시도해 주세요.");
      setIsPaying(false);
    }
  };

  // Validation checks for steps
  const isStep1Valid = customerName.trim().length >= 2 && customerPhone.trim().length >= 9 && address.trim().length >= 5;
  const isStep2Valid = quantity >= 1;
  const isStep3Valid = !!selectedDate && !!selectedTime;

  if (!currentUser) {
    return (
      <div className="bg-white rounded-3xl border border-slate-100 p-8 text-center space-y-6 max-w-xl mx-auto shadow-xl" id="booking-login-gate">
        <div className="w-16 h-16 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-500 mx-auto">
          <CalendarIcon className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-display font-bold text-slate-800">에어컨 분해 세척 예약</h3>
          <p className="text-slate-500 text-sm leading-relaxed">
            안심 예약 및 실시간 현황 관리를 위해 회근가입 및 로그인이 필요합니다. 단 5초면 복잡한 절차 없이 간편하게 시작하실 수 있습니다.
          </p>
        </div>
        <div>
          <button
            id="gate-btn-login"
            onClick={onOpenLogin}
            className="w-full sm:w-auto px-8 py-3.5 bg-sky-550 hover:bg-sky-600 text-white font-bold rounded-2xl transform transition shadow-lg shadow-sky-100 flex items-center justify-center space-x-2 mx-auto cursor-pointer bg-sky-500"
          >
            <span>로그인 / 간편 회원가입하고 예약하기</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden max-w-3xl mx-auto" id="booking-wizard">
      
      {/* Wizard Header Progress Bar */}
      <div className="bg-slate-50 px-6 py-4.5 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h3 className="font-display font-extrabold text-slate-800 text-base sm:text-lg flex items-center space-x-2">
            <span className="w-8 h-8 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center text-xs">
              0{step}
            </span>
            <span>
              {step === 1 && "고객의 정보 입력"}
              {step === 2 && "에어컨 세척 장비 선택"}
              {step === 3 && "방문 스케줄 날짜 및 시간 확정"}
              {step === 4 && "최종 확인 및 노쇼방지 예약금"}
            </span>
          </h3>
        </div>
        <div className="flex items-center space-x-1">
          {[1, 2, 3, 4].map((num) => (
            <div 
              key={num} 
              className={`h-1.5 rounded-full transition-all duration-300 ${
                step >= num ? 'w-6 bg-sky-500' : 'w-2 bg-slate-200'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Render Steps */}
      <div className="p-6 sm:p-8 min-h-[380px]">
        {step === 1 && (
          <motion.div 
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
            id="step-1-content"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1">
                  <User className="w-3.5 h-3.5 text-sky-500" />
                  <span>예약 고객 성명</span>
                </label>
                <input 
                  id="input-booking-name"
                  type="text"
                  placeholder="실명을 입력해 주세요"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-sky-500 outline-none text-sm transition-colors"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1">
                  <Phone className="w-3.5 h-3.5 text-sky-500" />
                  <span>연락처 (휴대폰)</span>
                </label>
                <input 
                  id="input-booking-phone"
                  type="tel"
                  placeholder="예) 010-1234-5678"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-sky-500 outline-none text-sm transition-colors"
                />
              </div>

            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1">
                <MapPin className="w-3.5 h-3.5 text-sky-500" />
                <span>방문 주소지</span>
              </label>
              <input 
                id="input-booking-address"
                type="text"
                placeholder="에어컨이 설치된 도로명/지번 상세 주소를 명확히 작성해 주세요"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-sky-500 outline-none text-sm transition-colors"
              />
              <p className="text-[11px] text-slate-400">주차 공간 부재 시 인근 민영 주차비를 청구드릴 수 있습니다.</p>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div 
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
            id="step-2-content"
          >
            {/* Aircon product cards selection */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1 mb-2">
                <ListPlus className="w-3.5 h-3.5 text-sky-500" />
                <span>체적 에어컨 기종 선택</span>
              </label>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4" id="ac-type-options">
                
                <div 
                  id="option-ac-wall"
                  onClick={() => setAcType('wall')}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    acType === 'wall' 
                      ? 'border-sky-500 bg-sky-50/30' 
                      : 'border-slate-100 hover:border-slate-200 bg-white'
                  }`}
                >
                  <p className="font-bold text-slate-800 text-sm">벽걸이 에어컨</p>
                  <span className="text-xs text-sky-600 font-bold block mt-1.5">80,000원 <span className="text-slate-400 font-normal">/ 대당</span></span>
                </div>

                <div 
                  id="option-ac-stand"
                  onClick={() => setAcType('stand')}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    acType === 'stand' 
                      ? 'border-sky-500 bg-sky-50/30' 
                      : 'border-slate-100 hover:border-slate-200 bg-white'
                  }`}
                >
                  <p className="font-bold text-slate-800 text-sm">스탠드 에어컨</p>
                  <span className="text-xs text-sky-600 font-bold block mt-1.5">120,000원 <span className="text-slate-400 font-normal">/ 대당</span></span>
                </div>

                <div 
                  id="option-ac-system"
                  onClick={() => setAcType('system')}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                    acType === 'system' 
                      ? 'border-sky-500 bg-sky-50/30' 
                      : 'border-slate-100 hover:border-slate-200 bg-white'
                  }`}
                >
                  <p className="font-bold text-slate-800 text-sm">시스템 에어컨</p>
                  <span className="text-xs text-sky-600 font-bold block mt-1.5">150,000원 <span className="text-slate-400 font-normal">/ 대당</span></span>
                </div>

              </div>
            </div>

            {/* Quantity select */}
            <div className="space-y-2" id="quantity-stepper">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">세척 수량 설정</label>
              <div className="flex items-center space-x-4">
                <button
                  id="btn-qty-minus"
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 rounded-xl bg-slate-105 hover:bg-slate-200 text-slate-800 font-bold text-lg flex items-center justify-center border border-slate-250 cursor-pointer bg-slate-100"
                >
                  -
                </button>
                <span className="text-lg font-black text-slate-800 min-w-8 text-center">{quantity} 대</span>
                <button
                  id="btn-qty-plus"
                  type="button"
                  onClick={() => setQuantity(Math.min(20, quantity + 1))}
                  className="w-10 h-10 rounded-xl bg-slate-105 hover:bg-slate-200 text-slate-800 font-bold text-lg flex items-center justify-center border border-slate-250 cursor-pointer bg-slate-100"
                >
                  +
                </button>
              </div>
            </div>

            {/* Price estimate summary */}
            <div className="bg-sky-50/40 p-4.5 rounded-2xl border border-sky-100 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>선택 서비스</span>
                <span>{acType === 'wall' ? '벽걸이' : acType === 'stand' ? '스탠드' : '시스템'} 에어컨 × {quantity}대</span>
              </div>
              <div className="flex items-center justify-between font-bold text-slate-850">
                <span className="text-sm">예상 총 서비스 계약액</span>
                <span className="text-lg text-slate-800">{(PRICES[acType] * quantity).toLocaleString()} 원</span>
              </div>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div 
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-8"
            id="step-3-content"
          >
            {/* Custom Interactive React Calendar */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">방문 예약 일정 (달력)</span>
                <div className="flex items-center space-x-1">
                  <button 
                    id="btn-month-prev"
                    type="button"
                    onClick={() => navigateMonth('prev')}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 disabled:opacity-30"
                    disabled={currYear === today.getFullYear() && currMonth <= today.getMonth()}
                  >
                    &lt;
                  </button>
                  <span className="text-xs font-bold text-slate-700 min-w-16 text-center">
                    {currYear}년 {currMonth + 1}월
                  </span>
                  <button 
                    id="btn-month-next"
                    type="button"
                    onClick={() => navigateMonth('next')}
                    className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600"
                  >
                    &gt;
                  </button>
                </div>
              </div>

              <div className="border border-slate-100 rounded-2xl p-3 bg-slate-50/50">
                <div className="grid grid-cols-7 gap-1 text-center mb-1">
                  {['일', '월', '화', '수', '목', '금', '토'].map((d, index) => (
                    <span key={index} className="text-[10px] font-bold text-slate-400 py-1">{d}</span>
                  ))}
                </div>
                
                <div className="grid grid-cols-7 gap-1 text-center" id="calendar-days-grid">
                  {daysArray.map((day, dIdx) => {
                    if (day === null) {
                      return <div key={`empty-${dIdx}`} />;
                    }

                    // Compute if active
                    const dateStr = `${currYear}-${String(currMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const isSelected = selectedDate === dateStr;
                    
                    // Determine if past date
                    const parsedClicked = new Date(currYear, currMonth, day);
                    const parsedToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
                    const isPast = parsedClicked < parsedToday;

                    return (
                      <button
                        key={`day-${day}`}
                        id={`cal-day-${day}`}
                        type="button"
                        disabled={isPast}
                        onClick={() => handleSelectDay(day)}
                        className={`py-2 text-xs font-bold rounded-lg transition-all ${
                          isSelected 
                            ? 'bg-sky-500 text-white shadow-md shadow-sky-100 scale-105' 
                            : isPast 
                              ? 'text-slate-300 cursor-not-allowed' 
                              : 'text-slate-700 hover:bg-sky-50 hover:text-sky-600'
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Time Slot hourly select (중복 예약 불가) */}
            <div className="space-y-4">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">방문 시간 슬롯 선택</span>
              
              {selectedDate ? (
                <div className="space-y-3">
                  <p className="text-xs text-slate-500">
                    선택한 날짜: <strong className="text-sky-600 font-bold">{selectedDate}</strong>
                  </p>
                  
                  <div className="grid grid-cols-2 gap-2.5" id="time-slots-grid">
                    {availableHours.map((hour) => {
                      const isBooked = reservedHours.includes(hour);
                      const isSelected = selectedTime === hour;
                      
                      return (
                        <button
                          key={hour}
                          id={`time-slot-${hour.replace(':', '')}`}
                          type="button"
                          disabled={isBooked}
                          onClick={() => setSelectedTime(hour)}
                          className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-between ${
                            isSelected 
                              ? 'bg-slate-900 text-white border-slate-900 shadow-md' 
                              : isBooked 
                                ? 'bg-slate-100 text-slate-300 border-slate-100 cursor-not-allowed' 
                                : 'bg-white text-slate-700 border-slate-200 hover:border-sky-400 hover:text-sky-500'
                          }`}
                        >
                          <span>{hour}</span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded uppercase">
                            {isBooked ? '예약 완료' : isSelected ? '선택됨' : '가능'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2">시간 변경 혹은 예약 수정은 전화 또는 카톡 채널로 상시 연계됩니다.</p>
                </div>
              ) : (
                <div className="h-44 border border-dashed border-slate-200 rounded-2xl flex items-center justify-center p-4 text-center">
                  <p className="text-slate-450 text-xs leading-relaxed text-slate-400">
                    왼쪽 달력에서 스케줄 가능한<br />
                    방문 날짜를 먼저 터치 선택해 주세요.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div 
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
            id="step-4-content"
          >
            {/* Special considerations checkboxes */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">방문 시 협조/요청사항 태그</label>
              <div className="flex flex-wrap gap-2" id="requirements-tags">
                {[
                  "주차 가능", 
                  "반려동물 있음", 
                  "실외기 집중 점검 요청", 
                  "비대면 청소 희망"
                ].map((tag) => {
                  const isChecked = requirements.includes(tag);
                  return (
                    <button
                      key={tag}
                      id={`req-tag-${tag.replace(/\s+/g, '')}`}
                      type="button"
                      onClick={() => handleToggleRequirement(tag)}
                      className={`px-3 py-1.8 text-xs font-bold rounded-full border transition-all flex items-center space-x-1.5 cursor-pointer ${
                        isChecked 
                          ? 'bg-sky-500 text-white border-sky-500' 
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-350'
                      }`}
                    >
                      <CheckSquare className="w-3.5 h-3.5" />
                      <span>{tag}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 자가 상태 체크리스트 (에어컨 오염/고장 증상 수집) */}
            <div className="space-y-3 bg-slate-50/50 p-4.5 rounded-2xl border border-slate-100">
              <label className="text-xs font-bold text-slate-550 uppercase tracking-wider flex items-center space-x-1.5 text-slate-600">
                <CheckSquare className="w-4 h-4 text-sky-500" />
                <span>방문 전 자가 증상 체크리스트 (복수 선택 가능)</span>
              </label>
              <p className="text-[11px] text-slate-450 leading-relaxed text-slate-400">
                현재 에어컨에서 겪고 계신 불편한 증상들을 체크해 주세요. 엔지니어님이 미리 오염 상태 및 장비를 꼼꼼히 파악하는 데 활용합니다.
              </p>
              
              <div className="grid grid-cols-1 gap-2 mt-2" id="symptoms-checklist">
                {[
                  "에어컨 가동 시 시큼하고 퀴퀴한 곰팡이 냄새가 날 때",
                  "송풍 날개 주위나 내부에 검진 미세 먼지와 검은 곰팡이가 보일 때",
                  "온도를 최대로 낮춰도 찬바람이 무척 약하고 시원하지 않을 때",
                  "에어컨 본체 아래방향이나 틈새로 기기 물샘(누수)이 보일 때",
                  "가동 작동 중 덜덜 덜컹거리는 부자연스러운 이음 및 소음이 들릴 때",
                  "에어컨 작동 시키면 비염, 잔기침, 눈 따가움 등 알레르기가 시작될 때"
                ].map((symptom, idx) => {
                  const isChecked = selectedSymptoms.includes(symptom);
                  return (
                    <button
                      key={idx}
                      id={`symptom-check-${idx}`}
                      type="button"
                      onClick={() => handleToggleSymptom(symptom)}
                      className={`w-full text-left p-3 rounded-xl border text-xs font-medium transition-all flex items-start space-x-2.5 cursor-pointer ${
                        isChecked 
                          ? 'bg-sky-50/40 text-slate-800 border-sky-400/60 shadow-xs' 
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                      }`}
                    >
                      <div className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-colors ${
                        isChecked ? 'bg-sky-500 border-sky-500 text-white' : 'border-slate-350 bg-white'
                      }`}>
                        {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span className="leading-tight text-[11px]">{symptom}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Notes text entry */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">기타 세부 건의 사항</label>
              <input 
                id="input-booking-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="예) 비밀번호 경비실 보관, 사다리 지참 필수 등"
                className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:border-sky-500 outline-none"
              />
            </div>

            {/* Recommended Feature #2: No-Show Prevention Deposit Gateway */}
            <div className="border border-amber-100 bg-amber-50/40 rounded-2xl p-5.5 space-y-4">
              <div className="flex items-start space-x-2.5">
                <TriangleAlert className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">노쇼 방지 예약금 결제</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed mt-1">
                    에어리움은 불어난 예약 노쇼를 예방하기 위해 소정의 안심 예약금<strong>(대당 10,000원 총 {(quantity * depositRate).toLocaleString()}원)</strong>을 선결제해주시면 잔액은 방문 시 카드 또는 계좌이체 하실 수 있습니다.
                  </p>
                </div>
              </div>

              {/* Payment selection mocks */}
              <div className="grid grid-cols-3 gap-3" id="payment-gateways">
                <button
                  id="pay-kakao"
                  type="button"
                  onClick={() => setPaymentOption('kakaopay')}
                  className={`py-3.5 rounded-xl border font-bold text-xs flex flex-col items-center justify-center space-y-1 cursor-pointer transition-all ${
                    paymentOption === 'kakaopay' 
                      ? 'border-yellow-400 bg-yellow-50 text-slate-800' 
                      : 'border-slate-200 hover:border-slate-350 text-slate-600 bg-white'
                  }`}
                >
                  <span className="font-extrabold uppercase">KaKao</span>
                  <span className="text-[10px]">카카오페이</span>
                </button>

                <button
                  id="pay-toss"
                  type="button"
                  onClick={() => setPaymentOption('tosspay')}
                  className={`py-3.5 rounded-xl border font-bold text-xs flex flex-col items-center justify-center space-y-1 cursor-pointer transition-all ${
                    paymentOption === 'tosspay' 
                      ? 'border-blue-500 bg-blue-50 text-blue-600' 
                      : 'border-slate-200 hover:border-slate-350 text-slate-600 bg-white'
                  }`}
                >
                  <span className="font-extrabold">toss</span>
                  <span className="text-[10px]">토스페이</span>
                </button>

                <button
                  id="pay-card"
                  type="button"
                  onClick={() => setPaymentOption('card')}
                  className={`py-3.5 rounded-xl border font-bold text-xs flex flex-col items-center justify-center space-y-1 cursor-pointer transition-all ${
                    paymentOption === 'card' 
                      ? 'border-slate-900 bg-slate-50 text-slate-850' 
                      : 'border-slate-200 hover:border-slate-350 text-slate-600 bg-white'
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span className="text-[10px]">일반 신용카드</span>
                </button>
              </div>

              {payError && (
                <p className="text-xs font-semibold text-rose-500">{payError}</p>
              )}
            </div>
          </motion.div>
        )}
      </div>

      {/* Wizard Action Footer Bar */}
      <div className="bg-slate-50 px-6 py-5 border-t border-slate-100 flex items-center justify-between">
        <button
          id="btn-wizard-prev"
          type="button"
          onClick={() => setStep(Math.max(1, step - 1))}
          className={`px-5 py-2.5 rounded-xl text-xs font-semibold border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors ${
            step === 1 ? 'invisible' : ''
          }`}
        >
          이전 단계
        </button>

        {step < 4 ? (
          <button
            id="btn-wizard-next"
            type="button"
            disabled={
              (step === 1 && !isStep1Valid) ||
              (step === 2 && !isStep2Valid) ||
              (step === 3 && !isStep3Valid)
            }
            onClick={() => setStep(step + 1)}
            className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white font-bold rounded-xl text-xs flex items-center space-x-1 cursor-pointer"
          >
            <span>다음 단계</span>
          </button>
        ) : (
          <button
            id="btn-wizard-submit"
            type="button"
            disabled={isPaying}
            onClick={handleFinalSubmit}
            className="px-8 py-3.5 bg-sky-500 hover:bg-sky-600 text-white font-bold rounded-xl text-xs flex items-center space-x-2 cursor-pointer shadow-lg shadow-sky-100"
          >
            {isPaying ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>안심 예약금 결제 및 처리 중...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 animate-bounce" />
                <span>안심 예약 및 결제 확정하기</span>
              </>
            )}
          </button>
        )}
      </div>

    </div>
  );
}
