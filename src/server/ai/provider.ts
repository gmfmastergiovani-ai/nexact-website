export type AIMessage = {
  content: string;
  role: "system" | "user" | "assistant";
};

export type AIProviderRequest = {
  messages: readonly AIMessage[];
  model?: string;
  temperature?: number;
};

export type AIProviderResponse = {
  content: string;
  model: string;
  provider: string;
  usage?: {
    inputTokens?: number;
    outputTokens?: number;
  };
};

export interface AIProvider {
  complete(request: AIProviderRequest): Promise<AIProviderResponse>;
  name: string;
}

export class MockAIProvider implements AIProvider {
  name = "mock";

  async complete(request: AIProviderRequest): Promise<AIProviderResponse> {
    return {
      content:
        "Núcleo de IA preparado para assistente administrativo, classificação, resumos e pesquisa semântica.",
      model: request.model ?? "nexact-admin-intelligence-mock",
      provider: this.name,
      usage: {
        inputTokens: request.messages.reduce(
          (sum, message) => sum + message.content.length,
          0,
        ),
        outputTokens: 18,
      },
    };
  }
}

export const aiProvider = new MockAIProvider();
