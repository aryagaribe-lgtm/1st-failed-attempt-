export interface OpenRouterModel {
  id: string;
  name: string;
  description: string;
  context_length: number;
  capabilities: string[];
  cost_per_million_tokens: number;
  best_for: string[];
}

export const AVAILABLE_MODELS: OpenRouterModel[] = [
  {
    id: "openai/gpt-4-turbo-preview",
    name: "GPT-4 Turbo",
    description: "Latest GPT-4 with 128K context",
    context_length: 128000,
    capabilities: ["reasoning", "coding", "analysis"],
    cost_per_million_tokens: 10,
    best_for: ["complex_analysis", "detailed_summaries"],
  },
  {
    id: "anthropic/claude-3-sonnet",
    name: "Claude 3 Sonnet",
    description: "Balanced model for general tasks",
    context_length: 200000,
    capabilities: ["summarization", "document_analysis"],
    cost_per_million_tokens: 15,
    best_for: ["meeting_summaries", "action_items"],
  },
  {
    id: "google/gemini-pro",
    name: "Gemini Pro",
    description: "Google's powerful model",
    context_length: 32768,
    capabilities: ["multimodal", "reasoning"],
    cost_per_million_tokens: 7.5,
    best_for: ["quick_summaries", "general_tasks"],
  },
  {
    id: "mistralai/mixtral-8x7b-instruct",
    name: "Mixtral 8x7B",
    description: "Open-source model with high quality",
    context_length: 32768,
    capabilities: ["instruction_following", "summarization"],
    cost_per_million_tokens: 2.4,
    best_for: ["cost_effective_tasks"],
  },
];

export type TaskType = "summary" | "action_items" | "analysis" | "transcription";

export function getModelForTask(
  task: TaskType
): string {
  const modelPreferences: Record<TaskType, string> = {
    summary: "anthropic/claude-3-sonnet",
    action_items: "openai/gpt-4-turbo-preview",
    analysis: "openai/gpt-4-turbo-preview",
    transcription: "openai/whisper-1",
  };

  return modelPreferences[task] || process.env.DEFAULT_MODEL || "anthropic/claude-3-sonnet";
}
