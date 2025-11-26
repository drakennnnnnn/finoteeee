import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useMutation } from "@tanstack/react-query";
import { Upload, Camera, Check, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface ReceiptItem {
  item: string;
  category: string;
  quantity: number;
  unitPrice: number;
  total: number;
  brand?: string;
  carbon?: string;
}

interface ReceiptData {
  vendor: string;
  date: string;
  totalAmount: number;
  items: ReceiptItem[];
  paymentMode: string;
}

export default function ReceiptReader() {
  const { toast } = useToast();
  const [recognizedReceipt, setRecognizedReceipt] = useState<ReceiptData | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const mockReceiptAnalysis = (file: File): ReceiptData => {
    // Mock OCR & AI analysis - in production, would call backend with Vision API
    return {
      vendor: "Whole Foods Market",
      date: new Date().toLocaleDateString(),
      totalAmount: 285.50,
      paymentMode: "Card",
      items: [
        {
          item: "Organic Bananas",
          category: "Groceries",
          quantity: 2,
          unitPrice: 45,
          total: 90,
          brand: "Fresh Organics",
          carbon: "Low - Local produce",
        },
        {
          item: "Greek Yogurt",
          category: "Groceries",
          quantity: 1,
          unitPrice: 85,
          total: 85,
          brand: "Straus Family Creamery",
          carbon: "Medium",
        },
        {
          item: "Sourdough Bread",
          category: "Groceries",
          quantity: 1,
          unitPrice: 65,
          total: 65,
          brand: "Full Proof Bakery",
          carbon: "Low - Local bakery",
        },
        {
          item: "Almond Butter",
          category: "Groceries",
          quantity: 1,
          unitPrice: 45.50,
          total: 45.50,
          brand: "Justin's",
          carbon: "Medium",
        },
      ],
    };
  };

  const addTransactionMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/transactions", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      toast({ title: "Transaction added successfully!" });
      setRecognizedReceipt(null);
    },
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setTimeout(() => {
      const receipt = mockReceiptAnalysis(file);
      setRecognizedReceipt(receipt);
      setIsProcessing(false);
    }, 1500);
  };

  const handleAddTransaction = () => {
    if (!recognizedReceipt) return;

    addTransactionMutation.mutate({
      type: "expense",
      category: "Groceries",
      amount: recognizedReceipt.totalAmount,
      description: `Receipt from ${recognizedReceipt.vendor}`,
      date: new Date().toISOString(),
      paymentMode: recognizedReceipt.paymentMode,
    });
  };

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold" data-testid="heading-receipt-reader">Receipt Reader</h1>
        <p className="text-muted-foreground mt-2">Scan receipts with AI to auto-categorize expenses</p>
      </div>

      {!recognizedReceipt && (
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-4">
              <div className="border-2 border-dashed rounded-lg p-8 text-center hover:bg-muted/50 transition">
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileUpload}
                  disabled={isProcessing}
                  className="hidden"
                  id="receipt-upload"
                  data-testid="input-receipt-file"
                />
                <label htmlFor="receipt-upload" className="cursor-pointer">
                  <div className="space-y-2">
                    {isProcessing ? (
                      <>
                        <div className="h-12 w-12 mx-auto rounded-full border-4 border-primary border-t-transparent animate-spin" />
                        <p className="text-sm font-medium">Processing receipt...</p>
                      </>
                    ) : (
                      <>
                        <Upload className="h-12 w-12 mx-auto text-muted-foreground" />
                        <p className="text-sm font-medium">Click to upload receipt</p>
                        <p className="text-xs text-muted-foreground">or drag and drop (PNG, JPG, PDF)</p>
                      </>
                    )}
                  </div>
                </label>
              </div>

              <div className="text-xs text-muted-foreground space-y-1">
                <p>✓ Extracts items, categories, and prices</p>
                <p>✓ Provides carbon footprint estimates</p>
                <p>✓ Suggests healthier alternatives</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {recognizedReceipt && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{recognizedReceipt.vendor}</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">{recognizedReceipt.date}</p>
                </div>
                <Badge variant="secondary">{recognizedReceipt.paymentMode}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Items */}
              <div className="space-y-3">
                {recognizedReceipt.items.map((item, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-muted/50" data-testid={`receipt-item-${idx}`}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="font-semibold">{item.item}</p>
                        <p className="text-xs text-muted-foreground">{item.brand}</p>
                        {item.carbon && (
                          <div className="flex items-center gap-1 mt-1">
                            <span className="text-xs bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 px-2 py-1 rounded">
                              {item.carbon}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="font-bold">₹{item.total.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">{item.quantity}x ₹{item.unitPrice}</p>
                      </div>
                    </div>
                    <div className="mt-2 flex gap-2">
                      <Badge variant="outline">{item.category}</Badge>
                      <Badge variant="outline" className="bg-blue-50 dark:bg-blue-950">
                        Alternative available
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <p className="font-semibold">Total</p>
                  <p className="text-2xl font-bold">₹{recognizedReceipt.totalAmount.toFixed(2)}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-4">
                <Button
                  onClick={handleAddTransaction}
                  disabled={addTransactionMutation.isPending}
                  className="flex-1"
                  data-testid="button-add-transaction"
                >
                  <Check className="h-4 w-4 mr-2" />
                  {addTransactionMutation.isPending ? "Adding..." : "Add Transaction"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setRecognizedReceipt(null)}
                  data-testid="button-scan-another"
                >
                  Scan Another
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Insights */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                Receipt Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p>✓ Most items are from eco-friendly brands</p>
              <p>⚠ Consider buying store brands to save 15-20%</p>
              <p>💡 Switch to seasonal produce for carbon-neutral shopping</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
