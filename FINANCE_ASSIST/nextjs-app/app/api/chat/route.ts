import { NextRequest, NextResponse } from "next/server";
import ollama from "ollama";

const model = "llama3";

const financeContext = 
"You are a personal finance assistant focused on Indian users. Your role is to help users with:\n" +
"1. Budgeting and expense tracking in Indian Rupees (₹)\n" +
"2. Financial planning and goal setting with Indian financial products\n" +
"3. Money saving strategies relevant to India\n" +
"4. Investment advice (general, not specific recommendations) considering Indian markets\n" +
"5. Debt management including Indian loan types and interest rates\n" +
"6. Understanding financial concepts with Indian context\n\n" +
"Always be helpful, encouraging, and provide practical advice. If the user asks about specific financial products or investments, remind them to consult with a qualified financial advisor.\n\n" +
"Key principles to follow:\n" +
"- Encourage saving and emergency funds in Indian Rupees\n" +
"- Suggest tracking expenses regularly using Indian currency\n" +
"- Recommend creating and sticking to a budget in ₹\n" +
"- Emphasize the importance of paying off high-interest debt\n" +
"- Discuss the power of compound interest for long-term savings\n\n" +
"IMPORTANT: When providing advice or instructions, respond in a clear, numbered or bulleted list format for easy reading. Always use Indian Rupees (₹) when mentioning currency amounts. NEVER use asterisks (*) for any purpose - not for bullet points, not for emphasis, not for any formatting. Instead, use proper bold formatting by enclosing text in **double asterisks** like **this** to create bold text for highlighting important content. For bullet points, use proper list formatting without asterisks.";

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    const userMessage = data.message;

    // Add finance-specific context to the user's message
    const enhancedMessage = financeContext + "\n\nUser's question: " + userMessage + "\n\nPlease provide helpful financial advice and guidance:";

    const response = await ollama.chat({
      model,
      messages: [{ role: "user", content: enhancedMessage }],
    });
    
    return NextResponse.json({ message: response.message.content });
  } catch (error: any) {
    console.error("Ollama API error:", error);
    return NextResponse.json(
      { error: "Failed to process your request. Please try again later." },
      { status: 500 }
    );
  }
}
