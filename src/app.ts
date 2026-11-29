import express from "express";
import cors from "cors";

import authRouter from "./modules/auth/auth.route";
import { globalErrorHandler } from "./middleware/error.middleware";
import eventRouter from "./modules/event/event.route";
import bookingRouter from "./modules/booking/booking.route";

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
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);


app.use(globalErrorHandler);
export default app;