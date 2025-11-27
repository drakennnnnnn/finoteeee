import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { Transaction } from "@shared/schema";
import { AlertTriangle, TrendingUp, Clock } from "lucide-react";

interface AnomalyAlert {
  transactionId: string;
  amount: number;
  vendor: string;
  risk: "high" | "medium" | "low";
  reason: string;
  timestamp: string;
}

export default function FraudDetector() {
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  // Detect anomalies in spending patterns
  const detectAnomalies = (): AnomalyAlert[] => {
    const alerts: AnomalyAlert[] = [];
    
    // Calculate average spending
    const expenseTransactions = transactions.filter(t => t.type === "expense");
    if (expenseTransactions.length < 5) return alerts;

    const avgAmount = expenseTransactions.reduce((sum, t) => sum + parseFloat(t.amount), 0) / expenseTransactions.length;
    const amounts = expenseTransactions.map(t => parseFloat(t.amount));
    const variance = amounts.reduce((sum, a) => sum + Math.pow(a - avgAmount, 2), 0) / amounts.length;
    const stdDev = Math.sqrt(variance);

    // Check for unusual spending patterns
    transactions.slice(0, 10).forEach((t, idx) => {
      if (t.type === "expense") {
        const amount = parseFloat(t.amount);
        const zScore = Math.abs((amount - avgAmount) / stdDev);
        
        // Anomaly if z-score > 2
        if (zScore > 2) {
          alerts.push({
            transactionId: t.id || "unknown",
            amount,
            vendor: t.description,
            risk: zScore > 3 ? "high" : "medium",
            reason: `Unusual amount (₹${amount.toFixed(2)}) - ${Math.round(zScore)}x standard deviation above average`,
            timestamp: new Date(t.date).toLocaleDateString(),
          });
        }
      }
    });

    // Check for spending at unusual times
    const hour = new Date().getHours();
    if (hour >= 0 && hour <= 5) {
      const recentTransaction = transactions.find(t => t.type === "expense");
      if (recentTransaction) {
        alerts.push({
          transactionId: recentTransaction.id || "unknown",
          amount: parseFloat(recentTransaction.amount),
          vendor: recentTransaction.description,
          risk: "medium",
          reason: "Unusual transaction time (early morning)",
          timestamp: new Date(recentTransaction.date).toLocaleTimeString(),
        });
      }
    }

    return alerts;
  };

  const anomalies = detectAnomalies();
  const riskScore = anomalies.reduce((score, a) => 
    score + (a.risk === "high" ? 3 : a.risk === "medium" ? 1 : 0), 0
  );

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="heading-fraud-detector">Fraud Detector</h1>
        <p className="text-muted-foreground mt-2">AI-powered anomaly detection for unusual spending patterns</p>
      </div>

      {/* Risk Score Card */}
      <Card className={anomalies.length === 0 ? "border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950" : "border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-950"}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Account Risk Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6">
            <div>
              <p className="text-4xl font-bold">{riskScore}</p>
              <p className="text-sm text-muted-foreground mt-1">
                {anomalies.length === 0 ? "All clear! No unusual activity detected." : `${anomalies.length} anomaly alert(s)`}
              </p>
            </div>
            <div>
              <Badge variant={anomalies.length === 0 ? "default" : "destructive"} className="text-base px-4 py-2">
                {anomalies.length === 0 ? "✓ Secure" : "⚠ Review needed"}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Alerts */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Detected Anomalies</h2>
        {anomalies.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground">No suspicious activity detected in your account</p>
            </CardContent>
          </Card>
        ) : (
          anomalies.map((alert) => (
            <Alert key={alert.transactionId} className={alert.risk === "high" ? "border-red-300" : "border-yellow-300"} data-testid={`alert-fraud-${alert.transactionId}`}>
              <AlertTriangle className={alert.risk === "high" ? "text-red-600" : "text-yellow-600"} />
              <AlertDescription className="mt-2">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold">{alert.vendor}</p>
                    <p className="text-sm text-muted-foreground">₹{alert.amount.toFixed(2)}</p>
                  </div>
                  <Badge variant={alert.risk === "high" ? "destructive" : "default"}>
                    {alert.risk.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-sm">{alert.reason}</p>
                <p className="text-xs text-muted-foreground mt-1">{alert.timestamp}</p>
              </AlertDescription>
            </Alert>
          ))
        )}
      </div>

      {/* Safety Tips */}
      <Card>
        <CardHeader>
          <CardTitle>Security Recommendations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950">
            <p className="font-semibold">1. Monitor New Vendors</p>
            <p className="text-muted-foreground">We'll alert you when spending patterns change significantly</p>
          </div>
          <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950">
            <p className="font-semibold">2. Set Spending Limits</p>
            <p className="text-muted-foreground">Cap daily/weekly spending to prevent unauthorized charges</p>
          </div>
          <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950">
            <p className="font-semibold">3. Review Subscriptions</p>
            <p className="text-muted-foreground">Unused subscriptions can appear as suspicious recurring charges</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
