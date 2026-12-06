'use client';

import { useState } from 'react';
import { BrandConfig, CONTACTS } from '@/lib/types';
import ScreenHeader from './ScreenHeader';

interface Props {
  brand: BrandConfig;
  onBack: () => void;
  simCarrier?: string | null;
}

type Call = { label: string; num: string; real: boolean };

export default function DialerScreen({ brand, onBack, simCarrier }: Props) {
  const [tab, setTab] = useState<'contacts' | 'keypad'>('contacts');
  const [digits, setDigits] = useState('');
  const [calling, setCalling] = useState<Call | null>(null);

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

  // Demo contacts only simulate a call. Numbers typed on the keypad can be dialed for real.
  const startCall = (name: string, num: string, real = false) => {
    setCalling({ label: `${name} • ${num}`, num, real });
    if (!real) setTimeout(() => setCalling(null), 3000);
  };

  if (calling) {
    const clean = calling.num.replace(/[^0-9+*#]/g, '');
    const tel = 'tel:' + clean.split('#').join('%23');
    return (
      <div className='w-full h-full flex flex-col items-center justify-center px-8 py-4 bg-black text-white'>
        <div className='text-3xl mb-3 animate-pulse'>📞</div>
        <div className='text-[13px] font-medium text-center leading-snug'>{calling.label}</div>
        <div className='text-[11px] text-white/50 mt-1'>{calling.real ? 'Real call via your phone' : simCarrier ? `via ${simCarrier}` : 'Calling...'}</div>
        {calling.real && clean && (
          <a href={tel} className='mt-3 px-4 py-1.5 rounded-full bg-green-500 text-black text-[11px] font-semibold'>Dial on phone</a>
        )}
        <button onClick={() => setCalling(null)} aria-label='End call' className='mt-4 w-12 h-12 rounded-full bg-red-500 flex items-center justify-center text-lg'>📵</button>
      </div>
    );
  }

  return (
    <div className='w-full h-full flex flex-col overflow-hidden bg-black text-white'>
      <ScreenHeader title='Phone' onBack={onBack} />
      <div className='flex gap-1.5 px-6 pb-2 shrink-0'>
        <button onClick={() => setTab('contacts')} className={`flex-1 py-1 rounded-lg text-[11px] ${tab === 'contacts' ? 'text-black font-semibold' : 'bg-white/10 text-white/70'}`} style={tab === 'contacts' ? { background: brand.color } : undefined}>Contacts</button>
        <button onClick={() => setTab('keypad')} className={`flex-1 py-1 rounded-lg text-[11px] ${tab === 'keypad' ? 'text-black font-semibold' : 'bg-white/10 text-white/70'}`} style={tab === 'keypad' ? { background: brand.color } : undefined}>Keypad</button>
      </div>
      {tab === 'contacts' ? (
        <div className='flex-1 overflow-y-auto px-3 space-y-1.5 pb-5 min-h-0'>
          {CONTACTS.map((c, i) => (
            <button key={i} onClick={() => startCall(c.name, c.number)} className='w-full glass rounded-xl px-2.5 py-2 flex items-center gap-2.5 active:scale-[0.98] transition text-left'>
              <div className='w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0' style={{ background: brand.color }}>{c.avatar}</div>
              <div className='flex-1 min-w-0'>
                <div className='text-[12px] font-medium truncate'>{c.name}</div>
                <div className='text-[10px] text-white/50 truncate'>{c.number}</div>
              </div>
              <span className='text-green-400 text-sm shrink-0'>📞</span>
            </button>
          ))}
        </div>
      ) : (
        <div className='flex-1 overflow-y-auto min-h-0 px-6 pb-5'>
          <div className='text-center text-lg font-light tracking-widest py-1 min-h-[30px] truncate'>{digits || ' '}</div>
          <div className='grid grid-cols-3 gap-y-1.5 justify-items-center'>
            {keys.map((k) => (
              <button key={k} onClick={() => setDigits((d) => d + k)} className='w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-sm font-medium active:bg-white/20'>{k}</button>
            ))}
          </div>
          <div className='flex justify-center items-center gap-5 pt-2'>
            <button onClick={() => setDigits((d) => d.slice(0, -1))} aria-label='Delete' className='w-9 h-9 rounded-full bg-white/10 text-sm text-white/70'>⌫</button>
            <button onClick={() => digits && startCall('Unknown', digits, true)} aria-label='Call' className='w-11 h-11 rounded-full bg-green-500 flex items-center justify-center text-lg'>📞</button>
          </div>
        </div>
      )}
    </div>
  );
}
