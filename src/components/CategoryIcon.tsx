import React from 'react';
import {
  Utensils,
  ShoppingBasket,
  Car,
  ShoppingBag,
  Zap,
  Home,
  HeartPulse,
  GraduationCap,
  CalendarClock,
  Shield,
  Film,
  Sparkles,
  Fuel,
  Gift,
  TrendingUp,
  Briefcase,
  Store,
  Laptop,
  Percent,
  Award,
  RotateCcw,
  Coins,
  Layers,
  Receipt,
  Pill,
  FileCheck2,
  Cake,
  User,
  Bell,
  Wrench,
} from 'lucide-react';
import { ReminderType } from '../types';

export const CategoryIcon: React.FC<{ category: string; className?: string }> = ({
  category,
  className = 'w-4 h-4',
}) => {
  switch (category) {
    case 'Food':
      return <Utensils className={className} />;
    case 'Grocery':
      return <ShoppingBasket className={className} />;
    case 'Travel':
      return <Car className={className} />;
    case 'Shopping':
      return <ShoppingBag className={className} />;
    case 'Bills':
      return <Zap className={className} />;
    case 'Rent':
    case 'Rent Income':
      return <Home className={className} />;
    case 'Medical':
      return <HeartPulse className={className} />;
    case 'Education':
      return <GraduationCap className={className} />;
    case 'EMI':
      return <CalendarClock className={className} />;
    case 'Insurance':
      return <Shield className={className} />;
    case 'Entertainment':
      return <Film className={className} />;
    case 'Personal Care':
      return <Sparkles className={className} />;
    case 'Vehicle':
      return <Fuel className={className} />;
    case 'Family & Gifts':
    case 'Gift':
      return <Gift className={className} />;
    case 'Salary':
      return <Briefcase className={className} />;
    case 'Business':
      return <Store className={className} />;
    case 'Freelance':
      return <Laptop className={className} />;
    case 'Investment':
      return <TrendingUp className={className} />;
    case 'Interest':
      return <Percent className={className} />;
    case 'Bonus':
      return <Award className={className} />;
    case 'Refund':
      return <RotateCcw className={className} />;
    case 'Other Income':
      return <Coins className={className} />;
    default:
      return <Layers className={className} />;
  }
};

export function getCategoryGradient(category: string, isIncome = false): string {
  switch (category) {
    case 'Food':
      return 'from-orange-400 to-rose-500';
    case 'Grocery':
      return 'from-emerald-400 to-teal-600';
    case 'Travel':
      return 'from-sky-400 to-blue-600';
    case 'Shopping':
      return 'from-pink-400 to-fuchsia-600';
    case 'Bills':
      return 'from-amber-400 to-orange-600';
    case 'Rent':
    case 'Rent Income':
      return 'from-indigo-400 to-blue-600';
    case 'Medical':
      return 'from-rose-400 to-red-600';
    case 'Education':
      return 'from-violet-500 to-purple-700';
    case 'EMI':
      return 'from-indigo-500 to-violet-600';
    case 'Insurance':
      return 'from-cyan-500 to-blue-600';
    case 'Entertainment':
      return 'from-purple-500 to-pink-600';
    case 'Personal Care':
      return 'from-rose-400 to-pink-500';
    case 'Vehicle':
      return 'from-amber-500 to-red-500';
    case 'Family & Gifts':
    case 'Gift':
      return 'from-pink-500 to-rose-600';
    case 'Salary':
      return 'from-emerald-500 to-green-600';
    case 'Business':
      return 'from-blue-500 to-indigo-600';
    case 'Freelance':
      return 'from-teal-400 to-cyan-600';
    case 'Investment':
      return isIncome ? 'from-emerald-500 to-teal-600' : 'from-teal-500 to-emerald-700';
    case 'Interest':
      return 'from-lime-500 to-emerald-600';
    case 'Bonus':
      return 'from-amber-400 to-orange-500';
    case 'Refund':
      return 'from-cyan-400 to-sky-600';
    case 'Other Income':
      return 'from-emerald-400 to-teal-600';
    default:
      return isIncome ? 'from-emerald-500 to-teal-600' : 'from-slate-500 to-stone-700';
  }
}

export const Category3DIcon: React.FC<{
  category: string;
  isIncome?: boolean;
  size?: 'sm' | 'md';
}> = ({ category, isIncome = false, size = 'md' }) => {
  const grad = getCategoryGradient(category, isIncome);
  const boxCls = size === 'sm' ? 'w-8 h-8 rounded-xl' : 'w-11 h-11 rounded-2xl';
  const iconCls = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
  return (
    <div
      className={`${boxCls} bg-gradient-to-br ${grad} apk-icon-3d text-white flex items-center justify-center shrink-0`}
    >
      <CategoryIcon category={category} className={`${iconCls} stroke-[2.1] drop-shadow-sm`} />
    </div>
  );
};

export const ReminderTypeIcon: React.FC<{ type: ReminderType; className?: string }> = ({
  type,
  className = 'w-4 h-4',
}) => {
  switch (type) {
    case 'bill':
      return <Receipt className={className} />;
    case 'medicine':
      return <Pill className={className} />;
    case 'insurance':
      return <Shield className={className} />;
    case 'service':
      return <Wrench className={className} />;
    case 'document':
      return <FileCheck2 className={className} />;
    case 'birthday':
      return <Cake className={className} />;
    case 'investment':
      return <TrendingUp className={className} />;
    case 'personal':
      return <User className={className} />;
    default:
      return <Bell className={className} />;
  }
};

export function getReminderTypeGradient(type: ReminderType): string {
  switch (type) {
    case 'bill':
      return 'from-amber-400 to-orange-600';
    case 'medicine':
      return 'from-emerald-400 to-teal-600';
    case 'insurance':
      return 'from-sky-400 to-blue-600';
    case 'service':
      return 'from-indigo-400 to-violet-600';
    case 'document':
      return 'from-cyan-500 to-blue-600';
    case 'birthday':
      return 'from-pink-400 to-rose-600';
    case 'investment':
      return 'from-teal-400 to-emerald-600';
    case 'personal':
      return 'from-violet-400 to-purple-600';
    default:
      return 'from-orange-400 to-amber-600';
  }
}

export const Reminder3DIcon: React.FC<{ type: ReminderType; size?: 'sm' | 'md' }> = ({
  type,
  size = 'md',
}) => {
  const grad = getReminderTypeGradient(type);
  const boxCls = size === 'sm' ? 'w-8 h-8 rounded-xl' : 'w-10 h-10 rounded-2xl';
  const iconCls = size === 'sm' ? 'w-4 h-4' : 'w-[18px] h-[18px]';
  return (
    <div
      className={`${boxCls} bg-gradient-to-br ${grad} apk-icon-3d text-white flex items-center justify-center shrink-0`}
    >
      <ReminderTypeIcon type={type} className={`${iconCls} stroke-[2.1] drop-shadow-sm`} />
    </div>
  );
};
