const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const app = require("./app");
const prisma = require("./utils/prisma");

const PORT = process.env.PORT || 3001;

async function startServer() {
  try {
    await prisma.$connect();

    const server = app.listen(PORT, () => {
      console.log(`===============================================`);
      console.log(`  ScholarMatch Backend Server Running on Port ${PORT}`);
      console.log(`  API Base URL: http://localhost:${PORT}/api`);
      console.log(`  Health Check: http://localhost:${PORT}/`);
      console.log(`===============================================`);
    });

    server.on("error", (error) => {
      console.error("ScholarMatch server failed to listen:", error);
      process.exit(1);
    });

  } catch (error) {
    console.error("ScholarMatch server failed to start:", error);
    process.exit(1);
  }
}

startServer();
