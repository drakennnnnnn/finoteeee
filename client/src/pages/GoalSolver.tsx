import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import type { Transaction } from "@shared/schema";
import { Calculator, TrendingUp, AlertCircle } from "lucide-react";

interface GoalBreakdown {
  targetAmount: number;
  deadline: string;
  monthlyRequired: number;
  daysRemaining: number;
  currentSavings: number;
  successProbability: number;
  recommendations: string[];
  habitsToChange: string[];
  investmentNeeded: number;
}

export default function GoalSolver() {
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const [goalAmount, setGoalAmount] = useState("");
  const [deadline, setDeadline] = useState("");
  const [solved, setSolved] = useState<GoalBreakdown | null>(null);

  const currentBalance = transactions.reduce((sum, t) => {
    const amount = parseFloat(t.amount);
    return sum + (t.type === "income" ? amount : -amount);
  }, 0);

  const monthlySavings = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0) * 0.35;

  const solveGoal = () => {
    if (!goalAmount || !deadline) return;

    const target = parseFloat(goalAmount);
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const daysRemaining = Math.max(1, Math.floor((deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));
    const monthsRemaining = Math.max(1, Math.ceil(daysRemaining / 30));

    const totalNeeded = Math.max(0, target - currentBalance);
    const monthlyRequired = totalNeeded / monthsRemaining;
    const currentMonthly = monthlySavings;

    const gap = monthlyRequired - currentMonthly;
    const successProbability = gap > 0 ? Math.max(0, 100 - (gap / monthlyRequired) * 100) : 100;

    const recommendations: string[] = [];
    const habitsToChange: string[] = [];

    if (gap > 0) {
      recommendations.push(`Increase monthly savings by ₹${Math.round(gap).toLocaleString()}`);
      habitsToChange.push("Cut food delivery by 50% (save ₹1,500)");
      habitsToChange.push("Cancel 2 unused subscriptions (save ₹500)");
      habitsToChange.push("Reduce shopping by 30% (save ₹1,000)");
    }

    recommendations.push(`Monthly target: ₹${Math.round(monthlyRequired).toLocaleString()}`);
    recommendations.push(`Current savings: ₹${Math.round(currentMonthly).toLocaleString()}`);
    recommendations.push(`Days remaining: ${daysRemaining}`);

    setSolved({
      targetAmount: target,
      deadline,
      monthlyRequired: Math.round(monthlyRequired),
      daysRemaining,
      currentSavings: Math.round(currentBalance),
      successProbability: Math.round(successProbability),
      recommendations,
      habitsToChange,
      investmentNeeded: Math.round(totalNeeded),
    });
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="heading-goal-solver">Real-Time Goal Solver</h1>
        <p className="text-muted-foreground mt-2">AI calculates exactly how to reach your financial goal</p>
      </div>

      {/* Goal Input */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Set Your Goal
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Target Amount (₹)</label>
            <Input
              type="number"
              placeholder="e.g., 500000"
              value={goalAmount}
              onChange={(e) => setGoalAmount(e.target.value)}
              data-testid="input-goal-amount"
              className="mt-1"
            />
          </div>
          <div>
            <label className="text-sm font-medium">Deadline</label>
            <Input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              data-testid="input-goal-deadline"
              className="mt-1"
            />
          </div>
          <Button onClick={solveGoal} className="w-full" data-testid="button-solve-goal">
            <TrendingUp className="h-4 w-4 mr-2" />
            Solve This Goal
          </Button>
        </CardContent>
      </Card>

      {/* Solution */}
      {solved && (
        <div className="space-y-4">
          {/* Success Probability */}
          <Card
            className={
              solved.successProbability > 70
                ? "border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950"
                : solved.successProbability > 40
                ? "border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-950"
                : "border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950"
            }
          >
            <CardHeader>
              <CardTitle>Success Probability</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <p className="text-4xl font-bold">{solved.successProbability}%</p>
                <p className="text-sm text-muted-foreground mt-1">Likelihood of achieving your goal</p>
              </div>
              <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full ${
                    solved.successProbability > 70
                      ? "bg-green-500"
                      : solved.successProbability > 40
                      ? "bg-yellow-500"
                      : "bg-red-500"
                  }`}
                  style={{ width: `${solved.successProbability}%` }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle>Goal Breakdown</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground">Target Amount</p>
                  <p className="text-xl font-bold">₹{solved.targetAmount.toLocaleString()}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground">Current Balance</p>
                  <p className="text-xl font-bold">₹{solved.currentSavings.toLocaleString()}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground">Amount Needed</p>
                  <p className="text-xl font-bold">₹{solved.investmentNeeded.toLocaleString()}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground">Days Remaining</p>
                  <p className="text-xl font-bold">{solved.daysRemaining}d</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Monthly Plan */}
          <Card>
            <CardHeader>
              <CardTitle>Monthly Savings Plan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950">
                <p className="text-sm text-muted-foreground">Monthly Target</p>
                <p className="text-3xl font-bold">₹{solved.monthlyRequired.toLocaleString()}</p>
              </div>
            </CardContent>
          </Card>

          {/* Habits to Change */}
          {solved.habitsToChange.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5" />
                  Recommended Changes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {solved.habitsToChange.map((habit, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-yellow-50 dark:bg-yellow-950">
                    <p className="text-sm">{habit}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle>AI Recommendations</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {solved.recommendations.map((rec, idx) => (
                <div key={idx} className="p-2 rounded-lg bg-muted/50">
                  <p className="text-sm">{rec}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
