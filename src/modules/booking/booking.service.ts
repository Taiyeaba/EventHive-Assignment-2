
import { pool } from "../../config/db";
import AppError from "../../utils/AppError";
import type {
  IBooking,
  ICreateBookingPayload,
} from "./booking.interface";

const createBooking = async (
  attendeeId: number,
  payload: ICreateBookingPayload,
): Promise<IBooking> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Validate tickets
    if (
      !Number.isInteger(payload.tickets_booked) ||
      payload.tickets_booked <= 0
    ) {
      throw new AppError(400, "Tickets must be a positive integer");
    }

    // 2. Find event and lock row
    const eventResult = await client.query(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [payload.event_id],
    );

    const event = eventResult.rows[0];

    if (!event) {
      throw new AppError(404, "Event not found");
    }

    // 3. Check event ownership
    if (Number(event.organizer_id) === attendeeId) {
      throw new AppError(403, "You cannot book your own event");
    }

    // 4. Check event date
    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(400, "Cannot book a past event");
    }

    // 5. Check available seats
    if (Number(event.available_seats) < payload.tickets_booked) {
      throw new AppError(400, "Not enough available seats");
    }

    // 6. Calculate total price
    const totalPrice =
      Number(event.price) * payload.tickets_booked;

    // 7. Decrease available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [payload.tickets_booked, payload.event_id],
    );

    // 8. Insert booking
    const bookingResult = await client.query<IBooking>(
      `INSERT INTO bookings (
        event_id,
        attendee_id,
        tickets_booked,
        total_price,
        status
      )
      VALUES ($1, $2, $3, $4, 'confirmed')
      RETURNING *`,
      [
        payload.event_id,
        attendeeId,
        payload.tickets_booked,
        totalPrice,
      ],
    );

    await client.query("COMMIT");

    const booking = bookingResult.rows[0];

    if (!booking) {
      throw new AppError(500, "Booking creation failed");
    }

    return booking;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};


const getMyBookings = async (attendeeId: number) => {
  const result = await pool.query(
    `SELECT
       b.id,
       b.event_id,
       b.attendee_id,
       b.tickets_booked,
       b.total_price,
       b.status,
       b.created_at,
       b.updated_at,
       json_build_object(
         'id', e.id,
         'title', e.title,
         'date', e.date,
         'location', e.location
       ) AS event
     FROM bookings b
     INNER JOIN events e
       ON b.event_id = e.id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [attendeeId],
  );

  return result.rows;
};


export const bookingService = {
  createBooking,getMyBookings
};
