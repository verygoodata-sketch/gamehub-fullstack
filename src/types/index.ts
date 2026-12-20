export interface Game {
  id: number;
  name: string;
  date: string;
  studio: string;
  about: string;
  requirements: string;
  genres: string[];
  rating: number;
  shots: number[];
  review: string | null;
}
export interface User {
  id: number;
  name: string;
  email: string;
}
export interface Session {
  user: User;
  token: string;
}
export interface Credentials {
  email: string;
  password: string;
  name?: string;
}
export type AsyncState<T> =
  | { status: "loading" }
  | { status: "error"; error: string }
  | { status: "success"; data: T };
