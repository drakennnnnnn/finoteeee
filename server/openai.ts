// OpenAI integration - Based on javascript_openai blueprint
import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function getChatResponse(userMessage: string, financialContext: any): Promise<string> {
  try {
    const systemPrompt = `You are a helpful AI financial assistant for Finote, a personal finance tracking app. You have access to the user's financial data and should provide personalized insights and advice.

Current Financial Summary:
- Total Balance: $${financialContext.balance || 0}
- Total Expenses: $${financialContext.expenses || 0}
- Total Income: $${financialContext.income || 0}
- Active Subscriptions: ${financialContext.subscriptions || 0}

Provide clear, concise, and helpful responses. Use specific numbers from their data when relevant. Be encouraging and supportive while being realistic about financial goals.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
      max_completion_tokens: 500,
    });

    return response.choices[0].message.content || "I'm sorry, I couldn't generate a response.";
  } catch (error: any) {
    console.error("OpenAI error:", error);
    return "I'm having trouble connecting to my AI brain right now. Please try again in a moment.";
  }
}

export async function generateSmartAlert(spendingPattern: any): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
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

    return response.choices[0].message.content || "Unusual spending detected";
  } catch (error) {
    console.error("OpenAI alert generation error:", error);
    return "Spending alert generated";
  }
}
