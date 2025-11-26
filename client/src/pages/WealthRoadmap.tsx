import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Transaction } from "@shared/schema";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

export default function WealthRoadmap() {
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  // Calculate current financial state
  const balance = transactions.reduce((sum, t) => {
    const amount = parseFloat(t.amount);
    return sum + (t.type === "income" ? amount : -amount);
  }, 0);

  const monthlyIncome = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0) / 12;

  const monthlySavings = transactions
    .filter(t => {
      const tDate = new Date(t.date);
      const now = new Date();
      return t.type === "income" && tDate.getMonth() === now.getMonth();
    })
    .reduce((sum, t) => sum + parseFloat(t.amount), 0) * 0.35; // Assume 35% savings

  // Project 5 years ahead
  const projectionData = Array.from({ length: 60 }, (_, i) => {
    const month = i + 1;
    const year = Math.floor(month / 12);
    const conservativeWealth = balance + (monthlySavings * month * 0.8); // 80% conservative
    const optimisticWealth = balance + (monthlySavings * month * 1.3); // 130% with investments
    const currentPath = balance + (monthlySavings * month);

    return {
      month,
      year: year === 0 ? "Now" : `Year ${year}`,
      conservativeWealth: Math.max(0, conservativeWealth),
      currentPath: Math.max(0, currentPath),
      optimisticWealth: Math.max(0, optimisticWealth),
    };
  }).filter((_, i) => i % 12 === 0); // Show yearly

  const riskFactors = [
    { name: "Emergency Fund", score: 65, status: "Good" },
    { name: "Subscription Management", score: 45, status: "Needs Work" },
    { name: "Savings Consistency", score: 72, status: "Excellent" },
    { name: "Income Stability", score: 58, status: "Fair" },
  ];

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="heading-wealth-roadmap">Wealth Roadmap</h1>
        <p className="text-muted-foreground mt-2">Your 5-year financial projection</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Current Wealth</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold" data-testid="text-current-wealth">₹{Math.max(0, balance).toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Monthly Savings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold" data-testid="text-monthly-savings">₹{Math.round(monthlySavings).toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">5-Year Projection</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold" data-testid="text-projection">₹{Math.round(balance + (monthlySavings * 60)).toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>

      {/* Projection Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Wealth Projection (5 Years)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={projectionData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis />
              <Tooltip 
                formatter={(value) => `₹${(value as number).toLocaleString()}`}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="conservativeWealth" 
                stroke="hsl(var(--destructive))"
                name="Conservative (80% savings)"
              />
              <Line 
                type="monotone" 
                dataKey="currentPath" 
                stroke="hsl(var(--primary))"
                name="Current Path"
                strokeWidth={2}
              />
              <Line 
                type="monotone" 
                dataKey="optimisticWealth" 
                stroke="hsl(var(--primary)/0.6)"
                name="Optimistic (investments)"
                strokeDasharray="5 5"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Risk Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Risk & Health Factors</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {riskFactors.map((factor) => (
            <div key={factor.name} className="space-y-1">
              <div className="flex justify-between items-center">
                <span className="font-medium">{factor.name}</span>
                <Badge 
                  variant={factor.status === "Excellent" ? "default" : factor.status === "Good" ? "secondary" : "outline"}
                  data-testid={`badge-${factor.name.toLowerCase().replace(/\s/g, '-')}`}
                >
                  {factor.status}
                </Badge>
              </div>
              <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-primary h-full transition-all"
                  style={{ width: `${factor.score}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">{factor.score}/100</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Suggestions */}
      <Card>
        <CardHeader>
          <CardTitle>Recommended Actions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="p-3 rounded-lg bg-yellow-50 dark:bg-yellow-950">
            <p className="font-semibold text-sm">1. Increase Monthly Savings</p>
            <p className="text-sm text-muted-foreground mt-1">Every ₹1,000 extra/month = ₹60,000 more in 5 years</p>
          </div>
          <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950">
            <p className="font-semibold text-sm">2. Reduce Subscriptions</p>
            <p className="text-sm text-muted-foreground mt-1">Cut unused subscriptions to save ₹2,000-5,000/month</p>
          </div>
          <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950">
            <p className="font-semibold text-sm">3. Build 3-Month Emergency Fund</p>
            <p className="text-sm text-muted-foreground mt-1">Target: ₹{Math.round(monthlyIncome * 3).toLocaleString()}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
