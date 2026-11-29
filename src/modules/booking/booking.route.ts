
import { Router } from "express";
import { bookingController } from "./booking.controller";
import { authMiddleware } from "../../middleware/auth.middleware";

const bookingRouter = Router();

// CREATE BOOKING
bookingRouter.post(
  "/",
  authMiddleware.verifyToken,
  bookingController.createBooking,
);

// GET MY BOOKINGS
bookingRouter.get(
  "/",
  authMiddleware.verifyToken,
  bookingController.getMyBookings,
);


bookingRouter.patch(
  "/:id/cancel",
  authMiddleware.verifyToken,
  bookingController.cancelBooking,
);


export default bookingRouter;
