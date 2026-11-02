require("dotenv").config();

const app = require("./app");
const prisma = require("./utils/prisma");

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await prisma.$connect();

    app.listen(PORT, () => {
      console.log(`===============================================`);
      console.log(`  ScholarMatch Backend Server Running on Port ${PORT}`);
      console.log(`  API Base URL: http://localhost:${PORT}/api`);
      console.log(`  Health Check: http://localhost:${PORT}/`);
      console.log(`===============================================`);
    });
  } catch (error) {
    console.error("ScholarMatch server failed to start:", error);
    process.exit(1);
  }
}

startServer();
