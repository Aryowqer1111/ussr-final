import { CareerTier, Faction, PartyRankId, AdminRankId, Region, Committee, FactionData } from "./types";

export const ETHNICITIES = [
  { id: "russian", name: "Русский (Russian)" },
  { id: "ukrainian", name: "Украинец (Ukrainian)" },
  { id: "belarusian", name: "Белорус (Belarusian)" },
  { id: "tatar", name: "Татарин (Tatar)" },
  { id: "georgian", name: "Грузин (Georgian)" },
  { id: "armenian", name: "Армянин (Armenian)" },
  { id: "jewish", name: "Еврей (Jewish)" },
  { id: "uzbek", name: "Узбек (Uzbek)" },
  { id: "azeri", name: "Азербайджанец (Azeri)" },
  { id: "baltic", name: "Прибалт (Baltic)" },
];

export const REGIONS: Record<string, Region> = {
  // RSFSR
  rsfsr_msk: { id: "rsfsr_msk", name: "Московская область", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.20, agriWeight: 0.10, polInfluence: 0.95, defaultFaction: Faction.IDEOLOGISTS, resources: ["machinery", "electricity", "steel", "consumer", "machine_tools", "vehicles_civil", "transport_capacity", "rubber"], mainRegions: ["Москва", "Зеленоград"], mainFactories: ["ЗИЛ", "АЗЛК"] },
  rsfsr_len: { id: "rsfsr_len", name: "Ленинградская область", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.14, agriWeight: 0.05, polInfluence: 0.72, defaultFaction: Faction.REFORMERS, resources: ["machinery", "aluminum", "electricity", "consumer", "machine_tools", "vehicles_civil", "transport_capacity", "fish"] },
  rsfsr_sve: { id: "rsfsr_sve", name: "Свердловская область", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.11, agriWeight: 0.04, polInfluence: 0.62, defaultFaction: Faction.MIC, resources: ["steel", "copper", "machinery", "military", "machine_tools"] },
  rsfsr_nsk: { id: "rsfsr_nsk", name: "Новосибирская область", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.08, agriWeight: 0.06, polInfluence: 0.48, defaultFaction: Faction.REGIONS, resources: ["machinery", "electricity", "wood", "military", "machine_tools", "vehicles_civil", "timber"] },
  rsfsr_vlad: { id: "rsfsr_vlad", name: "Приморский край", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.05, agriWeight: 0.02, polInfluence: 0.40, defaultFaction: Faction.REGIONS, resources: ["fish", "wood", "coal", "timber"] },
  rsfsr_gorky: { id: "rsfsr_gorky", name: "Горьковская область", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.13, agriWeight: 0.06, polInfluence: 0.68, defaultFaction: Faction.MIC, resources: ["machinery", "steel", "electricity"], mainRegions: ["Горький", "Дзержинск", "Арзамас"], mainFactories: ["ГАЗ", "Красное Сормово", "Гидромаш"] },
  rsfsr_chelyabinsk: { id: "rsfsr_chelyabinsk", name: "Челябинская область", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.12, agriWeight: 0.04, polInfluence: 0.60, defaultFaction: Faction.MIC, resources: ["steel", "machinery", "copper", "machine_tools", "vehicles_civil", "uranium"], mainRegions: ["Челябинск", "Магнитогорск", "Златоуст"], mainFactories: ["ЧТЗ", "ММК", "Миасский завод"] },
  rsfsr_samara: { id: "rsfsr_samara", name: "Куйбышевская область", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.11, agriWeight: 0.05, polInfluence: 0.58, defaultFaction: Faction.MIC, resources: ["oil", "machinery", "electricity", "chemicals", "vehicles_civil"], mainRegions: ["Куйбышев", "Тольятти", "Сызрань"], mainFactories: ["АвтоВАЗ", "Авиакор", "Нефтепереработка"] },
  rsfsr_perm: { id: "rsfsr_perm", name: "Пермская область", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.10, agriWeight: 0.04, polInfluence: 0.52, defaultFaction: Faction.MIC, resources: ["oil", "chemicals", "machinery", "machine_tools", "uranium", "rubber", "timber"], mainRegions: ["Пермь", "Березники", "Соликамск"], mainFactories: ["Пермский моторный", "Азот", "Пороховой завод"] },
  rsfsr_volgograd: { id: "rsfsr_volgograd", name: "Волгоградская область", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.09, agriWeight: 0.08, polInfluence: 0.50, defaultFaction: Faction.REFORMERS, resources: ["machinery", "oil", "grain", "chemicals", "rubber"], mainRegions: ["Волгоград", "Волжский", "Камышин"], mainFactories: ["Волгоградский тракторный", "Алюминий", "Нефтехим"] },
  rsfsr_saratov: { id: "rsfsr_saratov", name: "Саратовская область", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.08, agriWeight: 0.09, polInfluence: 0.46, defaultFaction: Faction.REGIONS, resources: ["machinery", "grain", "oil", "chemicals"], mainRegions: ["Саратов", "Энгельс", "Балаково"], mainFactories: ["Саратовский авиазавод", "Нефтепереработка", "Химволокно"] },
  rsfsr_rostov: { id: "rsfsr_rostov", name: "Ростовская область", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.09, agriWeight: 0.12, polInfluence: 0.54, defaultFaction: Faction.REGIONS, resources: ["coal", "machinery", "grain", "sugar"], mainRegions: ["Ростов-на-Дону", "Таганрог", "Шахты"], mainFactories: ["Ростсельмаш", "Таганрогский авиазавод", "Шахтинский уголь"] },
  rsfsr_voronezh: { id: "rsfsr_voronezh", name: "Воронежская область", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.08, agriWeight: 0.10, polInfluence: 0.48, defaultFaction: Faction.REFORMERS, resources: ["machinery", "grain", "chemicals"], mainRegions: ["Воронеж", "Старый Оскол", "Лиски"], mainFactories: ["ВАСО", "Квант", "Семилукский завод"] },
  rsfsr_irkutsk: { id: "rsfsr_irkutsk", name: "Иркутская область", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.09, agriWeight: 0.03, polInfluence: 0.45, defaultFaction: Faction.MIC, resources: ["aluminum", "electricity", "wood", "uranium", "timber"], mainRegions: ["Иркутск", "Братск", "Ангарск"], mainFactories: ["ИркАЗ", "Братская ГЭС", "Ангарский нефтехим"] },
  rsfsr_krasnoyarsk: { id: "rsfsr_krasnoyarsk", name: "Красноярский край", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.10, agriWeight: 0.04, polInfluence: 0.50, defaultFaction: Faction.MIC, resources: ["aluminum", "gold", "electricity", "uranium", "timber"], mainRegions: ["Красноярск", "Норильск", "Ачинск"], mainFactories: ["КрАЗ", "Норникель", "ГРЭС"] },
  rsfsr_kemerovo: { id: "rsfsr_kemerovo", name: "Кемеровская область", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.13, agriWeight: 0.03, polInfluence: 0.62, defaultFaction: Faction.MIC, resources: ["coal", "steel", "chemicals"], mainRegions: ["Кемерово", "Новокузнецк", "Прокопьевск"], mainFactories: ["Запсиб", "Азот", "Шахты Кузбасса"] },
  rsfsr_bashkiria: { id: "rsfsr_bashkiria", name: "Башкирская АССР", type: "autonomous", parentRepublic: "rsfsr", indWeight: 0.09, agriWeight: 0.07, polInfluence: 0.48, defaultFaction: Faction.REGIONS, resources: ["oil", "chemicals", "machinery"], mainRegions: ["Уфа", "Стерлитамак", "Салават"], mainFactories: ["Башнефть", "Каустик", "НПО Газоприбор"] },
  rsfsr_tatarstan: { id: "rsfsr_tatarstan", name: "Татарская АССР", type: "autonomous", parentRepublic: "rsfsr", indWeight: 0.11, agriWeight: 0.06, polInfluence: 0.58, defaultFaction: Faction.MIC, resources: ["oil", "machinery", "chemicals"], mainRegions: ["Казань", "Набережные Челны", "Нижнекамск"], mainFactories: ["Татнефть", "КамАЗ", "Нижнекамскнефтехим"] },
  rsfsr_krasnodar: { id: "rsfsr_krasnodar", name: "Краснодарский край", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.06, agriWeight: 0.18, polInfluence: 0.52, defaultFaction: Faction.REGIONS, resources: ["grain", "meat", "oil", "sugar"], mainRegions: ["Краснодар", "Новороссийск", "Сочи"], mainFactories: ["Нефтепереработка", "Агрокомплекс", "Порты"] },
  rsfsr_stavropol: { id: "rsfsr_stavropol", name: "Ставропольский край", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.05, agriWeight: 0.16, polInfluence: 0.42, defaultFaction: Faction.REGIONS, resources: ["grain", "meat", "gas", "cotton", "sugar"], mainRegions: ["Ставрополь", "Пятигорск", "Невинномысск"], mainFactories: ["Агропром", "Химпром", "Газопереработка"] },
  rsfsr_altai: { id: "rsfsr_altai", name: "Алтайский край", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.06, agriWeight: 0.14, polInfluence: 0.38, defaultFaction: Faction.REGIONS, resources: ["grain", "meat", "machinery"], mainRegions: ["Барнаул", "Бийск", "Рубцовск"], mainFactories: ["Алтайвагон", "Котельный завод", "Агропром"] },
  rsfsr_yaroslavl: { id: "rsfsr_yaroslavl", name: "Ярославская область", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.08, agriWeight: 0.05, polInfluence: 0.45, defaultFaction: Faction.REFORMERS, resources: ["machinery", "chemicals", "electricity", "rubber"], mainRegions: ["Ярославль", "Рыбинск", "Переславль"], mainFactories: ["ЯМЗ", "Ярнефтемаш", "Полимер"] },
  rsfsr_ivanovo: { id: "rsfsr_ivanovo", name: "Ивановская область", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.06, agriWeight: 0.06, polInfluence: 0.38, defaultFaction: Faction.REFORMERS, resources: ["textiles", "machinery", "chemicals"], mainRegions: ["Иваново", "Шуя", "Кинешма"], mainFactories: ["Текстильмаш", "Химволокно", "Кранзавод"] },
  rsfsr_tyumen: { id: "rsfsr_tyumen", name: "Тюменская область", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.12, agriWeight: 0.03, polInfluence: 0.65, defaultFaction: Faction.MIC, resources: ["oil", "gas", "wood", "timber"], mainRegions: ["Тюмень", "Сургут", "Нижневартовск"], mainFactories: ["Самоотлорнефть", "Сургутнефтегаз", "Газопереработка"] },
  rsfsr_orenburg: { id: "rsfsr_orenburg", name: "Оренбургская область", type: "oblast", parentRepublic: "rsfsr", indWeight: 0.08, agriWeight: 0.09, polInfluence: 0.42, defaultFaction: Faction.REGIONS, resources: ["gas", "oil", "grain"], mainRegions: ["Оренбург", "Орск", "Новотроицк"], mainFactories: ["Оренбурггазпром", "Южуралникель", "Нефтепереработка"] },

  // UKSSR
  ua_donetsk: { id: "ua_donetsk", name: "Восточная Украина", type: "oblast", parentRepublic: "ua_ssr", indWeight: 0.25, agriWeight: 0.08, polInfluence: 0.75, defaultFaction: Faction.MIC, resources: ["coal", "steel", "machinery", "electricity", "chemicals", "uranium"], mainRegions: ["Донецк", "Луганск", "Запорожье", "Мариуполь", "Кривой Рог"], mainFactories: ["Азовсталь", "Донецкуголь", "Запорожсталь", "Криворожсталь", "Южмаш"] },
  ua_kharkiv: { id: "ua_kharkiv", name: "Северо-Восточная Украина", type: "oblast", parentRepublic: "ua_ssr", indWeight: 0.18, agriWeight: 0.12, polInfluence: 0.62, defaultFaction: Faction.REFORMERS, resources: ["machinery", "steel", "grain", "electricity", "machine_tools", "vehicles_civil", "rubber"], mainRegions: ["Харьков", "Сумы", "Чернигов", "Полтава", "Изюм"], mainFactories: ["Харьковский тракторный", "Турбоатом", "Электротяжмаш", "Авиазавод", "Приборостроение"] },
  ua_kiev: { id: "ua_kiev", name: "Центральная Украина", type: "oblast", parentRepublic: "ua_ssr", indWeight: 0.16, agriWeight: 0.14, polInfluence: 0.80, defaultFaction: Faction.REFORMERS, resources: ["machinery", "electricity", "grain", "chemicals", "transport_capacity", "rubber", "sugar"], mainRegions: ["Киев", "Житомир", "Черкассы", "Винница", "Белая Церковь"], mainFactories: ["Киевский авиазавод", "Арсенал", "Электроника", "Химпром", "Пищевая промышленность"] },
  ua_odessa: { id: "ua_odessa", name: "Южная Украина", type: "oblast", parentRepublic: "ua_ssr", indWeight: 0.14, agriWeight: 0.16, polInfluence: 0.58, defaultFaction: Faction.REGIONS, resources: ["grain", "machinery", "fish", "shipbuilding", "cotton", "transport_capacity", "sugar"], mainRegions: ["Одесса", "Николаев", "Херсон", "Симферополь", "Кировоград"], mainFactories: ["Черноморское пароходство", "Николаевский судостроительный", "Херсонский комбайновый", "Пищевая промышленность", "Порты"] },

  // BSSR
  by_minsk: { id: "by_minsk", name: "Центральная Беларусь", type: "oblast", parentRepublic: "by_ssr", indWeight: 0.15, agriWeight: 0.12, polInfluence: 0.65, defaultFaction: Faction.REFORMERS, resources: ["machinery", "chemicals", "textiles", "grain", "machine_tools", "vehicles_civil", "transport_capacity"], mainRegions: ["Минск", "Брест", "Гродно", "Бобруйск", "Молодечно"], mainFactories: ["МАЗ", "БелАЗ", "Минский тракторный", "Химпром", "Текстиль"] },
  by_gomel: { id: "by_gomel", name: "Восточная Беларусь", type: "oblast", parentRepublic: "by_ssr", indWeight: 0.10, agriWeight: 0.14, polInfluence: 0.48, defaultFaction: Faction.REGIONS, resources: ["grain", "chemicals", "machinery", "oil", "rubber", "timber", "sugar"], mainRegions: ["Гомель", "Могилёв", "Витебск", "Орша", "Мозырь"], mainFactories: ["Гомсельмаш", "Мозырский НПЗ", "Химический завод", "Агропром", "Лесопром"] },

  // UZSSR
  uz_tashkent: { id: "uz_tashkent", name: "Северный Узбекистан", type: "oblast", parentRepublic: "uz_ssr", indWeight: 0.14, agriWeight: 0.10, polInfluence: 0.60, defaultFaction: Faction.REGIONS, resources: ["cotton", "machinery", "gas", "gold", "transport_capacity", "rubber", "sugar"], mainRegions: ["Ташкент", "Чирчик", "Алмалык", "Навои", "Сырдарья"], mainFactories: ["Ташсельмаш", "Алмалыкский ГМК", "Навоийский ГМК", "Хлопкоочистка", "Газопереработка"] },
  uz_samarkand: { id: "uz_samarkand", name: "Центральный Узбекистан", type: "oblast", parentRepublic: "uz_ssr", indWeight: 0.09, agriWeight: 0.16, polInfluence: 0.45, defaultFaction: Faction.REGIONS, resources: ["cotton", "grain", "textiles", "gas"], mainRegions: ["Самарканд", "Бухара", "Карши", "Наманган", "Андижан"], mainFactories: ["Хлопкоочистка", "Текстиль", "Пищевая промышленность", "Газопереработка", "Строительные материалы"] },
  uz_urgentch: { id: "uz_urgentch", name: "Западный Узбекистан", type: "oblast", parentRepublic: "uz_ssr", indWeight: 0.06, agriWeight: 0.18, polInfluence: 0.35, defaultFaction: Faction.REGIONS, resources: ["cotton", "grain", "gas", "fish"], mainRegions: ["Ургенч", "Нукус", "Беруни", "Хива", "Кунград"], mainFactories: ["Хлопкоочистка", "Газопереработка", "Рыбпром", "Агропром", "Строительные материалы"] },

  // KAZSSR
  kz_almaty: { id: "kz_almaty", name: "Юго-Восточный Казахстан", type: "oblast", parentRepublic: "kz_ssr", indWeight: 0.12, agriWeight: 0.10, polInfluence: 0.58, defaultFaction: Faction.REFORMERS, resources: ["machinery", "grain", "electricity", "lead", "transport_capacity", "fish"], mainRegions: ["Алма-Ата", "Талдыкорган", "Жаркент", "Капчагай", "Текели"], mainFactories: ["Алматинский завод тяжёлого машиностроения", "ГЭС", "Пищевая промышленность", "Цветмет", "Электроника"] },
  kz_karaganda: { id: "kz_karaganda", name: "Центральный Казахстан", type: "oblast", parentRepublic: "kz_ssr", indWeight: 0.18, agriWeight: 0.05, polInfluence: 0.65, defaultFaction: Faction.MIC, resources: ["coal", "steel", "aluminum", "electricity"], mainRegions: ["Караганда", "Темиртау", "Балхаш", "Жезказган", "Спасск"], mainFactories: ["Карагандауголь", "Карагандинский металлургический", "Балхашцветмет", "ГРЭС", "Цветмет"] },
  kz_pavlodar: { id: "kz_pavlodar", name: "Северо-Восточный Казахстан", type: "oblast", parentRepublic: "kz_ssr", indWeight: 0.14, agriWeight: 0.08, polInfluence: 0.52, defaultFaction: Faction.MIC, resources: ["oil", "aluminum", "machinery", "grain", "chemicals"], mainRegions: ["Павлодар", "Экибастуз", "Аксу", "Семей", "Усть-Каменогорск"], mainFactories: ["Павлодарский тракторный", "Экибастузская ГРЭС", "Алюминиевый завод", "Цветмет", "Нефтепереработка"] },
  kz_aktobe: { id: "kz_aktobe", name: "Западный Казахстан", type: "oblast", parentRepublic: "kz_ssr", indWeight: 0.12, agriWeight: 0.09, polInfluence: 0.48, defaultFaction: Faction.MIC, resources: ["oil", "gas", "chemicals", "grain"], mainRegions: ["Актобе", "Атырау", "Орал", "Актау", "Бейнеу"], mainFactories: ["ЭмбаНефть", "Газопереработка", "Химпром", "Нефтепереработка", "Агропром"] },

  // GESSR
  ge_tbilisi: { id: "ge_tbilisi", name: "Грузинская ССР", type: "oblast", parentRepublic: "ge_ssr", indWeight: 0.12, agriWeight: 0.10, polInfluence: 0.50, defaultFaction: Faction.REFORMERS, resources: ["steel", "machinery", "electricity", "meat", "coal", "sugar"] },

  // AZSSR
  az_baku: { id: "az_baku", name: "Азербайджанская ССР", type: "oblast", parentRepublic: "az_ssr", indWeight: 0.15, agriWeight: 0.08, polInfluence: 0.55, defaultFaction: Faction.MIC, resources: ["oil", "gas", "machinery", "chemicals", "aluminum", "cotton", "rubber", "sugar", "fish"] },

  // LTSSR
  lt_vilnius: { id: "lt_vilnius", name: "Литовская ССР", type: "oblast", parentRepublic: "lt_ssr", indWeight: 0.10, agriWeight: 0.12, polInfluence: 0.45, defaultFaction: Faction.REFORMERS, resources: ["machinery", "electronics", "chemicals", "meat", "fish", "vehicles_civil", "rubber", "timber"] },

  // MDSSR
  md_kishinev: { id: "md_kishinev", name: "Молдавская ССР", type: "oblast", parentRepublic: "md_ssr", indWeight: 0.08, agriWeight: 0.22, polInfluence: 0.40, defaultFaction: Faction.REGIONS, resources: ["grain", "meat", "chemicals", "machinery", "electricity", "cotton", "sugar"] },

  // LVSSR
  lv_riga: { id: "lv_riga", name: "Латвийская ССР", type: "oblast", parentRepublic: "lv_ssr", indWeight: 0.09, agriWeight: 0.10, polInfluence: 0.42, defaultFaction: Faction.REFORMERS, resources: ["machinery", "electronics", "chemicals", "fish", "electricity", "vehicles_civil", "transport_capacity", "timber"] },

  // KGSSR
  kg_frunze: { id: "kg_frunze", name: "Киргизская ССР", type: "oblast", parentRepublic: "kg_ssr", indWeight: 0.06, agriWeight: 0.18, polInfluence: 0.35, defaultFaction: Faction.REGIONS, resources: ["machinery", "grain", "meat", "cotton", "coal", "gold"] },

  // TJSSR
  tj_dushanbe: { id: "tj_dushanbe", name: "Таджикская ССР", type: "oblast", parentRepublic: "tj_ssr", indWeight: 0.06, agriWeight: 0.20, polInfluence: 0.35, defaultFaction: Faction.REGIONS, resources: ["cotton", "aluminum", "electricity", "uranium", "gold"] },

  // AMSSR
  am_yerevan: { id: "am_yerevan", name: "Армянская ССР", type: "oblast", parentRepublic: "am_ssr", indWeight: 0.10, agriWeight: 0.08, polInfluence: 0.45, defaultFaction: Faction.REFORMERS, resources: ["copper", "machinery", "chemicals", "aluminum", "textiles", "uranium"] },

  // TMSSR
  tm_ashgabat: { id: "tm_ashgabat", name: "Туркменская ССР", type: "oblast", parentRepublic: "tm_ssr", indWeight: 0.10, agriWeight: 0.15, polInfluence: 0.38, defaultFaction: Faction.REGIONS, resources: ["gas", "oil", "cotton", "electricity", "fish"] },

  // ESSSR
  ee_tallinn: { id: "ee_tallinn", name: "Эстонская ССР", type: "oblast", parentRepublic: "ee_ssr", indWeight: 0.08, agriWeight: 0.10, polInfluence: 0.40, defaultFaction: Faction.REFORMERS, resources: ["machinery", "electronics", "fish", "electricity", "grain", "transport_capacity", "timber"] },
};

export interface PartyTier {
  id: PartyRankId;
  name: string;
  category: number;
  scoreThreshold: number;
  plenumVotePower: number;
}

export interface AdminTier {
  id: AdminRankId;
  name: string;
  category: number;
  scoreThreshold: number;
}

export const FACTION_DATA: Record<Faction, FactionData> = {
  [Faction.IDEOLOGISTS]: {
    id: Faction.IDEOLOGISTS,
    name: "Идеологи",
    opinions: {
      economy: -5,
      ideology: 0,
      foreignPolicy: 70,
      military: 60,
      social: 40,
    }
  },
  [Faction.REFORMERS]: {
    id: Faction.REFORMERS,
    name: "Реформаторы",
    opinions: {
      economy: -85,
      ideology: -70,
      foreignPolicy: -80,
      military: -60,
      social: -90,
    }
  },
  [Faction.MIC]: {
    id: Faction.MIC,
    name: "ВПК",
    opinions: {
      economy: -20,
      ideology: -10,
      foreignPolicy: 85,
      military: 95,
      social: 80,
    }
  },
  [Faction.REGIONS]: {
    id: Faction.REGIONS,
    name: "Регионы",
    opinions: {
      economy: -40,
      ideology: -30,
      foreignPolicy: -10,
      military: -20,
      social: 30,
    }
  },
};

export const PARTY_TIERS: PartyTier[] = [
  { id: PartyRankId.ORDINARY_MEMBER, name: "Обычный партиец", category: 7, scoreThreshold: 0, plenumVotePower: 0 },
  { id: PartyRankId.CC_CANDIDATE, name: "Кандидат в Члены ЦК", category: 6, scoreThreshold: 500, plenumVotePower: 0.2 },
  { id: PartyRankId.CC_MEMBER, name: "Член ЦК КПСС", category: 5, scoreThreshold: 1200, plenumVotePower: 1.0 },
  { id: PartyRankId.POLITBURO_CANDIDATE, name: "Кандидат в Члены Политбюро", category: 4, scoreThreshold: 3000, plenumVotePower: 2.0 },
  { id: PartyRankId.POLITBURO_MEMBER, name: "Член Политбюро ЦК", category: 3, scoreThreshold: 6000, plenumVotePower: 4.0 },
  { id: PartyRankId.FACTION_LEADER, name: "Глава Фракции (Политбюро)", category: 2, scoreThreshold: 10000, plenumVotePower: 6.0 },
  { id: PartyRankId.GEN_SEC, name: "Генеральный секретарь ЦК КПСС", category: 1, scoreThreshold: 20000, plenumVotePower: 10.0 },
];

export const ADMIN_TIERS: AdminTier[] = [
  { id: AdminRankId.CLERK_RAIKOM, name: "Работник Райкома", category: 8, scoreThreshold: 0 },
  { id: AdminRankId.CAT_4, name: "Первый секретарь Райкома", category: 7, scoreThreshold: 200 },
  { id: AdminRankId.CLERK_OBKOM, name: "Работник Обкома", category: 6, scoreThreshold: 500 },
  { id: AdminRankId.CAT_3, name: "Первый секретарь Обкома", category: 5, scoreThreshold: 1000 },
  { id: AdminRankId.CLERK_REPUBLIC, name: "Работник ЦА Компартии Республики", category: 4, scoreThreshold: 2500 },
  { id: AdminRankId.CAT_2, name: "Глава Компартии Республики", category: 3, scoreThreshold: 6000 },
  { id: AdminRankId.CLERK_CENTRAL, name: "Инспектор ЦК КПСС", category: 2, scoreThreshold: 12000 },
  { id: AdminRankId.CAT_1, name: "Секретарь ЦК КПСС / Политбюро", category: 1, scoreThreshold: 20000 },
];
export const COMMITTEES: Committee[] = [
  { id: "defense", name: "Комиссия по обороне", description: "ВПК и Армия.", stats: ["security"], minSkill: 7.0, assignedFaction: Faction.MIC },
  { id: "cadres", name: "Комиссия по кадрам", description: "Назначения и номенклатура.", stats: ["stability"], minSkill: 6.5, assignedFaction: Faction.IDEOLOGISTS },
  { id: "agriculture", name: "Комиссия по сел. хозяйству", description: "Колхозы и целина.", stats: ["support"], minSkill: 6.0, assignedFaction: Faction.REGIONS },
  { id: "heavy_ind", name: "Комиссия по тяж. промышленности", description: "Сталь и нефть.", stats: ["budget"], minSkill: 6.5, assignedFaction: Faction.REFORMERS },
  { id: "light_ind", name: "Комиссия по легкой пром.", description: "Товары потребления.", stats: ["support"], minSkill: 5.5, assignedFaction: Faction.REFORMERS },
  { id: "science", name: "Комиссия по науке", description: "Космос и АЭС.", stats: ["prestige"], minSkill: 6.0, assignedFaction: Faction.IDEOLOGISTS },
  { id: "foreign", name: "Международная комиссия", description: "Дипломатия.", stats: ["prestige"], minSkill: 7.0, assignedFaction: Faction.MIC },
  { id: "control", name: "Комитет партконтроля", description: "Проверка решений.", stats: ["stability"], minSkill: 7.5, assignedFaction: Faction.IDEOLOGISTS },
  { id: "regional", name: "Комиссия по республикам", description: "Связь с местами.", stats: ["stability"], minSkill: 6.0, assignedFaction: Faction.REGIONS },
];

export const HISTORICAL_PHASES = [
  { id: "thaw", name: "Оттепель (Thaw)", start: 1960, end: 1964, mobility: 1.3, corruptionMult: 0.7, votingMult: 0.8 },
  { id: "stagnation", name: "Застой (Stagnation)", start: 1965, end: 1982, mobility: 0.6, corruptionMult: 1.0, votingMult: 1.0 },
  { id: "transition", name: "Переходный период (Transition)", start: 1983, end: 1984, mobility: 0.72, corruptionMult: 1.1, votingMult: 1.1 },
  { id: "perestroika", name: "Перестройка (Perestroika)", start: 1985, end: 1991, mobility: 0.55, corruptionMult: 1.25, votingMult: 1.3 },
];
