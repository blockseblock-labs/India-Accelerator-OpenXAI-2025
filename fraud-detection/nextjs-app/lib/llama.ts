const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "llama3";
const OLLAMA_URL = process.env.OLLAMA_URL || "http://localhost:11434";

export async function checkFraud(txn: any) {
  try {
    const prompt = `Classify this transaction as "Fraud" or "Normal".
Return valid JSON with keys "status" and "reason".

Transaction:
${JSON.stringify(txn, null, 2)}`;

   const res = await fetch(`${OLLAMA_URL}/api/generate`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    model: OLLAMA_MODEL,
    prompt,
    stream: false,  
  }),
  cache: "no-store",
});

    const data = await res.json();

    let text = (data?.response || "{}").trim();
    text = text.replace(/```json|```/g, "").trim();
    const match = text.match(/\{[\s\S]*\}/);
    if (match) text = match[0];

    let parsed: any;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = {};
    }

    const status = (parsed.status || "Normal").toLowerCase();
    return {
      status: status === "fraud" ? "Fraud" : "Normal",
      reason: parsed.reason || "No reason provided",
    };
  } catch (err) {
    console.error("Llama API error:", err);
    return { status: "Normal", reason: "Llama error" };
  }
}