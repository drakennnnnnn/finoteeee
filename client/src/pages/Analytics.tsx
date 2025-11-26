import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Award, TrendingUp, Target, Zap } from "lucide-react";

interface FinancialScore {
  wealthDnaScore: number;
  savingsRate: number;
  spendingConsistency: number;
  budgetAdherence: number;
  subscriptionHealth: number;
}

interface BudgetSuggestion {
  id: string;
  category: string;
  suggestedAmount: number;
  reasoning: string;
  basedOnAverageSpending: number;
  isAccepted: boolean;
}

export default function Analytics() {
  const { data: score, isLoading: scoreLoading } = useQuery<FinancialScore>({
    queryKey: ["/api/financial-score"],
  });

  const { data: suggestions, isLoading: suggestionsLoading } = useQuery<BudgetSuggestion[]>({
    queryKey: ["/api/budget-suggestions"],
  });

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600 dark:text-green-400";
    if (score >= 60) return "text-blue-600 dark:text-blue-400";
    if (score >= 40) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Good";
    if (score >= 40) return "Fair";
    return "Needs Improvement";
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="heading-analytics">Financial Analytics</h1>
        <p className="text-muted-foreground mt-2">Your financial health and AI-powered insights</p>
      </div>

      {/* Wealth DNA Score */}
      {!scoreLoading && score && (
        <Card className="border-2 border-primary">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Award className="h-5 w-5 text-primary" />
                <CardTitle>Wealth DNA Score</CardTitle>
              </div>
              <Badge className="text-lg px-4 py-2">{score.wealthDnaScore}/100</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className={`text-2xl font-bold ${getScoreColor(score.wealthDnaScore)}`}>
                {getScoreLabel(score.wealthDnaScore)}
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Your financial health score based on spending patterns, savings rate, consistency, and budget adherence.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-6">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Savings Rate</span>
                  <span className="font-bold">{score.savingsRate.toFixed(1)}%</span>
                </div>
                <Progress value={Math.min(score.savingsRate, 100)} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Spending Consistency</span>
                  <span className="font-bold">{score.spendingConsistency}/100</span>
                </div>
                <Progress value={score.spendingConsistency} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Budget Adherence</span>
                  <span className="font-bold">{score.budgetAdherence}/100</span>
                </div>
                <Progress value={score.budgetAdherence} className="h-2" />
              </div>
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Subscription Health</span>
                  <span className="font-bold">{score.subscriptionHealth}/100</span>
                </div>
                <Progress value={score.subscriptionHealth} className="h-2" />
              </div>
            </div>

            <div className="mt-6 p-4 bg-muted rounded-lg">
              <p className="text-sm">
                <strong>What this means:</strong> Your Wealth DNA Score measures your overall financial health across multiple dimensions.
                A higher score means better financial habits and more sustainable money management.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Budget Suggestions */}
      {!suggestionsLoading && suggestions && suggestions.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Zap className="h-5 w-5 text-yellow-500" />
                <CardTitle>AI Budget Suggestions</CardTitle>
              </div>
              <Badge variant="secondary">{suggestions.filter(s => !s.isAccepted).length} New</Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {suggestions.map((suggestion) => (
              <div key={suggestion.id} className="p-4 border rounded-lg space-y-2" data-testid={`suggestion-${suggestion.id}`}>
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold capitalize">{suggestion.category}</h4>
                    <p className="text-sm text-muted-foreground">{suggestion.reasoning}</p>
                  </div>
                  {suggestion.isAccepted && (
                    <Badge variant="outline" className="bg-green-50 text-green-700">✓ Accepted</Badge>
                  )}
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span>
                    Suggested: <span className="font-bold">${suggestion.suggestedAmount.toFixed(2)}</span>
                    <span className="text-muted-foreground ml-2">(Your avg: ${suggestion.basedOnAverageSpending.toFixed(2)})</span>
                  </span>
                  {!suggestion.isAccepted && (
                    <Button size="sm" variant="outline">Accept</Button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {!scoreLoading && !score && (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            <Target className="h-12 w-12 mx-auto mb-2 opacity-20" />
            <p>Analytics will appear once you have transaction history.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
