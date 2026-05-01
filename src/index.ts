import { createServer } from "./server.ts";

const app = createServer();

await app.listen({ port: 3000 })
console.log('\nSERVER RUNNING: 3000')