
export type BookingStatus = "confirmed" | "cancelled";

// export interface ICreateBookingPayload {
//   event_id: number;
//   tickets: number;
// }

export interface ICreateBookingPayload {
  event_id: number;
  tickets_booked: number;
}

export interface IBooking {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: number;
  status: BookingStatus;
  created_at: Date;
  updated_at: Date;
}

export interface IBookingWithEvent extends IBooking {
  event: {
    id: number;
    title: string;
    date: Date;
    location: string;
  };
}
