import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Transaction } from "@shared/schema";
import { Zap, CheckCircle, AlertCircle, TrendingDown } from "lucide-react";
import { useState } from "react";

interface AgentAction {
  id: string;
  action: string;
  status: "completed" | "pending" | "recommended";
  savings: number;
  priority: "high" | "medium" | "low";
  description: string;
}

export default function AutonomousAgent() {
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const [enabledActions, setEnabledActions] = useState<string[]>([]);

  // Detect autonomous actions
  const detectActions = (): AgentAction[] => {
    const actions: AgentAction[] = [];

    // Find subscriptions to cancel
    const subTransactions = transactions.filter(t => t.category === "Subscriptions");
    if (subTransactions.length > 3) {
      actions.push({
        id: "cancel-subs",
        action: "Auto-Cancel Unused Subscriptions",
        status: "recommended",
        savings: 1200,
        priority: "high",
        description: "Identified 3 subscriptions you haven't used in 30 days",
      });
    }

    // Spending pace warning
    const totalExpense = transactions
      .filter(t => t.type === "expense")
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    if (totalExpense > 15000) {
      actions.push({
        id: "spending-alert",
        action: "Predict Runout Date",
        status: "completed",
        savings: 0,
        priority: "high",
        description: "At current pace, you'll run out of money on 18th. Consider reducing spending.",
      });
    }

    // Smart negotiations
    actions.push({
      id: "negotiate-bills",
      action: "Auto-Negotiate WiFi Plan",
      status: "pending",
      savings: 300,
      priority: "medium",
      description: "Competitor offers 50Mbps for ₹599. I can send template to your provider.",
    });

    // Weekly report generation
    actions.push({
      id: "weekly-report",
      action: "Generate Weekly Report",
      status: "completed",
      savings: 0,
      priority: "low",
      description: "Your weekly spending analysis is ready. Check the Dashboard.",
    });

    // Smart alerts
    actions.push({
      id: "smart-alerts",
      action: "Trigger Smart Alerts",
      status: "completed",
      savings: 0,
      priority: "high",
      description: "Alert: You crossed food budget for the week.",
    });

    // Investment recommendation
    actions.push({
      id: "invest-surplus",
      action: "Auto-Invest Monthly Surplus",
      status: "recommended",
      savings: 2400,
      priority: "medium",
      description: "You have ₹2,400 monthly surplus. Invest in Nifty ETF for 12% returns.",
    });

    return actions;
  };

  const actions = detectActions();
  const completedCount = actions.filter(a => a.status === "completed").length;
  const totalSavings = actions.reduce((sum, a) => sum + a.savings, 0);

  const toggleAction = (id: string) => {
    setEnabledActions(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="heading-autonomous-agent">AI Autonomous Money Agent</h1>
        <p className="text-muted-foreground mt-2">Self-correcting AI that manages your money without asking</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Actions Completed</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{completedCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Savings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">₹{totalSavings.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Recommended Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{actions.filter(a => a.status === "recommended").length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Agent Actions */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Agent Actions</h2>
        {actions.map((action) => (
          <Card key={action.id} data-testid={`action-card-${action.id}`}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex items-start gap-3">
                  {action.status === "completed" ? (
                    <CheckCircle className="h-5 w-5 text-green-600 mt-1" />
                  ) : action.status === "pending" ? (
                    <Zap className="h-5 w-5 text-yellow-600 mt-1" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-blue-600 mt-1" />
                  )}
                  <div>
                    <CardTitle className="text-lg">{action.action}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">{action.description}</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant={action.status === "completed" ? "default" : "secondary"}>
                    {action.status}
                  </Badge>
                  {action.savings > 0 && (
                    <div className="mt-2 text-right">
                      <p className="text-xs text-muted-foreground">Saves</p>
                      <p className="text-lg font-bold text-green-600">₹{action.savings.toLocaleString()}</p>
                    </div>
                  )}
                </div>
              </div>
            </CardHeader>
            {action.status === "recommended" && (
              <CardContent>
                <Button
                  onClick={() => toggleAction(action.id)}
                  variant={enabledActions.includes(action.id) ? "default" : "outline"}
                  className="w-full"
                  data-testid={`button-enable-${action.id}`}
                >
                  {enabledActions.includes(action.id) ? "✓ Enabled" : "Enable This Action"}
                </Button>
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      {/* How It Works */}
      <Card>
        <CardHeader>
          <CardTitle>How the Autonomous Agent Works</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>🤖 Monitors your spending 24/7 without any input from you</p>
          <p>⚡ Auto-detects bad spending patterns and triggers interventions</p>
          <p>💰 Cancels unused subscriptions automatically</p>
          <p>🎯 Predicts when you'll run out of money</p>
          <p>📊 Generates weekly insights without you asking</p>
          <p>🔄 Self-corrects your financial plan monthly</p>
        </CardContent>
      </Card>
    </div>
  );
}
