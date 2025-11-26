import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { ArrowUpIcon, ArrowDownIcon, DollarSign, TrendingUp, CreditCard, Bell, Download } from "lucide-react";
import { formatCurrency } from "@/lib/utils-finance";
import type { Transaction, Subscription, Alert } from "@shared/schema";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { FinancialInsights } from "@/components/FinancialInsights";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { EXPENSE_CATEGORIES } from "@/lib/categories";

export default function Dashboard() {
  const { data: transactions, isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const { data: subscriptions } = useQuery<Subscription[]>({
    queryKey: ["/api/subscriptions"],
  });

  const { data: alerts } = useQuery<Alert[]>({
    queryKey: ["/api/alerts"],
  });

  // Calculate metrics
  const totalBalance = transactions?.reduce((sum, t) => {
    const amount = parseFloat(t.amount);
    return sum + (t.type === "income" ? amount : -amount);
  }, 0) || 0;

  const totalExpenses = transactions?.filter(t => t.type === "expense")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;

  const totalIncome = transactions?.filter(t => t.type === "income")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;

  const monthlySubscriptions = subscriptions?.filter(s => s.isActive)
    .reduce((sum, s) => sum + parseFloat(s.amount), 0) || 0;

  const unreadAlerts = alerts?.filter(a => !a.isRead).length || 0;

  // Category breakdown for pie chart
  const categoryData = EXPENSE_CATEGORIES.map(cat => {
    const total = transactions?.filter(t => t.type === "expense" && t.category === cat.value)
      .reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;
    return {
      name: cat.label,
      value: total,
      color: cat.color,
    };
  }).filter(d => d.value > 0);

  // Last 7 days trend
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - i));
    return date;
  });

  const trendData = last7Days.map(date => {
    const dayTransactions = transactions?.filter(t => {
      const tDate = new Date(t.date);
      return tDate.toDateString() === date.toDateString();
    }) || [];

    const expenses = dayTransactions.filter(t => t.type === "expense")
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const income = dayTransactions.filter(t => t.type === "income")
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    return {
      date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      expenses,
      income,
    };
  });

  if (transactionsLoading) {
    return (
      <div className="p-6 space-y-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-4 rounded" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-8 w-32 mb-2" />
                <Skeleton className="h-3 w-20" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Weekly summary
  const thisWeekStart = new Date();
  thisWeekStart.setDate(thisWeekStart.getDate() - thisWeekStart.getDay());
  const thisWeekExpenses = transactions?.filter(t => {
    const tDate = new Date(t.date);
    return t.type === "expense" && tDate >= thisWeekStart;
  }).reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;

  const lastWeekStart = new Date(thisWeekStart);
  lastWeekStart.setDate(lastWeekStart.getDate() - 7);
  const lastWeekStart2 = new Date(lastWeekStart);
  lastWeekStart2.setDate(lastWeekStart2.getDate() - 1);
  const lastWeekExpenses = transactions?.filter(t => {
    const tDate = new Date(t.date);
    return t.type === "expense" && tDate >= lastWeekStart && tDate < thisWeekStart;
  }).reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;

  const weeklyTrend = lastWeekExpenses > 0 ? ((thisWeekExpenses - lastWeekExpenses) / lastWeekExpenses * 100) : 0;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight" data-testid="text-page-title">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here's your financial overview.</p>
      </div>

      {/* Weekly Summary Alert */}
      {thisWeekExpenses > 0 && (
        <Card className={weeklyTrend > 10 ? "border-yellow-200 dark:border-yellow-800" : "border-green-200 dark:border-green-800"}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">This Week's Spending</p>
                <p className="text-2xl font-bold">${thisWeekExpenses.toFixed(2)}</p>
                <p className={`text-xs mt-1 ${weeklyTrend > 10 ? "text-yellow-600 dark:text-yellow-400" : "text-green-600 dark:text-green-400"}`}>
                  {weeklyTrend > 0 ? "↑" : "↓"} {Math.abs(weeklyTrend).toFixed(1)}% vs last week
                </p>
              </div>
              <div className="text-right text-xs text-muted-foreground">
                <p>Last week: ${lastWeekExpenses.toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Metric Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Balance</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-balance">
              {formatCurrency(totalBalance)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Net worth across all accounts
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <ArrowDownIcon className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive" data-testid="text-total-expenses">
              {formatCurrency(totalExpenses)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              All time spending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Income</CardTitle>
            <ArrowUpIcon className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary" data-testid="text-total-income">
              {formatCurrency(totalIncome)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              All time earnings
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-subscription-total">
              {formatCurrency(monthlySubscriptions)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {subscriptions?.filter(s => s.isActive).length || 0} active subscriptions
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Alerts */}
      {unreadAlerts > 0 && (
        <Card className="border-destructive">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Active Alerts
            </CardTitle>
            <Badge variant="destructive">{unreadAlerts}</Badge>
          </CardHeader>
          <CardContent>
            <p className="text-sm">
              You have {unreadAlerts} unread alert{unreadAlerts !== 1 ? "s" : ""}. Check your alerts page for details.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Charts */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Spending by Category</CardTitle>
          </CardHeader>
          <CardContent>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => entry.name}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value as number)} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                No expense data yet
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>7-Day Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value) => formatCurrency(value as number)} />
                <Legend />
                <Line type="monotone" dataKey="expenses" stroke="hsl(var(--destructive))" name="Expenses" />
                <Line type="monotone" dataKey="income" stroke="hsl(var(--primary))" name="Income" />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {transactions && transactions.length > 0 ? (
            <div className="space-y-4">
              {transactions.slice(0, 5).map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 rounded-lg border"
                  data-testid={`transaction-${transaction.id}`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="h-10 w-10 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: `${EXPENSE_CATEGORIES[0].color}15` }}
                    >
                      <span className="text-lg">{transaction.type === "expense" ? "−" : "+"}</span>
                    </div>
                    <div>
                      <p className="font-medium">{transaction.category}</p>
                      <p className="text-sm text-muted-foreground">{transaction.description || "No description"}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${transaction.type === "expense" ? "text-destructive" : "text-primary"}`}>
                      {transaction.type === "expense" ? "−" : "+"}{formatCurrency(transaction.amount)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(transaction.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No transactions yet. Add your first transaction to get started!</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
