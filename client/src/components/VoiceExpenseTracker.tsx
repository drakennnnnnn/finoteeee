import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Mic, MicOff, Check, X } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface VoiceExpense {
  description: string;
  category: string;
  amount: number;
}

export function VoiceExpenseTracker() {
  const { toast } = useToast();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [recognizedExpense, setRecognizedExpense] = useState<VoiceExpense | null>(null);

  const addTransactionMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/transactions", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      toast({ title: "Expense logged by voice!" });
      setRecognizedExpense(null);
      setTranscript("");
    },
  });

  // Mock voice recognition - in production would use Web Speech API
  const mockParseVoiceInput = (text: string): VoiceExpense | null => {
    // Simple parser: "chai 12" -> { item: "chai", amount: 12 }
    const match = text.match(/([a-zA-Z\s]+?)\s*([\d.]+)/i);
    if (match) {
      const [, description, amount] = match;
      const categoryMap: { [key: string]: string } = {
        chai: "Food",
        coffee: "Food",
        lunch: "Food",
        dinner: "Food",
        uber: "Travel",
        auto: "Travel",
        petrol: "Travel",
        fuel: "Travel",
        movie: "Entertainment",
        shopping: "Shopping",
      };
      const category = categoryMap[description.toLowerCase()] || "Others";
      return {
        description: description.trim(),
        category,
        amount: parseFloat(amount),
      };
    }
    return null;
  };

  const startListening = () => {
    setIsListening(true);
    // Mock speech recognition
    setTimeout(() => {
      setTranscript("chai 40");
      setIsListening(false);
      const parsed = mockParseVoiceInput("chai 40");
      if (parsed) {
        setRecognizedExpense(parsed);
      }
    }, 2000);
  };

  const confirmExpense = () => {
    if (!recognizedExpense) return;
    addTransactionMutation.mutate({
      type: "expense",
      category: recognizedExpense.category,
      amount: recognizedExpense.amount,
      description: recognizedExpense.description,
      date: new Date().toISOString(),
      paymentMode: "Cash",
    });
  };

  if (recognizedExpense) {
    return (
      <Card className="border-green-200 dark:border-green-800">
        <CardContent className="pt-6 space-y-4">
          <div className="p-4 rounded-lg bg-green-50 dark:bg-green-950">
            <p className="text-sm text-muted-foreground">Recognized expense:</p>
            <p className="text-2xl font-bold">₹{recognizedExpense.amount}</p>
            <p className="text-sm mt-1">{recognizedExpense.description}</p>
            <Badge className="mt-2">{recognizedExpense.category}</Badge>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={confirmExpense}
              disabled={addTransactionMutation.isPending}
              className="flex-1"
              data-testid="button-confirm-voice"
            >
              <Check className="h-4 w-4 mr-2" />
              Confirm
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setRecognizedExpense(null);
                setTranscript("");
              }}
              data-testid="button-cancel-voice"
            >
              <X className="h-4 w-4 mr-2" />
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Button
      onClick={startListening}
      disabled={isListening}
      variant={isListening ? "destructive" : "default"}
      className="w-full"
      data-testid="button-voice-record"
    >
      {isListening ? (
        <>
          <MicOff className="h-4 w-4 mr-2 animate-pulse" />
          Listening...
        </>
      ) : (
        <>
          <Mic className="h-4 w-4 mr-2" />
          Add by Voice
        </>
      )}
    </Button>
  );
}
