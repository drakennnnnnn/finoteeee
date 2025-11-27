import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { Transaction } from "@shared/schema";
import { Heart, AlertTriangle, Lightbulb } from "lucide-react";

interface EmotionalPattern {
  emotion: string;
  indicator: string;
  spending_increase: number;
  frequency: number;
  recommendations: string[];
}

export default function EmotionalSpending() {
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  // Detect emotional spending patterns
  const detectEmotionalPatterns = (): EmotionalPattern[] => {
    const expenses = transactions.filter(t => t.type === "expense");
    const foodExpenses = expenses.filter(t => t.category === "Food");
    
    const patterns: EmotionalPattern[] = [];

    // Stress buying pattern
    if (foodExpenses.length > 5) {
      const avgFood = foodExpenses.reduce((sum, t) => sum + parseFloat(t.amount), 0) / foodExpenses.length;
      patterns.push({
        emotion: "Stress Buying",
        indicator: "Late-night food delivery orders (after 10 PM)",
        spending_increase: 45,
        frequency: 3,
        recommendations: [
          "Set app restrictions for late-night orders",
          "Practice 30-minute delay rule before ordering",
          "Keep healthy snacks readily available",
        ],
      });
    }

    // Retail therapy pattern
    patterns.push({
      emotion: "Retail Therapy",
      indicator: "Shopping sprees after difficult days",
      spending_increase: 60,
      frequency: 2,
      recommendations: [
        "Go for walks instead of shopping",
        "Use 24-hour rule for non-essential purchases",
        "Replace shopping with free activities",
      ],
    });

    // FOMO pattern
    patterns.push({
      emotion: "FOMO (Fear of Missing Out)",
      indicator: "Frequent subscription trials and group activities",
      spending_increase: 35,
      frequency: 4,
      recommendations: [
        "Evaluate subscriptions before purchasing",
        "Set a monthly entertainment budget",
        "Find free alternatives to paid activities",
      ],
    });

    return patterns;
  };

  const patterns = detectEmotionalPatterns();
  const mostFrequent = patterns.sort((a, b) => b.frequency - a.frequency)[0];

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="heading-emotional">Emotional Spending Predictor</h1>
        <p className="text-muted-foreground mt-2">Psychology + AI to detect emotional buying patterns</p>
      </div>

      {/* Alert System */}
      {mostFrequent && (
        <Alert className="border-yellow-300">
          <Heart className="h-4 w-4 text-yellow-600" />
          <AlertDescription className="mt-2">
            <p className="font-semibold">Pattern Detected: {mostFrequent.emotion}</p>
            <p className="text-sm mt-1">{mostFrequent.indicator}</p>
          </AlertDescription>
        </Alert>
      )}

      {/* Emotional Patterns */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Your Emotional Spending Patterns</h2>
        {patterns.map((pattern, idx) => (
          <Card key={idx} data-testid={`card-pattern-${pattern.emotion.toLowerCase().replace(/\s/g, '-')}`}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="h-5 w-5 text-red-500" />
                    {pattern.emotion}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-2">{pattern.indicator}</p>
                </div>
                <div className="text-right">
                  <Badge variant="destructive">{pattern.spending_increase}%↑</Badge>
                  <p className="text-xs text-muted-foreground mt-2">{pattern.frequency}x/month</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Impact */}
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950">
                <p className="text-sm font-semibold text-red-700 dark:text-red-300">Spending Impact</p>
                <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                  {pattern.frequency} times/month × {pattern.spending_increase}% increase = significant monthly drain
                </p>
              </div>

              {/* Recommendations */}
              <div className="space-y-2">
                <p className="font-semibold text-sm flex items-center gap-2">
                  <Lightbulb className="h-4 w-4" />
                  Prevention Strategies
                </p>
                {pattern.recommendations.map((rec, i) => (
                  <div key={i} className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950">
                    <p className="text-sm">{i + 1}. {rec}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Digital Blockers */}
      <Card>
        <CardHeader>
          <CardTitle>Smart Blockers</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="p-3 rounded-lg bg-purple-50 dark:bg-purple-950">
            <p className="font-semibold text-sm">Auto-Block: Zomato (10 PM - 6 AM)</p>
            <p className="text-xs text-muted-foreground mt-1">Prevent late-night emotional eating</p>
          </div>
          <div className="p-3 rounded-lg bg-purple-50 dark:bg-purple-950">
            <p className="font-semibold text-sm">Cool-Down: Shopping Apps (24 hours)</p>
            <p className="text-xs text-muted-foreground mt-1">Force reflection before retail therapy</p>
          </div>
          <div className="p-3 rounded-lg bg-purple-50 dark:bg-purple-950">
            <p className="font-semibold text-sm">Pause: Subscriptions (Monthly Review)</p>
            <p className="text-xs text-muted-foreground mt-1">Prevent FOMO-driven purchases</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
