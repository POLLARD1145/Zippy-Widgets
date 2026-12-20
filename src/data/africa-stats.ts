/**
 * African country stats for Higher or Lower: Africa. Generated on 2026-12-20.
 * Sources:
 *  - Population: World Bank, SP.POP.TOTL, 2025 (via github.com/datasets/population)
 *  - GDP: World Bank, NY.GDP.MKTP.CD, 2024, current US$ (via github.com/datasets/gdp)
 *  - Area: total area in km², from github.com/mledoze/countries
 * gdp is in millions of US$; null where the World Bank has no 2024 figure.
 * Order matters: the daily run is seeded on these indexes. Append, don't reorder.
 */
export interface AfricaCountry { name: string; flag: string; pop: number; area: number; gdp: number | null }

export const AFRICA: AfricaCountry[] = [
  { name: "Algeria", flag: '🇩🇿', pop: 47435312, area: 2381741, gdp: 269322 },
  { name: "Angola", flag: '🇦🇴', pop: 39040039, area: 1246700, gdp: 103081 },
  { name: "Benin", flag: '🇧🇯', pop: 14814460, area: 112622, gdp: 25457 },
  { name: "Botswana", flag: '🇧🇼', pop: 2562122, area: 582000, gdp: 19286 },
  { name: "Burkina Faso", flag: '🇧🇫', pop: 24074580, area: 272967, gdp: 23137 },
  { name: "Burundi", flag: '🇧🇮', pop: 14390003, area: 27834, gdp: 3045 },
  { name: "Cameroon", flag: '🇨🇲', pop: 29879337, area: 475442, gdp: 53297 },
  { name: "Cape Verde", flag: '🇨🇻', pop: 527326, area: 4033, gdp: 2714 },
  { name: "Central African Republic", flag: '🇨🇫', pop: 5513282, area: 622984, gdp: 4290 },
  { name: "Chad", flag: '🇹🇩', pop: 21003705, area: 1284000, gdp: 19862 },
  { name: "Comoros", flag: '🇰🇲', pop: 882847, area: 1862, gdp: 1597 },
  { name: "Republic of the Congo", flag: '🇨🇬', pop: 6484437, area: 342000, gdp: 15720 },
  { name: "DR Congo", flag: '🇨🇩', pop: 112832473, area: 2344858, gdp: 76724 },
  { name: "Djibouti", flag: '🇩🇯', pop: 1184076, area: 23200, gdp: 4152 },
  { name: "Egypt", flag: '🇪🇬', pop: 118365995, area: 1002450, gdp: 389060 },
  { name: "Equatorial Guinea", flag: '🇬🇶', pop: 1938431, area: 28051, gdp: 13254 },
  { name: "Eritrea", flag: '🇪🇷', pop: 3607003, area: 117600, gdp: null },
  { name: "Eswatini", flag: '🇸🇿', pop: 1256174, area: 17364, gdp: 4961 },
  { name: "Ethiopia", flag: '🇪🇹', pop: 135472051, area: 1104300, gdp: 149740 },
  { name: "Gabon", flag: '🇬🇦', pop: 2593130, area: 267668, gdp: 22739 },
  { name: "Gambia", flag: '🇬🇲', pop: 2822093, area: 10689, gdp: 2496 },
  { name: "Ghana", flag: '🇬🇭', pop: 35064272, area: 238533, gdp: 83289 },
  { name: "Guinea", flag: '🇬🇳', pop: 15099727, area: 245857, gdp: 38517 },
  { name: "Guinea-Bissau", flag: '🇬🇼', pop: 2249515, area: 36125, gdp: 2196 },
  { name: "Ivory Coast", flag: '🇨🇮', pop: 32711547, area: 322463, gdp: 87113 },
  { name: "Kenya", flag: '🇰🇪', pop: 57532493, area: 580367, gdp: 120398 },
  { name: "Lesotho", flag: '🇱🇸', pop: 2363325, area: 30355, gdp: 2391 },
  { name: "Liberia", flag: '🇱🇷', pop: 5731206, area: 111369, gdp: 4779 },
  { name: "Libya", flag: '🇱🇾', pop: 7458555, area: 1759540, gdp: 49472 },
  { name: "Madagascar", flag: '🇲🇬', pop: 32740678, area: 587041, gdp: 17593 },
  { name: "Malawi", flag: '🇲🇼', pop: 22216120, area: 118484, gdp: 11314 },
  { name: "Mali", flag: '🇲🇱', pop: 25198821, area: 1240192, gdp: 26815 },
  { name: "Mauritania", flag: '🇲🇷', pop: 5315065, area: 1030700, gdp: 10813 },
  { name: "Mauritius", flag: '🇲🇺', pop: 1243741, area: 2040, gdp: 16303 },
  { name: "Morocco", flag: '🇲🇦', pop: 38430770, area: 446550, gdp: 162398 },
  { name: "Mozambique", flag: '🇲🇿', pop: 35631653, area: 801590, gdp: 22800 },
  { name: "Namibia", flag: '🇳🇦', pop: 3092816, area: 825615, gdp: 13641 },
  { name: "Niger", flag: '🇳🇪', pop: 27917831, area: 1267000, gdp: 19730 },
  { name: "Nigeria", flag: '🇳🇬', pop: 237527782, area: 923768, gdp: 252262 },
  { name: "Rwanda", flag: '🇷🇼', pop: 14569341, area: 26338, gdp: 15111 },
  { name: "Senegal", flag: '🇸🇳', pop: 18931966, area: 196722, gdp: 37513 },
  { name: "Seychelles", flag: '🇸🇨', pop: 122730, area: 452, gdp: 2229 },
  { name: "Sierra Leone", flag: '🇸🇱', pop: 8819794, area: 71740, gdp: 6971 },
  { name: "Somalia", flag: '🇸🇴', pop: 19654739, area: 637657, gdp: 12348 },
  { name: "South Africa", flag: '🇿🇦', pop: 64747319, area: 1221037, gdp: 420338 },
  { name: "South Sudan", flag: '🇸🇸', pop: 12188788, area: 619745, gdp: null },
  { name: "Sudan", flag: '🇸🇩', pop: 51662147, area: 1886068, gdp: 49672 },
  { name: "São Tomé and Príncipe", flag: '🇸🇹', pop: 240254, area: 964, gdp: 825 },
  { name: "Tanzania", flag: '🇹🇿', pop: 70545865, area: 945087, gdp: 84678 },
  { name: "Togo", flag: '🇹🇬', pop: 8591626, area: 56785, gdp: 10643 },
  { name: "Tunisia", flag: '🇹🇳', pop: 12348573, area: 163610, gdp: 51442 },
  { name: "Uganda", flag: '🇺🇬', pop: 51384894, area: 241550, gdp: 53912 },
  { name: "Zambia", flag: '🇿🇲', pop: 21913874, area: 752612, gdp: 25303 },
  { name: "Zimbabwe", flag: '🇿🇼', pop: 16950795, area: 390757, gdp: 41539 },
];
