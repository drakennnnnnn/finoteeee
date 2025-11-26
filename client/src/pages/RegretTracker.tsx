import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertRegretTrackerSchema, type RegretTracker } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Trash2, AlertCircle } from "lucide-react";

export default function RegretTracker() {
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);

  const { data: regrets = [], isLoading } = useQuery({
    queryKey: ["/api/regret-trackers"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/regret-trackers", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/regret-trackers"] });
      form.reset();
      setShowForm(false);
      toast({ title: "Regret logged. Learn from this experience!" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/regret-trackers/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/regret-trackers"] });
      toast({ title: "Regret entry removed" });
    },
  });

  const form = useForm({
    resolver: zodResolver(insertRegretTrackerSchema),
    defaultValues: {
      itemName: "",
      amount: 0,
      category: "Shopping",
      regretLevel: 5,
      reason: "",
    },
  });

  const onSubmit = (data: any) => {
    createMutation.mutate(data);
  };

  const avgRegretLevel = regrets.length > 0 
    ? (regrets.reduce((sum, r: RegretTracker) => sum + r.regretLevel, 0) / regrets.length).toFixed(1)
    : 0;

  const totalRegretAmount = regrets.reduce((sum, r: RegretTracker) => sum + parseFloat(r.amount), 0);

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold" data-testid="heading-regret-tracker">Regret Tracker</h1>
        <Button onClick={() => setShowForm(!showForm)} data-testid="button-add-regret">
          {showForm ? "Cancel" : "Log Regret"}
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Regrets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-regrets">{regrets.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Avg Regret Level</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-avg-regret">{avgRegretLevel}/10</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Money Wasted</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-regret-amount">${totalRegretAmount.toFixed(2)}</div>
          </CardContent>
        </Card>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Log a Regretted Purchase</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="itemName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Item Name</FormLabel>
                      <FormControl>
                        <Input placeholder="What did you regret buying?" {...field} data-testid="input-item-name" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Amount Spent</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" placeholder="0.00" {...field} data-testid="input-regret-amount" />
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
                        <Input placeholder="e.g., Shopping" {...field} data-testid="input-regret-category" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="regretLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Regret Level (1-10)</FormLabel>
                      <FormControl>
                        <Input type="number" min="1" max="10" {...field} data-testid="input-regret-level" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="reason"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Why Did You Regret It?</FormLabel>
                      <FormControl>
                        <Textarea placeholder="What could you have done differently?" {...field} data-testid="input-regret-reason" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" data-testid="button-submit-regret">
                  {createMutation.isPending ? "Logging..." : "Log Regret"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="text-center py-8" data-testid="text-loading">Loading...</div>
      ) : regrets.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground" data-testid="text-no-regrets">
            No regrets logged yet. Learn from your purchases!
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {regrets.map((regret: RegretTracker) => (
            <Card key={regret.id} data-testid={`card-regret-${regret.id}`}>
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{regret.itemName}</CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">{regret.category}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteMutation.mutate(regret.id)}
                    data-testid={`button-delete-regret-${regret.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Amount:</span>
                  <span className="text-lg font-bold">${parseFloat(regret.amount).toFixed(2)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <AlertCircle className={`h-4 w-4 ${regret.regretLevel >= 7 ? "text-red-500" : "text-yellow-500"}`} />
                  <span className="text-sm font-medium">
                    Regret Level: <span className="font-bold">{regret.regretLevel}/10</span>
                  </span>
                </div>
                {regret.reason && (
                  <p className="text-sm text-muted-foreground italic">"{regret.reason}"</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
