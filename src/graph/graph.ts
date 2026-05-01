import { END, MessagesZodMeta, START, StateGraph } from '@langchain/langgraph';
import { withLangGraph } from '@langchain/langgraph/zod';
import { BaseMessage } from 'langchain';
import z from "zod/v3";
import { identifyIntentNode } from './nodes/identifyIntentNode.ts';
import { chatResponseNode } from './nodes/chatResponseNode.ts';
import { favorNode, ordemNode } from './nodes/favorNode.ts';
import { abacateQrCodeNode } from './nodes/abacateQrCodeNode.ts';


const MyGraphState = z.object({
  messages: withLangGraph(z.custom<BaseMessage[]>(), MessagesZodMeta),
  cost: z.number().default(0),
  pix: z.string().default(""),
  pix64: z.string().default(""),
  output: z.string(),
  command: z.enum(["favor", "ordem", "no request"]),
});

export type MyGraphState = z.infer<typeof MyGraphState>

export function buildGraph() {
    const workflow = new StateGraph({
      stateSchema: MyGraphState,
    })
      .addNode("INTENT", identifyIntentNode)
      .addNode("FAVOR", favorNode)
      .addNode("ORDEM", ordemNode)
      .addNode("ABACATE_PAY", abacateQrCodeNode)
      .addNode("RESPONSE", chatResponseNode)

      .addEdge(START, "INTENT")
      .addConditionalEdges("INTENT", (state: MyGraphState) => {
        console.log("Routing based on command:", state.command); // Log para depuração
        if (state.command === "favor") {
          return ["FAVOR"];
        } else if (state.command === "ordem") {
          return ["ORDEM"];
        } else {
          return ["RESPONSE"];
        }
      })
      .addEdge("FAVOR", "ABACATE_PAY")
      .addEdge("ORDEM", "ABACATE_PAY")
      .addEdge("ABACATE_PAY", "RESPONSE")
      .addEdge("RESPONSE", END);

    return workflow.compile();
}