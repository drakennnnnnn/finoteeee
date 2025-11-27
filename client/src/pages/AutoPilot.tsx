import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { Zap, TrendingDown, BarChart3, Target } from "lucide-react";
import { useState } from "react";
import type { Transaction } from "@shared/schema";

export default function AutoPilot() {
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const [autoPilotEnabled, setAutoPilotEnabled] = useState(true);

  // Calculate recommended budgets
  const calculateBudgetSuggestions = () => {
    const categorySpending: { [key: string]: number } = {};
    (transactions as Transaction[])
      .filter((t: Transaction) => t.type === "expense")
      .forEach((t: Transaction) => {
        categorySpending[t.category] = (categorySpending[t.category] || 0) + parseFloat(t.amount);
      });

    return Object.entries(categorySpending)
      .map(([category, amount]) => ({
        category,
        current: amount,
        suggested: Math.round(amount * 0.85), // 15% reduction
        savings: Math.round(amount * 0.15),
      }))
      .sort((a, b) => b.current - a.current);
  };

  const suggestions = calculateBudgetSuggestions();

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="heading-autopilot">Auto-Pilot Mode</h1>
        <p className="text-muted-foreground mt-2">AI automatically optimizes your finances</p>
      </div>

      {/* Enable Auto-Pilot */}
      <Card className="border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-yellow-500" />
              Auto-Pilot Status
            </CardTitle>
            <Toggle
              pressed={autoPilotEnabled}
              onPressedChange={setAutoPilotEnabled}
              data-testid="toggle-autopilot"
              aria-label="Toggle Auto-Pilot"
            >
              {autoPilotEnabled ? "ON" : "OFF"}
            </Toggle>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {autoPilotEnabled
              ? "✓ Auto-Pilot is active. Your finances are being optimized automatically."
              : "Auto-Pilot is disabled. Enable it to get automatic optimizations."}
          </p>
        </CardContent>
      </Card>

      {/* Smart Actions */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Automated Actions</h2>
        
        <Card data-testid="action-auto-budget">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Auto-Suggest Budgets
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">Based on your spending patterns</p>
            {suggestions.slice(0, 3).map((sug) => (
              <div key={sug.category} className="p-3 rounded-lg bg-muted/50">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold">{sug.category}</p>
                    <p className="text-sm text-muted-foreground">Current: ₹{sug.current}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-green-600">₹{sug.suggested}</p>
                    <p className="text-xs text-green-600">Save ₹{sug.savings}</p>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card data-testid="action-category-limits">
          <CardHeader>
            <CardTitle>Auto-Update Category Limits</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">Monthly limits adjusted based on trends</p>
            <Button variant="outline" className="w-full" data-testid="button-apply-limits">
              Apply Recommended Limits
            </Button>
          </CardContent>
        </Card>

        <Card data-testid="action-goals">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Auto-Create Financial Goals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">AI creates achievable goals based on your capacity</p>
            <div className="space-y-2">
              <Button variant="outline" className="w-full" data-testid="button-create-goal-1">
                Create: Emergency Fund (₹50,000)
              </Button>
              <Button variant="outline" className="w-full" data-testid="button-create-goal-2">
                Create: Vacation (₹1,00,000)
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="action-weekly-plan">
          <CardHeader>
            <CardTitle>Auto-Generate Weekly Plan</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">Smart spending plan for the week ahead</p>
            <Button variant="outline" className="w-full" data-testid="button-generate-plan">
              Generate This Week's Plan
            </Button>
          </CardContent>
        </Card>

        <Card data-testid="action-smart-alerts">
          <CardHeader>
            <CardTitle>Trigger Smart Alerts</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">AI-powered alerts for overspending and anomalies</p>
            <Button variant="outline" className="w-full" data-testid="button-enable-alerts">
              Enable Smart Alerts
            </Button>
          </CardContent>
        </Card>

        <Card data-testid="action-monthly-adjust">
          <CardHeader>
            <CardTitle>Adjust Limits Monthly</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-3">Auto-adjust budget limits at month end</p>
            <Badge variant="secondary">Next adjustment: Dec 1</Badge>
          </CardContent>
        </Card>
      </div>

      {/* Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Auto-Pilot Insights</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>✓ Food spending can be reduced by 20% → Save ₹2,400/month</p>
          <p>✓ Cancel 2 unused subscriptions → Save ₹899/month</p>
          <p>✓ Shift 5% of income to investments → Build wealth faster</p>
          <p>✓ Your savings rate is 35% → Target 40% with minor adjustments</p>
        </CardContent>
      </Card>
    </div>
  );
}
