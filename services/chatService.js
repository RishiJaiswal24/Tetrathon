export async function sendChatMessage({ message, history, context }) {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history, context }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Failed to get a response.");
  }
  return data.reply;
}
