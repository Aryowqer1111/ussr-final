import { CareerEvent } from "../types";

export const kgbEvents: CareerEvent[] = [
  {
    id: "KGB_1",
    title: "Анонимный донос",
    description: "Поступила жалоба на вашего подчиненного.",
    effects: { security: 5, scandalRisk: 0.1 }
  }
];
