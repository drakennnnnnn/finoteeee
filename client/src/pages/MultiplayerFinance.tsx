import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Trophy, Target, Share2 } from "lucide-react";
import { useState } from "react";

interface GroupChallenge {
  id: string;
  name: string;
  members: number;
  goal: string;
  progress: number;
  savings: number;
  status: "active" | "completed";
}

export default function MultiplayerFinance() {
  const [groups] = useState([
    {
      id: "family-goal",
      name: "Family Vacation 2025",
      members: 4,
      goal: "Save ₹2,00,000 by June",
      progress: 65,
      savings: 130000,
      status: "active" as const,
    },
    {
      id: "friend-challenge",
      name: "30-Day No Shopping",
      members: 3,
      goal: "Save most money in 30 days",
      progress: 45,
      savings: 4500,
      status: "active" as const,
    },
    {
      id: "couple-planning",
      name: "Wedding Fund",
      members: 2,
      goal: "Save ₹15,00,000 for wedding",
      progress: 28,
      savings: 420000,
      status: "active" as const,
    },
  ]);

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="heading-multiplayer-finance">Multiplayer Finance</h1>
        <p className="text-muted-foreground mt-2">Share goals with friends and family, track together</p>
      </div>

      {/* Create Group */}
      <Card className="border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Create or Join a Group
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button className="w-full" data-testid="button-create-group">
            <Users className="h-4 w-4 mr-2" />
            Start a New Group Challenge
          </Button>
          <Button variant="outline" className="w-full" data-testid="button-join-group">
            Join Existing Group
          </Button>
        </CardContent>
      </Card>

      {/* Active Groups */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Your Groups</h2>
        {groups.map((group) => (
          <Card key={group.id} data-testid={`group-card-${group.id}`}>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">{group.name}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">{group.goal}</p>
                </div>
                <Badge variant="secondary">{group.members} members</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Progress */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">Progress</span>
                  <span className="text-sm text-muted-foreground">{group.progress}%</span>
                </div>
                <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-primary h-full"
                    style={{ width: `${group.progress}%` }}
                  />
                </div>
              </div>

              {/* Savings */}
              <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950">
                <p className="text-xs text-muted-foreground">Group Savings</p>
                <p className="text-2xl font-bold text-green-600">₹{group.savings.toLocaleString()}</p>
              </div>

              {/* Members */}
              <div>
                <p className="text-sm font-medium mb-2">Members ({group.members})</p>
                <div className="flex gap-2">
                  {Array.from({ length: group.members }).map((_, i) => (
                    <div
                      key={i}
                      className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold"
                    >
                      {String.fromCharCode(65 + i)}
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1" data-testid={`button-view-${group.id}`}>
                  View Details
                </Button>
                <Button size="sm" variant="outline" className="flex-1" data-testid={`button-invite-${group.id}`}>
                  Invite Friends
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Bill Split */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Bill Split Calculator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">Split group expenses fairly</p>
          <Button variant="outline" className="w-full" data-testid="button-split-bill">
            Split a Bill
          </Button>
        </CardContent>
      </Card>

      {/* Leaderboard */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            Group Leaderboard
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {[
            { rank: 1, name: "Priya M.", savings: 42000 },
            { rank: 2, name: "You", savings: 38000 },
            { rank: 3, name: "Rahul K.", savings: 35000 },
            { rank: 4, name: "Isha S.", savings: 28000 },
          ].map((member) => (
            <div key={member.rank} className="flex justify-between items-center p-2 rounded-lg bg-muted/50">
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold">{member.rank === 1 ? "🥇" : member.rank === 2 ? "🥈" : member.rank === 3 ? "🥉" : "  "}</span>
                <span className={member.name === "You" ? "font-bold" : ""}>{member.name}</span>
              </div>
              <span className="font-semibold">₹{member.savings.toLocaleString()}</span>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Features */}
      <Card>
        <CardHeader>
          <CardTitle>Multiplayer Features</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>✓ Create family or friend groups for shared financial goals</p>
          <p>✓ Track group savings progress together</p>
          <p>✓ Fair bill splitting with automatic calculations</p>
          <p>✓ Friendly challenges to save the most</p>
          <p>✓ Shared AI coach for group financial planning</p>
          <p>✓ Real-time notifications for group activity</p>
        </CardContent>
      </Card>
    </div>
  );
}
