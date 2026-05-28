import knex from "knex";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(__dirname, "../../../.env") });

const db = knex({
  client: "pg",
  connection: process.env.DATABASE_URL,
});

export default db;
