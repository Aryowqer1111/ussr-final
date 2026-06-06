import { CareerEvent } from "../types";

export const energyEvents: CareerEvent[] = [
  {
    id: "ENER_1",
    title: "Авария на ЛЭП",
    description: "Произошел разрыв магистральной линии электропередач.",
    effects: { industrial: -5, stability: -5 }
  }
];
