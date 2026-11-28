
import { pool } from "../../config/db";
import AppError from "../../utils/AppError";

import type {
  ICreateEventPayload,
  IEvent,
  IEventDetails,
  IUpdateEventPayload,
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

// This function only checks event existence and ownership; it does not update the event.
const getEventForUpdate = async (id: number, organizerId: number) => {
  const result = await pool.query<IEvent>(
    `SELECT *
     FROM events
     WHERE id = $1`,
    [id],
  );

  const event = result.rows[0];

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "You are not allowed to update this event");
  }

  return event;
};


// Update an event after verifying its existence and ownership.
const updateEvent = async (
  id: number,
  organizerId: number,
  payload: IUpdateEventPayload,
): Promise<IEvent> => {
  // Check event existence and ownership.
  await getEventForUpdate(id, organizerId);

  // Get the fields that the organizer wants to update.
  const fields = Object.keys(payload) as (keyof IUpdateEventPayload)[];

  if (fields.length === 0) {
    throw new AppError(400, "No fields provided for update");
  }

  // Validate total_seats if provided.
  if (
    payload.total_seats !== undefined &&
    (!Number.isInteger(payload.total_seats) || payload.total_seats <= 0)
  ) {
    throw new AppError(400, "Total seats must be a positive integer");
  }

  // Validate price if provided.
  if (payload.price !== undefined && payload.price < 0) {
    throw new AppError(400, "Price cannot be negative");
  }

  // Prepare dynamic SQL update fields.
  const values: unknown[] = [];
  const setClauses: string[] = [];

  for (const field of fields) {
    values.push(payload[field]);
    setClauses.push(`${field} = $${values.length}`);
  }

  // Recalculate available seats when total_seats changes.
  if (payload.total_seats !== undefined) {
    const bookingResult = await pool.query<{ sold: string }>(
      `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'`,
      [id],
    );

    const soldSeats = Number(bookingResult.rows[0]?.sold ?? 0);
    const availableSeats = payload.total_seats - soldSeats;

    if (availableSeats < 0) {
      throw new AppError(
        400,
        "Total seats cannot be less than confirmed bookings",
      );
    }

    values.push(availableSeats);
    setClauses.push(`available_seats = $${values.length}`);
  }

  // Add event ID as the final query parameter.
  values.push(id);

  // Update the event in the database.
  const result = await pool.query<IEvent>(
    `UPDATE events
     SET ${setClauses.join(", ")},
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $${values.length}
     RETURNING *`,
    values,
  );

  const updatedEvent = result.rows[0];

  if (!updatedEvent) {
    throw new AppError(404, "Event not found");
  }

  return updatedEvent;
};

// Delete Event
const deleteEvent = async (
  id: number,
  organizerId: number,
): Promise<void> => {
  // Check event existence and ownership.
  await getEventForUpdate(id, organizerId);

  // Check whether the event has confirmed bookings.
  const bookingResult = await pool.query(
    `SELECT id
     FROM bookings
     WHERE event_id = $1
       AND status = 'confirmed'
     LIMIT 1`,
    [id],
  );

  if (bookingResult.rows.length > 0) {
    throw new AppError(
      400,
      "Cannot delete event with confirmed bookings",
    );
  }

  // Delete the event.
  await pool.query(
    `DELETE FROM events
     WHERE id = $1`,
    [id],
  );
};

export const eventService = {
  createEvent,getAllEvents,getSingleEvent,updateEvent,deleteEvent
};
