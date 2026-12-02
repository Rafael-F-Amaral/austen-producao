import React, { useState, useRef } from 'react';
import { Calendar as CalendarIcon, X } from 'lucide-react';
import { formatarDataBr, normalizeDate } from '../lib/dateUtils';

interface CustomDatePickerProps {
  value: string; // Espera formato ISO "YYYY-MM-DD" ou "TODAS" ou ""
  onChange: (isoValue: string) => void;
  className?: string;
  placeholder?: string;
  allowClear?: boolean;
  minDate?: string;
  maxDate?: string;
}

/**
 * Componente padronizado brasileiro de seleção de data:
 * - REGRA FUNDAMENTAL: O DIA SEMPRE VEM PRIMEIRO: DD/MM/AAAA (ex: 05/10/2026)
 * - Digitação livre com máscara automática e inserção inteligente de barras (/)
 * - Compatível com entrada por digitação (ex: 05102026 ou 05/10/2026)
 * - Botão de calendário nativo integrado para seleção visual rápida
 */
export default function CustomDatePicker({
  value,
  onChange,
  className = '',
  placeholder = 'DD/MM/AAAA (ex: 05/10/2026)',
  allowClear = true,
  minDate,
  maxDate
}: CustomDatePickerProps) {
  // Converte valor ISO (YYYY-MM-DD) para exibição brasileira (DD/MM/AAAA)
  const isoToDisplay = (val: string): string => {
    if (!val || val === 'TODAS') return '';
    return formatarDataBr(val);
  };

  // Converte texto brasileiro (DD/MM/AAAA) para ISO (YYYY-MM-DD)
  const displayToIso = (display: string): string => {
    const limpo = display.trim();
    if (!limpo) return 'TODAS';
    const norm = normalizeDate(limpo);
    return norm || '';
  };

  const [displayText, setDisplayText] = useState<string>(() => isoToDisplay(value));
  const [prevValue, setPrevValue] = useState<string>(value);
  const hiddenDateInputRef = useRef<HTMLInputElement>(null);

  if (prevValue !== value) {
    setPrevValue(value);
    setDisplayText(isoToDisplay(value));
  }

  // Formatação automática ao digitar no padrão DD/MM/AAAA
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;

    // Se o usuário digitou com barras ou colou
    if (raw.includes('/')) {
      const parts = raw.split('/');
      const dia = (parts[0] || '').replace(/\D/g, '').slice(0, 2);
      const mes = (parts[1] || '').replace(/\D/g, '').slice(0, 2);
      const ano = (parts[2] || '').replace(/\D/g, '').slice(0, 4);

      let formatado = dia;
      if (parts.length > 1) {
        formatado += '/' + mes;
      }
      if (parts.length > 2) {
        formatado += '/' + ano;
      }
      setDisplayText(formatado);

      if (dia.length >= 1 && mes.length >= 1 && ano.length === 4) {
        const iso = `${ano}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
        onChange(iso);
      } else if (raw.trim().length === 0) {
        onChange('TODAS');
      }
      return;
    }

    // Se o usuário está digitando apenas números (máscara automática)
    const apenasNumeros = raw.replace(/\D/g, '').slice(0, 8); // Max 8 dígitos (DDMMAAAA)

    let formatado = '';
    if (apenasNumeros.length > 0) {
      const dia = apenasNumeros.slice(0, 2);
      formatado = dia;

      if (apenasNumeros.length > 2) {
        const mes = apenasNumeros.slice(2, 4);
        formatado += '/' + mes;
      }

      if (apenasNumeros.length > 4) {
        const ano = apenasNumeros.slice(4, 8);
        formatado += '/' + ano;
      }
    }

    setDisplayText(formatado);

    // Se completou 8 dígitos (DD/MM/AAAA)
    if (apenasNumeros.length === 8) {
      const d = apenasNumeros.slice(0, 2);
      const m = apenasNumeros.slice(2, 4);
      const y = apenasNumeros.slice(4, 8);
      const numD = parseInt(d, 10);
      const numM = parseInt(m, 10);
      const numY = parseInt(y, 10);

      if (numM >= 1 && numM <= 12 && numD >= 1 && numD <= 31 && numY >= 1900 && numY <= 2100) {
        const iso = `${y}-${m}-${d}`;
        onChange(iso);
      }
    } else if (apenasNumeros.length === 0) {
      onChange('TODAS');
    }
  };

  // Ao perder o foco, formata bonitinho com zeros à esquerda se válido
  const handleBlur = () => {
    if (!displayText.trim()) {
      onChange('TODAS');
      return;
    }
    const iso = displayToIso(displayText);
    if (iso && iso !== 'TODAS') {
      onChange(iso);
      setDisplayText(formatarDataBr(iso));
    }
  };

  // Quando o usuário escolhe pelo calendário nativo do navegador
  const handleNativePickerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const pickedIso = e.target.value;
    if (pickedIso) {
      onChange(pickedIso);
      setDisplayText(isoToDisplay(pickedIso));
    }
  };

  // Abre o seletor nativo de calendário
  const openCalendarPicker = () => {
    if (hiddenDateInputRef.current) {
      try {
        if ('showPicker' in HTMLInputElement.prototype) {
          hiddenDateInputRef.current.showPicker();
        } else {
          hiddenDateInputRef.current.focus();
          hiddenDateInputRef.current.click();
        }
      } catch {
        hiddenDateInputRef.current.focus();
        hiddenDateInputRef.current.click();
      }
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setDisplayText('');
    onChange('TODAS');
  };

  const currentIsoValue = value && value !== 'TODAS' ? normalizeDate(value) : '';

  return (
    <div className={`relative inline-flex items-center group ${className}`}>
      {/* Input de texto visível com máscara estrita brasileira DD/MM/AAAA */}
      <input
        type="text"
        inputMode="numeric"
        value={displayText}
        onChange={handleInputChange}
        onBlur={handleBlur}
        placeholder={placeholder}
        maxLength={10}
        className="w-full bg-zinc-950 border border-zinc-700/80 hover:border-[#06B6D4]/60 focus:border-[#06B6D4] rounded-lg pl-2.5 pr-14 py-1 text-xs font-mono font-bold text-zinc-100 placeholder:text-zinc-600 focus:outline-none transition-colors shadow-inner tracking-wider"
        title="Formato brasileiro: Dia/Mês/Ano (ex: 05/10/2026)"
      />

      <div className="absolute right-1.5 flex items-center gap-1">
        {/* Botão de Limpar (X) */}
        {allowClear && displayText && (
          <button
            type="button"
            onClick={handleClear}
            className="p-1 text-zinc-500 hover:text-white rounded hover:bg-zinc-800 transition-colors cursor-pointer"
            title="Limpar data"
          >
            <X size={12} />
          </button>
        )}

        {/* Botão de abrir calendário */}
        <button
          type="button"
          onClick={openCalendarPicker}
          className="p-1 text-zinc-400 hover:text-[#06B6D4] rounded hover:bg-zinc-800 transition-colors cursor-pointer"
          title="Abrir calendário (O dia vem primeiro: DD/MM/AAAA)"
        >
          <CalendarIcon size={13} className="text-[#06B6D4]" />
        </button>
      </div>

      {/* Input nativo oculto usado exclusivamente para abrir o calendário */}
      <input
        ref={hiddenDateInputRef}
        type="date"
        value={currentIsoValue}
        onChange={handleNativePickerChange}
        min={minDate}
        max={maxDate}
        tabIndex={-1}
        aria-hidden="true"
        className="absolute opacity-0 pointer-events-none w-0 h-0"
      />
    </div>
  );
}
