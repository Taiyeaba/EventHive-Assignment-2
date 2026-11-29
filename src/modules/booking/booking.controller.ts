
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


 // CANCEL BOOKING
const cancelBooking: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError(401, "Authentication required");
    }

    const bookingId = Number(req.params.id);

    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      throw new AppError(400, "Invalid booking ID");
    }

    const result = await bookingService.cancelBooking(
      bookingId,
      req.user.id,
    );

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


export const bookingController = {
  createBooking,getMyBookings,cancelBooking
};
