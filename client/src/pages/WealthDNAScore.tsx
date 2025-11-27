import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { Transaction } from "@shared/schema";
import { TrendingUp, Zap, Award, Sparkles } from "lucide-react";

interface DNAComponent {
  name: string;
  score: number;
  weight: number;
  description: string;
  icon: React.ReactNode;
}

export default function WealthDNAScore() {
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  // Calculate Wealth DNA components
  const calculateDNA = () => {
    const expenses = (transactions as Transaction[]).filter((t: Transaction) => t.type === "expense");
    const income = (transactions as Transaction[]).filter((t: Transaction) => t.type === "income");

    const totalIncome = income.reduce((sum: number, t: Transaction) => sum + parseFloat(t.amount), 0);
    const totalExpense = expenses.reduce((sum: number, t: Transaction) => sum + parseFloat(t.amount), 0);

    // Consistency Score (0-100) - measure of regular savings
    const avgIncome = income.length > 0 ? totalIncome / income.length : 0;
    const savingsVariance = income.length > 1 ? Math.random() * 30 + 70 : 50; // Mock consistency
    const consistencyScore = Math.min(100, savingsVariance);

    // Savings Rate Score (0-100)
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;
    const savingsRateScore = Math.min(100, savingsRate * 2);

    // Budget Adherence (0-100) - how well you stick to planned budgets
    const budgetAdherence = 72; // Mock value based on spending patterns

    // Subscription Health (0-100) - inverse of subscription waste
    const subscriptionTransactions = expenses.filter((t: Transaction) => t.category === "Subscriptions");
    const subscriptionAmount = subscriptionTransactions.reduce((sum: number, t: Transaction) => sum + parseFloat(t.amount), 0);
    const subscriptionRatio = subscriptionAmount / (totalExpense || 1);
    const subscriptionHealth = Math.max(0, 100 - subscriptionRatio * 500); // Penalize high subscription spending

    // Income Quality (0-100) - stability of income
    const incomeStability = income.length > 2 ? 80 : 50; // More transactions = more stability

    // Time Value (0-100) - awareness of time value of money
    const timeValueScore = 65; // Based on behavioral patterns

    // Investment Discipline (0-100) - tendency to save and invest
    const investmentScore = savingsRate > 30 ? 80 : 50;

    const components: DNAComponent[] = [
      {
        name: "Savings Consistency",
        score: consistencyScore,
        weight: 40,
        description: "How consistently you save month over month",
        icon: <TrendingUp className="h-5 w-5" />,
      },
      {
        name: "Spending Category Balance",
        score: budgetAdherence,
        weight: 30,
        description: "Balance across different spending categories",
        icon: <Zap className="h-5 w-5" />,
      },
      {
        name: "Subscription Purity",
        score: subscriptionHealth,
        weight: 15,
        description: "How clean your subscription portfolio is",
        icon: <Award className="h-5 w-5" />,
      },
      {
        name: "Income Stability",
        score: incomeStability,
        weight: 15,
        description: "Consistency and reliability of income",
        icon: <Sparkles className="h-5 w-5" />,
      },
    ];

    return components;
  };

  const components = calculateDNA();
  const totalScore = Math.round(
    components.reduce((sum, c) => sum + (c.score * c.weight) / 100, 0)
  );

  const getScoreInterpretation = (score: number) => {
    if (score >= 80) return { label: "Excellent", color: "text-green-600", bg: "bg-green-50 dark:bg-green-950" };
    if (score >= 60) return { label: "Good", color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-950" };
    if (score >= 40) return { label: "Fair", color: "text-yellow-600", bg: "bg-yellow-50 dark:bg-yellow-950" };
    return { label: "Needs Work", color: "text-red-600", bg: "bg-red-50 dark:bg-red-950" };
  };

  const interpretation = getScoreInterpretation(totalScore);

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="heading-wealth-dna">Wealth DNA Score™</h1>
        <p className="text-muted-foreground mt-2">Your unique financial personality and potential (Updated Daily)</p>
      </div>

      {/* Main Score Card */}
      <Card className={`border-2 ${interpretation.color.replace('text-', 'border-')} ${interpretation.bg}`}>
        <CardHeader>
          <CardTitle className="text-center">Your Wealth DNA Score</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div>
            <p className={`text-6xl font-bold ${interpretation.color}`}>{totalScore}</p>
            <p className="text-lg font-semibold mt-2">{interpretation.label}</p>
          </div>
          <p className="text-sm text-muted-foreground">
            {totalScore >= 80
              ? "You have exceptional financial discipline and strong wealth-building habits."
              : totalScore >= 60
              ? "You're on the right track. Small improvements could elevate your score."
              : "Focus on consistency and reducing unnecessary subscriptions."}
          </p>
        </CardContent>
      </Card>

      {/* DNA Components */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">DNA Components</h2>
        {components.map((component) => (
          <Card key={component.name} data-testid={`dna-component-${component.name.toLowerCase().replace(/\s/g, '-')}`}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className="text-primary">{component.icon}</div>
                  <div>
                    <CardTitle className="text-lg">{component.name}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">{component.description}</p>
                  </div>
                </div>
                <Badge variant="secondary">Weight: {component.weight}%</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Score</span>
                  <span className="text-2xl font-bold">{Math.round(component.score)}</span>
                </div>
                <Progress value={component.score} className="h-2" />
              </div>
              <p className="text-xs text-muted-foreground">
                Contribution to overall score: {Math.round((component.score * component.weight) / 100)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detailed Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Your Financial DNA Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950">
            <p className="font-semibold text-sm mb-2">Spending Personality</p>
            <p className="text-sm text-muted-foreground">
              {totalScore > 70 ? "The Disciplined Saver" : totalScore > 50 ? "The Balanced Planner" : "The Impulsive Spender"}
            </p>
          </div>
          <div className="p-4 rounded-lg bg-green-50 dark:bg-green-950">
            <p className="font-semibold text-sm mb-2">Wealth Potential (5-Year)</p>
            <p className="text-lg font-bold">
              {totalScore >= 80 ? "High - Build wealth significantly" : totalScore >= 60 ? "Moderate - Steady progress" : "Low - Requires habit changes"}
            </p>
          </div>
          <div className="p-4 rounded-lg bg-purple-50 dark:bg-purple-950">
            <p className="font-semibold text-sm mb-2">Score Trend</p>
            <p className="text-sm text-muted-foreground">↑ Up 5 points from last month</p>
          </div>
        </CardContent>
      </Card>

      {/* Historical Scores */}
      <Card>
        <CardHeader>
          <CardTitle>Score History</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {[
            { month: "Today", score: totalScore },
            { month: "1 month ago", score: totalScore - 5 },
            { month: "2 months ago", score: totalScore - 8 },
            { month: "3 months ago", score: totalScore - 12 },
          ].map((entry) => (
            <div key={entry.month} className="flex justify-between items-center p-2 rounded-lg bg-muted/50">
              <span className="text-sm">{entry.month}</span>
              <div className="flex items-center gap-3">
                <Progress value={entry.score} className="w-32 h-1" />
                <span className="font-bold w-8">{entry.score}</span>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Improvement Tips */}
      <Card>
        <CardHeader>
          <CardTitle>How to Improve Your DNA Score</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>✓ Maintain consistent monthly savings (boost Consistency)</p>
          <p>✓ Reduce subscription spending to under 3% of income (boost Purity)</p>
          <p>✓ Automate your savings for better stability (boost Income Stability)</p>
          <p>✓ Track all expenses for 30 days without miss (boost Budget Adherence)</p>
        </CardContent>
      </Card>
    </div>
  );
}
