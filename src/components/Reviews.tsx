import React from 'react';
import { motion } from 'motion/react';
import { Star, Quote, Heart } from 'lucide-react';
import { Review } from '../types';

export default function Reviews() {
  const defaultReviews: Review[] = [
    {
      id: "rev-1",
      name: "이소연",
      rating: 5,
      comment: "에어컨을 틀 때마다 났던 그 이상한 시큼한 걸레 냄새가 완전히 백퍼센트 사라졌어요! 완전 분해하고 고온 스틸 소독을 거치니 숲에 온 것처럼 상쾌합니다. 감사해요!",
      acType: "벽걸이 에어컨",
      date: "2026-06-12"
    },
    {
      id: "rev-2",
      name: "박건우",
      rating: 5,
      comment: "마침 기사님이 아주 꼼꼼하셔서 부품 하나하나 먼지 안 날리게 조심히 안방 화장실에서 씻으시고, 소독과 기름칠 테스트까지 정성껏 조율해주셨습니다. 대만족이에요.",
      acType: "스탠드 에어컨",
      date: "2026-06-18"
    },
    {
      id: "rev-3",
      name: "최민지",
      rating: 5,
      comment: "휴대폰으로 달력 보면서 톡 누르면 간편하게 예약이 가능한 게 진짜 최고네요. 기사님이 약속 정한 정시에 꼭 맞춰 오셨고 먼지 시트까지 완비하고 해주셔서 가구 오염 우려도 없었습니다.",
      acType: "천장형 시스템 4Way",
      date: "2026-06-20"
    }
  ];

  return (
    <section className="bg-white py-16 sm:py-24" id="reviews-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center space-y-3 mb-16">
          <span className="text-xs font-bold text-sky-600 bg-sky-50 px-3 py-1 rounded-full uppercase tracking-wider">Testimonials</span>
          <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-800">AIRIUM 솔직 후기</h2>
          <p className="text-slate-500 text-sm sm:text-base max-w-lg mx-auto">
            실제 예약을 통해 서비스를 경험하신 안심 고객님들의 생생한 친필 한줄평입니다.
          </p>
        </div>

        {/* Carousel / Review grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8" id="reviews-grid">
          {defaultReviews.map((rev, idx) => (
            <motion.div
              key={rev.id}
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.1 }}
              className="bg-slate-50 rounded-3xl p-6.5 border border-slate-100 flex flex-col justify-between relative group hover:bg-sky-50/20 hover:border-sky-100 transition-all duration-300"
              id={`review-item-${rev.id}`}
            >
              <Quote className="absolute top-6 right-6 w-9 h-9 text-slate-200 group-hover:text-sky-100 transition-colors" />

              <div>
                {/* Stars */}
                <div className="flex items-center space-x-1 mb-4" id={`review-stars-${rev.id}`}>
                  {[...Array(rev.rating)].map((_, sIdx) => (
                    <Star key={sIdx} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>

                <p className="text-slate-750 text-xs sm:text-sm leading-relaxed mb-6 font-medium">
                  "{rev.comment}"
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 pt-4 mt-auto">
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">{rev.name.charAt(0)}*원 고객님</h4>
                  <p className="text-[10px] text-slate-400 font-medium md:mt-0.5">{rev.acType} 세척</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-mono">{rev.date}</span>
                  <div className="flex items-center space-x-1 text-sky-500 font-semibold text-[10px] mt-0.5">
                    <Heart className="w-3 h-3 fill-sky-500 text-sky-500" />
                    <span>인증완료</span>
                  </div>
                </div>
              </div>

            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
