import React, {useState} from 'react';
import {Delete, Lock} from 'lucide-react';
import {TranslationBundle} from '../i18n/translations';

interface PinLockScreenProps {
  expectedPin: string;
  t: TranslationBundle;
  onUnlock: () => void;
}

export const PinLockScreen: React.FC<PinLockScreenProps> = ({expectedPin, t, onUnlock}) => {
  const [entered, setEntered] = useState('');
  const [error, setError] = useState(false);

  const handleDigit = (digit: string) => {
    if (entered.length >= 4) return;
    const next = entered + digit;
    setError(false);
    setEntered(next);
    if (next.length === 4) {
      if (next === expectedPin) {
        onUnlock();
      } else {
        setError(true);
        window.setTimeout(() => {
          setEntered('');
        }, 420);
      }
    }
  };

  const handleBackspace = () => {
    setError(false);
    setEntered((prev) => prev.slice(0, -1));
  };

  return (
    <div className="min-h-screen bg-[#F3F6F4] flex items-center justify-center p-6">
      <div className="w-full max-w-sm rounded-3xl bg-white border border-[#DCE3DE] p-8 shadow-sm text-center">
        <div className="mx-auto w-12 h-12 rounded-2xl bg-[#145C48]/10 text-[#145C48] flex items-center justify-center">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="mt-5 text-xl font-semibold text-[#13201B] text-balance">
          {t.unlockTitle}
        </h1>
        <p className="mt-2 text-sm text-[#46564F] leading-relaxed">
          {t.unlockSubtitle}
        </p>

        <div className="mt-6 flex items-center justify-center gap-3" aria-label="PIN progress">
          {[0, 1, 2, 3].map((slot) => (
            <div
              key={slot}
              className={`w-4 h-4 rounded-full border transition-colors ${
                entered.length > slot
                  ? error
                    ? 'bg-red-600 border-red-600'
                    : 'bg-[#145C48] border-[#145C48]'
                  : 'border-stone-300 bg-stone-50'
              }`}
            />
          ))}
        </div>

        {error && (
          <p role="alert" className="mt-3 text-xs font-medium text-red-700">
            {t.wrongPin}
          </p>
        )}

        <div className="mt-7 grid grid-cols-3 gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => handleDigit(digit)}
              className="min-h-[52px] rounded-2xl bg-[#F3F6F4] hover:bg-stone-200/70 active:scale-[0.98] text-lg font-mono font-semibold text-[#13201B] transition-all cursor-pointer"
            >
              {digit}
            </button>
          ))}
          <div />
          <button
            type="button"
            onClick={() => handleDigit('0')}
            className="min-h-[52px] rounded-2xl bg-[#F3F6F4] hover:bg-stone-200/70 active:scale-[0.98] text-lg font-mono font-semibold text-[#13201B] transition-all cursor-pointer"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            aria-label="Delete digit"
            className="min-h-[52px] rounded-2xl bg-[#F3F6F4] hover:bg-stone-200/70 active:scale-[0.98] flex items-center justify-center text-stone-700 transition-all cursor-pointer"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
