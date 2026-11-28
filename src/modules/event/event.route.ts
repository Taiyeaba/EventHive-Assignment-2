
import { Router } from "express";
import { eventController } from "./event.controller";
import { authMiddleware } from "../../middleware/auth.middleware";

const eventRouter = Router();

eventRouter.post(
  "/",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles("organizer"),
  eventController.createEvent,
);
// Get All Events - Public
eventRouter.get("/", eventController.getAllEvents);

// Get Single Event - Public
eventRouter.get("/:id", eventController.getSingleEvent);

// Update an event (Organizer only).
eventRouter.patch(
  "/:id",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles("organizer"),
  eventController.updateEvent,
);

eventRouter.delete(
  "/:id",
  authMiddleware.verifyToken,
  authMiddleware.authorizedRoles("organizer"),
  eventController.deleteEvent,
);

export default eventRouter;
