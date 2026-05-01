import Fastify from "fastify";
import { buildGraph } from "./graph/graph.ts";
import { HumanMessage } from "langchain";
import { evolutionConfig } from "./config.ts";

const graph = buildGraph();

export const createServer = () => {
  const app = Fastify({});

  app.post("/webhook", {}, async (req, res) => {
    try {
      const body = req.body as { data: { key: { remoteJid: string }; message: { conversation: string } } };
      const { conversation } = body.data.message;
      const { remoteJid } = body.data.key;

      const graphResponse = await graph.invoke({
        messages: [new HumanMessage(conversation)],
      });

      const responseText = graphResponse as any;
    
      if (responseText.command === "no request") {
        console.log("NO REQUEST: skipping response");
        return res.send({ ok: true });
      }

      const remoteJidNumbers = remoteJid.replace(/\D/g, "");
      const isAllowed = evolutionConfig.allowedNumbers.some((n) => remoteJidNumbers.includes(n));

      if (isAllowed) {
        const sendEvoMessage = async (endpoint: string, payload: object) => {
          const res = await fetch(
            `${evolutionConfig.host}/message/${endpoint}/${evolutionConfig.instance}`,
            {
              method: "POST",
              headers: {
                apikey: evolutionConfig.apiKey,
                "Content-Type": "application/json",
              },
              body: JSON.stringify(payload),
            }
          );
          return res.json();
        };

        // FOTO MEME
        const r1 = await sendEvoMessage("sendMedia", {
          number: remoteJid,
          mediatype: "image",
          mimetype: "image/jpeg",
          media: "https://s2.glbimg.com/HDuuWgCne0ZB8s00VQpINNZR8rQ=/s.glbimg.com/jo/g1/f/original/2015/10/14/srbarriga_02.jpg",
          fileName: "sr_barriga.jpg",
          caption: "",
          delay: 1000,
        });

        console.log("EVO sendMedia (barriga):", JSON.stringify(r1));

        // PIX COPIA COLA
        const r2 = await sendEvoMessage("sendText", {
          number: remoteJid,
          text: responseText.output,
          delay: 1000,
        });

        // IMAGEM QRCODE
        const r3 = await sendEvoMessage("sendMedia", {
          number: remoteJid,
          mediatype: "image",
          mimetype: "image/png",
          media: responseText.pix64.replace(/^data:image\/[a-z]+;base64,/, ""),
          fileName: "qrcode.png",
          caption: "",
          delay: 1000,
        });
        console.log("EVO sendMedia (qrcode):", JSON.stringify(r3));
      } else {
        console.log("BLOCKED: remoteJid not in allowlist", remoteJid);
      }

      return res.send({ ok: true });
    } catch (error) {
      console.error("ERROR HANDLING CHAT REQUEST", JSON.stringify(error));
      return res.code(500);
    }
  });

  app.post("/message", {
    schema: {
      body: {
        type: "object",
        required: ["message"],
        properties: {
          message: {
            type: "string"
          }
        }
      },
    },
  }, async (req, res) => {
    try {
      const { message } = req.body as { message: string }
      const response = await graph.invoke({
        messages: [new HumanMessage(message)],  
      });

      return res.send({ response });
    } catch (error) {
      console.error("ERROR HANDLING CHAT REQUEST", error);
      return res.code(500);
    }
  });

  return app;
};
