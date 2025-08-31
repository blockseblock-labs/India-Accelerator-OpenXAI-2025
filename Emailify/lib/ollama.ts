// @ts-ignore
import ollama from "ollama";

export async function generateEmail(prompt: string): Promise<string> {
  try {
    // @ts-ignore
    const response = await ollama.generate({
      model: "llama3.2",
      prompt: `Write a professional email for: ${prompt}`,
    });

    return response.response || "No response from Ollama.";
  } catch (err) {
    console.error(err);
    return "⚠️ Error communicating with Ollama.";
  }
}