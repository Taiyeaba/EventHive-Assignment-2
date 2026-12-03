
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

    // 1. Validate event ID
 // 1. Validate event ID
if (
  !Number.isInteger(payload.event_id) ||
  payload.event_id <= 0
) {
  throw new AppError(400, "Invalid event ID");
}



    // 2. Validate tickets
    if (
      !Number.isInteger(payload.tickets_booked) ||
     payload.tickets_booked <= 0
    ) {
      throw new AppError(400, "Tickets must be a positive integer");
    }

    // 3. Find event and lock row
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

    // 4. Check event ownership
    if (Number(event.organizer_id) === attendeeId) {
      throw new AppError(403, "You cannot book your own event");
    }

    // 5. Check event date
    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(400, "Cannot book a past event");
    }

    // 6. Check available seats
    if (Number(event.available_seats) < payload.tickets_booked) {
      throw new AppError(400, "Not enough available seats");
    }

    // 7. Calculate total price
    const totalPrice =
      Number(event.price) * payload.tickets_booked;

    // 8. Decrease available seats
const seatUpdateResult = await client.query(
  `UPDATE events
   SET available_seats = available_seats - $1,
       updated_at = CURRENT_TIMESTAMP
   WHERE id = $2
   RETURNING id, available_seats`,
  [payload.tickets_booked, payload.event_id],
);

if (seatUpdateResult.rowCount !== 1) {
  throw new AppError(500, "Failed to update available seats");
}

    // 9. Insert booking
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

    const booking = bookingResult.rows[0];

    if (!booking) {
      throw new AppError(500, "Booking creation failed");
    }

    await client.query("COMMIT");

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
       json_build_object(
         'id', e.id,
         'title', e.title,
         'date', e.date,
         'location', e.location
       ) AS event,
       b.tickets_booked,
       b.total_price,
       b.status,
       b.created_at
     FROM bookings b
     INNER JOIN events e
       ON b.event_id = e.id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC`,
    [attendeeId],
  );

  return result.rows;
};


const cancelBooking = async (
  bookingId: number,
  attendeeId: number,
): Promise<IBooking> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Find booking without locking
    const initialBookingResult = await client.query<IBooking>(
      `SELECT *
       FROM bookings
       WHERE id = $1`,
      [bookingId],
    );

    const initialBooking = initialBookingResult.rows[0];

    if (!initialBooking) {
      throw new AppError(404, "Booking not found");
    }

    // 2. Lock event first
    const eventResult = await client.query(
      `SELECT *
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [initialBooking.event_id],
    );

    const event = eventResult.rows[0];

    if (!event) {
      throw new AppError(404, "Event not found");
    }

    // 3. Lock booking second
    const bookingResult = await client.query<IBooking>(
      `SELECT *
       FROM bookings
       WHERE id = $1
       FOR UPDATE`,
      [bookingId],
    );

    const booking = bookingResult.rows[0];

    if (!booking) {
      throw new AppError(404, "Booking not found");
    }

    // 4. Check ownership
    if (Number(booking.attendee_id) !== attendeeId) {
      throw new AppError(
        403,
        "You are not allowed to cancel this booking",
      );
    }

    // 5. Check booking status
    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking already cancelled");
    }

    // 6. Check event date
    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(
        400,
        "Cannot cancel booking after event has passed",
      );
    }

    // 7. Update booking status
    const updatedResult = await client.query<IBooking>(
      `UPDATE bookings
       SET status = 'cancelled',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [bookingId],
    );

    const updatedBooking = updatedResult.rows[0];

    if (!updatedBooking) {
      throw new AppError(500, "Booking cancellation failed");
    }

    // 8. Restore available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id],
    );

    // 9. Commit transaction
    await client.query("COMMIT");

    return updatedBooking;

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const bookingService = {
  createBooking,getMyBookings,cancelBooking
};
