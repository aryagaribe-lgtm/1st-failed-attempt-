const BASE_URL =
  process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatCompletionOptions {
  messages: ChatMessage[];
  model?: string;
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
}

export interface ChatCompletionResponse {
  choices: Array<{
    message: { content: string; role: string };
    finish_reason: string;
  }>;
  model: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export interface TranscriptionResponse {
  text: string;
  language?: string;
  duration?: number;
}

export class OpenRouterClient {
  private apiKey = process.env.OPENROUTER_API_KEY;

  private getHeaders(): HeadersInit {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
      "X-Title": "AI Meeting Notes",
    };
    if (this.apiKey) {
      (headers as Record<string, string>)["Authorization"] = `Bearer ${this.apiKey}`;
    }
    return headers;
  }

  async chatCompletion({
    messages,
    model = process.env.DEFAULT_MODEL || "anthropic/claude-3-sonnet",
    temperature = 0.7,
    max_tokens = 2000,
    stream = false,
  }: ChatCompletionOptions): Promise<ChatCompletionResponse | ReadableStream> {
    const response = await fetch(`${BASE_URL}/chat/completions`, {
      method: "POST",
      headers: this.getHeaders(),
      body: JSON.stringify({
        model,
        messages,
        temperature,
        max_tokens,
        stream,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenRouter API error: ${response.statusText} - ${errorText}`);
    }

    return stream ? (response.body as ReadableStream) : response.json();
  }

  async transcribeAudio(audioFile: File | Blob): Promise<TranscriptionResponse> {
    // OpenAI Whisper API - supports webm, mp3, wav, etc.
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error(
        "Set OPENAI_API_KEY in .env.local for transcription. Get a key at platform.openai.com"
      );
    }

    const formData = new FormData();
    const file =
      audioFile instanceof File
        ? audioFile
        : new File([audioFile], "audio.webm", { type: "audio/webm" });
    formData.append("file", file);
    formData.append("model", "whisper-1");

    const response = await fetch(
      "https://api.openai.com/v1/audio/transcriptions",
      {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}` },
        body: formData,
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Transcription error: ${response.statusText} - ${errorText}`
      );
    }

    return response.json();
  }

  async getEmbeddings(text: string) {
    const response = await fetch(`${BASE_URL}/embeddings`, {
      method: "POST",
      headers: this.getHeaders(),
      body: JSON.stringify({
        model: process.env.EMBEDDING_MODEL || "text-embedding-ada-002",
        input: text,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenRouter embeddings error: ${response.statusText}`);
    }

    return response.json();
  }
}

export const openRouter = new OpenRouterClient();
