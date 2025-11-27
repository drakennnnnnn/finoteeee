import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Transaction } from "@shared/schema";
import { Zap, TrendingUp, Brain } from "lucide-react";
import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface ScenarioOutcome {
  name: string;
  description: string;
  impact: number;
  monthly_savings: number;
  warning: boolean;
}

export default function FinancialTwin() {
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const [selectedScenario, setSelectedScenario] = useState<string | null>(null);

  const monthlyIncome = transactions
    .filter(t => t.type === "income")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0) / 12;

  const monthlySavings = transactions
    .filter(t => t.type === "expense")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0) * 0.35;

  // Generate scenario outcomes
  const scenarios: ScenarioOutcome[] = [
    {
      name: "Stop Food Delivery",
      description: "If you cook at home instead of ordering delivery",
      impact: 3000,
      monthly_savings: 3000,
      warning: false,
    },
    {
      name: "Cancel Unused Subscriptions",
      description: "Cancel the 3 subscriptions you rarely use",
      impact: 899,
      monthly_savings: 899,
      warning: false,
    },
    {
      name: "Buy iPhone 15 Pro",
      description: "If you purchase a ₹120,000 iPhone today",
      impact: -120000,
      monthly_savings: -300,
      warning: true,
    },
    {
      name: "Invest ₹10,000 Monthly",
      description: "Start investing ₹10,000 every month at 12% returns",
      impact: 245000,
      monthly_savings: 12000,
      warning: false,
    },
  ];

  // Simulate 12-month projection
  const currentBalance = transactions.reduce((sum, t) => {
    const amount = parseFloat(t.amount);
    return sum + (t.type === "income" ? amount : -amount);
  }, 0);

  const generateProjection = (scenario?: ScenarioOutcome) => {
    const baseMonthly = monthlySavings;
    return Array.from({ length: 12 }, (_, i) => ({
      month: i + 1,
      baseline: currentBalance + baseMonthly * (i + 1),
      with_scenario: currentBalance + baseMonthly * (i + 1) + (scenario?.impact || 0),
    }));
  };

  const projection = generateProjection(selectedScenario ? scenarios.find(s => s.name === selectedScenario) : undefined);

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="heading-financial-twin">Personal AI Financial Twin</h1>
        <p className="text-muted-foreground mt-2">See alternate futures based on your financial decisions</p>
      </div>

      {/* Current Status */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Current Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">₹{Math.max(0, currentBalance).toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Monthly Savings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">₹{Math.round(monthlySavings).toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">12-Month Forecast</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">₹{Math.round(currentBalance + monthlySavings * 12).toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>

      {/* Scenario Projection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            12-Month Financial Simulation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={projection}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" label={{ value: "Month", position: "insideBottom", offset: -5 }} />
              <YAxis />
              <Tooltip formatter={(value) => `₹${(value as number).toLocaleString()}`} />
              <Legend />
              <Line type="monotone" dataKey="baseline" stroke="hsl(var(--primary))" name="Baseline Path" strokeWidth={2} />
              {selectedScenario && (
                <Line type="monotone" dataKey="with_scenario" stroke="hsl(var(--destructive))" name={`With ${selectedScenario}`} strokeDasharray="5 5" />
              )}
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Scenario Outcomes */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">What If Scenarios</h2>
        <div className="grid gap-4">
          {scenarios.map((scenario) => (
            <Card
              key={scenario.name}
              className={selectedScenario === scenario.name ? "border-primary/50 bg-primary/5" : ""}
              data-testid={`card-scenario-${scenario.name.toLowerCase().replace(/\s/g, '-')}`}
            >
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{scenario.name}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">{scenario.description}</p>
                  </div>
                  {scenario.warning && (
                    <Badge variant="destructive">⚠ Warning</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">Financial Impact</p>
                  <p className={`text-2xl font-bold ${scenario.impact >= 0 ? "text-green-600" : "text-red-600"}`}>
                    {scenario.impact >= 0 ? "+" : "-"}₹{Math.abs(scenario.impact).toLocaleString()}
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-sm text-muted-foreground">Monthly Impact</p>
                  <p className={`text-lg font-bold ${scenario.monthly_savings >= 0 ? "text-green-600" : "text-red-600"}`}>
                    {scenario.monthly_savings >= 0 ? "+" : "-"}₹{Math.abs(scenario.monthly_savings).toLocaleString()}
                  </p>
                </div>

                <Button
                  onClick={() => setSelectedScenario(selectedScenario === scenario.name ? null : scenario.name)}
                  variant={selectedScenario === scenario.name ? "default" : "outline"}
                  className="w-full"
                  data-testid={`button-simulate-${scenario.name.toLowerCase().replace(/\s/g, '-')}`}
                >
                  <Zap className="h-4 w-4 mr-2" />
                  {selectedScenario === scenario.name ? "Simulating..." : "Simulate This"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* AI Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Twin's Recommendations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>✓ Your biggest wealth leak: Food delivery (₹3,000/month)</p>
          <p>✓ Best investment move: Start investing ₹10k/month → ₹245k in 1 year</p>
          <p>✓ Risky decision: Buying expensive gadgets cuts your 3-month savings plan</p>
        </CardContent>
      </Card>
    </div>
  );
}
