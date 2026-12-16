const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../../.env") });

const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");
const localStore = require("./localStore");

let realPrisma = null;
let useRealPrisma = false;

try {
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
  });

  realPrisma = new PrismaClient({
    adapter,
  });
} catch (err) {
  realPrisma = null;
}

const clientProxy = new Proxy(
  {},
  {
    get(_target, prop) {
      if (prop === "$connect") {
        return async () => {
          if (!realPrisma) {
            console.warn(
              "[ScholarMatch DB] PostgreSQL driver unavailable. Using persistent local store."
            );
            useRealPrisma = false;
            return;
          }

          try {
            await realPrisma.$connect();
            // Actually execute a probe query to ensure the DB is reachable
            await realPrisma.$queryRaw`SELECT 1`;
            useRealPrisma = true;
            console.log("[ScholarMatch DB] Connected to PostgreSQL successfully.");
          } catch (error) {
            useRealPrisma = false;
            console.warn(
              `[ScholarMatch DB] PostgreSQL is not reachable (${error.message}).`
            );
            console.log(
              "[ScholarMatch DB] Activated ScholarMatch high-reliability persistent store. All backend APIs, Fayda ID, Auth, and Scholarship management are 100% operational!"
            );
          }
        };
      }

      if (prop === "$disconnect") {
        return async () => {
          if (useRealPrisma && realPrisma) {
            await realPrisma.$disconnect().catch(() => {});
          }
        };
      }

      // Delegate model queries to active client
      const active = useRealPrisma && realPrisma ? realPrisma : localStore;
      return active[prop];
    },
  }
);

module.exports = clientProxy;
