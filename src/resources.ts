import { Resource } from "./types";

export const RESOURCES: Record<string, Resource> = {
  // Fuel & Energy
  oil: { id: "oil", name: "Сырая нефть (Oil)", current: 95, plan: 105, unit: "млн тонн", importance: 9.5 },
  gas: { id: "gas", name: "Природный газ (Gas)", current: 50, plan: 58, unit: "млрд м³", importance: 7.0 },
  coal: { id: "coal", name: "Уголь (Coal)", current: 460, plan: 480, unit: "млн тонн", importance: 8.5 },
  electricity: { id: "electricity", name: "Электроэнергия (Electricity)", current: 320, plan: 350, unit: "млрд кВт·ч", importance: 9.0 },
  
  // Mining & Metallurgy
  steel: { id: "steel", name: "Сталь (Steel)", current: 59, plan: 62, unit: "млн тонн", importance: 9.0 },
  copper: { id: "copper", name: "Медь (Copper)", current: 850, plan: 880, unit: "тыс тонн", importance: 7.5 },
  aluminum: { id: "aluminum", name: "Алюминий (Aluminum)", current: 600, plan: 630, unit: "тыс тонн", importance: 8.0 },
  
  // Agriculture
  grain: { id: "grain", name: "Зерно (Grain)", current: 125, plan: 135, unit: "млн тонн", importance: 9.5 },
  meat: { id: "meat", name: "Мясо и молоко (Meat/Dairy)", current: 60, plan: 68, unit: "тыс тонн", importance: 9.0 },
  cotton: { id: "cotton", name: "Хлопок (Cotton)", current: 350, plan: 380, unit: "тыс тонн", importance: 9.0 },
  
  // Manufacturing
  machinery: { id: "machinery", name: "Грузовики и тракторы (Machinery)", current: 300, plan: 320, unit: "тыс шт", importance: 8.5 },
  
  // New Resources
  chemicals: { id: "chemicals", name: "Химия и удобрения (Chemicals)", current: 45, plan: 55, unit: "млн тонн", importance: 8.0 },
  gold: { id: "gold", name: "Золотой запас (Gold)", current: 100, plan: 100, unit: "тонн", importance: 9.0 },
  cement: { id: "cement", name: "Цемент (Cement)", current: 35, plan: 40, unit: "млн тонн", importance: 7.0 },
  wood: { id: "wood", name: "Древесина (Wood)", current: 250, plan: 270, unit: "млн м³", importance: 5.5 },
  fish: { id: "fish", name: "Рыба (Fish)", current: 5, plan: 6, unit: "млн тонн", importance: 6.0 },
  shale_oil: { id: "shale_oil", name: "Горючие сланцы (Shale Oil)", current: 25, plan: 30, unit: "млн тонн", importance: 4.5 },
  uranium: { id: "uranium", name: "Урановая руда (Uranium)", current: 10, plan: 12, unit: "тыс тонн", importance: 10.0 },
  textiles: { id: "textiles", name: "Ткани и текстиль (Textiles)", current: 8, plan: 9, unit: "млрд м²", importance: 6.0 },
  oil_pipelines: { id: "oil_pipelines", name: "Нефтепроводы (Oil Pipelines)", current: 12000, plan: 12500, unit: "км", importance: 8.0 },
  gas_fields: { id: "gas_fields", name: "Газовые месторождения (Gas Fields)", current: 45, plan: 50, unit: "объектов", importance: 8.5 },
  coal_mines: { id: "coal_mines", name: "Угольные шахты (Coal Mines)", current: 320, plan: 335, unit: "объектов", importance: 7.5 },
  machine_tools: { id: "machine_tools", name: "Станки и приборы (Machine Tools)", current: 25, plan: 30, unit: "тыс шт", importance: 10.0 },
  vehicles_civil: { id: "vehicles_civil", name: "Гражданские автомобили (Civil Vehicles)", current: 400, plan: 450, unit: "тыс шт", importance: 7.0 },
  transport_capacity: { id: "transport_capacity", name: "Транспортная емкость (Transport Capacity)", current: 100, plan: 110, unit: "млн тонн", importance: 8.0 },
  rubber: { id: "rubber", name: "Каучук (Rubber)", current: 50, plan: 60, unit: "тыс тонн", importance: 6.0 },
  timber: { id: "timber", name: "Лесозаготовка (Timber)", current: 250, plan: 270, unit: "млн м³", importance: 7.0 },
  sugar: { id: "sugar", name: "Сахар (Sugar)", current: 10, plan: 12, unit: "млн тонн", importance: 7.0 },
};
