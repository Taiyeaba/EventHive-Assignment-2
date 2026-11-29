
import { pool } from "../../config/db";
import AppError from "../../utils/AppError";

import type {
  ICreateEventPayload,
  IEvent,
  IEventDetails,
  IUpdateEventPayload,
} from "./event.interface";

// CREATE EVENT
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

  // Required text fields validation
  if (
    !title?.trim() ||
    !description?.trim() ||
    !category?.trim() ||
    !location?.trim() ||
    !date
  ) {
    throw new AppError(400, "All event fields are required");
  }

  // Date validation
  if (Number.isNaN(new Date(date).getTime())) {
    throw new AppError(400, "Invalid event date");
  }

  // Total seats validation
  if (
    typeof total_seats !== "number" ||
    !Number.isInteger(total_seats) ||
    total_seats <= 0
  ) {
    throw new AppError(400, "Total seats must be a positive integer");
  }

  // Price validation
  if (
    typeof price !== "number" ||
    !Number.isFinite(price) ||
    price < 0
  ) {
    throw new AppError(400, "Price must be zero or greater");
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

// GET ALL EVENTS WITH OPTIONAL SEARCH
const getAllEvents = async (search?: string): Promise<IEvent[]> => {
  const searchTerm = search?.trim()
    ? `%${search.trim()}%`
    : null;

  const result = await pool.query<IEvent>(
    `SELECT *
     FROM events
     WHERE (
       $1::text IS NULL
       OR title ILIKE $1
       OR description ILIKE $1
     )
     ORDER BY created_at DESC`,
    [searchTerm],
  );

  return result.rows;
};

// GET SINGLE EVENT WITH ORGANIZER DETAILS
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
     INNER JOIN users
       ON events.organizer_id = users.id
     WHERE events.id = $1`,
    [id],
  );

  const event = result.rows[0];

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  return event;
};

// UPDATE EVENT
const updateEvent = async (
  id: number,
  organizerId: number,
  payload: IUpdateEventPayload,
): Promise<IEvent> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock event row and check existence
    const eventResult = await client.query<IEvent>(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [id],
    );

    const event = eventResult.rows[0];

    if (!event) {
      throw new AppError(404, "Event not found");
    }

    // Check event ownership
    if (Number(event.organizer_id) !== organizerId) {
      throw new AppError(
        403,
        "You are not allowed to update this event",
      );
    }

    // Only these fields are allowed to be updated
    const allowedFields = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price",
    ] as const;

    const fields = Object.keys(payload);

    if (fields.length === 0) {
      throw new AppError(400, "No fields provided for update");
    }

    // Reject fields that are not allowed
    const invalidFields = fields.filter(
      (field) =>
        !allowedFields.includes(
          field as (typeof allowedFields)[number],
        ),
    );

    if (invalidFields.length > 0) {
      throw new AppError(400, "Invalid update field");
    }

    // Validate text fields
    const textFields = [
      "title",
      "description",
      "category",
      "location",
    ] as const;

    for (const field of textFields) {
      const value = payload[field];

      if (value !== undefined) {
        if (typeof value !== "string" || !value.trim()) {
          throw new AppError(400, `${field} cannot be empty`);
        }
      }
    }

    // Validate date
    if (
      payload.date !== undefined &&
      Number.isNaN(new Date(payload.date).getTime())
    ) {
      throw new AppError(400, "Invalid event date");
    }

    // Validate total seats
    if (
      payload.total_seats !== undefined &&
      (
        typeof payload.total_seats !== "number" ||
        !Number.isInteger(payload.total_seats) ||
        payload.total_seats <= 0
      )
    ) {
      throw new AppError(400, "Total seats must be a positive integer");
    }

    // Validate price
    if (
      payload.price !== undefined &&
      (
        typeof payload.price !== "number" ||
        !Number.isFinite(payload.price) ||
        payload.price < 0
      )
    ) {
      throw new AppError(400, "Price must be zero or greater");
    }

    // Build parameterized dynamic UPDATE query
    const values: unknown[] = [];
    const setClauses: string[] = [];

    for (const field of fields) {
      values.push(payload[field as keyof IUpdateEventPayload]);
      setClauses.push(`${field} = $${values.length}`);
    }

    // Recalculate available seats only when total_seats changes
    if (payload.total_seats !== undefined) {
      const bookingResult = await client.query<{ sold: string }>(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
         FROM bookings
         WHERE event_id = $1
           AND status = 'confirmed'`,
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

    values.push(id);

    const updatedResult = await client.query<IEvent>(
      `UPDATE events
       SET ${setClauses.join(", ")},
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $${values.length}
       RETURNING *`,
      values,
    );

    const updatedEvent = updatedResult.rows[0];

    if (!updatedEvent) {
      throw new AppError(404, "Event not found");
    }

    await client.query("COMMIT");

    return updatedEvent;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

// DELETE EVENT
const deleteEvent = async (
  id: number,
  organizerId: number,
): Promise<void> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock event row and check existence
    const eventResult = await client.query<IEvent>(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [id],
    );

    const event = eventResult.rows[0];

    if (!event) {
      throw new AppError(404, "Event not found");
    }

    // Check event ownership
    if (Number(event.organizer_id) !== organizerId) {
      throw new AppError(
        403,
        "You are not allowed to delete this event",
      );
    }

    // Check confirmed bookings
    const bookingResult = await client.query(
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

    // Cancelled bookings will be deleted through ON DELETE CASCADE
    await client.query(
      `DELETE FROM events
       WHERE id = $1`,
      [id],
    );

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const eventService = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
