import React from 'react';
import { 
  Utensils, 
  Car, 
  Home as HomeIcon, 
  Play, 
  Heart, 
  Zap, 
  HelpCircle, 
  ShoppingBag, 
  Coffee, 
  Film, 
  Plane, 
  Gift, 
  Pill, 
  Dumbbell, 
  Stethoscope, 
  CreditCard, 
  ShieldCheck, 
  FileText, 
  GraduationCap, 
  ShoppingCart,
  Droplets,
  Fuel,
  Bus
} from 'lucide-react-native';
import { ExpenseCategory, BudgetCategory } from '@/constants';

export const CATEGORY_ICONS: Record<string, React.ComponentType<any>> = {
  // Expense Categories
  [ExpenseCategory.RENT]: HomeIcon,
  [ExpenseCategory.MORTGAGE]: HomeIcon,
  [ExpenseCategory.UTILITIES]: Droplets,
  [ExpenseCategory.GAS]: Fuel,
  [ExpenseCategory.PUBLIC_TRANSIT]: Bus,
  [ExpenseCategory.CAR_PAYMENT]: Car,
  [ExpenseCategory.PARKING]: Car,
  [ExpenseCategory.GROCERIES]: ShoppingCart,
  [ExpenseCategory.DINING_OUT]: Utensils,
  [ExpenseCategory.COFFEE]: Coffee,
  [ExpenseCategory.ENTERTAINMENT]: Film,
  [ExpenseCategory.SHOPPING]: ShoppingBag,
  [ExpenseCategory.SUBSCRIPTIONS]: Play,
  [ExpenseCategory.TRAVEL]: Plane,
  [ExpenseCategory.GIFTS]: Gift,
  [ExpenseCategory.PHARMACY]: Pill,
  [ExpenseCategory.GYM]: Dumbbell,
  [ExpenseCategory.DOCTOR]: Stethoscope,
  [ExpenseCategory.LOAN_PAYMENT]: CreditCard,
  [ExpenseCategory.INSURANCE]: ShieldCheck,
  [ExpenseCategory.TAXES]: FileText,
  [ExpenseCategory.EDUCATION]: GraduationCap,
  [ExpenseCategory.OTHER]: HelpCircle,

  // Budget Categories
  [BudgetCategory.HOUSING]: HomeIcon,
  [BudgetCategory.TRANSPORT]: Car,
  [BudgetCategory.FOOD]: Utensils,
  [BudgetCategory.LIFESTYLE]: Play,
  [BudgetCategory.HEALTH]: Heart,
  [BudgetCategory.FINANCE]: CreditCard
};

export const CATEGORY_COLORS: Record<string, string> = {
  // Expense Categories
  [ExpenseCategory.RENT]: '#FF6B6B',
  [ExpenseCategory.MORTGAGE]: '#FF6B6B',
  [ExpenseCategory.UTILITIES]: '#54A0FF',
  [ExpenseCategory.GAS]: '#FF9F43',
  [ExpenseCategory.PUBLIC_TRANSIT]: '#5F27CD',
  [ExpenseCategory.CAR_PAYMENT]: '#5F27CD',
  [ExpenseCategory.PARKING]: '#5F27CD',
  [ExpenseCategory.GROCERIES]: '#1DD1A1',
  [ExpenseCategory.DINING_OUT]: '#FF9F43',
  [ExpenseCategory.COFFEE]: '#FF9F43',
  [ExpenseCategory.ENTERTAINMENT]: '#54A0FF',
  [ExpenseCategory.SHOPPING]: '#1DD1A1',
  [ExpenseCategory.SUBSCRIPTIONS]: '#54A0FF',
  [ExpenseCategory.TRAVEL]: '#5F27CD',
  [ExpenseCategory.GIFTS]: '#FF6B6B',
  [ExpenseCategory.PHARMACY]: '#1DD1A1',
  [ExpenseCategory.GYM]: '#1DD1A1',
  [ExpenseCategory.DOCTOR]: '#FF6B6B',
  [ExpenseCategory.LOAN_PAYMENT]: '#00D2D3',
  [ExpenseCategory.INSURANCE]: '#00D2D3',
  [ExpenseCategory.TAXES]: '#00D2D3',
  [ExpenseCategory.EDUCATION]: '#5F27CD',
  [ExpenseCategory.OTHER]: '#00D2D3',

  // Budget Categories
  [BudgetCategory.HOUSING]: '#FF6B6B',
  [BudgetCategory.TRANSPORT]: '#5F27CD',
  [BudgetCategory.FOOD]: '#1DD1A1',
  [BudgetCategory.LIFESTYLE]: '#54A0FF',
  [BudgetCategory.HEALTH]: '#FF9F43',
  [BudgetCategory.FINANCE]: '#00D2D3',
};

interface CategoryIconProps {
  category: string;
  size?: number;
  color?: string;
}

export const CategoryIcon = ({ category, size = 20, color }: CategoryIconProps) => {
  const Icon = CATEGORY_ICONS[category] || HelpCircle;
  const iconColor = color || CATEGORY_COLORS[category] || '#00D2D3';
  return <Icon size={size} color={iconColor} />;
};
