import React, { useMemo, useState } from 'react';
import { ArrowLeft, Calculator, Delete, RotateCcw } from 'lucide-react';
import { Language } from '../utils/translations';

interface Props { language: Language }

function calculate(source: string): number {
  const tokens = source.match(/(?:\\d+\\.?\\d*|\\.\\d+|[+\\-*/()%])/g) || [];
  if (tokens.join('') !== source.replace(/\\s/g, '')) throw new Error('Invalid expression');
  let index = 0;
  const expression = (): number => {
    let value = term();
    while (tokens[index] === '+' || tokens[index] === '-') {
      const op = tokens[index++];
      const right = term();
      value = op === '+' ? value + right : value - right;
    }
    return value;
  };
  const term = (): number => {
    let value = factor();
    while (tokens[index] === '*' || tokens[index] === '/') {
      const op = tokens[index++];
      const right = factor();
      if (op === '/' && right === 0) throw new Error('Cannot divide by zero');
      value = op === '*' ? value * right : value / right;
    }
    return value;
  };
  const factor = (): number => {
    if (tokens[index] === '+') { index++; return factor(); }
    if (tokens[index] === '-') { index++; return -factor(); }
    let value: number;
    if (tokens[index] === '(') {
      index++;
      value = expression();
      if (tokens[index++] !== ')') throw new Error('Missing bracket');
    } else {
      const token = tokens[index++];
      if (!token || !/^(?:\\d+\\.?\\d*|\\.\\d+)$/.test(token)) throw new Error('Invalid number');
      value = Number(token);
    }
    while (tokens[index] === '%') { index++; value /= 100; }
    return value;
  };
  if (!tokens.length) throw new Error('Empty');
  const result = expression();
  if (index !== tokens.length || !Number.isFinite(result)) throw new Error('Invalid expression');
  return result;
}

export const CalculatorView: React.FC<Props> = ({ language }) => {
  const [expression, setExpression] = useState('');
  const [justEvaluated, setJustEvaluated] = useState(false);
  const isGu = language === 'gu';
  const result = useMemo(() => {
    if (!expression) return '';
    try {
      return calculate(expression).toLocaleString(isGu ? 'gu-IN' : 'en-IN', { maximumFractionDigits: 8 });
    } catch { return ''; }
  }, [expression, isGu]);

  const append = (value: string) => {
    setExpression((current) => {
      const base = justEvaluated && /[0-9.(]/.test(value) ? '' : current;
      return base + value;
    });
    setJustEvaluated(false);
  };
  const clear = () => { setExpression(''); setJustEvaluated(false); };
  const backspace = () => { setExpression((current) => current.slice(0, -1)); setJustEvaluated(false); };
  const equals = () => {
    if (!result) return;
    try { setExpression(String(calculate(expression))); setJustEvaluated(true); } catch { /* keep current input */ }
  };

  const keys = [
    { label: 'AC', action: clear, tone: 'text-rose-600 bg-rose-50' },
    { label: '⌫', action: backspace, tone: 'text-slate-700 bg-slate-100' },
    { label: '%', action: () => append('%'), tone: 'text-teal-700 bg-teal-50' },
    { label: '÷', action: () => append('/'), tone: 'text-teal-700 bg-teal-50' },
    { label: '7', action: () => append('7') }, { label: '8', action: () => append('8') }, { label: '9', action: () => append('9') },
    { label: '×', action: () => append('*'), tone: 'text-teal-700 bg-teal-50' },
    { label: '4', action: () => append('4') }, { label: '5', action: () => append('5') }, { label: '6', action: () => append('6') },
    { label: '−', action: () => append('-'), tone: 'text-teal-700 bg-teal-50' },
    { label: '1', action: () => append('1') }, { label: '2', action: () => append('2') }, { label: '3', action: () => append('3') },
    { label: '+', action: () => append('+'), tone: 'text-teal-700 bg-teal-50' },
    { label: '±', action: () => append('-'), tone: 'text-slate-700 bg-slate-100' }, { label: '0', action: () => append('0') },
    { label: '.', action: () => append('.'), tone: 'text-slate-700 bg-slate-100' },
    { label: '=', action: equals, tone: 'text-white bg-gradient-to-br from-slate-800 to-teal-700' },
  ];

  return (
    <section className="mx-auto w-full max-w-md pb-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-3 rounded-2xl bg-gradient-to-br from-slate-800 to-teal-700 text-white shadow-lg"><Calculator className="w-6 h-6" /></div>
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">{isGu ? 'કેલ્ક્યુલેટર' : 'Calculator'}</h1>
          <p className="text-xs text-slate-500">{isGu ? 'ઝડપી અને સરળ ગણતરી' : 'Quick and simple calculations'}</p>
        </div>
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-[0_12px_35px_-20px_rgba(15,42,58,.35)]">
        <div className="min-h-32 rounded-2xl bg-slate-50 border border-slate-100 p-4 flex flex-col justify-end text-right mb-4 overflow-hidden">
          <div className="min-h-8 text-slate-500 text-xl font-medium break-all">{expression.replace(/\\*/g, '×').replace(/\\//g, '÷')}</div>
          <div className="min-h-10 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 break-all">{result || '0'}</div>
        </div>
        <div className="grid grid-cols-4 gap-2.5">
          {keys.map((key, index) => (
            <button key={key.label + index} onClick={key.action}
              className={`min-h-[64px] rounded-2xl text-xl font-bold shadow-sm active:scale-95 transition border border-slate-100 ${key.tone || 'bg-white text-slate-800 hover:bg-slate-50'}`}>
              {key.label}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between mt-4 px-1 text-xs text-slate-400">
          <span>{isGu ? 'AC = સાફ કરો • ⌫ = છેલ્લો અંક કાઢો' : 'AC = Clear • ⌫ = Backspace'}</span>
          <button onClick={clear} className="inline-flex items-center gap-1 text-teal-700 font-semibold"><RotateCcw className="w-3.5 h-3.5" />{isGu ? 'રીસેટ' : 'Reset'}</button>
        </div>
      </div>
    </section>
  );
};
