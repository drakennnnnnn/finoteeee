import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, AlertCircle } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils-finance";
import type { Subscription } from "@shared/schema";
import { SubscriptionDialog } from "@/components/SubscriptionDialog";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { getCategoryIcon } from "@/lib/categories";

export default function Subscriptions() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSubscription, setEditingSubscription] = useState<Subscription | null>(null);
  const { toast } = useToast();

  const { data: subscriptions, isLoading } = useQuery<Subscription[]>({
    queryKey: ["/api/subscriptions"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/subscriptions/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete subscription");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions"] });
      toast({
        title: "Success",
        description: "Subscription deleted successfully",
      });
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const response = await fetch(`/api/subscriptions/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive }),
      });
      if (!response.ok) throw new Error("Failed to update subscription");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions"] });
    },
  });

  const handleEdit = (subscription: Subscription) => {
    setEditingSubscription(subscription);
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this subscription?")) {
      deleteMutation.mutate(id);
    }
  };

  const activeSubscriptions = subscriptions?.filter(s => s.isActive) || [];
  const inactiveSubscriptions = subscriptions?.filter(s => !s.isActive) || [];
  const totalMonthly = activeSubscriptions.reduce((sum, s) => {
    const amount = parseFloat(s.amount);
    if (s.billingCycle === "yearly") return sum + (amount / 12);
    if (s.billingCycle === "weekly") return sum + (amount * 4.33);
    return sum + amount;
  }, 0);

  const getDaysUntilRenewal = (date: string | Date) => {
    const renewal = date instanceof Date ? date : new Date(date);
    const today = new Date();
    const diff = Math.ceil((renewal.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="text-page-title">Subscriptions</h1>
          <p className="text-muted-foreground">Track and manage your recurring subscriptions</p>
        </div>
        <Button onClick={() => { setEditingSubscription(null); setDialogOpen(true); }} data-testid="button-add-subscription">
          <Plus className="h-4 w-4 mr-2" />
          Add Subscription
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-active-count">{activeSubscriptions.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Currently active</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Total</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-monthly-total">{formatCurrency(totalMonthly)}</div>
            <p className="text-xs text-muted-foreground mt-1">Per month average</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Annual Cost</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-annual-total">{formatCurrency(totalMonthly * 12)}</div>
            <p className="text-xs text-muted-foreground mt-1">Projected yearly spend</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Active Subscriptions</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-12">
              <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-sm text-muted-foreground">Loading subscriptions...</p>
            </div>
          ) : activeSubscriptions.length > 0 ? (
            <div className="space-y-2">
              {activeSubscriptions.map((subscription) => {
                const daysUntil = getDaysUntilRenewal(subscription.nextPaymentDate);
                const Icon = getCategoryIcon(subscription.category);
                return (
                  <div
                    key={subscription.id}
                    className="flex items-center justify-between p-4 rounded-lg border hover-elevate"
                    data-testid={`subscription-item-${subscription.id}`}
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{subscription.name}</p>
                          <Badge>{subscription.billingCycle}</Badge>
                          {daysUntil <= 7 && daysUntil >= 0 && (
                            <Badge variant="destructive" className="flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" />
                              Due in {daysUntil} days
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Next payment: {formatDate(subscription.nextPaymentDate)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-semibold">{formatCurrency(subscription.amount)}</p>
                        <p className="text-xs text-muted-foreground">per {subscription.billingCycle}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(subscription)}
                          data-testid={`button-edit-${subscription.id}`}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleActiveMutation.mutate({ id: subscription.id, isActive: false })}
                          data-testid={`button-deactivate-${subscription.id}`}
                        >
                          Deactivate
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No active subscriptions. Add one to start tracking!</p>
              <Button className="mt-4" onClick={() => setDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Subscription
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {inactiveSubscriptions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Inactive Subscriptions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {inactiveSubscriptions.map((subscription) => (
                <div
                  key={subscription.id}
                  className="flex items-center justify-between p-4 rounded-lg border opacity-60"
                  data-testid={`subscription-inactive-${subscription.id}`}
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                      <span className="text-lg">⏸️</span>
                    </div>
                    <div>
                      <p className="font-medium">{subscription.name}</p>
                      <p className="text-sm text-muted-foreground">Inactive</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toggleActiveMutation.mutate({ id: subscription.id, isActive: true })}
                      data-testid={`button-activate-${subscription.id}`}
                    >
                      Activate
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(subscription.id)}
                      data-testid={`button-delete-${subscription.id}`}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <SubscriptionDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditingSubscription(null);
        }}
        subscription={editingSubscription}
      />
    </div>
  );
}
