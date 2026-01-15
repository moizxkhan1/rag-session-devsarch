type OpenAIErrorPayload = {
  error?: { message?: string };
};

function getApiKey() {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new Error("Missing OPENAI_API_KEY");
  return key;
}

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getApiKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    let message = `OpenAI request failed (${res.status})`;
    try {
      const payload = (await res.json()) as OpenAIErrorPayload;
      message = payload.error?.message ? `${message}: ${payload.error.message}` : message;
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  return (await res.json()) as T;
}

export async function embedTexts(opts: { model: string; input: string[] }): Promise<number[][]> {
  const data = await postJson<{
    data: Array<{ embedding: number[] }>;
  }>("https://api.openai.com/v1/embeddings", {
    model: opts.model,
    input: opts.input,
  });

  return data.data.map((d) => d.embedding);
}

export async function chatJson(opts: {
  model: string;
  system: string;
  user: string;
}): Promise<unknown> {
  const data = await postJson<{
    choices: Array<{ message: { content: string } }>;
  }>("https://api.openai.com/v1/chat/completions", {
    model: opts.model,
    temperature: 0,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: opts.system },
      { role: "user", content: opts.user },
    ],
  });

  const content = data.choices[0]?.message?.content ?? "{}";
  try {
    return JSON.parse(content);
  } catch {
    const start = content.indexOf("{");
    const end = content.lastIndexOf("}");
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(content.slice(start, end + 1));
    }
    throw new Error("Failed to parse JSON from OpenAI response");
  }
}

export async function chatText(opts: {
  model: string;
  system: string;
  user: string;
}): Promise<string> {
  const data = await postJson<{
    choices: Array<{ message: { content: string } }>;
  }>("https://api.openai.com/v1/chat/completions", {
    model: opts.model,
    temperature: 0.2,
    messages: [
      { role: "system", content: opts.system },
      { role: "user", content: opts.user },
    ],
  });

  return data.choices[0]?.message?.content ?? "";
}

