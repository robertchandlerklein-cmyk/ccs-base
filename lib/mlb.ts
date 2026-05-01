export type MlbTeam = {
  id: number;
  name: string;
  abbrev: string;
  short: string;
  division: string;
  league: "AL" | "NL";
};

export const MLB_TEAMS: Record<number, MlbTeam> = {
  108: { id: 108, name: "Los Angeles Angels",    abbrev: "laa", short: "Angels",    division: "AL West",    league: "AL" },
  109: { id: 109, name: "Arizona Diamondbacks",  abbrev: "ari", short: "D-backs",   division: "NL West",    league: "NL" },
  110: { id: 110, name: "Baltimore Orioles",     abbrev: "bal", short: "Orioles",   division: "AL East",    league: "AL" },
  111: { id: 111, name: "Boston Red Sox",        abbrev: "bos", short: "Red Sox",   division: "AL East",    league: "AL" },
  112: { id: 112, name: "Chicago Cubs",          abbrev: "chc", short: "Cubs",      division: "NL Central", league: "NL" },
  113: { id: 113, name: "Cincinnati Reds",       abbrev: "cin", short: "Reds",      division: "NL Central", league: "NL" },
  114: { id: 114, name: "Cleveland Guardians",   abbrev: "cle", short: "Guardians", division: "AL Central", league: "AL" },
  115: { id: 115, name: "Colorado Rockies",      abbrev: "col", short: "Rockies",   division: "NL West",    league: "NL" },
  116: { id: 116, name: "Detroit Tigers",        abbrev: "det", short: "Tigers",    division: "AL Central", league: "AL" },
  117: { id: 117, name: "Houston Astros",        abbrev: "hou", short: "Astros",    division: "AL West",    league: "AL" },
  118: { id: 118, name: "Kansas City Royals",    abbrev: "kc",  short: "Royals",    division: "AL Central", league: "AL" },
  119: { id: 119, name: "Los Angeles Dodgers",   abbrev: "lad", short: "Dodgers",   division: "NL West",    league: "NL" },
  120: { id: 120, name: "Washington Nationals",  abbrev: "wsh", short: "Nationals", division: "NL East",    league: "NL" },
  121: { id: 121, name: "New York Mets",         abbrev: "nym", short: "Mets",      division: "NL East",    league: "NL" },
  133: { id: 133, name: "Oakland Athletics",     abbrev: "oak", short: "Athletics", division: "AL West",    league: "AL" },
  134: { id: 134, name: "Pittsburgh Pirates",    abbrev: "pit", short: "Pirates",   division: "NL Central", league: "NL" },
  135: { id: 135, name: "San Diego Padres",      abbrev: "sd",  short: "Padres",    division: "NL West",    league: "NL" },
  136: { id: 136, name: "Seattle Mariners",      abbrev: "sea", short: "Mariners",  division: "AL West",    league: "AL" },
  137: { id: 137, name: "San Francisco Giants",  abbrev: "sf",  short: "Giants",    division: "NL West",    league: "NL" },
  138: { id: 138, name: "St. Louis Cardinals",   abbrev: "stl", short: "Cardinals", division: "NL Central", league: "NL" },
  139: { id: 139, name: "Tampa Bay Rays",        abbrev: "tb",  short: "Rays",      division: "AL East",    league: "AL" },
  140: { id: 140, name: "Texas Rangers",         abbrev: "tex", short: "Rangers",   division: "AL West",    league: "AL" },
  141: { id: 141, name: "Toronto Blue Jays",     abbrev: "tor", short: "Blue Jays", division: "AL East",    league: "AL" },
  142: { id: 142, name: "Minnesota Twins",       abbrev: "min", short: "Twins",     division: "AL Central", league: "AL" },
  143: { id: 143, name: "Philadelphia Phillies", abbrev: "phi", short: "Phillies",  division: "NL East",    league: "NL" },
  144: { id: 144, name: "Atlanta Braves",        abbrev: "atl", short: "Braves",    division: "NL East",    league: "NL" },
  145: { id: 145, name: "Chicago White Sox",     abbrev: "cws", short: "White Sox", division: "AL Central", league: "AL" },
  146: { id: 146, name: "Miami Marlins",         abbrev: "mia", short: "Marlins",   division: "NL East",    league: "NL" },
  147: { id: 147, name: "New York Yankees",      abbrev: "nyy", short: "Yankees",   division: "AL East",    league: "AL" },
  158: { id: 158, name: "Milwaukee Brewers",     abbrev: "mil", short: "Brewers",   division: "NL Central", league: "NL" },
};

export function teamLogo(abbrev: string, size = 100) {
  return `https://a.espncdn.com/i/teamlogos/mlb/${size}/${abbrev}.png`;
}

export function teamById(id: number): MlbTeam | undefined {
  return MLB_TEAMS[id];
}

export const DIVISIONS = [
  "AL East", "AL Central", "AL West",
  "NL East", "NL Central", "NL West",
] as const;
