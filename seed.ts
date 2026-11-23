import "dotenv/config";
import { db } from "./src/prisma/db"; 

async function main() {
  console.log("This script has already run. Thandeka is in the database.");
}

main().catch(console.error);