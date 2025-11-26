import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertFinancialGoalSchema, type FinancialGoal } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Target } from "lucide-react";

export default function Goals() {
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);

  const { data: goals = [], isLoading } = useQuery({
    queryKey: ["/api/goals"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/goals", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      form.reset();
      setShowForm(false);
      toast({ title: "Goal created successfully!" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, amount }: { id: string; amount: number }) => {
      const res = await apiRequest("PATCH", `/api/goals/${id}`, { currentAmount: amount });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      toast({ title: "Goal updated!" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/goals/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/goals"] });
      toast({ title: "Goal deleted" });
    },
  });

  const form = useForm({
    resolver: zodResolver(insertFinancialGoalSchema),
    defaultValues: {
      goalName: "",
      targetAmount: 0,
      currentAmount: 0,
      category: "Savings",
      priority: "medium",
      deadline: new Date().toISOString(),
    },
  });

  const onSubmit = (data: any) => {
    createMutation.mutate(data);
  };

  const totalTarget = goals.reduce((sum, g: FinancialGoal) => sum + parseFloat(g.targetAmount), 0);
  const totalProgress = goals.reduce((sum, g: FinancialGoal) => sum + parseFloat(g.currentAmount), 0);

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold" data-testid="heading-goals">Financial Goals</h1>
        <Button onClick={() => setShowForm(!showForm)} data-testid="button-add-goal">
          {showForm ? "Cancel" : "New Goal"}
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Goals</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-goals">{goals.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Target Amount</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-target-amount">${totalTarget.toFixed(2)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-progress-amount">${totalProgress.toFixed(2)}</div>
          </CardContent>
        </Card>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create New Goal</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="goalName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Goal Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Vacation Fund" {...field} data-testid="input-goal-name" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Travel" {...field} data-testid="input-goal-category" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="targetAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Target Amount</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" placeholder="0.00" {...field} data-testid="input-target-amount" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="deadline"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Deadline</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" {...field} data-testid="input-deadline" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="priority"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Priority</FormLabel>
                      <FormControl>
                        <select {...field} className="w-full px-3 py-2 border rounded-md" data-testid="select-priority">
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                        </select>
                      </FormControl>
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" data-testid="button-submit-goal">
                  {createMutation.isPending ? "Creating..." : "Create Goal"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="text-center py-8" data-testid="text-loading">Loading...</div>
      ) : goals.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground" data-testid="text-no-goals">
            No goals yet. Set your first financial goal!
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {goals.map((goal: FinancialGoal) => {
            const progress = (parseFloat(goal.currentAmount) / parseFloat(goal.targetAmount) * 100);
            const daysLeft = Math.ceil((new Date(goal.deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));

            return (
              <Card key={goal.id} data-testid={`card-goal-${goal.id}`}>
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div className="flex items-start gap-3">
                      <Target className="h-5 w-5 text-primary mt-0.5" />
                      <div>
                        <CardTitle className="text-lg">{goal.goalName}</CardTitle>
                        <p className="text-sm text-muted-foreground mt-1">{goal.category} • {goal.priority.charAt(0).toUpperCase() + goal.priority.slice(1)} Priority</p>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteMutation.mutate(goal.id)}
                      data-testid={`button-delete-goal-${goal.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span>${parseFloat(goal.currentAmount).toFixed(2)} / ${parseFloat(goal.targetAmount).toFixed(2)}</span>
                    <span className="font-medium">{progress.toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-muted h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-primary h-full transition-all" 
                      style={{ width: `${Math.min(progress, 100)}%` }}
                      data-testid={`progress-bar-${goal.id}`}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{daysLeft > 0 ? `${daysLeft} days left` : "Deadline passed"}</span>
                  </div>
                  <div className="flex gap-2">
                    <Input 
                      type="number" 
                      placeholder="Add amount" 
                      className="h-8 text-xs"
                      data-testid={`input-add-amount-${goal.id}`}
                      onKeyPress={(e) => {
                        if (e.key === "Enter") {
                          const value = parseFloat((e.target as HTMLInputElement).value);
                          if (value > 0) {
                            updateMutation.mutate({
                              id: goal.id,
                              amount: parseFloat(goal.currentAmount) + value
                            });
                            (e.target as HTMLInputElement).value = "";
                          }
                        }
                      }}
                    />
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={(e) => {
                        const input = (e.currentTarget.parentElement?.querySelector("input") as HTMLInputElement);
                        if (input) {
                          const value = parseFloat(input.value);
                          if (value > 0) {
                            updateMutation.mutate({
                              id: goal.id,
                              amount: parseFloat(goal.currentAmount) + value
                            });
                            input.value = "";
                          }
                        }
                      }}
                      data-testid={`button-add-amount-${goal.id}`}
                    >
                      Add
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
