// ICAO prefix to country code mapping
const icaoToCountry: Record<string, string> = {
  // A - Western South Pacific
  'AG': 'SB', // Solomon Islands
  'AN': 'NR', // Nauru
  'AY': 'PG', // Papua New Guinea

  // B - Greenland, Iceland, and Kosovo
  'BG': 'GL', // Greenland
  'BI': 'IS', // Iceland
  'BK': 'XK', // Kosovo

  // C - Canada
  'C': 'CA', // Canada

  // D - Eastern parts of West Africa and Maghreb
  'DA': 'DZ', // Algeria
  'DB': 'BJ', // Benin
  'DF': 'BF', // Burkina Faso
  'DG': 'GH', // Ghana
  'DI': 'CI', // Côte d'Ivoire
  'DN': 'NG', // Nigeria
  'DR': 'NE', // Niger
  'DT': 'TN', // Tunisia
  'DX': 'TG', // Togo

  // E - Northern Europe
  'EB': 'BE', // Belgium
  'ED': 'DE', // Germany (civil)
  'EE': 'EE', // Estonia
  'EF': 'FI', // Finland
  'EG': 'GB', // United Kingdom
  'EH': 'NL', // Netherlands
  'EI': 'IE', // Ireland
  'EK': 'DK', // Denmark
  'EL': 'LU', // Luxembourg
  'EN': 'NO', // Norway
  'EP': 'PL', // Poland
  'ES': 'SE', // Sweden
  'ET': 'DE', // Germany (military)
  'EV': 'LV', // Latvia
  'EY': 'LT', // Lithuania

  // F - Most of Central Africa, Southern Africa, and the Indian Ocean
  'FA': 'ZA', // South Africa
  'FB': 'BW', // Botswana
  'FC': 'CG', // Republic of the Congo
  'FD': 'SZ', // Eswatini
  'FE': 'CF', // Central African Republic
  'FG': 'GQ', // Equatorial Guinea
  'FH': 'SH', // Saint Helena
  'FI': 'MU', // Mauritius
  'FJ': 'IO', // British Indian Ocean Territory
  'FK': 'CM', // Cameroon
  'FL': 'ZM', // Zambia
  'FM': 'KM', // Comoros
  'FN': 'AO', // Angola
  'FO': 'GA', // Gabon
  'FP': 'ST', // São Tomé and Príncipe
  'FQ': 'MZ', // Mozambique
  'FS': 'SC', // Seychelles
  'FT': 'TD', // Chad
  'FV': 'ZW', // Zimbabwe
  'FW': 'MW', // Malawi
  'FX': 'LS', // Lesotho
  'FY': 'NA', // Namibia
  'FZ': 'CD', // Democratic Republic of the Congo

  // G - Western parts of West Africa and Maghreb
  'GA': 'ML', // Mali
  'GB': 'GM', // The Gambia
  'GC': 'ES', // Spain (Canary Islands)
  'GE': 'ES', // Spain (Ceuta and Melilla)
  'GF': 'SL', // Sierra Leone
  'GG': 'GW', // Guinea-Bissau
  'GL': 'LR', // Liberia
  'GM': 'MA', // Morocco
  'GO': 'SN', // Senegal
  'GQ': 'MR', // Mauritania
  'GU': 'GN', // Guinea
  'GV': 'CV', // Cape Verde

  // H - East Africa and Northeast Africa
  'HA': 'ET', // Ethiopia
  'HB': 'BI', // Burundi
  'HC': 'SO', // Somalia
  'HD': 'DJ', // Djibouti
  'HE': 'EG', // Egypt
  'HH': 'ER', // Eritrea
  'HJ': 'SS', // South Sudan
  'HK': 'KE', // Kenya
  'HL': 'LY', // Libya
  'HR': 'RW', // Rwanda
  'HS': 'SD', // Sudan
  'HT': 'TZ', // Tanzania
  'HU': 'UG', // Uganda

  // K - Contiguous United States
  'K': 'US', // Contiguous United States

  // L - Southern Europe, Cyprus, Israel, Palestine and Turkey
  'LA': 'AL', // Albania
  'LB': 'BG', // Bulgaria
  'LC': 'CY', // Cyprus
  'LD': 'HR', // Croatia
  'LE': 'ES', // Spain
  'LF': 'FR', // France
  'LG': 'GR', // Greece
  'LH': 'HU', // Hungary
  'LI': 'IT', // Italy
  'LJ': 'SI', // Slovenia
  'LK': 'CZ', // Czech Republic
  'LL': 'IL', // Israel
  'LM': 'MT', // Malta
  'LN': 'MC', // Monaco
  'LO': 'AT', // Austria
  'LP': 'PT', // Portugal
  'LQ': 'BA', // Bosnia and Herzegovina
  'LR': 'RO', // Romania
  'LS': 'CH', // Switzerland
  'LT': 'TR', // Turkey
  'LU': 'MD', // Moldova
  'LV': 'PS', // Palestine
  'LW': 'MK', // North Macedonia
  'LX': 'GI', // Gibraltar
  'LY': 'RS', // Serbia
  'LZ': 'SK', // Slovakia

  // M - Central America, Mexico and northern/western parts of the Caribbean
  'MB': 'TC', // Turks and Caicos Islands
  'MD': 'DO', // Dominican Republic
  'MG': 'GT', // Guatemala
  'MH': 'HN', // Honduras
  'MK': 'JM', // Jamaica
  'MM': 'MX', // Mexico
  'MN': 'NI', // Nicaragua
  'MP': 'PA', // Panama
  'MR': 'CR', // Costa Rica
  'MS': 'SV', // El Salvador
  'MT': 'HT', // Haiti
  'MU': 'CU', // Cuba
  'MW': 'KY', // Cayman Islands
  'MY': 'BS', // Bahamas
  'MZ': 'BZ', // Belize

  // N - Most of the South Pacific and New Zealand
  'NC': 'CK', // Cook Islands
  'NF': 'FJ', // Fiji
  'NG': 'KI', // Kiribati
  'NI': 'NU', // Niue
  'NL': 'WF', // Wallis and Futuna
  'NS': 'WS', // Samoa
  'NT': 'PF', // French Polynesia
  'NV': 'VU', // Vanuatu
  'NW': 'NC', // New Caledonia
  'NZ': 'NZ', // New Zealand

  // O - Southwest Asia
  'OA': 'AF', // Afghanistan
  'OB': 'BH', // Bahrain
  'OE': 'SA', // Saudi Arabia
  'OI': 'IR', // Iran
  'OJ': 'JO', // Jordan
  'OK': 'KW', // Kuwait
  'OL': 'LB', // Lebanon
  'OM': 'AE', // United Arab Emirates
  'OO': 'OM', // Oman
  'OP': 'PK', // Pakistan
  'OR': 'IQ', // Iraq
  'OS': 'SY', // Syria
  'OT': 'QA', // Qatar
  'OY': 'YE', // Yemen

  // P - North Pacific
  'PA': 'US', // Alaska
  'PB': 'US', // Baker Island
  'PC': 'KI', // Kiribati
  'PF': 'US', // Alaska
  'PG': 'GU', // Guam
  'PH': 'US', // Hawaii
  'PJ': 'US', // Johnston Atoll
  'PK': 'MH', // Marshall Islands
  'PL': 'KI', // Kiribati
  'PM': 'US', // Midway Island
  'PO': 'US', // Alaska
  'PP': 'US', // Alaska
  'PT': 'FM', // Micronesia
  'PW': 'US', // Wake Island

  // R - Japan, S. Korea, Philippines
  'RC': 'TW', // Taiwan
  'RJ': 'JP', // Japan
  'RK': 'KR', // South Korea
  'RO': 'JP', // Japan (Okinawa)
  'RP': 'PH', // Philippines

  // S - South America
  'SA': 'AR', // Argentina
  'SB': 'BR', // Brazil
  'SC': 'CL', // Chile
  'SD': 'BR', // Brazil
  'SE': 'EC', // Ecuador
  'SF': 'FK', // Falkland Islands
  'SG': 'PY', // Paraguay
  'SH': 'CL', // Chile
  'SI': 'BR', // Brazil
  'SJ': 'BR', // Brazil
  'SK': 'CO', // Colombia
  'SL': 'BO', // Bolivia
  'SM': 'SR', // Suriname
  'SN': 'BR', // Brazil
  'SO': 'GF', // French Guiana
  'SP': 'PE', // Peru
  'SS': 'BR', // Brazil
  'SU': 'UY', // Uruguay
  'SV': 'VE', // Venezuela
  'SW': 'BR', // Brazil
  'SY': 'GY', // Guyana

  // T - Caribbean
  'TA': 'AG', // Antigua and Barbuda
  'TB': 'BB', // Barbados
  'TD': 'DM', // Dominica
  'TF': 'GP', // Guadeloupe
  'TG': 'GD', // Grenada
  'TI': 'VI', // U.S. Virgin Islands
  'TJ': 'PR', // Puerto Rico
  'TK': 'KN', // Saint Kitts and Nevis
  'TL': 'LC', // Saint Lucia
  'TN': 'CW', // Curaçao
  'TQ': 'AI', // Anguilla
  'TR': 'MS', // Montserrat
  'TT': 'TT', // Trinidad and Tobago
  'TU': 'VG', // British Virgin Islands
  'TV': 'VC', // Saint Vincent and the Grenadines
  'TX': 'BM', // Bermuda

  // U - Former Soviet countries
  'U': 'RU', // Russia
  'UA': 'KZ', // Kazakhstan
  'UB': 'AZ', // Azerbaijan
  'UC': 'KG', // Kyrgyzstan
  'UD': 'AM', // Armenia
  'UG': 'GE', // Georgia
  'UK': 'UA', // Ukraine
  'UM': 'BY', // Belarus
  'UT': 'TJ', // Tajikistan

  // V - South Asia
  'VA': 'IN', // India
  'VC': 'LK', // Sri Lanka
  'VD': 'KH', // Cambodia
  'VE': 'IN', // India
  'VG': 'BD', // Bangladesh
  'VH': 'HK', // Hong Kong
  'VI': 'IN', // India
  'VL': 'LA', // Laos
  'VM': 'MO', // Macau
  'VN': 'NP', // Nepal
  'VO': 'IN', // India
  'VQ': 'BT', // Bhutan
  'VR': 'MV', // Maldives
  'VT': 'TH', // Thailand
  'VV': 'VN', // Vietnam
  'VY': 'MM', // Myanmar

  // W - Maritime Southeast Asia
  'WA': 'ID', // Indonesia
  'WB': 'BN', // Brunei
  'WI': 'ID', // Indonesia
  'WM': 'MY', // Malaysia
  'WP': 'TL', // Timor-Leste
  'WQ': 'ID', // Indonesia
  'WR': 'ID', // Indonesia
  'WS': 'SG', // Singapore

  // Y - Australia
  'Y': 'AU', // Australia

  // Z - China, North Korea and Mongolia
  'Z': 'CN', // China
  'ZK': 'KP', // North Korea
  'ZM': 'MN', // Mongolia
};

// Convert ICAO airport code to flag emoji
export function getCountryFlag(icaoCode: string | undefined): string {
  if (!icaoCode || icaoCode.length < 2) return '';

  try {
      // Get the ICAO prefix (first two letters)
      const prefix = icaoCode.substring(0, 2).toUpperCase();
      
      // First try to match with 2-letter prefix
      let countryCode = icaoToCountry[prefix];
      
      // If no match found, try with 1-letter prefix
      if (!countryCode) {
          const singlePrefix = prefix.substring(0, 1);
          countryCode = icaoToCountry[singlePrefix];
      }

      if (!countryCode || !/^[A-Z]{2}$/.test(countryCode)) return ''; // guard

      // Convert country code to flag emoji
      const codePoints = [...countryCode].map(c => 0x1F1E6 + c.charCodeAt(0) - 65);
      return String.fromCodePoint(...codePoints);
  } catch (e) {
      console.error(`Error getting country flag for ICAO code ${icaoCode}:`, e);
      return '';
  }
} 