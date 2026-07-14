'use client';

import { ChatOption } from '@/lib/types';
import { cn } from '@/lib/utils';

interface OptionButtonProps {
  option: ChatOption;
  onSelect: (option: ChatOption) => void;
  disabled: boolean;
}

export default function OptionButton({ option, onSelect, disabled }: OptionButtonProps) {
  return (
    <button
      onClick={() => onSelect(option)}
      disabled={disabled}
      className={cn(
        'w-full p-3 rounded-xl border-2 text-left transition-all',
        'border-green-200 hover:border-green-400 hover:bg-green-50',
        'hover:scale-[1.02] active:scale-[0.98]',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        'option-shake'
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-700">{option.text}</span>
      </div>
    </button>
  );
}
