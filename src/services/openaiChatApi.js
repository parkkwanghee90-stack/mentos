export async function tutorChat({ messages }) {
  console.log("📤 API 요청 시작 (to backend proxy)");

  const MODEL = import.meta.env.VITE_OPENAI_MODEL || "gpt-4o";

  const res = await fetch('/api/chat', {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      messages: messages,
      temperature: 0.7,
      max_tokens: 1000
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${res.status}: ${text || 'empty response'}`);
  }

  const data = await res.json();
  console.log("📥 응답 데이터:", data);

  return {
    ok: true,
    reply: data.choices?.[0]?.message?.content || "",
    raw: data,
  };
}
