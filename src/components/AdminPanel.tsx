import React, { useState, useEffect } from 'react';
import { db, OperationType, handleFirestoreError } from '../lib/firebase';
import { collection, query, onSnapshot, doc, updateDoc, writeBatch, serverTimestamp, where, getDocs } from 'firebase/firestore';
import { Booking, BookingStatus } from '../types';
import { 
  Users, CheckCircle2, Calendar as CalendarIcon, Clock, ShieldCheck, 
  ChevronRight, ArrowUpDown, Filter, Eye, RefreshCw, Sparkles, Upload, 
  Trash2, MapPin, Phone, MessageSquare, AlertCircle, CalendarDays, Coins
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function AdminPanel() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  // Photo upload simulation
  const [beforePhoto, setBeforePhoto] = useState<string>('');
  const [afterPhoto, setAfterPhoto] = useState<string>('');
  const [uploadProgress, setUploadProgress] = useState(false);

  // Real-time listener for Firestore bookings
  useEffect(() => {
    const q = query(collection(db, 'bookings'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const bookingsData: Booking[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        bookingsData.push({
          ...data,
          // Match database doc ref id
          bookingId: data.bookingId || docSnap.id,
          // Firestore timestamp serialization safely
          createdAt: data.createdAt ? new Date(data.createdAt.seconds * 1000).toISOString() : new Date().toISOString()
        } as Booking);
      });
      
      // Sort by creation date descending
      bookingsData.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      
      setBookings(bookingsData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'bookings');
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Compute Dashboard Statistics
  const todayStr = new Date().toISOString().split('T')[0];
  const todayBookings = bookings.filter(b => b.date === todayStr);

  // Compute current week bookings
  const getWeekRange = () => {
    const curr = new Date();
    const first = curr.getDate() - curr.getDay(); // First day is Sunday
    const last = first + 6; // Last day is Saturday
    return {
      start: new Date(curr.setDate(first)).toISOString().split('T')[0],
      end: new Date(curr.setDate(last)).toISOString().split('T')[0]
    };
  };
  const weekRange = getWeekRange();
  const weekBookings = bookings.filter(b => b.date >= weekRange.start && b.date <= weekRange.end);

  // Compute current month bookings
  const currentMonthPrefix = new Date().toISOString().slice(0, 7); // YYYY-MM
  const monthBookings = bookings.filter(b => b.date.startsWith(currentMonthPrefix));

  // Compute Completion Rate
  const totalCompleted = bookings.filter(b => b.status === 'completed').length;
  const activeBookingsCount = bookings.filter(b => b.status !== 'cancelled').length;
  const completionRate = activeBookingsCount > 0 
    ? Math.round((totalCompleted / activeBookingsCount) * 100) 
    : 0;

  // Manage Bookings status transition
  const handleUpdateStatus = async (bookingId: string, nextStatus: BookingStatus) => {
    try {
      const q = query(collection(db, 'bookings'), where('bookingId', '==', bookingId));
      const snap = await getDocs(q);
      
      if (!snap.empty) {
        const docRef = doc(db, 'bookings', snap.docs[0].id);
        
        const updates: Partial<Booking> = { status: nextStatus };
        
        // If completed, check photo parameters
        if (nextStatus === 'completed') {
          if (beforePhoto) updates.beforePhotos = [beforePhoto];
          if (afterPhoto) updates.afterPhotos = [afterPhoto];
        }

        await updateDoc(docRef, updates);
        
        // Refresh detail view
        if (selectedBooking && selectedBooking.bookingId === bookingId) {
          setSelectedBooking({
            ...selectedBooking,
            status: nextStatus,
            beforePhotos: beforePhoto ? [beforePhoto] : selectedBooking.beforePhotos,
            afterPhotos: afterPhoto ? [afterPhoto] : selectedBooking.afterPhotos
          });
        }
      }
    } catch (err) {
      console.error("Error updating status:", err);
      alert("상태 수정 중 오류가 발생했습니다.");
    }
  };

  // Convert image selected to base64 for persistent Firestore storage (Feature #3 simulation)
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'before' | 'after') => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadProgress(true);
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      if (type === 'before') {
        setBeforePhoto(base64);
      } else {
        setAfterPhoto(base64);
      }
      setUploadProgress(false);
    };
    reader.readAsDataURL(file);
  };

  // Clean filters
  const filteredBookings = bookings.filter(b => {
    if (statusFilter === 'all') return true;
    return b.status === statusFilter;
  });

  // Seed demonstration bookings if none exist to make dashboard look rich and interactive
  const handleSeedData = async () => {
    try {
      const batch = writeBatch(db);
      const demoData = [
        {
          bookingId: "AIR-20260624-001",
          userId: "demo-user-1",
          customerName: "김철수",
          customerPhone: "010-8888-9999",
          address: "서울시 마포구 신촌로 14길 12",
          acType: "wall",
          quantity: 2,
          date: new Date(Date.now() + 86450000).toISOString().split('T')[0], // tomorrow
          time: "10:00",
          status: "pending",
          amountPaid: 20000,
          requirements: "반려동물 있음, 실외기 점검 요청",
          symptoms: [
            "에어컨 가동 시 시큼하고 퀴퀴한 곰팡이 냄새가 날 때",
            "송풍 날개 주위나 내부에 검진 미세 먼지와 검은 곰팡이가 보일 때"
          ],
          beforePhotos: [],
          afterPhotos: []
        },
        {
          bookingId: "AIR-20260625-002",
          userId: "demo-user-2",
          customerName: "홍길동",
          customerPhone: "010-7777-6666",
          address: "인천시 남동구 예술로 150번길 3",
          acType: "stand",
          quantity: 1,
          date: new Date(Date.now() + 172900000).toISOString().split('T')[0], // day after tomorrow
          time: "14:00",
          status: "confirmed",
          amountPaid: 10000,
          requirements: "주차 가능",
          symptoms: [
            "온도를 최대로 낮춰도 찬바람이 무척 약하고 시원하지 않을 때"
          ],
          beforePhotos: [],
          afterPhotos: []
        },
        {
          bookingId: "AIR-20260620-003",
          userId: "demo-user-3",
          customerName: "이지혜",
          customerPhone: "010-5555-4444",
          address: "수원시 팔달구 매산로 25-1",
          acType: "system",
          quantity: 3,
          date: "2026-06-20",
          time: "13:00",
          status: "completed",
          amountPaid: 30000,
          requirements: "비대면 청소 희망, 주차 가능",
          symptoms: [
            "에어컨 본체 아래방향이나 틈새로 기기 물샘(누수)이 보일 때",
            "가동 작동 중 덜덜 덜컹거리는 부자연스러운 이음 및 소음이 들릴 때"
          ],
          beforePhotos: ["https://images.unsplash.com/photo-1542013936693-8848e574047a"],
          afterPhotos: ["https://images.unsplash.com/photo-1517646287270-a5a9ca602e5c"]
        }
      ];

      const bookingsCol = collection(db, 'bookings');
      for (const demo of demoData) {
        const newDocRef = doc(bookingsCol);
        batch.set(newDocRef, {
          ...demo,
          createdAt: serverTimestamp()
        });
      }
      await batch.commit();
      alert("데모 예약 목록 3건이 성공적으로 생성되었습니다. 실시간 동기화로 반영됩니다!");
    } catch (err) {
      console.error(err);
      alert("데모 데이터 생성 중 오류 발생");
    }
  };

  return (
    <div className="space-y-8" id="admin-panel-container">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-display font-black text-slate-800 flex items-center space-x-2">
            <ShieldCheck className="w-8 h-8 text-sky-500" />
            <span>AIRIUM 통합 관리 본부</span>
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm">가정방문 클리닝 주문 수주 및 상태 정량 분석 대시보드</p>
        </div>
        
        <div className="flex items-center space-x-2">
          {bookings.length === 0 && (
            <button
              id="admin-btn-seed"
              onClick={handleSeedData}
              className="px-4 py-2 bg-sky-50 hover:bg-sky-100 text-sky-600 font-bold rounded-xl text-xs flex items-center space-x-1 cursor-pointer transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>데모 예약 추가하기</span>
            </button>
          )}
          <span className="text-xs font-mono text-slate-400">
            마지막 업데이트: {new Date().toLocaleTimeString()}
          </span>
        </div>
      </div>

      {/* Grid statistics elements */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="stats-grid">
        
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-2">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">오늘 예정 건수</span>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-slate-800">{todayBookings.length} 건</span>
            <span className="text-[10px] bg-sky-50 text-sky-600 font-bold px-1.5 py-0.5 rounded">일별</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-2">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">이번 주 예정 건수</span>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-slate-800">{weekBookings.length} 건</span>
            <span className="text-[10px] bg-sky-50 text-sky-600 font-bold px-1.5 py-0.5 rounded">주간</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-2">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">이번 달 예정 건수</span>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-slate-800">{monthBookings.length} 건</span>
            <span className="text-[10px] bg-sky-50 text-sky-600 font-bold px-1.5 py-0.5 rounded">월간</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-2">
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">방문 청소 완료율</span>
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-black text-sky-600">{completionRate}%</span>
            <span className="text-[10px] bg-emerald-50 text-emerald-600 font-bold px-1.5 py-0.5 rounded">품질확보</span>
          </div>
        </div>

      </div>

      {/* Main Grid: list on left, detailed preview panel on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Booking list */}
        <div className="lg:col-span-8 bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm" id="bookings-manager-grid">
          <div className="px-6 py-4.5 bg-slate-50 border-b border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
            <div className="flex items-center space-x-2">
              <CalendarDays className="w-5 h-5 text-slate-400" />
              <span className="font-bold text-slate-800 text-sm">에어컨 클리닝 처리 대장 ({filteredBookings.length})</span>
            </div>

            {/* Filter buttons */}
            <div className="flex items-center space-x-1.5 overflow-x-auto" id="admin-status-filters">
              {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map((filter) => (
                <button
                  key={filter}
                  id={`filter-${filter}`}
                  onClick={() => setStatusFilter(filter)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                    statusFilter === filter 
                      ? 'bg-slate-900 border-slate-900 text-white' 
                      : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                  }`}
                >
                  {filter === 'all' && '전체'}
                  {filter === 'pending' && '예약대기'}
                  {filter === 'confirmed' && '예약확정'}
                  {filter === 'completed' && '방문완료'}
                  {filter === 'cancelled' && '취소'}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/50 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-100">
                  <th className="py-4 px-6">예약번호</th>
                  <th className="py-4 px-6">고객명</th>
                  <th className="py-4 px-6">일정 및 시간</th>
                  <th className="py-4 px-6">에어컨 기종</th>
                  <th className="py-4 px-6">상태</th>
                  <th className="py-4 px-6 text-right">상세</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100" id="admin-bookings-table">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      검색 필터와 양치되는 주문 내역이 하나도 발견되지 않았습니다.
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((book) => (
                    <tr 
                      key={book.bookingId} 
                      id={`booking-row-${book.bookingId}`}
                      onClick={() => {
                        setSelectedBooking(book);
                        setBeforePhoto(book.beforePhotos?.[0] || '');
                        setAfterPhoto(book.afterPhotos?.[0] || '');
                      }}
                      className={`hover:bg-sky-50/30 cursor-pointer transition-colors ${
                        selectedBooking?.bookingId === book.bookingId ? 'bg-sky-50/45' : ''
                      }`}
                    >
                      <td className="py-4 px-6 font-mono font-bold text-slate-700">{book.bookingId}</td>
                      <td className="py-4 px-6 font-bold text-slate-800">{book.customerName}</td>
                      <td className="py-4 px-6 space-y-0.5">
                        <div className="font-semibold text-slate-700">{book.date}</div>
                        <div className="text-slate-400 text-[10px] font-medium flex items-center space-x-1">
                          <Clock className="w-3 h-3 text-sky-400" />
                          <span>{book.time} 방문</span>
                        </div>
                      </td>
                      <td className="py-4 px-6 font-medium text-slate-600">
                        {book.acType === 'wall' ? '벽걸이' : book.acType === 'stand' ? '스탠드' : '시스템'} 에어컨 ({book.quantity}대)
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          book.status === 'pending' ? 'bg-amber-50 text-amber-600' :
                          book.status === 'confirmed' ? 'bg-blue-50 text-blue-600' :
                          book.status === 'completed' ? 'bg-emerald-50 text-emerald-600' :
                          'bg-rose-50 text-rose-600'
                        }`}>
                          {book.status === 'pending' && '예약대기'}
                          {book.status === 'confirmed' && '예약확정'}
                          {book.status === 'completed' && '방문완료'}
                          {book.status === 'cancelled' && '취소'}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <ChevronRight className="w-4 h-4 text-slate-300 inline-block" />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detailed side drawer block */}
        <div className="lg:col-span-4 bg-white border border-slate-100 rounded-3xl p-6 shadow-sm min-h-[440px]" id="booking-detail-panel">
          <AnimatePresence mode="wait">
            {selectedBooking ? (
              <motion.div
                key={selectedBooking.bookingId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="border-b border-slate-100 pb-4">
                  <span className="text-[10px] font-mono font-bold text-slate-400 block mb-1">BOOKING NO.</span>
                  <h3 className="text-lg font-black font-mono text-slate-800">{selectedBooking.bookingId}</h3>
                </div>

                {/* Info parameters */}
                <div className="space-y-4 text-xs">
                  
                  <div className="flex items-start space-x-3">
                    <Users className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-slate-400 text-[10px] font-bold">건측 정보 및 연락망</p>
                      <p className="text-slate-800 font-bold mt-0.5">{selectedBooking.customerName}</p>
                      <p className="text-slate-500 font-medium font-mono mt-0.5">{selectedBooking.customerPhone}</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <MapPin className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-slate-400 text-[10px] font-bold">방문 목적 주소지</p>
                      <p className="text-slate-700 font-semibold mt-0.5 leading-relaxed">{selectedBooking.address}</p>
                    </div>
                  </div>

                  {selectedBooking.requirements && (
                    <div className="flex items-start space-x-3">
                      <MessageSquare className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-slate-400 text-[10px] font-bold">특기 협조 요청사항 및 메모</p>
                        <p className="text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100 text-[11px] font-medium leading-relaxed mt-1">
                          {selectedBooking.requirements}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* 청소 전 체크리스트 (자가 진단 오염/고장 증상) */}
                  <div className="flex items-start space-x-3">
                    <CheckCircle2 className="w-4 h-4 text-sky-500 mt-0.5 flex-shrink-0" />
                    <div className="w-full">
                      <p className="text-slate-400 text-[10px] font-bold">청소 전 체크리스트 (방문 전 엔지니어 참고용)</p>
                      
                      {selectedBooking.symptoms && selectedBooking.symptoms.length > 0 ? (
                        <div className="mt-2 space-y-1.5" id="admin-checklist-items">
                          {selectedBooking.symptoms.map((symptom, sIdx) => (
                            <div 
                              key={sIdx} 
                              className="flex items-start space-x-2 bg-sky-50/20 text-sky-950 border border-sky-100/40 py-1.5 px-2.5 rounded-lg text-[11px] font-medium leading-relaxed"
                            >
                              <div className="w-1.5 h-1.5 bg-sky-500 rounded-full flex-shrink-0 mt-1.5" />
                              <span className="flex-1">{symptom}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-slate-400 text-[11px] font-medium italic mt-1 bg-slate-50 p-2 rounded-lg border border-slate-100/60 leading-relaxed">
                          선택한 사전 고장/오염 진단 증상이 없습니다.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <Coins className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-slate-400 text-[10px] font-bold">예약금 결제 상태</p>
                      <p className="text-slate-800 font-bold mt-0.5">{selectedBooking.amountPaid.toLocaleString()}원 <span className="text-emerald-600 font-bold">(예약 보증금 완납)</span></p>
                    </div>
                  </div>

                </div>

                {/* State modifier controller dropdown */}
                <div className="space-y-2 pt-4 border-t border-slate-100">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">수기 상태 관리 변경</label>
                  <div className="grid grid-cols-2 gap-2" id="admin-action-triggers">
                    {selectedBooking.status !== 'confirmed' && (
                      <button
                        id="action-btn-confirm"
                        onClick={() => handleUpdateStatus(selectedBooking.bookingId, 'confirmed')}
                        className="py-2 px-3 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl text-xs font-bold cursor-pointer transition-colors"
                      >
                        주문 확정
                      </button>
                    )}
                    {selectedBooking.status !== 'completed' && (
                      <button
                        id="action-btn-complete"
                        onClick={() => handleUpdateStatus(selectedBooking.bookingId, 'completed')}
                        className="py-2 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-xl text-xs font-bold cursor-pointer transition-colors"
                      >
                        방문 완료
                      </button>
                    )}
                    {selectedBooking.status !== 'cancelled' && (
                      <button
                        id="action-btn-cancel"
                        onClick={() => handleUpdateStatus(selectedBooking.bookingId, 'cancelled')}
                        className="py-2 px-3 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-bold cursor-pointer transition-colors col-span-2"
                      >
                        주문 취소 처리
                      </button>
                    )}
                  </div>
                </div>

                {/* Recommended Feature #3: Before & After Photo Management */}
                {selectedBooking.status === 'completed' && (
                  <div className="space-y-4 pt-4 border-t border-slate-100 transition-all bg-sky-50/20 p-4 rounded-2xl border border-sky-100/50">
                    <div>
                      <h4 className="font-extrabold text-slate-800 text-xs flex items-center space-x-1">
                        <Sparkles className="w-3.5 h-3.5 text-sky-500" />
                        <span>청소 전·후 사진 등록관리 (추천 3순위)</span>
                      </h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">안심 비포/애프터 매니아 고객용 증적 업로드</p>
                    </div>

                    <div className="grid grid-cols-2 gap-3" id="admin-photo-uploads">
                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-slate-400 block">[1] 청소 전 상태</span>
                        {beforePhoto ? (
                          <div className="relative group rounded-xl overflow-hidden aspect-video border border-slate-200">
                            <img src={beforePhoto} className="w-full h-full object-cover" />
                            <button onClick={() => setBeforePhoto('')} className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold cursor-pointer transition-opacity">
                              삭제
                            </button>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center aspect-video rounded-xl border border-dashed border-slate-200 bg-white hover:bg-slate-50 cursor-pointer transition-colors text-center text-[10px] text-slate-400">
                            <Upload className="w-4 h-4 mb-1 text-slate-300" />
                            <span>파일 선택</span>
                            <input type="file" accept="image/*" onChange={(e) => handleImageFileChange(e, 'before')} className="hidden" />
                          </label>
                        )}
                      </div>

                      <div className="space-y-1">
                        <span className="text-[9px] font-bold text-slate-400 block">[2] 청소 후 상태</span>
                        {afterPhoto ? (
                          <div className="relative group rounded-xl overflow-hidden aspect-video border border-slate-200">
                            <img src={afterPhoto} className="w-full h-full object-cover" />
                            <button onClick={() => setAfterPhoto('')} className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs font-bold cursor-pointer transition-opacity">
                              삭제
                            </button>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center aspect-video rounded-xl border border-dashed border-slate-200 bg-white hover:bg-slate-50 cursor-pointer transition-colors text-center text-[10px] text-slate-400">
                            <Upload className="w-4 h-4 mb-1 text-slate-300" />
                            <span>파일 선택</span>
                            <input type="file" accept="image/*" onChange={(e) => handleImageFileChange(e, 'after')} className="hidden" />
                          </label>
                        )}
                      </div>
                    </div>

                    {(beforePhoto !== (selectedBooking.beforePhotos?.[0] || '') || afterPhoto !== (selectedBooking.afterPhotos?.[0] || '')) && (
                      <button
                        id="btn-admin-save-photos"
                        onClick={() => handleUpdateStatus(selectedBooking.bookingId, 'completed')}
                        className="w-full py-2 bg-sky-500 text-white font-bold rounded-xl text-xs hover:bg-sky-600 transition-colors cursor-pointer"
                      >
                        수작업 비교 사진 저장완료
                      </button>
                    )}
                  </div>
                )}

              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 space-y-3 py-16">
                <AlertCircle className="w-8 h-8 text-slate-350" />
                <p className="text-xs leading-relaxed font-medium">
                  왼쪽 처리 대장 리스트에서<br />
                  특정 예약 행을 터치/클릭하시면<br />
                  수령 상세 내역 및 클리닝 상태 변경이 가능합니다.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>

      </div>

    </div>
  );
}
