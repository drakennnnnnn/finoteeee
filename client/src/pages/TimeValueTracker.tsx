import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { Transaction } from "@shared/schema";
import { Clock, TrendingDown, Zap } from "lucide-react";

export default function TimeValueTracker() {
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const hourlyRate = 500; // Assumed hourly rate
  const totalExpense = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const timeWasted = {
    food: {
      hours: 5,
      amount: 2500,
      description: "Waiting for food delivery orders",
      potential: "Could earn ₹2,500 in that time",
    },
    shopping: {
      hours: 12,
      amount: 1800,
      description: "Browsing online shopping sites",
      potential: "Could earn ₹6,000 in that time",
    },
    social: {
      hours: 35,
      amount: 0,
      description: "Scrolling social media while shopping",
      potential: "Could earn ₹17,500 in that time",
    },
  };

  const totalHoursWasted = Object.values(timeWasted).reduce((sum, item) => sum + item.hours, 0);
  const potentialEarnings = totalHoursWasted * hourlyRate;

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="heading-time-value">Time Value Tracker</h1>
        <p className="text-muted-foreground mt-2">See the hidden cost of time in your spending</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Hours Wasted</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{totalHoursWasted}</p>
            <p className="text-xs text-muted-foreground mt-1">this month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Your Hourly Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">₹{hourlyRate}</p>
            <p className="text-xs text-muted-foreground mt-1">assumed</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Potential Loss</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">₹{potentialEarnings.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">could earn</p>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Time-Wasting Activities</h2>
        {Object.entries(timeWasted).map(([key, data]) => (
          <Card key={key} data-testid={`time-waste-${key}`}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg capitalize">{key.replace(/([A-Z])/g, ' $1')}</CardTitle>
                <Badge variant="outline">{data.hours}h wasted</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">{data.description}</p>
              
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950">
                <p className="text-sm font-semibold text-red-700 dark:text-red-300">{data.potential}</p>
                <p className="text-2xl font-bold text-red-600 mt-1">₹{(data.hours * hourlyRate).toLocaleString()}</p>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-1">Impact</p>
                <Progress value={(data.hours / totalHoursWasted) * 100} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Daily Time-Value Score
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between items-center p-2 rounded-lg bg-muted/50">
            <span>Today's productive hours</span>
            <Badge>8/12 hours</Badge>
          </div>
          <div className="flex justify-between items-center p-2 rounded-lg bg-muted/50">
            <span>Time-wasting index</span>
            <Badge variant="destructive">65%</Badge>
          </div>
          <div className="flex justify-between items-center p-2 rounded-lg bg-muted/50">
            <span>Potential earnings missed</span>
            <Badge variant="outline">₹{(4 * hourlyRate).toLocaleString()}</Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
