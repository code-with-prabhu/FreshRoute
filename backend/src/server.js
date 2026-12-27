import dotenv from "dotenv";
dotenv.config();
import { testDBConnection } from "./config/db.js";
import app from "./app.js";
const port = process.env.PORT || 3000;

async function startServer() {
  try {
    await testDBConnection();
  } catch (err) {
    console.error("Failed to connect to RDS MySQL:", err.message);
    process.exit(1);
  }
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
}

startServer();
