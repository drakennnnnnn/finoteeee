import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import type { Transaction } from "@shared/schema";

interface PersonalityType {
  name: string;
  description: string;
  traits: string[];
  recommendations: string[];
  percentage: number;
}

export default function PersonalityProfile() {
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  // Detect financial personality
  const detectPersonality = (): PersonalityType[] => {
    const expenses = transactions.filter(t => t.type === "expense");
    if (expenses.length === 0) {
      return [
        {
          name: "The Balanced Saver",
          description: "No transactions yet - let's get started!",
          traits: ["Potential for growth"],
          recommendations: ["Start tracking expenses"],
          percentage: 100,
        },
      ];
    }

    const totalExpense = expenses.reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const avgTransaction = totalExpense / expenses.length;
    const foodSpending = expenses
      .filter(t => ["Food", "Groceries"].includes(t.category))
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const investmentSpending = expenses
      .filter(t => ["Investment", "Bills"].includes(t.category))
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);

    const foodPercentage = (foodSpending / totalExpense) * 100;
    const avgTransactionPercentage = (avgTransaction / 50) * 100; // Normalize to 50 avg

    const types: PersonalityType[] = [];

    // The Impulse Buyer
    if (avgTransactionPercentage > 80 || foodPercentage > 40) {
      types.push({
        name: "The Impulse Buyer",
        description: "You love spontaneous purchases and enjoy the thrill of spending",
        traits: ["Spontaneous", "Experience-driven", "High-frequency buyer"],
        recommendations: [
          "Set a daily spending limit",
          "Use the 24-hour rule before non-essential purchases",
          "Track impulse buys separately",
        ],
        percentage: Math.min(100, avgTransactionPercentage),
      });
    }

    // The Minimalist
    if (avgTransactionPercentage < 40 && foodPercentage < 25) {
      types.push({
        name: "The Minimalist",
        description: "You value efficiency and only buy what you truly need",
        traits: ["Practical", "Value-conscious", "Low-waste"],
        recommendations: [
          "Consider higher-quality products for durability",
          "Explore investment opportunities with savings",
          "Share your money-saving tips with others",
        ],
        percentage: Math.max(50, 100 - avgTransactionPercentage),
      });
    }

    // The Saver
    if (investmentSpending > totalExpense * 0.3) {
      types.push({
        name: "The Saver",
        description: "You prioritize long-term financial health and stability",
        traits: ["Disciplined", "Future-focused", "Risk-aware"],
        recommendations: [
          "Explore investment options for better returns",
          "Create a 5-year wealth plan",
          "Build an emergency fund",
        ],
        percentage: 85,
      });
    }

    // Default: The Balanced Spender
    if (types.length === 0) {
      types.push({
        name: "The Balanced Spender",
        description: "You maintain a healthy balance between enjoying life and saving",
        traits: ["Balanced", "Flexible", "Realistic"],
        recommendations: [
          "Maintain your current spending pattern",
          "Gradually increase savings rate",
          "Explore new budget categories",
        ],
        percentage: 70,
      });
    }

    return types;
  };

  const personalities = detectPersonality();
  const dominant = personalities[0];

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="heading-personality">Your Financial Personality</h1>
        <p className="text-muted-foreground mt-2">Understand your spending behavior and get personalized advice</p>
      </div>

      {/* Dominant Personality */}
      <Card className="border-primary/30 bg-primary/5">
        <CardHeader>
          <CardTitle className="text-2xl">{dominant.name}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-lg text-muted-foreground">{dominant.description}</p>
          
          <div>
            <p className="font-semibold mb-2">Confidence: {dominant.percentage.toFixed(0)}%</p>
            <Progress value={dominant.percentage} className="h-2" />
          </div>

          <div>
            <p className="font-semibold mb-2">Your Traits:</p>
            <div className="flex flex-wrap gap-2">
              {dominant.traits.map((trait) => (
                <Badge key={trait} variant="secondary">
                  {trait}
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <p className="font-semibold mb-2">Personalized Recommendations:</p>
            <ul className="space-y-2">
              {dominant.recommendations.map((rec, idx) => (
                <li key={idx} className="flex gap-2 text-sm">
                  <span className="text-primary">→</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* Secondary Personalities */}
      {personalities.length > 1 && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Other Traits You Might Have</h2>
          {personalities.slice(1).map((personality) => (
            <Card key={personality.name} data-testid={`card-personality-${personality.name.toLowerCase().replace(/\s/g, '-')}`}>
              <CardHeader>
                <CardTitle className="text-lg">{personality.name}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-muted-foreground">{personality.description}</p>
                <div className="flex flex-wrap gap-2">
                  {personality.traits.map((trait) => (
                    <Badge key={trait} variant="outline" className="text-xs">
                      {trait}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* How Finote Uses This */}
      <Card>
        <CardHeader>
          <CardTitle>How We Use This Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>✓ Personalized alerts based on your spending style</p>
          <p>✓ Customized budget suggestions that fit your personality</p>
          <p>✓ Tailored financial goals and milestones</p>
          <p>✓ Smart habit recommendations for your type</p>
          <p>✓ Unique UI themes and color schemes adapted to you</p>
        </CardContent>
      </Card>
    </div>
  );
}
