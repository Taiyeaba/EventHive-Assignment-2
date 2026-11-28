//Event তৈরি করার সময় যে Data আসবে
export interface ICreateEventPayload {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

//ICreateEventPayload হলো Client থেকে আসা Data-এর Type।
export interface IEvent {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: number;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}

export interface IEventDetails extends IEvent {
  organizer: {
    id: number;
    name: string;
    email: string;
  };
}

export interface IUpdateEventPayload {
  title?: string;
  description?: string;
  category?: string;
  date?: string;
  location?: string;
  total_seats?: number;
  price?: number;
}