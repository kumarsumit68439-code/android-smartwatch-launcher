'use client';

import { useState } from 'react';
import { BrandConfig } from '@/lib/types';
import ScreenHeader from './ScreenHeader';

interface Props { brand: BrandConfig; onBack: () => void; }

const STORIES = ['You', 'priya_21', 'rahul.s', 'sneha.g', 'amit_k'];
const POSTS = [
  { id: 1, user: 'priya_21', emoji: '🌅', bg: 'linear-gradient(135deg,#f59e0b,#ec4899)', caption: 'Sunrise vibes', likes: 128 },
  { id: 2, user: 'rahul.s', emoji: '🏏', bg: 'linear-gradient(135deg,#3b82f6,#06b6d4)', caption: 'Sunday cricket with the boys', likes: 342 },
  { id: 3, user: 'sneha.g', emoji: '🍜', bg: 'linear-gradient(135deg,#ef4444,#f97316)', caption: 'Maggi at midnight', likes: 87 },
  { id: 4, user: 'amit_k', emoji: '⌚', bg: 'linear-gradient(135deg,#8b5cf6,#6366f1)', caption: 'New smartwatch day', likes: 215 },
];

export default function InstagramScreen({ onBack }: Props) {
  const [liked, setLiked] = useState<Set<number>>(() => new Set());

  const toggle = (id: number) =>
    setLiked((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <div className='w-full h-full flex flex-col overflow-hidden bg-black text-white'>
      <ScreenHeader
        title='Instagram'
        onBack={onBack}
        titleColor='#f472b6'
        right={<button type='button' aria-label='Open Instagram' onClick={() => window.open('https://www.instagram.com', '_blank', 'noopener,noreferrer')} style={{ background: 'none', border: 'none', color: '#fff', fontSize: 15, cursor: 'pointer', padding: 0 }}>↗</button>}
      />
      <div className='flex-1 overflow-y-auto min-h-0 pb-5'>
        <div className='flex gap-2 px-4 pb-2 overflow-x-auto shrink-0'>
          {STORIES.map((s) => (
            <div key={s} className='flex flex-col items-center gap-0.5 shrink-0'>
              <div style={{ width: 40, height: 40, borderRadius: '50%', padding: 2, background: 'conic-gradient(#f9ce34,#ee2a7b,#6228d7,#f9ce34)' }}>
                <div className='w-full h-full rounded-full bg-black flex items-center justify-center text-[11px] font-bold uppercase'>{s.slice(0, 2)}</div>
              </div>
              <span className='text-[9px] text-white/70 max-w-[44px] truncate'>{s}</span>
            </div>
          ))}
        </div>
        <div className='text-[9px] text-white/40 text-center pb-2'>Demo feed · tap ↗ for the real Instagram</div>
        {POSTS.map((p) => {
          const isLiked = liked.has(p.id);
          return (
            <div key={p.id} className='mb-3 px-3'>
              <div className='flex items-center gap-2 pb-1.5'>
                <div className='w-6 h-6 rounded-full bg-pink-600 flex items-center justify-center text-[9px] font-bold uppercase'>{p.user.slice(0, 2)}</div>
                <span className='text-[11px] font-semibold'>{p.user}</span>
              </div>
              <button type='button' onDoubleClick={() => toggle(p.id)} className='w-full rounded-xl flex items-center justify-center' style={{ height: 130, background: p.bg, fontSize: 52 }}>{p.emoji}</button>
              <div className='flex items-center gap-3 pt-1.5'>
                <button type='button' aria-label='Like' onClick={() => toggle(p.id)} style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', padding: 0, color: isLiked ? '#ef4444' : '#fff' }}>{isLiked ? '♥' : '♡'}</button>
                <span className='text-[10px] text-white/80'>{p.likes + (isLiked ? 1 : 0)} likes</span>
              </div>
              <div className='text-[11px] mt-0.5'><span className='font-semibold'>{p.user}</span> {p.caption}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
