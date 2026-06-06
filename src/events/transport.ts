import { CareerEvent } from "../types";

export const transportEvents: CareerEvent[] = [
  {
    id: "TRANS_1",
    title: "Задержка грузов",
    description: "Железнодорожный узел работает с перебоями.",
    effects: { industrial: -5 }
  }
];
