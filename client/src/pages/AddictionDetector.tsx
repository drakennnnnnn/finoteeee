import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { Transaction } from "@shared/schema";
import { AlertTriangle, TrendingUp } from "lucide-react";

interface Addiction {
  category: string;
  riskLevel: "low" | "medium" | "high";
  spending: number;
  frequency: number;
  description: string;
  recommendations: string[];
}

export default function AddictionDetector() {
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const detectAddictions = (): Addiction[] => {
    const categoryData: { [key: string]: { amount: number; count: number } } = {};
    
    transactions.filter(t => t.type === "expense").forEach(t => {
      if (!categoryData[t.category]) {
        categoryData[t.category] = { amount: 0, count: 0 };
      }
      categoryData[t.category].amount += parseFloat(t.amount);
      categoryData[t.category].count += 1;
    });

    const addictions: Addiction[] = [];

    // Food addiction detection
    if (categoryData["Food"]) {
      const foodAmount = categoryData["Food"].amount;
      if (foodAmount > 5000) {
        addictions.push({
          category: "Food Delivery Addiction",
          riskLevel: "high",
          spending: foodAmount,
          frequency: categoryData["Food"].count,
          description: "Frequent food delivery orders detected - possible comfort eating",
          recommendations: [
            "Cook at home 4 days/week",
            "Block food apps from 10 PM - 6 AM",
            "Set weekly food budget ₹2,000",
          ],
        });
      }
    }

    // Shopping addiction
    if (categoryData["Shopping"]) {
      const shoppingAmount = categoryData["Shopping"].amount;
      if (shoppingAmount > 3000) {
        addictions.push({
          category: "Online Shopping Addiction",
          riskLevel: "medium",
          spending: shoppingAmount,
          frequency: categoryData["Shopping"].count,
          description: "Frequent shopping purchases - possible retail therapy",
          recommendations: [
            "Implement 24-hour rule for purchases",
            "Uninstall shopping apps",
            "Find free hobbies to replace shopping",
          ],
        });
      }
    }

    // Subscription addiction
    if (categoryData["Subscriptions"]) {
      const subAmount = categoryData["Subscriptions"].amount;
      if (subAmount > 1500) {
        addictions.push({
          category: "Subscription Addiction",
          riskLevel: "high",
          spending: subAmount,
          frequency: categoryData["Subscriptions"].count,
          description: "Too many active subscriptions - most likely unused",
          recommendations: [
            "Cancel 3 unused subscriptions today",
            "Keep only 2 essential subscriptions",
            "Monthly review habit",
          ],
        });
      }
    }

    // Travel/Entertainment addiction
    if (categoryData["Travel"]) {
      const travelAmount = categoryData["Travel"].amount;
      if (travelAmount > 4000) {
        addictions.push({
          category: "Travel/Entertainment Addiction",
          riskLevel: "medium",
          spending: travelAmount,
          frequency: categoryData["Travel"].count,
          description: "High travel and entertainment spending",
          recommendations: [
            "Plan trips instead of impulse bookings",
            "Use public transport 3 days/week",
            "Budget entertainment separately",
          ],
        });
      }
    }

    if (addictions.length === 0) {
      addictions.push({
        category: "No Addictions Detected",
        riskLevel: "low",
        spending: 0,
        frequency: 0,
        description: "Your spending is well-balanced",
        recommendations: ["Continue monitoring", "Maintain current habits"],
      });
    }

    return addictions;
  };

  const addictions = detectAddictions();
  const highRiskCount = addictions.filter(a => a.riskLevel === "high").length;

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="heading-addiction-detector">AI Addiction Detector</h1>
        <p className="text-muted-foreground mt-2">Identify spending addictions before they drain your wallet</p>
      </div>

      {highRiskCount > 0 && (
        <Alert className="border-red-300 bg-red-50 dark:bg-red-950">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="mt-2">
            <p className="font-semibold">⚠️ {highRiskCount} High-Risk Addiction(s) Detected</p>
            <p className="text-sm mt-1">Immediate action recommended</p>
          </AlertDescription>
        </Alert>
      )}

      <div className="space-y-4">
        {addictions.map((addiction, idx) => (
          <Card 
            key={idx}
            className={addiction.riskLevel === "high" ? "border-red-300 dark:border-red-700" : ""}
            data-testid={`addiction-card-${addiction.category.toLowerCase().replace(/\s/g, '-')}`}
          >
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{addiction.category}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">{addiction.description}</p>
                </div>
                <Badge 
                  variant={addiction.riskLevel === "high" ? "destructive" : addiction.riskLevel === "medium" ? "default" : "secondary"}
                >
                  {addiction.riskLevel.toUpperCase()}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Spending Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground">Total Spending</p>
                  <p className="text-2xl font-bold">₹{addiction.spending.toLocaleString()}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-xs text-muted-foreground">Transactions</p>
                  <p className="text-2xl font-bold">{addiction.frequency}x</p>
                </div>
              </div>

              {/* Risk Gauge */}
              <div>
                <p className="text-sm font-semibold mb-2">Addiction Risk Level</p>
                <Progress 
                  value={addiction.riskLevel === "high" ? 80 : addiction.riskLevel === "medium" ? 50 : 20}
                  className="h-2"
                />
              </div>

              {/* Recommendations */}
              <div className="space-y-2">
                <p className="font-semibold text-sm">🎯 Intervention Plan:</p>
                {addiction.recommendations.map((rec, i) => (
                  <div key={i} className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950">
                    <p className="text-sm">{i + 1}. {rec}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Addiction Prevention Tips
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>✓ Replace shopping with free activities (walk, read, learn)</p>
          <p>✓ Use app blockers during trigger times</p>
          <p>✓ Find accountability buddy or use app's social features</p>
          <p>✓ Reward yourself for 7-day streaks without the addiction</p>
          <p>✓ Track emotional state before spending to identify triggers</p>
        </CardContent>
      </Card>
    </div>
  );
}
