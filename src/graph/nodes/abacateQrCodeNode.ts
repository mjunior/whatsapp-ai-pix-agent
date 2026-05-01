import { abacateCustomerConfig } from "../../config.ts";
import { type MyGraphState } from "../graph.ts";

export async function abacateQrCodeNode(state: MyGraphState) {

  if (state.command === "favor" || state.command === "ordem") {

    const options = {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.ABACATE_PAY_API}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: +state.cost,
        expiresIn: 300,
        customer: abacateCustomerConfig,
        metadata: { externalId: state.command },
      }),
    };

    const res = await fetch("https://api.abacatepay.com/v1/pixQrCode/create", options);
    const data = await res.json() as any;
    console.log(data);


    return {
      ...state,
      pix: data.data.brCode,
      pix64: data.data.brCodeBase64,
    };
  } else {
    return state;
  }
}
