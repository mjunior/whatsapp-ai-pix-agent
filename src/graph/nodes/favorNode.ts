import { type MyGraphState } from "../graph.ts";

export function favorNode(state: MyGraphState) {
  let cost = 199;
  return {
    ...state,
    cost,
  };
}

export function ordemNode(state: MyGraphState) {
  const input = state.messages.at(-1)?.text ?? "";
  let cost = 250;

  return {
    ...state,
    cost,
  };
}