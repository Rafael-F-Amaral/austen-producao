import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, ChevronDown, X } from 'lucide-react';

interface SearchableSelectProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: string[];
  placeholder: string;
}

export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  label,
  value,
  onChange,
  options,
  placeholder,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative font-mono" ref={containerRef}>
      <label className="text-xs uppercase tracking-wider font-bold text-zinc-200 block mb-1.5 flex items-center gap-2">
        <span>{label}</span>
      </label>

      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className={`w-full bg-[#121620] border-2 rounded-lg pl-3.5 pr-9 py-2.5 text-xs font-bold text-left transition-all shadow-sm flex items-center justify-between cursor-pointer ${
            value ? 'border-[#22D3EE] text-white' : 'border-zinc-600 hover:border-zinc-500 text-zinc-400'
          } ${isOpen ? 'border-[#22D3EE] ring-1 ring-[#22D3EE]/50' : ''}`}
        >
          <span className={`truncate ${value ? 'text-white' : 'text-zinc-500'}`}>
            {value || placeholder}
          </span>
        </button>

        <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 text-zinc-400">
          {value && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
                setIsOpen(false);
              }}
              className="p-1 hover:text-white cursor-pointer"
              title="Limpar"
            >
              <X size={13} />
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="p-1 hover:text-white cursor-pointer"
            title="Abrir opções"
          >
            <ChevronDown
              size={14}
              className={`transition-transform duration-200 ${
                isOpen ? 'rotate-180 text-[#22D3EE]' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="absolute z-50 left-0 right-0 mt-1 bg-[#121620] border-2 border-zinc-600 rounded-lg shadow-2xl max-h-56 overflow-y-auto divide-y divide-zinc-800">
          <button
            type="button"
            onClick={() => {
              onChange('');
              setIsOpen(false);
            }}
            className="w-full text-left px-3.5 py-2.5 hover:bg-zinc-800 text-zinc-400 hover:text-white font-bold text-xs transition-colors cursor-pointer"
          >
            TODAS
          </button>
          {options.length > 0 ? (
            options.map((opt) => {
              const isSelected = value.trim().toLowerCase() === opt.trim().toLowerCase();
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    onChange(opt);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 text-xs font-bold transition-colors cursor-pointer flex items-center justify-between ${
                    isSelected
                      ? 'bg-[#22D3EE]/15 text-[#22D3EE]'
                      : 'hover:bg-zinc-800 text-zinc-200 hover:text-white'
                  }`}
                >
                  <span>{opt}</span>
                  {isSelected && <CheckCircle2 size={13} className="text-[#22D3EE]" />}
                </button>
              );
            })
          ) : (
            <div className="px-3.5 py-2.5 text-xs text-zinc-500 italic">
              Nenhuma opção disponível
            </div>
          )}
        </div>
      )}
    </div>
  );
};
