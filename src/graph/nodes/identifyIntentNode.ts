import { myConfig } from "../../config.ts";
import { OpenRouterService } from "../../services/openrouter.service.ts";
import { type MyGraphState } from "../graph.ts";

export async function identifyIntentNode(state: MyGraphState) {
  const input = (state.messages.at(-1)?.content as string) ?? "";

  let command: MyGraphState["command"] = "no request";

  const openRouterService = new OpenRouterService(myConfig);

  const apiResponse = await openRouterService.getIntent(input) as any;
  console.log("apiResponse", apiResponse);
  command = JSON.parse(apiResponse)?.type ?? "no request";

  return {
    ...state,
    command,
  };
}