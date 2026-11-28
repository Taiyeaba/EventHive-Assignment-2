import express from "express";
import cors from "cors";

import authRouter from "./modules/auth/auth.route";
import { globalErrorHandler } from "./middleware/error.middleware";

const app = express();

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send({
    message: "hello world",
  });
});

app.use("/api/v1/auth", authRouter);

// Global error handler must be last
app.use(globalErrorHandler);

export default app;