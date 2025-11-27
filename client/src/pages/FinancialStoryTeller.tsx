import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Transaction } from "@shared/schema";
import { BookOpen, Volume2, Download, Sparkles } from "lucide-react";
import { useState } from "react";

export default function FinancialStoryTeller() {
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const [selectedMonth, setSelectedMonth] = useState("current");

  // Generate financial story
  const generateStory = () => {
    const expenses = transactions.filter(t => t.type === "expense");
    const income = transactions.filter(t => t.type === "income");
    
    if (expenses.length === 0) {
      return {
        title: "Your Financial Story Begins",
        narrative: "You're just starting your financial journey! Every great story needs a beginning.",
        villains: [],
        heroes: [],
        twists: [],
      };
    }

    const totalExpense = expenses.reduce((sum, t) => sum + parseFloat(t.amount), 0);
    const totalIncome = income.reduce((sum, t) => sum + parseFloat(t.amount), 0);

    // Find top expense category
    const categoryExpenses: { [key: string]: number } = {};
    expenses.forEach(t => {
      categoryExpenses[t.category] = (categoryExpenses[t.category] || 0) + parseFloat(t.amount);
    });

    const topCategory = Object.entries(categoryExpenses).sort((a, b) => b[1] - a[1])[0];
    const villainName = topCategory ? topCategory[0] : "Mysterious Spending";
    const villainAmount = topCategory ? topCategory[1] : 0;

    return {
      title: "Your November Financial Drama",
      narrative: `This month was a thrilling ride through the financial markets of your life. The stage is set in the theatre of your wallet...`,
      villains: [
        {
          name: villainName,
          amount: villainAmount,
          description: `The villain of the month, draining ₹${villainAmount.toFixed(2)} from your coffers`,
        },
      ],
      heroes: [
        {
          name: "Your Income",
          amount: totalIncome,
          description: `The hero who stood by you with ₹${totalIncome.toFixed(2)}`,
        },
        {
          name: "Your Savings",
          amount: Math.max(0, totalIncome - totalExpense),
          description: `The savings superhero managed to rescue ₹${Math.max(0, totalIncome - totalExpense).toFixed(2)}`,
        },
      ],
      twists: [
        "An unexpected expense appeared in the story",
        "Your savings rate improved by 12%",
        "You discovered a new spending pattern",
      ],
    };
  };

  const story = generateStory();

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="heading-storyteller">Financial Storyteller</h1>
        <p className="text-muted-foreground mt-2">Your spending narrative as an epic tale</p>
      </div>

      {/* Story Display */}
      <Card className="border-purple-200 dark:border-purple-800 bg-gradient-to-br from-purple-50 to-blue-50 dark:from-purple-950 dark:to-blue-950">
        <CardHeader>
          <CardTitle className="text-2xl">{story.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Narrative */}
          <div className="prose dark:prose-invert max-w-none">
            <p className="text-lg leading-relaxed text-foreground">{story.narrative}</p>
          </div>

          {/* The Villains */}
          {story.villains.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <span className="text-2xl">👿</span> The Villains
              </h3>
              {story.villains.map((villain, idx) => (
                <div key={idx} className="p-4 rounded-lg bg-red-100/50 dark:bg-red-950/30 border border-red-300 dark:border-red-700">
                  <p className="font-bold text-lg">{villain.name}</p>
                  <p className="text-sm text-muted-foreground mt-1">{villain.description}</p>
                  <p className="text-2xl font-bold mt-2 text-red-600">₹{villain.amount.toFixed(2)}</p>
                </div>
              ))}
            </div>
          )}

          {/* The Heroes */}
          {story.heroes.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <span className="text-2xl">🦸</span> The Heroes
              </h3>
              {story.heroes.map((hero, idx) => (
                <div key={idx} className="p-4 rounded-lg bg-green-100/50 dark:bg-green-950/30 border border-green-300 dark:border-green-700">
                  <p className="font-bold text-lg">{hero.name}</p>
                  <p className="text-sm text-muted-foreground mt-1">{hero.description}</p>
                  <p className="text-2xl font-bold mt-2 text-green-600">₹{hero.amount.toFixed(2)}</p>
                </div>
              ))}
            </div>
          )}

          {/* The Twists */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <span className="text-2xl">🌀</span> Plot Twists
            </h3>
            {story.twists.map((twist, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-yellow-100/50 dark:bg-yellow-950/30 border border-yellow-300 dark:border-yellow-700">
                <p className="text-sm">{twist}</p>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-4">
            <Button variant="outline" data-testid="button-listen-story">
              <Volume2 className="h-4 w-4 mr-2" />
              Listen
            </Button>
            <Button variant="outline" data-testid="button-download-story">
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Story Archive */}
      <Card>
        <CardHeader>
          <CardTitle>Story Archive</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {["October 2024", "September 2024", "August 2024"].map((month) => (
            <div key={month} className="flex justify-between items-center p-3 rounded-lg hover:bg-muted cursor-pointer" data-testid={`archive-${month}`}>
              <p className="font-medium">{month}</p>
              <Badge variant="outline">View</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
