import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Send, Loader2, Bot, User, Sparkles } from "lucide-react";
import type { ChatMessage, Transaction } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { formatCurrency } from "@/lib/utils-finance";

export default function Chat() {
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: messages, isLoading } = useQuery<ChatMessage[]>({
    queryKey: ["/api/chat/messages"],
  });

  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  const sendMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest("POST", "/api/chat/send", { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat/messages"] });
      setMessage("");
    },
  });

  // Enhanced AI Reasoning - Process user intent with financial context
  const processUserIntent = (userMessage: string): string => {
    const lower = userMessage.toLowerCase();
    
    // Parse natural language commands
    if (lower.includes("save") && lower.includes("rupee")) {
      return "goal_creation";
    }
    if (lower.includes("can i afford") || lower.includes("should i buy")) {
      return "affordability_check";
    }
    if (lower.includes("when will") && lower.includes("money")) {
      return "runout_prediction";
    }
    if (lower.includes("how much") && lower.includes("spend")) {
      return "spending_analysis";
    }
    if (lower.includes("track") || lower.includes("monitor")) {
      return "tracking_setup";
    }
    return "general_query";
  };

  // Real-time Financial Reasoning
  const getFinancialContext = () => {
    const income = (transactions as Transaction[])
      .filter((t: Transaction) => t.type === "income")
      .reduce((sum: number, t: Transaction) => sum + parseFloat(t.amount), 0);
    const expenses = (transactions as Transaction[])
      .filter((t: Transaction) => t.type === "expense")
      .reduce((sum: number, t: Transaction) => sum + parseFloat(t.amount), 0);
    
    return { income, expenses, balance: income - expenses };
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    
    // Enhance message with financial context for AI reasoning
    const intent = processUserIntent(message);
    const context = getFinancialContext();
    
    const enhancedMessage = `[Intent: ${intent}][Context: Balance ₹${context.balance.toFixed(0)}, Income ₹${context.income.toFixed(0)}, Expenses ₹${context.expenses.toFixed(0)}] ${message}`;
    
    sendMutation.mutate(enhancedMessage);
  };

  const suggestedQuestions = [
    "How much did I spend this month? 📊",
    "What's my biggest expense category? 📈",
    "Can I afford to buy something for ₹5,000? 💳",
    "When will I run out of money at this spending pace? ⚠️",
    "Create a goal to save ₹1,00,000 by December 🎯",
    "Track my food spending weekly 🍕",
    "Show me my income vs expenses trend 📉",
    "What subscriptions are draining my money? 📲",
    "Am I spending too much on shopping? 🛒",
    "Suggest budget adjustments for next month 💡",
  ];

  return (
    <div className="p-6 space-y-6 h-[calc(100vh-120px)] flex flex-col">
      <div>
        <h1 className="text-3xl font-bold tracking-tight" data-testid="text-page-title">AI Financial Assistant</h1>
        <p className="text-muted-foreground">Ask me anything about your finances</p>
      </div>

      <Card className="flex-1 flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            Chat History
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          <div className="flex-1 overflow-y-auto space-y-4 mb-4">
            {isLoading ? (
              <div className="text-center py-12">
                <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Loading conversation...</p>
              </div>
            ) : messages && messages.length > 0 ? (
              <>
                {messages.map((msg, index) => (
                  <div
                    key={msg.id}
                    className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    data-testid={`message-${index}`}
                  >
                    {msg.role === "assistant" && (
                      <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
                        <Bot className="h-4 w-4 text-primary-foreground" />
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] rounded-lg p-4 ${
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted"
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                    </div>
                    {msg.role === "user" && (
                      <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                ))}
                {sendMutation.isPending && (
                  <div className="flex gap-3 justify-start">
                    <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
                      <Bot className="h-4 w-4 text-primary-foreground" />
                    </div>
                    <div className="bg-muted rounded-lg p-4">
                      <Loader2 className="h-4 w-4 animate-spin" />
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <Bot className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="font-semibold mb-2">Start a conversation</h3>
                <p className="text-sm text-muted-foreground mb-6">
                  Ask me anything about your finances, spending habits, or get personalized insights.
                </p>
                <div className="space-y-2 max-w-md mx-auto">
                  <p className="text-xs font-medium text-muted-foreground uppercase mb-3">Suggested Questions:</p>
                  {suggestedQuestions.map((question, i) => (
                    <Button
                      key={i}
                      variant="outline"
                      className="w-full text-left justify-start"
                      onClick={() => {
                        setMessage(question);
                        setTimeout(() => {
                          const form = document.getElementById("chat-form") as HTMLFormElement;
                          form?.requestSubmit();
                        }, 100);
                      }}
                      data-testid={`suggested-question-${i}`}
                    >
                      {question}
                    </Button>
                  ))}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form id="chat-form" onSubmit={handleSubmit} className="flex gap-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask about your finances..."
              disabled={sendMutation.isPending}
              data-testid="input-chat-message"
              className="flex-1"
            />
            <Button
              type="submit"
              disabled={sendMutation.isPending || !message.trim()}
              data-testid="button-send-message"
            >
              {sendMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
