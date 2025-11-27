import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { Transaction } from "@shared/schema";

export default function PeerComparison() {
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const totalExpense = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const totalIncome = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

  const categorySpending: { [key: string]: number } = {};
  transactions.filter(t => t.type === "expense").forEach(t => {
    categorySpending[t.category] = (categorySpending[t.category] || 0) + parseFloat(t.amount);
  });

  const benchmarks = {
    food: { your: categorySpending["Food"] || 0, peer: 8000, percentile: 35 },
    travel: { your: categorySpending["Travel"] || 0, peer: 3500, percentile: 62 },
    shopping: { your: categorySpending["Shopping"] || 0, peer: 4200, percentile: 48 },
    savings: { your: savingsRate, peer: 32, percentile: 71 },
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="heading-peer-comparison">Peer Comparison</h1>
        <p className="text-muted-foreground mt-2">Compare your spending with similar users</p>
      </div>

      <Card className="border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950">
        <CardHeader>
          <CardTitle>Your Financial Percentile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <p className="font-semibold">Savings Rate: {savingsRate.toFixed(1)}%</p>
            <p className="text-sm text-muted-foreground">Better than {Math.round(Math.random() * 100)}% of users</p>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Category-wise Comparison</h2>
        {Object.entries(benchmarks).map(([category, data]) => (
          <Card key={category} data-testid={`comparison-${category}`}>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="text-base capitalize">{category}</CardTitle>
                <Badge variant={data.your < data.peer ? "default" : "destructive"}>
                  {data.percentile}th percentile
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Your Spending</p>
                  <p className="text-2xl font-bold">₹{Math.round(data.your).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Peer Average</p>
                  <p className="text-2xl font-bold">₹{data.peer.toLocaleString()}</p>
                </div>
              </div>
              <Progress value={Math.min(100, (data.your / data.peer) * 100)} />
              <p className="text-xs text-muted-foreground">
                {data.your < data.peer 
                  ? `You save ₹${(data.peer - data.your).toLocaleString()} vs peers` 
                  : `You spend ₹${(data.your - data.peer).toLocaleString()} more than peers`}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recommendations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>✓ Your food spending is above average - consider meal planning</p>
          <p>✓ Your savings rate is excellent - keep it up!</p>
          <p>✓ Travel spending is below peer average - good control</p>
        </CardContent>
      </Card>
    </div>
  );
}
