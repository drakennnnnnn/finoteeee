import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertPriceTrackerSchema, type PriceTracker } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { TrendingDown, TrendingUp, Trash2 } from "lucide-react";

export default function PriceTracker() {
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);

  const { data: trackers = [], isLoading } = useQuery({
    queryKey: ["/api/price-trackers"],
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/price-trackers", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/price-trackers"] });
      form.reset();
      setShowForm(false);
      toast({ title: "Price tracker created successfully" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/price-trackers/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/price-trackers"] });
      toast({ title: "Price tracker deleted" });
    },
  });

  const form = useForm({
    resolver: zodResolver(insertPriceTrackerSchema),
    defaultValues: {
      productName: "",
      category: "Electronics",
      currentPrice: 0,
      previousPrice: 0,
      trackingStatus: "active",
    },
  });

  const onSubmit = (data: any) => {
    createMutation.mutate(data);
  };

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold" data-testid="heading-price-tracker">Price Tracker</h1>
        <Button onClick={() => setShowForm(!showForm)} data-testid="button-add-tracker">
          {showForm ? "Cancel" : "Track Price"}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Price Tracker</CardTitle>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="productName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., iPhone 15 Pro" {...field} data-testid="input-product-name" />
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
                        <Input placeholder="e.g., Electronics" {...field} data-testid="input-category" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="currentPrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Current Price</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" placeholder="0.00" {...field} data-testid="input-current-price" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="previousPrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Previous Price (Optional)</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" placeholder="0.00" {...field} data-testid="input-previous-price" />
                      </FormControl>
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" data-testid="button-submit-tracker">
                  {createMutation.isPending ? "Creating..." : "Create Tracker"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {isLoading ? (
        <div className="text-center py-8" data-testid="text-loading">Loading...</div>
      ) : trackers.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground" data-testid="text-no-trackers">
            No price trackers yet. Start tracking product prices!
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {trackers.map((tracker: PriceTracker) => {
            const priceChange = tracker.previousPrice ? 
              ((parseFloat(tracker.currentPrice) - parseFloat(tracker.previousPrice)) / parseFloat(tracker.previousPrice) * 100) : 0;
            const isUp = priceChange > 0;

            return (
              <Card key={tracker.id} data-testid={`card-tracker-${tracker.id}`}>
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <CardTitle className="text-lg">{tracker.productName}</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">{tracker.category}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => deleteMutation.mutate(tracker.id)}
                      data-testid={`button-delete-tracker-${tracker.id}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Current Price:</span>
                    <span className="text-lg font-bold">${parseFloat(tracker.currentPrice).toFixed(2)}</span>
                  </div>
                  {tracker.previousPrice && (
                    <>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Previous Price:</span>
                        <span className="text-sm">${parseFloat(tracker.previousPrice).toFixed(2)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {isUp ? (
                          <TrendingUp className="h-4 w-4 text-red-500" />
                        ) : (
                          <TrendingDown className="h-4 w-4 text-green-500" />
                        )}
                        <span className={isUp ? "text-red-500 font-medium" : "text-green-500 font-medium"}>
                          {isUp ? "+" : ""}{priceChange.toFixed(2)}%
                        </span>
                      </div>
                    </>
                  )}
                  <div className="text-xs text-muted-foreground">
                    Status: <span className="capitalize">{tracker.trackingStatus}</span>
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
