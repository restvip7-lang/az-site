// Tiny stand-in for the WordPress blog API, so CI builds don't depend on outside servers.
// Answers every request with an empty list. Usage: node scripts/mock-api.mjs &  (port 4010)
import { createServer } from "node:http";

createServer((_req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.end("[]");
}).listen(4010, () => console.log("mock API on http://localhost:4010"));
