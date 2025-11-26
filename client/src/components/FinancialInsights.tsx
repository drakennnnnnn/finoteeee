import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, AlertCircle, Target, Zap } from "lucide-react";
import type { Transaction, Subscription } from "@shared/schema";

interface InsightsProps {
  transactions?: Transaction[];
  subscriptions?: Subscription[];
}

export function FinancialInsights({ transactions = [], subscriptions = [] }: InsightsProps) {
  const insights = [];

  // Insight 1: Top spending category
  const categorySpending: { [key: string]: number } = {};
  transactions.filter(t => t.type === "expense").forEach(t => {
    categorySpending[t.category] = (categorySpending[t.category] || 0) + parseFloat(t.amount);
  });
  const topCategory = Object.entries(categorySpending).sort(([, a], [, b]) => b - a)[0];
  if (topCategory) {
    insights.push({
      type: "spending",
      title: `Top Spending Category`,
      value: topCategory[0],
      amount: topCategory[1],
      icon: TrendingUp,
      color: "text-blue-600 dark:text-blue-400",
    });
  }

  // Insight 2: Unused subscriptions warning
  const activeSubCount = subscriptions.filter(s => s.isActive).length;
  if (activeSubCount > 5) {
    insights.push({
      type: "warning",
      title: `${activeSubCount} Active Subscriptions`,
      value: `Consider reviewing unused ones`,
      icon: AlertCircle,
      color: "text-yellow-600 dark:text-yellow-400",
    });
  }

  // Insight 3: Monthly spending trend
  const now = new Date();
  const currentMonthExpenses = transactions
    .filter(t => {
      const tDate = new Date(t.date);
      return t.type === "expense" && 
             tDate.getMonth() === now.getMonth() && 
             tDate.getFullYear() === now.getFullYear();
    })
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
  const lastMonthExpenses = transactions
    .filter(t => {
      const tDate = new Date(t.date);
      return t.type === "expense" && tDate >= lastMonthStart && tDate <= lastMonthEnd;
    })
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const monthTrend = lastMonthExpenses > 0 
    ? ((currentMonthExpenses - lastMonthExpenses) / lastMonthExpenses * 100)
    : 0;

  if (currentMonthExpenses > 0) {
    insights.push({
      type: "trend",
      title: `Monthly Spending`,
      value: `${monthTrend > 0 ? "↑" : "↓"} ${Math.abs(monthTrend).toFixed(1)}% vs last month`,
      amount: currentMonthExpenses,
      icon: Zap,
      color: monthTrend > 10 ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400",
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5" />
          Financial Insights
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {insights.length === 0 ? (
          <p className="text-sm text-muted-foreground">Add transactions to see insights</p>
        ) : (
          insights.map((insight, idx) => (
            <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
              <insight.icon className={`h-5 w-5 mt-0.5 ${insight.color}`} />
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm">{insight.title}</p>
                {insight.amount !== undefined && (
                  <p className="text-lg font-bold">${insight.amount.toFixed(2)}</p>
                )}
                <p className="text-xs text-muted-foreground">{insight.value}</p>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
