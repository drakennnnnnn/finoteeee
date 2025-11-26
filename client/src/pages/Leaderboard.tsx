import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Trophy, TrendingUp, Award } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface LeaderboardEntry {
  rank: number;
  name: string;
  savingsRate: number;
  amount: number;
  badge?: string;
}

export default function Leaderboard() {
  // Mock data - in production, this would come from backend
  const mockLeaderboard: LeaderboardEntry[] = [
    { rank: 1, name: "Priya M.", savingsRate: 68, amount: 45000, badge: "🏆 Top Saver" },
    { rank: 2, name: "Arjun K.", savingsRate: 62, amount: 38500, badge: "⭐ Consistent" },
    { rank: 3, name: "Neha R.", savingsRate: 58, amount: 35200 },
    { rank: 4, name: "Rahul P.", savingsRate: 55, amount: 32100 },
    { rank: 5, name: "Isha S.", savingsRate: 52, amount: 29800 },
  ];

  const currentUserRank = 12;
  const currentUserSavings = 38;

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="heading-leaderboard">Financial Leaderboard</h1>
        <p className="text-muted-foreground mt-2">Compare your savings with others and earn badges</p>
      </div>

      <Tabs defaultValue="monthly" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="monthly">This Month</TabsTrigger>
          <TabsTrigger value="yearly">This Year</TabsTrigger>
          <TabsTrigger value="alltime">All Time</TabsTrigger>
        </TabsList>

        <TabsContent value="monthly" className="space-y-4">
          {/* Your Rank Card */}
          <Card className="border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5 text-blue-600" />
                Your Rank
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-4xl font-bold">#12</p>
                  <p className="text-muted-foreground">of 500+ users</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold">{currentUserSavings}%</p>
                  <p className="text-muted-foreground">Savings Rate</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Top Savers */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                Top Savers
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockLeaderboard.map((entry) => (
                <div key={entry.rank} className="flex items-center gap-4 p-3 rounded-lg bg-muted/50" data-testid={`leaderboard-entry-${entry.rank}`}>
                  <div className="text-2xl font-bold w-8">
                    {entry.rank === 1 ? "🥇" : entry.rank === 2 ? "🥈" : entry.rank === 3 ? "🥉" : `#${entry.rank}`}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">{entry.name}</p>
                    <p className="text-sm text-muted-foreground">{entry.savingsRate}% savings rate</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">₹{entry.amount.toLocaleString()}</p>
                    {entry.badge && <Badge variant="secondary" className="mt-1">{entry.badge}</Badge>}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="yearly">
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              <TrendingUp className="h-12 w-12 mx-auto mb-2 opacity-20" />
              <p>Yearly leaderboard coming soon</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="alltime">
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              <Trophy className="h-12 w-12 mx-auto mb-2 opacity-20" />
              <p>All-time leaderboard coming soon</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Badges Section */}
      <Card>
        <CardHeader>
          <CardTitle>Your Achievements</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div className="p-4 rounded-lg bg-muted text-center">
            <p className="text-2xl">⭐</p>
            <p className="text-sm font-semibold mt-2">Consistent Saver</p>
            <p className="text-xs text-muted-foreground">Saved 3+ months in a row</p>
          </div>
          <div className="p-4 rounded-lg bg-muted text-center opacity-50">
            <p className="text-2xl">🎯</p>
            <p className="text-sm font-semibold mt-2">Goal Crusher</p>
            <p className="text-xs text-muted-foreground">Complete 5 goals</p>
          </div>
          <div className="p-4 rounded-lg bg-muted text-center opacity-50">
            <p className="text-2xl">🚀</p>
            <p className="text-sm font-semibold mt-2">Budget Master</p>
            <p className="text-xs text-muted-foreground">Stay under budget for 6 months</p>
          </div>
          <div className="p-4 rounded-lg bg-muted text-center opacity-50">
            <p className="text-2xl">💎</p>
            <p className="text-sm font-semibold mt-2">Premium Saver</p>
            <p className="text-xs text-muted-foreground">Reach 50% savings rate</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
