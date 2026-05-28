import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

import app from "./app.js";

const PORT = parseInt(process.env.PORT || "4000", 10);

app.listen(PORT, () => {
  console.log(`YP Dashboard server running on http://localhost:${PORT}`);
});
