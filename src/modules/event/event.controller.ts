
import type { RequestHandler } from "express";
import { eventService } from "./event.service";
import AppError from "../../utils/AppError";

const createEvent: RequestHandler = async (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError(401, "Authentication required");
    }

    const result = await eventService.createEvent(
      req.body,
      req.user.id,
    );

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const eventController = {
  createEvent,
};
