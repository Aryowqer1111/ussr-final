import { Law } from "../types";

export const ECONOMIC_LAWS: ReadonlyArray<Law> = [
  // 1. УПРАВЛЕНИЕ ПРОМЫШЛЕННОСТЬЮ
  { id: 'econ_ind_a', groupId: 'econ_ind', subCategory: '1. Управление промышленностью', categoryId: 'economic', level: 'union', title: 'Отраслевые министерства (Централизация)', description: 'Абсолютный контроль Москвы над всеми предприятиями страны через профильные союзные министерства.', isActive: true, costToEnact: { politicalCapital: 30 }, effectsDescription: 'Отключает Совнархозы. + Управляемость. - Местная инициатива.', gameMechanicsChanges: { disablesFeatures: ['sovnarkhoz', 'regionalInitiative'] } },
  { id: 'econ_ind_b', groupId: 'econ_ind', subCategory: '1. Управление промышленностью', categoryId: 'economic', level: 'union', title: 'Совнархозы (Децентрализация)', description: 'Передача управления промышленностью местным советам народного хозяйства. Усиливает влияние обкомов.', isActive: false, costToEnact: { politicalCapital: 50 }, effectsDescription: 'Активирует Совнархозы. + Инициатива. Рост местничества.', gameMechanicsChanges: { unlocksFeatures: ['sovnarkhoz'], disablesFeatures: ['centralPlanning'] } },
  { id: 'econ_ind_c', groupId: 'econ_ind', subCategory: '1. Управление промышленностью', categoryId: 'economic', level: 'union', title: 'Кибернетическое планирование (ОГАС)', description: 'Автоматизированная система сбора данных и управления экономикой через вычислительные машины.', isActive: false, costToEnact: { politicalCapital: 80, budget: 50000 }, requires: { stabilityMin: 40 }, effectsDescription: '+30 Эффективность. Риски кибер-сбоев.', gameMechanicsChanges: { unlocksFeatures: ['ogas'], globalMultipliers: { industrialEfficiency: 1.3 } } },

  // 2. ПРАВА ПРЕДПРИЯТИЙ И ХОЗРАСЧЕТ
  { id: 'econ_kho_a', groupId: 'econ_kho', subCategory: '2. Права предприятий', categoryId: 'economic', level: 'union', title: 'Жесткое планирование', description: 'Традиционная система. Все фонды изымаются государством. План - закон.', isActive: true, costToEnact: { politicalCapital: 20 }, effectsDescription: 'Полный контроль.', gameMechanicsChanges: { disablesFeatures: ['khozraschet'] } },
  { id: 'econ_kho_b', groupId: 'econ_kho', subCategory: '2. Права предприятий', categoryId: 'economic', level: 'union', title: 'Косыгинская реформа (Ограниченный хозрасчет)', description: 'Предприятия оставляют часть прибыли на фонды стимулирования и развития.', isActive: false, costToEnact: { politicalCapital: 40 }, effectsDescription: 'Активирует фонды предприятий. Рост рентабельности.', gameMechanicsChanges: { unlocksFeatures: ['khozraschet'], globalMultipliers: { industrialEfficiency: 1.15 } } },
  { id: 'econ_kho_c', groupId: 'econ_kho', subCategory: '2. Права предприятий', categoryId: 'economic', level: 'union', title: 'Закон о госпредприятии 1987', description: 'Полный хозрасчет, самоокупаемость и самофинансирование. Выборность директоров.', isActive: false, costToEnact: { politicalCapital: 60 }, requires: { ideologyMax: 60 }, effectsDescription: 'Радикальная самостоятельность. Риски банкротств.', gameMechanicsChanges: { unlocksFeatures: ['fullKhozraschet', 'directorElections'], disablesFeatures: ['centralPlanning'], globalMultipliers: { industrialEfficiency: 1.25 } } },

  // 3. ТРУДОВЫЕ ОТНОШЕНИЯ
  { id: 'econ_lab_a', groupId: 'econ_lab', subCategory: '3. Трудовые отношения', categoryId: 'economic', level: 'union', title: 'Традиционная система (Номенклатура)', description: 'Назначения только через парткомы. Профсоюзы выполняют номинальную роль.', isActive: true, costToEnact: { politicalCapital: 10 }, effectsDescription: 'Кадры решают всё.', gameMechanicsChanges: { disablesFeatures: ['workersCouncils'] } },
  { id: 'econ_lab_b', groupId: 'econ_lab', subCategory: '3. Трудовые отношения', categoryId: 'economic', level: 'union', title: 'Закон о трудовых коллективах 1983', description: 'Участие рабочих в управлении. Создание Советов Трудовых Коллективов (СТК).', isActive: false, costToEnact: { politicalCapital: 40 }, effectsDescription: 'Усиление влияния рабочих на управление заводом.', gameMechanicsChanges: { unlocksFeatures: ['workersCouncils'] } },

  // 4. НАЛОГОВАЯ СИСТЕМА
  { id: 'econ_tax_a', groupId: 'econ_tax', subCategory: '4. Налоговая система', categoryId: 'economic', level: 'union', title: 'Классическая система', description: 'Налог с оборота и отчисления от прибыли в бюджет.', isActive: true, costToEnact: { politicalCapital: 10 }, effectsDescription: 'Базовый сбор налогов.', gameMechanicsChanges: {} },
  { id: 'econ_tax_b', groupId: 'econ_tax', subCategory: '4. Налоговая система', categoryId: 'economic', level: 'union', title: 'Плата за фонды (Налог на прибыль)', description: 'Налоги зависят от эффективности и рентабельности предприятия.', isActive: false, costToEnact: { politicalCapital: 40 }, effectsDescription: 'Стимулирует эффективность. Трудно администрировать.', gameMechanicsChanges: { unlocksFeatures: ['profitTax'] } },

  // 5. ЦЕНООБРАЗОВАНИЕ
  { id: 'econ_pri_a', groupId: 'econ_pri', subCategory: '5. Ценообразование', categoryId: 'economic', level: 'union', title: 'Административные цены (Госплан)', description: 'Единые фиксированные государственные цены на все товары.', isActive: true, costToEnact: { politicalCapital: 20 }, effectsDescription: 'Риск дефицита. Стабильные цены.', gameMechanicsChanges: { disablesFeatures: ['freePrices'] } },
  { id: 'econ_pri_b', groupId: 'econ_pri', subCategory: '5. Ценообразование', categoryId: 'economic', level: 'union', title: 'Двухуровневое ценообразование', description: 'Госзаказ по госценам, излишки по договорным ценам.', isActive: false, costToEnact: { politicalCapital: 50 }, effectsDescription: 'Рост спекуляции, частичное снижение дефицита.', gameMechanicsChanges: { unlocksFeatures: ['dualPrices'] } },
  { id: 'econ_pri_c', groupId: 'econ_pri', subCategory: '5. Ценообразование', categoryId: 'economic', level: 'union', title: 'Рыночные цены', description: 'Отпуск цен. Свободное ценообразование на основе спроса и предложения.', isActive: false, costToEnact: { politicalCapital: 90 }, requires: { ideologyMax: 50 }, effectsDescription: 'Победа над дефицитом, огромная инфляция.', gameMechanicsChanges: { unlocksFeatures: ['freePrices'], disablesFeatures: ['priceControls'] } },

  // 6. ВНЕШНЯЯ ТОРГОВЛЯ
  { id: 'econ_trd_a', groupId: 'econ_trd', subCategory: '6. Внешняя торговля', categoryId: 'economic', level: 'union', title: 'Государственная монополия', description: 'Единый орган ведет всю внешнюю торговлю.', isActive: true, costToEnact: { politicalCapital: 10 }, effectsDescription: 'Контроль за валютой.', gameMechanicsChanges: { disablesFeatures: ['freeTrade'] } },
  { id: 'econ_trd_b', groupId: 'econ_trd', subCategory: '6. Внешняя торговля', categoryId: 'economic', level: 'union', title: 'Ограниченный допуск', description: 'Крупные предприятия могут самостоятельно выходить на мировой рынок.', isActive: false, costToEnact: { politicalCapital: 40 }, effectsDescription: 'Валютные льготы заводам.', gameMechanicsChanges: { unlocksFeatures: ['limitedTrade'] } },
  { id: 'econ_trd_c', groupId: 'econ_trd', subCategory: '6. Внешняя торговля', categoryId: 'economic', level: 'union', title: 'Полная свобода торговли', description: 'Любое предприятие может продавать за границу. Конвертируемость рубля.', isActive: false, costToEnact: { politicalCapital: 80 }, requires: { ideologyMax: 40 }, effectsDescription: 'Открытие рынков. Шок для промышленности от конкуренции.', gameMechanicsChanges: { unlocksFeatures: ['freeTrade'], disablesFeatures: ['tradeMonopoly'] } },

  // 8. СОБСТВЕННОСТЬ И ПРЕДПРИНИМАТЕЛЬСТВО
  { id: 'econ_own_a', groupId: 'econ_own', subCategory: '8. Собственность', categoryId: 'economic', level: 'union', title: 'Только государственная собственность', description: 'Традиционный социалистический уклад.', isActive: true, costToEnact: { politicalCapital: 10 }, effectsDescription: 'Никакой частной инициативы. Теневая экономика уходит в подполье.', gameMechanicsChanges: { disablesFeatures: ['privateSector', 'cooperatives'] } },
  { id: 'econ_own_b', groupId: 'econ_own', subCategory: '8. Собственность', categoryId: 'economic', level: 'union', title: 'Закон о кооперации (1988)', description: 'Легализация кооперативов и мелкого бизнеса.', isActive: false, costToEnact: { politicalCapital: 60 }, requires: { ideologyMax: 60 }, effectsDescription: 'Открывает частный сектор.', gameMechanicsChanges: { unlocksFeatures: ['cooperatives'] } },
  { id: 'econ_own_c', groupId: 'econ_own', subCategory: '8. Собственность', categoryId: 'economic', level: 'union', title: 'Малая приватизация (1991)', description: 'Продажа мелких госпредприятий и сферы услуг частным лицам.', isActive: false, costToEnact: { politicalCapital: 100 }, requires: { ideologyMax: 40 }, effectsDescription: 'Легальный капитализм. Появление олигархата.', gameMechanicsChanges: { unlocksFeatures: ['privatization', 'privateSector'] } },

  // ==================== NEW ECONOMY LAWS (CHAPTERS 13 - 20, DIRECTIONS 9 - 12) ====================

  // 13. ТРАНСПОРТНАЯ ИНФРАСТРУКТУРА (ДОРОГИ И ПОСТАВКИ)
  {
    id: 'econ_transport_gosplan',
    groupId: 'econ_transport',
    subCategory: '13. Транспортная инфраструктура',
    categoryId: 'economic',
    level: 'union',
    title: 'Централизованное планирование перевозок (Госплан)',
    description: 'Централизованное управление логистикой, жесткое квотирование и планирование транспортных маршрутов.',
    isActive: true,
    costToEnact: { politicalCapital: 15 },
    effectsDescription: '+5 Стабильность, +5 Госконтроль, -5 Поддержка населения',
    effects: { stability: 5, security: 5, support: -5 },
    gameMechanicsChanges: { unlocksFeatures: ['centralizedLogistics'], disablesFeatures: ['privateLogistics'] }
  },
  {
    id: 'econ_transport_khozraschet',
    groupId: 'econ_transport',
    subCategory: '13. Транспортная инфраструктура',
    categoryId: 'economic',
    level: 'union',
    title: 'Хозрасчёт на транспорте (Косыгинская реформа)',
    description: 'Перевод транспортных предприятий на рельсы самоокупаемости и применение договорных тарифов для стимуляции.',
    isActive: false,
    costToEnact: { politicalCapital: 40 },
    effectsDescription: '+10 Налоги в Бюджет, +5 Поддержка, -5 Стабильность централизованного контроля',
    effects: { budget: 10, support: 5, stability: -5 },
    gameMechanicsChanges: { unlocksFeatures: ['selfPaidTransport'] }
  },
  {
    id: 'econ_transport_private',
    groupId: 'econ_transport',
    subCategory: '13. Транспортная инфраструктура',
    categoryId: 'economic',
    level: 'union',
    title: 'Либерализация автоперевозок (Кооперативы)',
    description: 'Разрешение частных автотранспортных кооперативов и их государственное лицензирование. Снимает напряженность в поставках, но порождает черный рынок.',
    isActive: false,
    costToEnact: { politicalCapital: 60 },
    requires: { ideologyMax: 60 },
    effectsDescription: '+15 Поддержка, -15 Стабильность ведомств, -10 Госбезопасность',
    effects: { support: 15, stability: -15, security: -10 },
    gameMechanicsChanges: { unlocksFeatures: ['privateLogistics', 'coopLogistics'] }
  },

  // 14. НАУКА, ТЕХНОЛОГИИ И ИННОВАЦИИ (ГОНКА ЗА БУДУЩИМ)
  {
    id: 'econ_science_goszakaz',
    groupId: 'econ_science',
    subCategory: '14. Наука и инновации',
    categoryId: 'economic',
    level: 'union',
    title: 'Государственный заказ на НИОКР',
    description: 'Централизованное финансирование науки через ГКНТ. Выбор приоритетных направлений (космос, атом, электроника). Высокий контроль, но медленное внедрение.',
    isActive: true,
    costToEnact: { politicalCapital: 10 },
    effectsDescription: '+10 Стабильность исследований, надежная плановая база',
    effects: { stability: 10 },
    gameMechanicsChanges: { disablesFeatures: ['privateRD'] }
  },
  {
    id: 'econ_science_khozraschet',
    groupId: 'econ_science',
    subCategory: '14. Наука и инновации',
    categoryId: 'economic',
    level: 'union',
    title: 'Хозрасчёт в НИИ (Реформа 1987)',
    description: 'Научные институты ведут договорную работу и сами ищут заказчиков на самоокупаемой основе.',
    isActive: false,
    costToEnact: { politicalCapital: 45 },
    requires: { ideologyMax: 70 },
    effectsDescription: '+10 Поддержка ученых, +5 Бюджет, -10 Контроль плановости',
    effects: { support: 10, stability: -10, budget: 5 },
    gameMechanicsChanges: { unlocksFeatures: ['khozraschetNII'] }
  },
  {
    id: 'econ_science_patent',
    groupId: 'econ_science',
    subCategory: '14. Наука и инновации',
    categoryId: 'economic',
    level: 'union',
    title: 'Патентное право и изобретательство',
    description: 'Официальная государственная регистрация изобретений и гарантированная выплата авторских вознаграждений за внедренчество.',
    isActive: false,
    costToEnact: { politicalCapital: 30 },
    effectsDescription: '+15 Поддержка интеллигенции, +5 Рост престижа идеологии',
    effects: { support: 15, ideology: 5 },
    gameMechanicsChanges: { unlocksFeatures: ['patentCenters'] }
  },

  // 15. СВЯЗЬ И ИНФОРМАТИЗАЦИЯ (ГОЛОС СТРАНЫ)
  {
    id: 'econ_telecom_monopoly',
    groupId: 'econ_telecom',
    subCategory: '15. Связь и информатизация',
    categoryId: 'economic',
    level: 'union',
    title: 'Государственная монополия на связь',
    description: 'Все каналы связи (почта, телефон, телеграф) находятся под тотальным нераздельным контролем государства.',
    isActive: true,
    costToEnact: { politicalCapital: 10 },
    effectsDescription: '+20 Госбезопасность связи, -5 Поддержка за низкое качество бытовых услуг',
    effects: { security: 20, support: -5 },
    gameMechanicsChanges: { disablesFeatures: ['advancedTelecom'] }
  },
  {
    id: 'econ_telecom_phones',
    groupId: 'econ_telecom',
    subCategory: '15. Связь и информатизация',
    categoryId: 'economic',
    level: 'union',
    title: 'Развитие телефонной сети',
    description: 'Ускоренное строительство АТС, автоматизация коммутаций, подключение населения и промышленных гигантов.',
    isActive: false,
    costToEnact: { politicalCapital: 25, budget: 30000 },
    effectsDescription: '+10 Поддержка граждан, +5 Управляемость систем, -30 тыс. руб. Госбюджет',
    effects: { support: 10, stability: 5, budget: -6 },
    gameMechanicsChanges: { unlocksFeatures: ['broadBandTelephony'] }
  },
  {
    id: 'econ_telecom_eass',
    groupId: 'econ_telecom',
    subCategory: '15. Связь и информатизация',
    categoryId: 'economic',
    level: 'union',
    title: 'Создание Единой автоматизированной системы связи (ЕАСС)',
    description: 'Интеграция всех существующих каналов связи в устойчивую единую сеть с оперативным управлением.',
    isActive: false,
    costToEnact: { politicalCapital: 35, budget: 50000 },
    effectsDescription: '+15 Государственная стабильность министерств, +10 Безопасность центральных ведомств, -50 тыс. руб. Госбюджет',
    effects: { stability: 15, security: 10, budget: -10 },
    gameMechanicsChanges: { unlocksFeatures: ['eassNet'] }
  },
  {
    id: 'econ_telecom_ogas',
    groupId: 'econ_telecom',
    subCategory: '15. Связь и информатизация',
    categoryId: 'economic',
    level: 'union',
    title: 'Внедрение вычислительной техники (ОГАС)',
    description: 'Создание развитой всесоюзной сети вычислительных центров для проведения точных плановых расчетов Госплана.',
    isActive: false,
    costToEnact: { politicalCapital: 70, budget: 120000 },
    effectsDescription: '+25 Стабильность Госплана, +5 Поддержка технократов, +10 Идеологический престиж, -120 тыс. руб. Госбюджет',
    effects: { stability: 25, support: 5, ideology: 10, budget: -24 },
    gameMechanicsChanges: { unlocksFeatures: ['ogasSystem'] }
  },

  // 16. ВНЕШНЕЭКОНОМИЧЕСКАЯ ДЕЯТЕЛЬНОСТЬ (ЗАКРЫТЫЙ ИЛИ ОТКРЫТЫЙ МИР)
  {
    id: 'econ_foreign_monopoly',
    groupId: 'econ_foreign_ent',
    subCategory: '16. Внешнеэкономическая деятельность',
    categoryId: 'economic',
    level: 'union',
    title: 'Государственная монополия на внешнюю торговлю',
    description: 'Министерство внешней торговли выступает в роли единственного государственного экспортёра и импортёра. Полный контроль валюты.',
    isActive: true,
    costToEnact: { politicalCapital: 10 },
    effectsDescription: '+15 Безопасность валютных резервов, +10 Стабильность торгового барьера',
    effects: { security: 15, stability: 10 },
    gameMechanicsChanges: { disablesFeatures: ['coopTrade', 'jointVentures'] }
  },
  {
    id: 'econ_foreign_comecon',
    groupId: 'econ_foreign_ent',
    subCategory: '16. Внешнеэкономическая деятельность',
    categoryId: 'economic',
    level: 'union',
    title: 'Совместные предприятия (СП) с соцстранами',
    description: 'Создание совместных производственных объединенных предприятий со странами-партнерами по СЭВ.',
    isActive: false,
    costToEnact: { politicalCapital: 30 },
    effectsDescription: '+10 Наша поддержка союзников, +15 Дополнительный Бюджет от экспорта',
    effects: { support: 10, budget: 15 },
    gameMechanicsChanges: { unlocksFeatures: ['comeconVentures'] }
  },
  {
    id: 'econ_foreign_capitalist',
    groupId: 'econ_foreign_ent',
    subCategory: '16. Внешнеэкономическая деятельность',
    categoryId: 'economic',
    level: 'union',
    title: 'Совместные предприятия с капстранами (1987)',
    description: 'Прорывная механика: официальное привлечение западных индустриальных гигантов для возведения заводов и СП на землях СССР.',
    isActive: false,
    costToEnact: { politicalCapital: 70 },
    requires: { ideologyMax: 55 },
    effectsDescription: '+25 Снабжение граждан импортом, +35 Валютные вливания в Бюджет, -15 Идеология, -15 Безопасность (зависимость от Запада)',
    effects: { support: 25, budget: 35, ideology: -15, security: -15 },
    gameMechanicsChanges: { unlocksFeatures: ['capitalistVentures', 'westernImports'] }
  },

  // 17. СОЦИАЛЬНАЯ ПОЛИТИКА (ЗАБОТА О ЧЕЛОВЕКЕ)
  {
    id: 'social_policy_pensions_1956',
    groupId: 'social_policy',
    subCategory: '17. Социальная политика',
    categoryId: 'social',
    level: 'union',
    title: 'Пенсионная система (Закон 1956 г.)',
    description: 'Организация единой надежной государственной системы выплаты регулярных пенсий по старости для городских рабочих и служащих.',
    isActive: true,
    costToEnact: { politicalCapital: 10 },
    effectsDescription: '+15 Поддержка рабочих масс, +5 Стабильность пенсионных резервов',
    effects: { support: 15, stability: 5 },
    gameMechanicsChanges: { disablesFeatures: ['kolkhozPensions'] }
  },
  {
    id: 'social_policy_pensions_1964',
    groupId: 'social_policy',
    subCategory: '17. Социальная политика',
    categoryId: 'social',
    level: 'union',
    title: 'Пенсии колхозникам (1964 г.)',
    description: 'Исторический закон об обязательном распространении полноценных пенсионных выплат на всех престарелых жителей колхозных сел.',
    isActive: false,
    costToEnact: { politicalCapital: 40, budget: 40000 },
    effectsDescription: '+25 Колоссальная лояльность крестьянства, +10 Стабильность, -40 тыс. руб. Нагрузка на Бюджет',
    effects: { support: 25, stability: 10, budget: -8 },
    gameMechanicsChanges: { unlocksFeatures: ['kolkhozPensions'] }
  },
  {
    id: 'social_policy_benefits',
    groupId: 'social_policy',
    subCategory: '17. Социальная политика',
    categoryId: 'social',
    level: 'union',
    title: 'Развитие системы пособий',
    description: 'Увеличение существующих и запуск новых регулярных выплат по инвалидности, многодетным семьям и иным категориям.',
    isActive: false,
    costToEnact: { politicalCapital: 30, budget: 25000 },
    effectsDescription: '+20 Славная поддержка семей Союза, надежная защита слабых',
    effects: { support: 20, budget: -5 },
    gameMechanicsChanges: { unlocksFeatures: ['socialBenefits'] }
  },

  // 18. АГРАРНАЯ ПОЛИТИКА (БОРЬБА ЗА УРОЖАЙ)
  {
    id: 'econ_agri_ukrupnenie',
    groupId: 'econ_agri_policy',
    subCategory: '18. Аграрная политика',
    categoryId: 'economic',
    level: 'union',
    title: 'Укрупнение хозяйств (Хрущёв)',
    description: 'Насильственное слияние малых колхозов в гигантские совхозы. Повышает централизованный контроль обкомов во вред частной инициативе.',
    isActive: true,
    costToEnact: { politicalCapital: 15 },
    effectsDescription: '+10 Управляемость планами поставок, -10 Поддержка крестьян (рост иждивенчества)',
    effects: { stability: 10, support: -10 },
    gameMechanicsChanges: { disablesFeatures: ['privateAgrarianLots'] }
  },
  {
    id: 'econ_agri_brezhnev',
    groupId: 'econ_agri_policy',
    subCategory: '18. Аграрная политика',
    categoryId: 'economic',
    level: 'union',
    title: 'Колхозная самостоятельность (Брежнев)',
    description: 'Повышение закупочных цен, крепкий стабильный план госзакупок на 6 лет и широкая государственная поддержка личных приусадебных наделов крестьян.',
    isActive: false,
    costToEnact: { politicalCapital: 40, budget: 20000 },
    effectsDescription: '+15 Лояльность крестьян, +5 Снабжение овощами, снижает жесткую командную догму',
    effects: { support: 15, stability: 5, budget: -4 },
    gameMechanicsChanges: { unlocksFeatures: ['privateAgrarianLots', 'kolkhozAutonomy'] }
  },
  {
    id: 'econ_agri_prodfood',
    groupId: 'econ_agri_policy',
    subCategory: '18. Аграрная политика',
    categoryId: 'economic',
    level: 'union',
    title: 'Продовольственная программа (1982 г.)',
    description: 'Победа над дефицитом еды: формирование районных Агропромышленных Комплексов (АПК) с мощной переработкой и логистикой.',
    isActive: false,
    costToEnact: { politicalCapital: 50, budget: 45000 },
    effectsDescription: '+20 Сильное гашение розничного дефицита еды, +10 Стабильность снабжения',
    effects: { support: 20, stability: 10, budget: -9 },
    gameMechanicsChanges: { unlocksFeatures: ['apkIntegration'] }
  },

  // 19. ФИНАНСЫ И КРЕДИТОВАНИЕ (ДЕНЬГИ РЕШАЮТ ВСЁ)
  {
    id: 'financial_uni_gosbank',
    groupId: 'financial_banking',
    subCategory: '19. Финансы и кредитование',
    categoryId: 'financial',
    level: 'union',
    title: 'Унитарная система (Госбанк)',
    description: 'Госбанк СССР выступает в роли единственного эмиссионного, расчетного и кредитного монополиста центра без коммерческих посредников.',
    isActive: true,
    costToEnact: { politicalCapital: 10 },
    effectsDescription: '+15 Прочная финансовая стабильность, +10 Аппаратный контроль КГБ и Минфина',
    effects: { stability: 15, security: 10 },
    gameMechanicsChanges: { disablesFeatures: ['privateBanks'] }
  },
  {
    id: 'financial_two_level',
    groupId: 'financial_banking',
    subCategory: '19. Финансы и кредитование',
    categoryId: 'financial',
    level: 'union',
    title: 'Двухуровневая система (1987-88 гг.)',
    description: 'Разделение банков: Госбанк становится независимым банком банков, а коммерческие/кооперативные банки ведут активное кредитование на местах.',
    isActive: false,
    costToEnact: { politicalCapital: 60 },
    requires: { ideologyMax: 60 },
    effectsDescription: '+20 Налогов в Бюджет от ускорения экономики, +10 Поддержка элит, -15 Монополия централизованного контроля',
    effects: { budget: 20, support: 10, stability: -15 },
    gameMechanicsChanges: { unlocksFeatures: ['privateBanks', 'commercialCredit'] }
  },
  {
    id: 'financial_denom_1961',
    groupId: 'financial_banking',
    subCategory: '19. Финансы и кредитование',
    categoryId: 'financial',
    level: 'union',
    title: 'Денежная реформа (1961 г.)',
    description: 'Номинальная деноминация бумажных знаков в пропорции 10 к 1. Упрощение расчетов и изъятие скрытого наличного капитала спекулянтов.',
    isActive: false,
    costToEnact: { politicalCapital: 30 },
    effectsDescription: '+50 Резкое номинальное пополнение Бюджета, -5 Небольшой шок цен из-за копеечных округлений',
    effects: { budget: 50, support: -5 },
    gameMechanicsChanges: { unlocksFeatures: ['rubleDenomination'] }
  },
  {
    id: 'financial_pavlov_1991',
    groupId: 'financial_banking',
    subCategory: '19. Финансы и кредитование',
    categoryId: 'financial',
    level: 'union',
    title: 'Реформа Павлова (1991 г.)',
    description: 'Резкое конфискационное изъятие из оборота крупных купюр (50 и 100 рублей) у населения и строжайший лимит на возврат банковских вкладов. Шоковая терапия.',
    isActive: false,
    costToEnact: { politicalCapital: 85 },
    effectsDescription: '+80 Огромные изъятия из теневого нала в Бюджет, -40 Всеобщий народный гнев, -25 Стабильность центра',
    effects: { support: -40, stability: -25, security: 25, budget: 80 },
    gameMechanicsChanges: { unlocksFeatures: ['pavlovConfiscation'] }
  },

  // 20. СТРОИТЕЛЬНАЯ ИНДУСТРИЯ (ОТ КИРПИЧА ДО НЕБОСКРЁБОВ)
  {
    id: 'econ_construction_smu',
    groupId: 'econ_construction',
    subCategory: '20. Строительная индустрия',
    categoryId: 'economic',
    level: 'union',
    title: 'Подрядная система (СМУ)',
    description: 'Строительные тресты и СМУ переводятся на полный хозрасчет. Заводы-заказчики нанимают сторонних строителей самостоятельно.',
    isActive: false,
    costToEnact: { politicalCapital: 40 },
    effectsDescription: '+10 Высокая скорость и качество возведения, -5 Появление строительной коррупции',
    effects: { support: 10, stability: -5 },
    gameMechanicsChanges: { unlocksFeatures: ['khozraschetConstruction'] }
  },
  {
    id: 'econ_construction_dsk',
    groupId: 'econ_construction',
    subCategory: '20. Строительная индустрия',
    categoryId: 'economic',
    level: 'union',
    title: 'Индустриализация стройки (ДСК)',
    description: 'Массовое заводское производство стандартных бетонных плит на ДСК. Сверхбыстрое возведение знаменитых пятиэтажек (хрущёвок) с низкой себестоимостью.',
    isActive: true,
    costToEnact: { politicalCapital: 20 },
    effectsDescription: '+20 Поддержка населения благодаря выдаче жилья, +10 Строительная стабильность',
    effects: { support: 20, stability: 10 },
    gameMechanicsChanges: { unlocksFeatures: ['dskPrefabHousing'] }
  },
  {
    id: 'econ_construction_internal',
    groupId: 'econ_construction',
    subCategory: '20. Строительная индустрия',
    categoryId: 'economic',
    level: 'union',
    title: 'Хозяйственный способ',
    description: 'Промышленные заводы-гиганты строят дома и цеха своими собственными бригадами в обход Госстроя.',
    isActive: false,
    costToEnact: { politicalCapital: 30 },
    effectsDescription: '+10 Поддержка руководства заводов, +5 Общая стабильность стройплощадок',
    effects: { support: 10, stability: 5 },
    gameMechanicsChanges: { unlocksFeatures: ['internalMethodConstruction'] }
  },

  // ==================== DIRECTIONS 9 - 12 (НАПРАВЛЕНИЯ) ====================

  // НАПРАВЛЕНИЕ 9: ИНВЕСТИЦИОННАЯ ПОЛИТИКА (КУДА ВЛОЖИТЬ РУБЛЬ)
  {
    id: 'econ_investment_gosplan',
    groupId: 'econ_investment',
    subCategory: '9. Инвестиционная политика',
    categoryId: 'economic',
    level: 'union',
    title: 'Централизованные инвестиции (Госплан)',
    description: 'Капитальные вложения всецело перераспределяются через Госплан СССР. Игрок направляет ресурсы на критические мегапроекты.',
    isActive: true,
    costToEnact: { politicalCapital: 10 },
    effectsDescription: '+15 Централизованная стабильность инвестиций, +5 Госконтроль капитала',
    effects: { stability: 15, security: 5 },
    gameMechanicsChanges: { disablesFeatures: ['decentralizedInvestment'] }
  },
  {
    id: 'econ_investment_frp',
    groupId: 'econ_investment',
    subCategory: '9. Инвестиционная политика',
    categoryId: 'economic',
    level: 'union',
    title: 'Децентрализация (Фонды предприятий)',
    description: 'Создание Фонда развития производства (ФРП). Сами фабрики вольны использовать прибыль на модернизацию цехов на местах.',
    isActive: false,
    costToEnact: { politicalCapital: 45 },
    effectsDescription: '+15 Поддержка руководства заводов, -10 Командная стабильность центра',
    effects: { support: 15, stability: -10 },
    gameMechanicsChanges: { unlocksFeatures: ['frpFunds', 'decentralizedInvestment'] }
  },
  {
    id: 'econ_investment_foreign',
    groupId: 'econ_investment',
    subCategory: '9. Инвестиционная политика',
    categoryId: 'economic',
    level: 'union',
    title: 'Иностранные инвестиции',
    description: 'Привлечение иностранного капитала, создание совместных предприятий с участием западных держав на выгодных условиях.',
    isActive: false,
    costToEnact: { politicalCapital: 80 },
    requires: { ideologyMax: 50 },
    effectsDescription: '+40 Увеличение Бюджета, +20 Поддержка предпринимательства, -20 Идеология, -20 Потеря стабильности из-за влияния буржуазии',
    effects: { support: 20, budget: 40, stability: -20, ideology: -20 },
    gameMechanicsChanges: { unlocksFeatures: ['foreignCapitalSp'] }
  },

  // НАПРАВЛЕНИЕ 10: ПОТРЕБИТЕЛЬСКИЙ РЫНОК (БОРЬБА С ДЕФИЦИТОМ)
  {
    id: 'econ_market_state',
    groupId: 'econ_market',
    subCategory: '10. Потребительский рынок',
    categoryId: 'economic',
    level: 'union',
    title: 'Государственная торговля',
    description: 'Все магазины находятся под патронажем государства. Применение карточек или закрытой распределительной системы при дефиците.',
    isActive: true,
    costToEnact: { politicalCapital: 10 },
    effectsDescription: '+10 Идеологическая верность, +10 Общая стабильность, -5 Поддержка из-за дефицита и длинных очередей',
    effects: { stability: 10, ideology: 10, support: -5 },
    gameMechanicsChanges: { disablesFeatures: ['freeRetail'] }
  },
  {
    id: 'econ_market_markets',
    groupId: 'econ_market',
    subCategory: '10. Потребительский рынок',
    categoryId: 'economic',
    level: 'union',
    title: 'Колхозные рынки (Стимулирование ЛПХ)',
    description: 'Разрешение свободной коммерческой торговли излишками продуктов с индивидуальных приусадебных наделов крестьян.',
    isActive: false,
    costToEnact: { politicalCapital: 30 },
    effectsDescription: '+15 Поддержка населения за счет ликвидации продовольственного дефицита, +5 Местная стабильность',
    effects: { support: 15, stability: 5 },
    gameMechanicsChanges: { unlocksFeatures: ['freeAgriMarkets'] }
  },
  {
    id: 'econ_market_cooperation',
    groupId: 'econ_market',
    subCategory: '10. Потребительский рынок',
    categoryId: 'economic',
    level: 'union',
    title: 'Свободная торговля (Кооперативные магазины)',
    description: 'Легализация и государственное лицензирование частных кооперативных магазинов со свободными коммерческими ценами.',
    isActive: false,
    costToEnact: { politicalCapital: 60 },
    requires: { ideologyMax: 60 },
    effectsDescription: '+20 Снабжение дефицитными товарами, +10 Налоги, -15 Поддержка граждан из-за спекулятивных цен',
    effects: { support: 20, stability: -15, budget: 10 },
    gameMechanicsChanges: { unlocksFeatures: ['freeRetail', 'coopShops'] }
  },

  // НАПРАВЛЕНИЕ 11: ТЕНЕВАЯ ЭКОНОМИКА (БОРЬБА С НЕЛЕГАЛЬНЫМ РЫНКОМ)
  {
    id: 'econ_shadow_repress',
    groupId: 'econ_shadow',
    subCategory: '11. Теневой рынок',
    categoryId: 'economic',
    level: 'union',
    title: 'Криминализация (Репрессии)',
    description: 'Крутые уголовные репрессии против цеховиков и валютных спекулянтов силами ОБХСС и КГБ.',
    isActive: true,
    costToEnact: { politicalCapital: 15 },
    effectsDescription: '+25 Повышение Госбезопасности, +10 Борьба с хаосом, -5 Легкое недовольство из-за спада теневого предложения',
    effects: { security: 25, stability: 10, support: -5 },
    gameMechanicsChanges: { disablesFeatures: ['licensedCrafts'] }
  },
  {
    id: 'econ_shadow_patent',
    groupId: 'econ_shadow',
    subCategory: '11. Теневой рынок',
    categoryId: 'economic',
    level: 'union',
    title: 'Легализация промыслового налога',
    description: 'Легальная регулируемая деятельность мастеров-кустарей и ремесленников по патентной лицензии.',
    isActive: false,
    costToEnact: { politicalCapital: 40 },
    effectsDescription: '+15 Лояльность малого бизнеса, +15 тыс. руб. Налоги в Бюджет, -5 Контроль элит',
    effects: { support: 15, budget: 15, stability: -5 },
    gameMechanicsChanges: { unlocksFeatures: ['licensedCrafts', 'craftPatents'] }
  },
  {
    id: 'econ_shadow_amnesty',
    groupId: 'econ_shadow',
    subCategory: '11. Теневой рынок',
    categoryId: 'economic',
    level: 'union',
    title: 'Легализация теневого капитала (Амнистия)',
    description: 'Резкое изменение: добровольная амнистия накоплений цеховиков при условии их обязательного инвестирования в новые государственные фабрики.',
    isActive: false,
    costToEnact: { politicalCapital: 80 },
    requires: { ideologyMax: 50 },
    effectsDescription: '+60 Коллаборация капитала, +20 Снабжение, -25 Идеологический ущерб, -30 Расслоение населения',
    effects: { support: 20, budget: 60, ideology: -25, stability: -30 },
    gameMechanicsChanges: { unlocksFeatures: ['shadowCapitalAmnesty'] }
  },

  // НАПРАВЛЕНИЕ 12: ПЛАНИРОВАНИЕ (ОТ ДИРЕКТИВ К ИНДИКАТИВАМ)
  {
    id: 'econ_planning_directive',
    groupId: 'econ_planning',
    subCategory: '12. Планирование',
    categoryId: 'economic',
    level: 'union',
    title: 'Директивное планирование',
    description: 'Жесткие пятилетние планы с обязательными показателями выпуска. Срыв плана карается партийными взысканиями.',
    isActive: true,
    costToEnact: { politicalCapital: 10 },
    effectsDescription: '+15 Командная идеологическая верность, +10 Управляемость министерствами',
    effects: { stability: 10, ideology: 15 },
    gameMechanicsChanges: { disablesFeatures: ['indicativePlanning'] }
  },
  {
    id: 'econ_planning_indicative',
    groupId: 'econ_planning',
    subCategory: '12. Планирование',
    categoryId: 'economic',
    level: 'union',
    title: 'Индикативное планирование',
    description: 'Пятилетние ориентировочные планы имеют статус рекомендаций. Предприятия хозяйствуют абсолютно самостоятельно.',
    isActive: false,
    costToEnact: { politicalCapital: 50 },
    requires: { ideologyMax: 60 },
    effectsDescription: '+15 Самовластие директоров, -15 Аппаратный хаос координации',
    effects: { support: 15, stability: -15 },
    gameMechanicsChanges: { unlocksFeatures: ['indicativePlanning'] }
  },
  {
    id: 'econ_planning_target',
    groupId: 'econ_planning',
    subCategory: '12. Планирование',
    categoryId: 'economic',
    level: 'union',
    title: 'Программно-целевое планирование',
    description: 'Внедрение масштабных комплексных целевых программ (вроде Космической или Продовольственной) поверх барьеров министерств.',
    isActive: false,
    costToEnact: { politicalCapital: 35 },
    effectsDescription: '+15 Стабильность межотраслевых связей, +10 Экономия Бюджета',
    effects: { stability: 15, budget: 10 },
    gameMechanicsChanges: { unlocksFeatures: ['targetProgrammingPlanning'] }
  }
];
