import type { NextApiRequest, NextApiResponse } from "next";
import { generateEmail } from "../../lib/ollama";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ error: "Prompt is required" });
  }

  const email = await generateEmail(prompt);
  res.status(200).json({ email });
}
