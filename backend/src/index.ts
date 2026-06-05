import app from "./app.js";
import env from "./config/env.js";
import { checkConnection } from "./db/client.js";

async function start() {
  try {
    await checkConnection();
    console.log("✓ Database connected");
  } catch (err) {
    console.error("✗ Database connection failed:", err);
    process.exit(1);
  }

  app.listen(env.PORT, () => {
    console.log(`✓ Server running on http://localhost:${env.PORT}`);
  });
}

start();
