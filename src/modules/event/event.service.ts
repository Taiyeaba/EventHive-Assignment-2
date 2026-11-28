
import { pool } from "../../config/db";
import AppError from "../../utils/AppError";

import type {
  ICreateEventPayload,
  IEvent,
} from "./event.interface";

const createEvent = async (
  payload: ICreateEventPayload,
  organizerId: number,
): Promise<IEvent> => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = payload;

  if (
    !title ||
    !description ||
    !category ||
    !date ||
    !location ||
    total_seats === undefined ||
    price === undefined
  ) {
    throw new AppError(400, "All event fields are required");
  }

  const result = await pool.query<IEvent>(
    `INSERT INTO events
      (title, description, category, date, location,
       total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      organizerId,
    ],
  );

  const newEvent = result.rows[0];

  if (!newEvent) {
    throw new AppError(500, "Event creation failed");
  }

  return newEvent;
};

const getAllEvents = async (search?: string): Promise<IEvent[]> => {
  const searchTerm = search ? `%${search}%` : null;

  const result = await pool.query<IEvent>(
    `SELECT *
     FROM events
     WHERE ($1::text IS NULL
       OR title ILIKE $1
       OR description ILIKE $1)
     ORDER BY created_at DESC`,
    [searchTerm],
  );

  return result.rows;
};


export const eventService = {
  createEvent,getAllEvents
};
