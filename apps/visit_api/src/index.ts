import "dotenv/config";

import app from "./app.js";
import { prisma } from "./libs/prisma.js";
import { closeRedis, connectRedis } from "./libs/redis.js";

const port = Number(process.env.PORT) || 3000;

await connectRedis();

const server = app.listen(port, () => {
  console.log(`Server berjalan di http://localhost:${port}`);
});

async function shutdown(signal: string) {
  console.log(`Menerima ${signal}, menutup server...`);
  server.close(async (error) => {
    if (error) {
      console.error("Gagal menutup server dengan rapi:", error);
    }

    const results = await Promise.allSettled([
      prisma.$disconnect(),
      closeRedis(),
    ]);
    for (const result of results) {
      if (result.status === "rejected") {
        console.error("Gagal menutup koneksi:", result.reason);
      }
    }
    process.exitCode = results.some((result) => result.status === "rejected")
      ? 1
      : 0;
  });
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));
