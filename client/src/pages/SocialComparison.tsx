import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp } from "lucide-react";

export default function SocialComparison() {
  const userMetrics = {
    savingsRate: 38,
    spendingScore: 65,
    budgetAdherence: 72,
    consistencyScore: 68,
  };

  const benchmarks = {
    savingsRate: { user: 38, avg: 32, percentile: 68 },
    spendingScore: { user: 65, avg: 58, percentile: 72 },
    budgetAdherence: { user: 72, avg: 55, percentile: 81 },
    consistencyScore: { user: 68, avg: 60, percentile: 75 },
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="heading-social-comparison">Behavioral Analytics</h1>
        <p className="text-muted-foreground mt-2">Your financial behavior compared to similar profiles</p>
      </div>

      <Card className="border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950">
        <CardHeader>
          <CardTitle>Overall Financial Score</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center">
            <p className="text-5xl font-bold text-green-600">74</p>
            <p className="text-muted-foreground mt-2">You're in the top 25% of users</p>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Behavior Metrics</h2>
        {Object.entries(benchmarks).map(([key, data]) => (
          <Card key={key} data-testid={`metric-${key}`}>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-base capitalize">{key.replace(/([A-Z])/g, ' $1')}</CardTitle>
                <Badge variant="default">{data.percentile}th %ile</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Your Score</p>
                  <p className="text-2xl font-bold">{data.user}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Average</p>
                  <p className="text-2xl font-bold">{data.avg}</p>
                </div>
              </div>
              <Progress value={(data.user / 100) * 100} />
              <p className="text-xs text-muted-foreground">
                {data.user > data.avg
                  ? `You're ${data.user - data.avg} points above average`
                  : `You're ${data.avg - data.user} points below average`}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Spending Pattern Ranking
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950">
            <p className="font-semibold">Financial Personality: The Balanced Saver</p>
            <p className="text-sm text-muted-foreground mt-1">
              You maintain consistent spending with periodic splurges. Your behavior ranks in top 20%.
            </p>
          </div>
          <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950">
            <p className="font-semibold">Similar Age Group Trend</p>
            <p className="text-sm text-muted-foreground mt-1">
              Your 68 consistency score is 8 points above peers in your age group (20-30).
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recommended Improvements</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>✓ Your budget adherence is excellent - maintain current discipline</p>
          <p>✓ Increase savings rate from 38% to 40% with one small habit change</p>
          <p>✓ Your consistency score is trending up - keep the momentum</p>
        </CardContent>
      </Card>
    </div>
  );
}
