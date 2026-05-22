import mongoose from "mongoose";
import { app } from "./index.js";
import { MONGODB_CONNECTION, PORT } from "./config/config.js";

mongoose
  .connect(MONGODB_CONNECTION)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
