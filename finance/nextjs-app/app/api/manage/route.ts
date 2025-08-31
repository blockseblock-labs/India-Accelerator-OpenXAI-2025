import { NextResponse } from 'next/server';
import OpenAI from 'openai'; // Import OpenAI library

// Initialize OpenAI client with OpenRouter API
const openai = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: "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",
});

export async function POST(req: Request) {
  const { salary, monthlyExpenses, yearlyExpenses } = await req.json();

  // Construct the prompt for financial advice
  const prompt = `
    Based on the following information, provide personalized financial advice:
    Monthly Salary: ${salary}
    Monthly Expenses: ${JSON.stringify(monthlyExpenses)}
    Yearly Expenses: ${JSON.stringify(yearlyExpenses)}
  `;

  try {
    // Send the request to OpenRouter API (GPT-4o or other model)
    const completion = await openai.chat.completions.create({
      model: 'openai/gpt-oss-120b:free', // Replace with your desired model
      messages: [
        {
          role: 'user',
          content: prompt, 
        },
      ],
    });

    // Access the text directly from the response structure
    const advice = completion.choices[0]?.text.trim() || 'No advice available.';

    // Return the response to the client
    return NextResponse.json({ advice });
  } catch (error) {
    // Catch and return any errors from OpenRouter API
    return NextResponse.json({ error: 'Something went wrong. Please try again later.' }, { status: 500 });
  }
}
