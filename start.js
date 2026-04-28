const { execSync } = require("child_process");

if (process.env.DATABASE_URL) {
  try {
    console.log("Syncing database schema with Prisma...");
    execSync("npx prisma db push --skip-generate --accept-data-loss", { stdio: "inherit" });
  } catch (e) {
    console.error("prisma db push failed:", e.message);
  }
} else {
  console.warn("DATABASE_URL not set — skipping schema sync. Add Postgres in Railway and set DATABASE_URL.");
}

require("./server.js");
