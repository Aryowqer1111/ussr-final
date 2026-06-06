import { CareerEvent } from "../types";

export const specialEvents: CareerEvent[] = [
  {
    id: "PARTY_MEETING",
    title: "Партийное собрание",
    description: "Обсуждение текущих задач.",
    effects: { loyalty: 5 }
  },
  {
    id: "KGB_INVESTIGATION",
    title: "Расследование КГБ",
    description: "Органы изучают подозрительную активность.",
    effects: { security: 10, scandalRisk: 0.2 }
  },
  {
    id: "ECONOMIC_FORUM",
    title: "Экономический форум",
    description: "Обмен опытом с коллегами.",
    effects: { industrial: 5, politicalCapital: 5 }
  }
];
