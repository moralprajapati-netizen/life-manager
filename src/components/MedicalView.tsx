import React, { useState } from 'react';
import {
  HeartPulse,
  Plus,
  Trash2,
  X,
  Pill,
  Sunrise,
  SunMedium,
  Sunset,
  Moon,
  Stethoscope,
  CalendarDays,
  FileText,
} from 'lucide-react';
import { MedicalRecord } from '../types';
import { Language, TRANSLATIONS } from '../utils/translations';

interface MedicalViewProps {
  medicalList: MedicalRecord[];
  language: Language;
  onAddMedical: (med: Omit<MedicalRecord, 'id' | 'createdAt'>) => void;
  onToggleActive: (med: MedicalRecord) => void;
  onDeleteMedical: (id: string) => void;
}

export const MedicalView: React.FC<MedicalViewProps> = ({
  medicalList,
  language,
  onAddMedical,
  onToggleActive,
  onDeleteMedical,
}) => {
  const t = TRANSLATIONS[language];
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [nextVisit, setNextVisit] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedSlots, setSelectedSlots] = useState<('Morning' | 'Afternoon' | 'Evening' | 'Night')[]>(['Morning']);

  const timeSlots = [
    { id: 'Morning' as const, labelGu: 'સવાર', labelEn: 'Morning', Icon: Sunrise },
    { id: 'Afternoon' as const, labelGu: 'બપોર', labelEn: 'Afternoon', Icon: SunMedium },
    { id: 'Evening' as const, labelGu: 'સાંજ', labelEn: 'Evening', Icon: Sunset },
    { id: 'Night' as const, labelGu: 'રાત્રિ', labelEn: 'Night', Icon: Moon },
  ];

  const getSlotMeta = (slot: 'Morning' | 'Afternoon' | 'Evening' | 'Night') => {
    const found = timeSlots.find((s) => s.id === slot);
    return found || timeSlots[0];
  };

  const toggleSlot = (slot: 'Morning' | 'Afternoon' | 'Evening' | 'Night') => {
    if (selectedSlots.includes(slot)) {
      if (selectedSlots.length > 1) setSelectedSlots(selectedSlots.filter((s) => s !== slot));
    } else {
      setSelectedSlots([...selectedSlots, slot]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onAddMedical({
      medicineName: name.trim(),
      dosage: dosage.trim() || (language === 'gu' ? '૧ ગોળી જમ્યા પછી' : '1 tablet after meal'),
      timeSlots: selectedSlots,
      doctorName: doctorName.trim(),
      nextVisitDate: nextVisit,
      notes: notes.trim(),
      isActive: true,
    });
    setName('');
    setDosage('');
    setDoctorName('');
    setNextVisit('');
    setNotes('');
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-4 pb-12 animate-in fade-in">
      <div className="bg-gradient-to-br from-slate-900 via-emerald-950 to-stone-900 rounded-3xl p-5 text-white shadow-xl flex justify-between items-center gap-2">
        <div>
          <span className="text-xs font-medium text-emerald-200/80">
            {language === 'gu' ? 'દવા અને સ્વાસ્થ્ય ડાયરી' : 'Health & Medicine Diary'}
          </span>
          <h2 className="text-3xl font-extrabold mt-0.5 tabular-nums tracking-tight drop-shadow-sm">
            {medicalList.filter((m) => m.isActive).length}{' '}
            {language === 'gu' ? 'ચાલુ દવાઓ' : 'Active Meds'}
          </h2>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="apk-btn-3d flex items-center space-x-1.5 px-3.5 py-2.5 min-h-[44px] bg-gradient-to-b from-emerald-500 to-teal-600 text-white rounded-2xl font-bold text-xs whitespace-nowrap"
        >
          <Plus className="w-4 h-4 stroke-[2.75]" />
          <span>{language === 'gu' ? 'દવા ઉમેરો' : 'Add Medicine'}</span>
        </button>
      </div>

      <div className="space-y-3">
        {medicalList.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 text-center border border-dashed border-stone-200">
            <HeartPulse className="w-8 h-8 mx-auto text-emerald-500 mb-2" />
            <p className="text-stone-400 text-sm">
              {language === 'gu' ? 'કોઈ દવા નોંધાયેલ નથી.' : 'No medicine records yet.'}
            </p>
          </div>
        ) : (
          medicalList.map((med) => (
            <div
              key={med.id}
              className={`rounded-3xl p-4 border transition ${
                med.isActive ? 'bg-white border-stone-200/80 shadow-sm' : 'bg-stone-50 border-stone-100 opacity-70'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start space-x-3">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 apk-icon-3d text-white flex items-center justify-center shrink-0">
                    <Pill className="w-5 h-5 stroke-[2.1]" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-stone-900">{med.medicineName}</h4>
                    <p className="text-xs text-emerald-700 font-semibold mt-0.5">{med.dosage}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-stone-600">
                      {med.timeSlots.map((slot) => {
                        const meta = getSlotMeta(slot);
                        const SlotIcon = meta.Icon;
                        return (
                          <span
                            key={slot}
                            className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-800 font-semibold text-[11px]"
                          >
                            <SlotIcon className="w-3 h-3" />
                            <span>{language === 'gu' ? meta.labelGu : meta.labelEn}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-1.5 shrink-0">
                  <button
                    onClick={() => onToggleActive(med)}
                    className={`text-xs px-2.5 py-1 rounded-lg font-bold ${
                      med.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'
                    }`}
                  >
                    {med.isActive ? (language === 'gu' ? 'ચાલુ' : 'Active') : (language === 'gu' ? 'બંધ' : 'Stopped')}
                  </button>
                  <button
                    onClick={() => onDeleteMedical(med.id)}
                    className="p-2 rounded-lg hover:bg-rose-50 text-stone-400 hover:text-rose-600 transition"
                    title={t.delete}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {(med.doctorName || med.nextVisitDate) && (
                <div className="mt-3 pt-2.5 border-t border-stone-100 flex flex-wrap items-center gap-4 text-xs text-stone-600">
                  {med.doctorName && (
                    <span className="inline-flex items-center gap-1.5">
                      <Stethoscope className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{med.doctorName}</span>
                    </span>
                  )}
                  {med.nextVisitDate && (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-orange-600 tabular-nums">
                      <CalendarDays className="w-3.5 h-3.5" />
                      <span>{med.nextVisitDate}</span>
                    </span>
                  )}
                </div>
              )}
              {med.notes && (
                <p className="text-xs text-stone-500 mt-2 bg-stone-50 p-2.5 rounded-xl flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 shrink-0 text-stone-400" />
                  <span>{med.notes}</span>
                </p>
              )}
            </div>
          ))
        )}
      </div>

      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 space-y-3.5 max-h-[88dvh] overflow-y-auto safe-bottom">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                  <Pill className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-stone-900 text-base">
                  {language === 'gu' ? 'નવી દવા ઉમેરો' : 'Add Medicine'}
                </h3>
              </div>
              <button onClick={() => setIsAddModalOpen(false)} className="p-1.5 rounded-full hover:bg-stone-100">
                <X className="w-5 h-5 text-stone-500" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <input
                type="text"
                required
                placeholder={language === 'gu' ? 'દવાનું નામ *' : 'Medicine Name *'}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm"
              />
              <input
                type="text"
                placeholder={language === 'gu' ? 'માત્રા / ડોઝ (દા.ત. ૧ ગોળી જમ્યા પછી)' : 'Dosage (e.g. 1 tablet after meal)'}
                value={dosage}
                onChange={(e) => setDosage(e.target.value)}
                className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm"
              />
              <div className="grid grid-cols-4 gap-1.5">
                {timeSlots.map((slot) => {
                  const SlotIcon = slot.Icon;
                  return (
                    <button
                      type="button"
                      key={slot.id}
                      onClick={() => toggleSlot(slot.id)}
                      className={`p-2 rounded-xl text-center text-xs font-bold border flex flex-col items-center gap-1 transition ${
                        selectedSlots.includes(slot.id)
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-stone-50 border-stone-200 text-stone-700'
                      }`}
                    >
                      <SlotIcon className="w-4 h-4" />
                      <span>{language === 'gu' ? slot.labelGu : slot.labelEn}</span>
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder={language === 'gu' ? 'ડોક્ટરનું નામ' : 'Doctor Name'}
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm"
                />
                <input
                  type="date"
                  value={nextVisit}
                  onChange={(e) => setNextVisit(e.target.value)}
                  className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm"
                />
              </div>
              <input
                type="text"
                placeholder={language === 'gu' ? 'વિશેષ સૂચના' : 'Special Instructions'}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 border border-stone-200 rounded-xl text-sm"
              />
              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="flex-1 min-h-[44px] py-2 border border-stone-200 rounded-xl text-xs font-bold text-stone-600"
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="apk-btn-3d flex-1 min-h-[44px] py-2 bg-gradient-to-b from-emerald-500 to-teal-600 text-white rounded-xl text-xs font-bold"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

