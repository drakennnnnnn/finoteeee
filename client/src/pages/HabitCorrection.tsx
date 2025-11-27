import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useQuery } from "@tanstack/react-query";
import type { Transaction } from "@shared/schema";
import { Zap, Target, TrendingDown, Award } from "lucide-react";

interface HabitChallenge {
  id: string;
  name: string;
  description: string;
  category: string;
  dailyChallenge: string;
  savingsPerMonth: number;
  duration: number;
  difficulty: "easy" | "medium" | "hard";
  progress: number;
  rewards: string[];
}

export default function HabitCorrection() {
  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const [activeChallenges, setActiveChallenges] = useState<string[]>([]);

  // Detect expensive habits
  const detectHabits = (): HabitChallenge[] => {
    const categorySpending: { [key: string]: number[] } = {};
    
    transactions.filter(t => t.type === "expense").forEach(t => {
      if (!categorySpending[t.category]) categorySpending[t.category] = [];
      categorySpending[t.category].push(parseFloat(t.amount));
    });

    const habits: HabitChallenge[] = [];

    // Food delivery habit
    if (categorySpending["Food"] && categorySpending["Food"].length > 5) {
      const avgFood = categorySpending["Food"].reduce((a, b) => a + b) / categorySpending["Food"].length;
      if (avgFood > 200) {
        habits.push({
          id: "food-delivery",
          name: "No Food Delivery Week",
          description: "Stop ordering food delivery and cook at home instead",
          category: "Food",
          dailyChallenge: "Cook one meal instead of ordering delivery",
          savingsPerMonth: 3000,
          duration: 7,
          difficulty: "medium",
          progress: 0,
          rewards: ["🏆 Save ₹3,000", "👨‍🍳 Master Chef Badge", "💪 Discipline Boost"],
        });
      }
    }

    // Coffee habit
    if (categorySpending["Food"] && categorySpending["Food"].length > 10) {
      habits.push({
        id: "coffee-challenge",
        name: "Cut Coffee Subscriptions",
        description: "Reduce daily coffee shop visits to 2x per week",
        category: "Food",
        dailyChallenge: "Make coffee at home today",
        savingsPerMonth: 1200,
        duration: 30,
        difficulty: "easy",
        progress: 0,
        rewards: ["☕ Coffee Saver Badge", "₹1,200 saved", "Consistency Streak"],
      });
    }

    // Subscription habit
    if (categorySpending["Subscriptions"]) {
      const totalSubs = categorySpending["Subscriptions"].reduce((a, b) => a + b, 0);
      if (totalSubs > 1000) {
        habits.push({
          id: "subscription-audit",
          name: "Subscription Audit Challenge",
          description: "Cancel unused subscriptions and keep only essential ones",
          category: "Subscriptions",
          dailyChallenge: "Review 3 subscriptions today",
          savingsPerMonth: 2500,
          duration: 14,
          difficulty: "hard",
          progress: 0,
          rewards: ["🚀 Subscription Killer Badge", "₹2,500 monthly savings", "Financial Freedom"],
        });
      }
    }

    // Default challenges
    if (habits.length === 0) {
      habits.push({
        id: "default-challenge",
        name: "30-Day Savings Streak",
        description: "Track every expense for 30 days and optimize spending",
        category: "General",
        dailyChallenge: "Log all your expenses today",
        savingsPerMonth: 5000,
        duration: 30,
        difficulty: "easy",
        progress: 0,
        rewards: ["📊 Tracker Badge", "₹5,000 potential savings", "Habit Master"],
      });
    }

    return habits;
  };

  const challenges = detectHabits();

  const toggleChallenge = (id: string) => {
    setActiveChallenges(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300";
      case "medium":
        return "bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300";
      case "hard":
        return "bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300";
      default:
        return "bg-gray-100 dark:bg-gray-900";
    }
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="heading-habits">Neural Habit Correction</h1>
        <p className="text-muted-foreground mt-2">AI-powered habit challenges to optimize spending and build discipline</p>
      </div>

      {/* Active Challenges Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active Challenges</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{activeChallenges.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Potential Savings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">₹{challenges
              .filter(c => activeChallenges.includes(c.id))
              .reduce((sum, c) => sum + c.savingsPerMonth, 0)
              .toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Streaks</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">7 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Challenges */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Recommended Challenges</h2>
        {challenges.map((challenge) => (
          <Card
            key={challenge.id}
            className={activeChallenges.includes(challenge.id) ? "border-primary/50 bg-primary/5" : ""}
            data-testid={`card-challenge-${challenge.id}`}
          >
            <CardHeader>
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Zap className="h-5 w-5" />
                    {challenge.name}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">{challenge.description}</p>
                </div>
                <div className="text-right">
                  <div className={`px-3 py-1 rounded-lg text-sm font-semibold ${getDifficultyColor(challenge.difficulty)}`}>
                    {challenge.difficulty.charAt(0).toUpperCase() + challenge.difficulty.slice(1)}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Daily Challenge */}
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="text-sm font-semibold">Today's Mission:</p>
                <p className="text-sm text-muted-foreground mt-1">{challenge.dailyChallenge}</p>
              </div>

              {/* Progress */}
              {activeChallenges.includes(challenge.id) && (
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-sm font-semibold">Progress</p>
                    <p className="text-sm text-muted-foreground">{challenge.progress}%</p>
                  </div>
                  <Progress value={challenge.progress} className="h-2" />
                </div>
              )}

              {/* Rewards */}
              <div>
                <p className="text-sm font-semibold mb-2">Rewards:</p>
                <div className="flex flex-wrap gap-2">
                  {challenge.rewards.map((reward) => (
                    <Badge key={reward} variant="secondary" className="text-xs">
                      {reward}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Savings */}
              <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950">
                <p className="text-sm font-semibold text-green-700 dark:text-green-300">
                  ₹{challenge.savingsPerMonth.toLocaleString()} potential monthly savings
                </p>
              </div>

              {/* Button */}
              <Button
                onClick={() => toggleChallenge(challenge.id)}
                variant={activeChallenges.includes(challenge.id) ? "default" : "outline"}
                className="w-full"
                data-testid={`button-challenge-${challenge.id}`}
              >
                {activeChallenges.includes(challenge.id) ? (
                  <>
                    <Target className="h-4 w-4 mr-2" />
                    Challenge Started
                  </>
                ) : (
                  <>
                    <Award className="h-4 w-4 mr-2" />
                    Start Challenge
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tips */}
      <Card>
        <CardHeader>
          <CardTitle>Habit Success Tips</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>✓ Start with "easy" difficulty challenges first</p>
          <p>✓ The first 7 days are the hardest - push through!</p>
          <p>✓ Share your progress for motivation and accountability</p>
          <p>✓ Combine multiple challenges for maximum savings</p>
          <p>✓ Celebrate your wins with rewards from the app</p>
        </CardContent>
      </Card>
    </div>
  );
}
