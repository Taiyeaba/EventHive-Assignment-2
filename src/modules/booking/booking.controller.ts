
import type { RequestHandler } from "express";
import { bookingService } from "./booking.service";
import AppError from "../../utils/AppError";

// CREATE BOOKING
const createBooking: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError(401, "Authentication required");
    }

    const result = await bookingService.createBooking(
      req.user.id,
      req.body,
    );

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


// GET MY BOOKINGS
const getMyBookings: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError(401, "Authentication required");
    }

    const result = await bookingService.getMyBookings(req.user.id);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


export const bookingController = {
  createBooking,getMyBookings
};
