import { AIMessage } from "langchain";
import { type MyGraphState } from "../graph.ts";

export function chatResponseNode(state: MyGraphState) {
    const { command, cost, pix } = state;
    if (command === "no request") {
      console.log("No actionable request identified. NO ACTIONS", JSON.stringify(state)); // Log para depuração
      return state;
    }

    if (pix) {
      const msg = `Ok, Isso tem um custo de ${cost}. \n\n\n PIX para pagamento:\n\n ${pix}`;
      const aiMessage = new AIMessage(msg);
      return {
        ...state,
        output: msg,
        messages: [aiMessage],
      };
    } else {
      return state;
    }
}