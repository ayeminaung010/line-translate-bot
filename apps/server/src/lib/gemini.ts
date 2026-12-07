type Part = { text?: string; thought?: boolean };

// Gemini can split one answer across several parts; join them all, skipping thinking parts.
export function geminiText(result: { candidates?: { content?: { parts?: Part[] } }[] }): string {
  const parts = result?.candidates?.[0]?.content?.parts ?? [];
  return parts.filter((p) => p.text && !p.thought).map((p) => p.text).join('').trim();
}
