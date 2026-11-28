
import { pool } from "../../config/db";
import AppError from "../../utils/AppError";

import type {
  ICreateEventPayload,
  IEvent,
  IEventDetails,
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


const getSingleEvent = async (
  id: number,
): Promise<IEventDetails> => {
  const result = await pool.query<IEventDetails>(
    `SELECT
      events.*,
      json_build_object(
        'id', users.id,
        'name', users.name,
        'email', users.email
      ) AS organizer
     FROM events
     JOIN users ON events.organizer_id = users.id
     WHERE events.id = $1`,
    [id],
  );

  const event = result.rows[0];

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  return event;
};

export const eventService = {
  createEvent,getAllEvents,getSingleEvent
};
