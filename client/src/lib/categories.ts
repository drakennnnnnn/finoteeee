import { 
  Utensils, 
  Plane, 
  ShoppingBag, 
  FileText, 
  RefreshCcw, 
  ShoppingCart, 
  Heart, 
  MoreHorizontal,
  DollarSign,
  Briefcase,
  Gift,
  Home
} from "lucide-react";

export const EXPENSE_CATEGORIES = [
  { value: "Food", label: "Food", icon: Utensils, color: "hsl(var(--chart-1))" },
  { value: "Travel", label: "Travel", icon: Plane, color: "hsl(var(--chart-2))" },
  { value: "Shopping", label: "Shopping", icon: ShoppingBag, color: "hsl(var(--chart-3))" },
  { value: "Bills", label: "Bills", icon: FileText, color: "hsl(var(--chart-4))" },
  { value: "Subscriptions", label: "Subscriptions", icon: RefreshCcw, color: "hsl(var(--chart-5))" },
  { value: "Groceries", label: "Groceries", icon: ShoppingCart, color: "hsl(var(--chart-1))" },
  { value: "Health", label: "Health", icon: Heart, color: "hsl(var(--chart-2))" },
  { value: "Others", label: "Others", icon: MoreHorizontal, color: "hsl(var(--chart-3))" },
] as const;

export const INCOME_CATEGORIES = [
  { value: "Salary", label: "Salary", icon: DollarSign, color: "hsl(var(--chart-1))" },
  { value: "Freelance", label: "Freelance", icon: Briefcase, color: "hsl(var(--chart-2))" },
  { value: "Investment", label: "Investment", icon: MoreHorizontal, color: "hsl(var(--chart-3))" },
  { value: "Gift", label: "Gift", icon: Gift, color: "hsl(var(--chart-4))" },
  { value: "Rental", label: "Rental", icon: Home, color: "hsl(var(--chart-5))" },
  { value: "Others", label: "Others", icon: MoreHorizontal, color: "hsl(var(--chart-1))" },
] as const;

export const PAYMENT_MODES = [
  { value: "cash", label: "Cash" },
  { value: "card", label: "Card" },
  { value: "upi", label: "UPI" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "other", label: "Other" },
] as const;

export function getCategoryIcon(category: string, type: "expense" | "income" = "expense") {
  const categories = type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const found = categories.find(c => c.value === category);
  return found?.icon || MoreHorizontal;
}

export function getCategoryColor(category: string, type: "expense" | "income" = "expense") {
  const categories = type === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const found = categories.find(c => c.value === category);
  return found?.color || "hsl(var(--muted))";
}
