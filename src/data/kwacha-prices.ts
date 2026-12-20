/**
 * Guess the Price: Kwacha edition. Average Lusaka prices from the Jesuit Centre
 * for Theological Reflection (JCTR) Basic Needs and Nutrition Basket, 2026.
 * Sources (checked 2026-12-20):
 *  - June 2026 statement: https://jctr.org.zm/en/june-2026-basic-needs-and-nutrition-basket-statement/
 *  - April 2026 statement: https://jctr.org.zm/en/april-2026-basic-needs-and-nutrition-basket-statement/
 *  - May 2026 figures as reported by Zambia Monitor:
 *    https://www.zambiamonitor.com/cost-of-living-rises-in-lusaka-jctr-may-2026-report-reveals/
 * Prices are rounded to the nearest kwacha. Refresh them every few months
 * (update `asOf` too). Append new items; reordering changes past days.
 */
export interface PriceItem { emoji: string; name: string; price: number; asOf: string; fact: string }

export const PRICE_ITEMS: PriceItem[] = [
  { emoji: '🌽', name: '25 kg bag of mealie meal', price: 197, asOf: 'June 2026', fact: 'It was about K238 in March 2026, so prices fell after the harvest.' },
  { emoji: '🐟', name: '1 kg of kapenta', price: 498, asOf: 'June 2026', fact: 'Kilo for kilo, kapenta is one of the priciest foods in the basket.' },
  { emoji: '🫘', name: '1 kg of beans', price: 57, asOf: 'June 2026', fact: 'Beans are one of the cheapest sources of protein in the basket.' },
  { emoji: '🍅', name: '1 kg of tomatoes', price: 22, asOf: 'June 2026', fact: 'Tomato prices jump around a lot with the seasons. In May they were about K16.' },
  { emoji: '🥜', name: '1 kg of pounded groundnuts', price: 66, asOf: 'June 2026', fact: 'Pounded groundnuts go into ifisashi and lots of other relishes.' },
  { emoji: '🔥', name: '90 kg bag of charcoal', price: 900, asOf: 'June 2026', fact: 'Charcoal went up from K725 a bag in April to K900 in June.' },
  { emoji: '🥩', name: '1 kg of beef', price: 119, asOf: 'May 2026', fact: 'Beef was about K116 a kg a month earlier.' },
  { emoji: '🫗', name: '2.5 litres of cooking oil', price: 126, asOf: 'May 2026', fact: 'Cooking oil dipped from about K134 in April.' },
  { emoji: '🐔', name: 'A 2 kg chicken', price: 150, asOf: 'May 2026', fact: 'A whole chicken cost about K171 in April, so May was a good month for braai.' },
  { emoji: '🥣', name: '1 kg of soya pieces', price: 83, asOf: 'May 2026', fact: 'Soya pieces are a popular, cheaper swap for meat.' },
  { emoji: '🧅', name: '1 kg of onions', price: 40, asOf: 'April 2026', fact: 'Onions jumped from about K29 in March to K40 in April.' },
  { emoji: '🍌', name: '1 kg of bananas', price: 23, asOf: 'April 2026', fact: 'Rising banana prices helped push up the cost of living in October 2026.' },
  { emoji: '🥔', name: '1 kg of Irish potatoes', price: 20, asOf: 'April 2026', fact: 'Potatoes got cheaper in April, down from about K25 in March.' },
];
