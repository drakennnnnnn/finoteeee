// OpenAI integration - Based on javascript_openai blueprint
import OpenAI from "openai";
import { config, validateServerEnv } from "./config";

// Lazy-initialize OpenAI client and validate env on first use.
let openai: OpenAI | null = null;
function getOpenAIClient() {
  if (openai) return openai;
  try {
    validateServerEnv();
  } catch (err) {
    // Do not throw here; higher level code will handle messaging to client.
    console.error("OpenAI config validation failed:", err);
    return null;
  }
  openai = new OpenAI({ apiKey: config.OPENAI_API_KEY });
  return openai;
}

// the newest OpenAI model is "gpt-5" which was released August 7, 2025.
// do not change this unless explicitly requested by the user
export async function getChatResponse(userMessage: string, financialContext: any): Promise<string> {
  try {
    const client = getOpenAIClient();
    if (!client) {
      // Return intelligent mock responses based on user message
      return generateMockResponse(userMessage, financialContext);
    }

    const systemPrompt = `You are a helpful AI financial assistant for Finote, a personal finance tracking app. You have access to the user's financial data and should provide personalized insights and advice.

Current Financial Summary:
- Total Balance: $${financialContext.balance || 0}
- Total Expenses: $${financialContext.expenses || 0}
- Total Income: $${financialContext.income || 0}
- Active Subscriptions: ${financialContext.subscriptions || 0}

Provide clear, concise, and helpful responses. Use specific numbers from their data when relevant. Be encouraging and supportive while being realistic about financial goals.`;

    const response = await client.chat.completions.create({
      model: "gpt-5",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      max_completion_tokens: 500,
    });

    return response.choices?.[0]?.message?.content || "I'm sorry, I couldn't generate a response.";
  } catch (error: any) {
    console.error("OpenAI error:", error);
    return "I'm having trouble connecting to the AI service right now. Please try again later.";
  }
}

function generateMockResponse(userMessage: string, financialContext: any): string {
  const msg = userMessage.toLowerCase();
  const balance = parseFloat(financialContext.balance || 0);
  const expenses = parseFloat(financialContext.expenses || 0);
  const income = parseFloat(financialContext.income || 0);
  const subs = financialContext.subscriptions || 0;

  if (msg.includes("balance") || msg.includes("total")) {
    return `Your current balance is $${balance.toFixed(2)}. You've earned $${income.toFixed(2)} and spent $${expenses.toFixed(2)}.`;
  }
  if (msg.includes("spend") || msg.includes("expense")) {
    const percentage = income > 0 ? ((expenses / income) * 100).toFixed(1) : 0;
    return `You've spent $${expenses.toFixed(2)}, which is ${percentage}% of your income. Keep an eye on your spending!`;
  }
  if (msg.includes("subscription") || msg.includes("sub")) {
    return `You have ${subs} active subscription(s). Consider reviewing them to see if there are any you're no longer using.`;
  }
  if (msg.includes("hello") || msg.includes("hi")) {
    return `Hello! I'm your AI financial assistant. I can help you understand your spending, manage subscriptions, and provide personalized financial insights. What would you like to know?`;
  }
  if (msg.includes("help")) {
    return `I can help you with: viewing your balance, analyzing spending patterns, reviewing subscriptions, and getting financial tips. What would you like assistance with?`;
  }
  
  // Default helpful response
  return `Based on your financial data: Balance: $${balance.toFixed(2)}, Expenses: $${expenses.toFixed(2)}, Subscriptions: ${subs}. What specific financial question can I help with?`;
}

export async function generateSmartAlert(spendingPattern: any): Promise<string> {
  try {
    const client = getOpenAIClient();
    if (!client) {
      return "AI service is not configured.";
    }

    const response = await client.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a financial alert generator. Create a short, clear alert message (max 100 characters) based on the spending pattern provided. Be specific and actionable.",
        },
        {
          role: "user",
          content: JSON.stringify(spendingPattern),
        },
      ],
      max_completion_tokens: 100,
    });

    return response.choices?.[0]?.message?.content || "Unusual spending detected";
  } catch (error) {
    console.error("OpenAI alert generation error:", error);
    return "Spending alert generated";
  }
}
