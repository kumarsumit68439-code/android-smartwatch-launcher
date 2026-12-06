'use client';

import { useState } from 'react';
import { BrandConfig } from '@/lib/types';
import ScreenHeader from './ScreenHeader';

interface Props { brand: BrandConfig; onBack: () => void; }
type Post = { id: number; user: string; time: string; text: string; emoji?: string; likes: number };

const SEED: Post[] = [
  { id: 1, user: 'Rahul Sharma', time: '2h', text: 'Match dekhne aaya hu, kya mast game hai!', emoji: '🏟️', likes: 24 },
  { id: 2, user: 'Priya Patel', time: '5h', text: 'Smartwatch pe Facebook chal raha hai', likes: 12 },
  { id: 3, user: 'Amit Kumar', time: '1d', text: 'Weekend trip plan ban gaya', emoji: '⛰️', likes: 56 },
];

export default function FacebookScreen({ onBack }: Props) {
  const [posts, setPosts] = useState<Post[]>(SEED);
  const [liked, setLiked] = useState<Set<number>>(() => new Set());
  const [input, setInput] = useState('');

  const toggle = (id: number) =>
    setLiked((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const publish = () => {
    const t = input.trim();
    if (!t) return;
    setPosts((p) => [{ id: Date.now(), user: 'You', time: 'Just now', text: t, likes: 0 }, ...p]);
    setInput('');
  };

  return (
    <div className='w-full h-full flex flex-col overflow-hidden bg-[#18191a] text-white'>
      <ScreenHeader
        title='Facebook'
        onBack={onBack}
        titleColor='#60a5fa'
        right={<button type='button' aria-label='Open Facebook' onClick={() => window.open('https://www.facebook.com', '_blank', 'noopener,noreferrer')} style={{ background: 'none', border: 'none', color: '#fff', fontSize: 15, cursor: 'pointer', padding: 0 }}>↗</button>}
      />
      <form className='flex gap-1.5 px-4 pb-2 shrink-0' onSubmit={(e) => { e.preventDefault(); publish(); }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder='Share an update…' className='flex-1 min-w-0 bg-white/10 rounded-full px-3 py-1.5 text-[11px] outline-none placeholder:text-white/40' />
        <button type='submit' className='px-3 rounded-full bg-[#1877f2] text-[11px] font-semibold shrink-0'>Post</button>
      </form>
      <div className='flex-1 overflow-y-auto px-3 space-y-2 pb-5 min-h-0'>
        <div className='text-[9px] text-white/40 text-center'>Demo feed · tap ↗ for the real Facebook</div>
        {posts.map((p) => {
          const isLiked = liked.has(p.id);
          return (
            <div key={p.id} className='rounded-xl bg-[#242526] px-3 py-2'>
              <div className='flex items-center gap-2 pb-1'>
                <div className='w-7 h-7 rounded-full bg-[#1877f2] flex items-center justify-center text-[10px] font-bold uppercase'>{p.user.slice(0, 2)}</div>
                <div className='min-w-0'>
                  <div className='text-[11px] font-semibold truncate'>{p.user}</div>
                  <div className='text-[9px] text-white/50'>{p.time}</div>
                </div>
              </div>
              <div className='text-[11px] leading-snug'>{p.text}</div>
              {p.emoji && <div className='mt-1.5 rounded-lg bg-white/5 flex items-center justify-center' style={{ height: 70, fontSize: 36 }}>{p.emoji}</div>}
              <div className='flex items-center justify-between pt-1.5 text-[10px]'>
                <span className='text-white/60'>👍 {p.likes + (isLiked ? 1 : 0)}</span>
                <button type='button' onClick={() => toggle(p.id)} className='px-2.5 py-0.5 rounded-full font-semibold' style={isLiked ? { background: '#1877f2', color: '#fff' } : { background: 'rgba(255,255,255,0.1)', color: '#ddd' }}>{isLiked ? 'Liked' : 'Like'}</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
