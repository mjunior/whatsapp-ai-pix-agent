import { OpenRouter } from "@openrouter/sdk";
import { type ModelConfig } from "../config.ts";
import { LLM } from "@langchain/core/language_models/llms";

export type LLMResponse = {
  model: string;
  content: string;
};


export class OpenRouterService {
  private client: OpenRouter;
  private config: ModelConfig;

  constructor(config: ModelConfig) {
    this.config = config;
    this.client = new OpenRouter({
      apiKey: config.apiKey,
      httpReferer: config.httpReferer,
    });
  }

  async getIntent(prompt: string): Promise<any> {
    const response = await this.client.chat.send({
      chatGenerationParams: {
        models: this.config.models,
        messages: [
          { role: 'system', content: JSON.stringify(this.config.systemPrompt) },
          { role: 'user', content: JSON.stringify(prompt) },
        ],
        stream: false,
        temperature: this.config.temperature,
        maxTokens: this.config.maxTokens,
      },
    })

    console.log("->", JSON.stringify(response));

    return response.choices[0].message.content;
  }
}
