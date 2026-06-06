import { IdeologicalCampaignTemplate } from "../types";

export const IDEOLOGICAL_CAMPAIGNS: IdeologicalCampaignTemplate[] = [
  {
    id: 'anti_cosmopolitanism',
    name: 'Борьба с космополитизмом',
    target: 'повысить цензуру, национализм',
    scope: 'union',
    durationWeeks: 12,
    effectSliders: [{ sliderName: 'censorship', deltaPerWeek: 3 }, { sliderName: 'internationalism', deltaPerWeek: 2 }], // positive internationalism = nationalism in our slider definition (-100 to 100)
    effectMoods: [{ groupName: 'intelligentsia', deltaPerWeek: -2 }, { groupName: 'partyNomenklatura', deltaPerWeek: 1 }],
    costPerWeek: { budget: 100000, politicalCapital: 0 } // Assuming budget is in thousands or directly mapped. In game, budget is usually huge (125000000), let's say 100k
  },
  {
    id: 'thaw_culture',
    name: 'Оттепель в культуре',
    target: 'снизить цензуру, повысить авангард',
    scope: 'union',
    durationWeeks: 10,
    effectSliders: [{ sliderName: 'censorship', deltaPerWeek: -2 }, { sliderName: 'avantgarde', deltaPerWeek: -2 }], // - is avantgarde
    effectMoods: [{ groupName: 'intelligentsia', deltaPerWeek: 3 }, { groupName: 'youth', deltaPerWeek: 2 }],
    costPerWeek: { budget: 80000, politicalCapital: 1 }
  },
  {
    id: 'atheist_propaganda',
    name: 'Атеистическая пропаганда',
    target: 'повысить атеизм',
    scope: 'union',
    durationWeeks: 8,
    effectSliders: [{ sliderName: 'atheism', deltaPerWeek: -4 }], // -100 is militant atheism
    effectMoods: [{ groupName: 'peasants', deltaPerWeek: -2 }, { groupName: 'intelligentsia', deltaPerWeek: 1 }],
    costPerWeek: { budget: 60000, politicalCapital: 0 }
  },
  {
    id: 'corn_campaign',
    name: 'Кукурузная кампания',
    target: 'повысить индустриализацию (агр)',
    scope: 'union',
    durationWeeks: 16,
    effectSliders: [{ sliderName: 'industrialization', deltaPerWeek: -3 }], // -100 is heavy industry/expansion without ecology
    effectMoods: [{ groupName: 'peasants', deltaPerWeek: -3 }, { groupName: 'workers', deltaPerWeek: -1 }],
    costPerWeek: { budget: 150000, politicalCapital: 0 }
  },
  {
    id: 'labor_glory',
    name: 'Прославление труда',
    target: 'повысить индустриализацию',
    scope: 'union',
    durationWeeks: 12,
    effectSliders: [{ sliderName: 'industrialization', deltaPerWeek: -2 }],
    effectMoods: [{ groupName: 'workers', deltaPerWeek: 2 }, { groupName: 'youth', deltaPerWeek: 1 }],
    costPerWeek: { budget: 200000, politicalCapital: 0 }
  },
  {
    id: 'youth_work',
    name: 'Работа с молодёжью',
    target: 'повысить интернационализм',
    scope: 'union',
    durationWeeks: 10,
    effectSliders: [{ sliderName: 'internationalism', deltaPerWeek: -2 }], // -100 is world revolution
    effectMoods: [{ groupName: 'youth', deltaPerWeek: 3 }, { groupName: 'intelligentsia', deltaPerWeek: 1 }],
    costPerWeek: { budget: 120000, politicalCapital: 0 }
  },
  {
    id: 'anti_dissidents',
    name: 'Борьба с диссидентами',
    target: 'повысить цензуру, атеизм',
    scope: 'union',
    durationWeeks: 8,
    effectSliders: [{ sliderName: 'censorship', deltaPerWeek: 4 }, { sliderName: 'atheism', deltaPerWeek: -2 }],
    effectMoods: [{ groupName: 'intelligentsia', deltaPerWeek: -3 }, { groupName: 'youth', deltaPerWeek: -2 }],
    costPerWeek: { budget: 50000, politicalCapital: 0 }
  },
  {
    id: 'scientific_revolution',
    name: 'Научно-техническая революция',
    target: 'повысить авангард, терпимость',
    scope: 'union',
    durationWeeks: 10,
    effectSliders: [{ sliderName: 'avantgarde', deltaPerWeek: -3 }, { sliderName: 'atheism', deltaPerWeek: 1 }],
    effectMoods: [{ groupName: 'intelligentsia', deltaPerWeek: 2 }, { groupName: 'workers', deltaPerWeek: 1 }],
    costPerWeek: { budget: 200000, politicalCapital: 2 }
  },
  {
    id: 'patriotic_education',
    name: 'Патриотическое воспитание',
    target: 'повысить национализм, индустриализацию',
    scope: 'union',
    durationWeeks: 8,
    effectSliders: [{ sliderName: 'internationalism', deltaPerWeek: 2 }, { sliderName: 'industrialization', deltaPerWeek: -1 }],
    effectMoods: [{ groupName: 'youth', deltaPerWeek: 2 }, { groupName: 'workers', deltaPerWeek: 1 }],
    costPerWeek: { budget: 80000, politicalCapital: 0 }
  },
  {
    id: 'anti_alcohol',
    name: 'Антиалкогольная кампания',
    target: 'повысить индустриализацию',
    scope: 'union',
    durationWeeks: 12,
    effectSliders: [{ sliderName: 'industrialization', deltaPerWeek: -1 }],
    effectMoods: [
      { groupName: 'workers', deltaPerWeek: -1 },
      { groupName: 'peasants', deltaPerWeek: -1 },
      { groupName: 'intelligentsia', deltaPerWeek: -1 },
      { groupName: 'youth', deltaPerWeek: -1 },
      { groupName: 'partyNomenklatura', deltaPerWeek: -1 }
    ],
    costPerWeek: { budget: -300000, politicalCapital: 1 } // Cost is negative to show it INCREASES budget (revenue from fines? wait no, historical anti-alcohol lost revenue, but user specified budget +300. Let's make cost negative to mean we get budget). Wait, user specified cost: budget +300 means +300000. So budget: -300000. Wait, budget cost per week. If cost is -300k, we gain 300k. Let's use negative for gain.
  },
  {
    id: 'russification',
    name: 'Русификация окраин',
    target: 'повысить национализм',
    scope: 'union',
    durationWeeks: 10,
    effectSliders: [{ sliderName: 'internationalism', deltaPerWeek: 4 }], // + is nationalism
    effectMoods: [{ groupName: 'peasants', deltaPerWeek: -3 }, { groupName: 'partyNomenklatura', deltaPerWeek: 2 }],
    costPerWeek: { budget: 100000, politicalCapital: 2 }
  },
  {
    id: 'international_solidarity',
    name: 'Интернациональная солидарность',
    target: 'повысить интернационализм',
    scope: 'union',
    durationWeeks: 8,
    effectSliders: [{ sliderName: 'internationalism', deltaPerWeek: -3 }],
    effectMoods: [{ groupName: 'youth', deltaPerWeek: 2 }, { groupName: 'intelligentsia', deltaPerWeek: 1 }],
    costPerWeek: { budget: 300000, politicalCapital: 0 },
    prestigePerWeek: 2
  },
  {
    id: 'neo_stalinism',
    name: 'Неосталинизм',
    target: 'повысить цензуру, национализм, атеизм',
    scope: 'union',
    durationWeeks: 6,
    effectSliders: [{ sliderName: 'censorship', deltaPerWeek: 5 }, { sliderName: 'internationalism', deltaPerWeek: 3 }, { sliderName: 'atheism', deltaPerWeek: -2 }],
    effectMoods: [
      { groupName: 'partyNomenklatura', deltaPerWeek: 3 },
      { groupName: 'workers', deltaPerWeek: -2 },
      { groupName: 'peasants', deltaPerWeek: -2 },
      { groupName: 'intelligentsia', deltaPerWeek: -2 },
      { groupName: 'youth', deltaPerWeek: -2 }
    ],
    costPerWeek: { budget: 50000, politicalCapital: 2 }
  },
  {
    id: 'ecological_propaganda',
    name: 'Экологическая пропаганда',
    target: 'повысить экологию',
    scope: 'union',
    durationWeeks: 6,
    effectSliders: [{ sliderName: 'industrialization', deltaPerWeek: 2 }], // + is ecology
    effectMoods: [{ groupName: 'intelligentsia', deltaPerWeek: 2 }, { groupName: 'youth', deltaPerWeek: 2 }],
    costPerWeek: { budget: 150000, politicalCapital: 1 }
  },
  {
    id: 'socialist_competition',
    name: 'Социалистическое соревнование',
    target: 'повысить индустриализацию, интернационализм',
    scope: 'union',
    durationWeeks: 10,
    effectSliders: [{ sliderName: 'industrialization', deltaPerWeek: -2 }, { sliderName: 'internationalism', deltaPerWeek: -1 }],
    effectMoods: [{ groupName: 'workers', deltaPerWeek: 3 }],
    costPerWeek: { budget: 100000, politicalCapital: 1 }
  },
  {
    id: 'regional_beautification',
    name: 'Районное благоустройство',
    target: 'повысить социальное настроение локально',
    scope: 'regional',
    durationWeeks: 4,
    effectSliders: [],
    effectMoods: [{ groupName: 'workers', deltaPerWeek: 1 }, { groupName: 'youth', deltaPerWeek: 1 }],
    costPerWeek: { budget: 20000, politicalCapital: 0 }
  }
];
