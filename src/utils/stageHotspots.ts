export interface InteractiveHotspot {
  id: string;
  label: string;
  subLabel: string;
  portalIndex: number;
  left: number;
  top: number;
  width: number;
  height: number;
  zIndex?: number;
  dmg?: number;
  rof?: number;
}

export const FREE_FIRE_GUN_HOTSPOTS: InteractiveHotspot[] = [
  // Row 0 (4 Evo Guns)
  { id: 'ff-0', label: 'M1014 Scorpio Shatter', subLabel: 'LV.7 EVO', portalIndex: 0, left: 1.5, top: 1.8, width: 22.8, height: 18.2, dmg: 96, rof: 84 },
  { id: 'ff-1', label: 'AK47 Blue Flame Draco', subLabel: 'LV.7 EVO', portalIndex: 1, left: 26.2, top: 1.8, width: 23.0, height: 18.2, dmg: 94, rof: 88 },
  { id: 'ff-2', label: 'SCAR Megalodon Alpha', subLabel: 'LV.7 EVO', portalIndex: 2, left: 51.0, top: 1.8, width: 23.0, height: 18.2, dmg: 91, rof: 89 },
  { id: 'ff-3', label: 'MP40 Chromasonic', subLabel: 'LV.7 EVO', portalIndex: 3, left: 75.8, top: 1.8, width: 22.8, height: 18.2, dmg: 87, rof: 96 },

  // Row 1 (4 Evo Guns)
  { id: 'ff-4', label: 'MP40 Predatory Cobra', subLabel: 'LV.7 EVO', portalIndex: 4, left: 1.5, top: 21.0, width: 22.8, height: 18.2, dmg: 88, rof: 97 },
  { id: 'ff-5', label: 'FAMAS Demonic Grin', subLabel: 'LV.7 EVO', portalIndex: 5, left: 26.2, top: 21.0, width: 23.0, height: 18.2, dmg: 90, rof: 92 },
  { id: 'ff-6', label: 'M1887 Sterling Conqueror', subLabel: 'LV.7 EVO', portalIndex: 6, left: 51.0, top: 21.0, width: 23.0, height: 18.2, dmg: 98, rof: 80 },
  { id: 'ff-7', label: 'UMP Booyah Day 2021', subLabel: 'LV.7 EVO', portalIndex: 7, left: 75.8, top: 21.0, width: 22.8, height: 18.2, dmg: 85, rof: 94 },

  // Row 2 (4 Evo Guns)
  { id: 'ff-8', label: 'MP5 Platinum Divinity', subLabel: 'LV.7 EVO', portalIndex: 8, left: 1.5, top: 40.2, width: 22.8, height: 18.5, dmg: 86, rof: 95 },
  { id: 'ff-9', label: 'M1887 Paradox Evo', subLabel: 'LV.8 MAX', portalIndex: 9, left: 26.2, top: 40.2, width: 23.0, height: 18.5, dmg: 99, rof: 83 },
  { id: 'ff-10', label: 'XM8 Destiny Guardian', subLabel: 'LV.7 EVO', portalIndex: 10, left: 51.0, top: 40.2, width: 23.0, height: 18.5, dmg: 91, rof: 90 },
  { id: 'ff-11', label: 'Groza Bang! Popblaster', subLabel: 'LV.7 EVO', portalIndex: 11, left: 75.8, top: 40.2, width: 22.8, height: 18.5, dmg: 93, rof: 89 },

  // Row 3 (4 Bonus Evo Guns)
  { id: 'ff-12', label: 'M1887 Crimson Fury', subLabel: 'LV.8 MAX', portalIndex: 0, left: 1.5, top: 59.6, width: 22.8, height: 18.5, dmg: 97, rof: 82 },
  { id: 'ff-13', label: 'M1014 Green Flame Draco', subLabel: 'LV.7 EVO', portalIndex: 1, left: 26.2, top: 59.6, width: 23.0, height: 18.5, dmg: 96, rof: 79 },
  { id: 'ff-14', label: 'Woodpecker Majestic', subLabel: 'LV.7 EVO', portalIndex: 2, left: 51.0, top: 59.6, width: 23.0, height: 18.5, dmg: 95, rof: 78 },
  { id: 'ff-15', label: 'Drachen Fist Evo', subLabel: 'LV.5 EVO', portalIndex: 3, left: 75.8, top: 59.6, width: 22.8, height: 18.5, dmg: 92, rof: 90 },

  // Row 4 (4 Bonus Armory Slots)
  { id: 'ff-16', label: 'Thompson Cindered Core', subLabel: 'MYTHIC', portalIndex: 4, left: 1.5, top: 79.0, width: 22.8, height: 19.0, dmg: 88, rof: 93 },
  { id: 'ff-17', label: 'M4A1 Frostbite', subLabel: 'MYTHIC', portalIndex: 5, left: 26.2, top: 79.0, width: 23.0, height: 19.0, dmg: 90, rof: 86 },
  { id: 'ff-18', label: 'Carrot Grenade Skin', subLabel: 'SPECIAL', portalIndex: 6, left: 51.0, top: 79.0, width: 23.0, height: 19.0, dmg: 99, rof: 70 },
  { id: 'ff-19', label: 'AWM Azure Dragon', subLabel: 'SNIPER', portalIndex: 7, left: 75.8, top: 79.0, width: 22.8, height: 19.0, dmg: 100, rof: 68 },
];

export const NARUTO_CHARACTER_HOTSPOTS: InteractiveHotspot[] = [
  { id: 'naruto-uzumaki', label: 'Naruto Uzumaki', subLabel: 'SEVENTH HOKAGE', portalIndex: 0, left: 54, top: 29, width: 23, height: 68, zIndex: 10 },
  { id: 'naruto-sasuke', label: 'Sasuke Uchiha', subLabel: 'RINNEGAN · UCHIHA', portalIndex: 1, left: 77, top: 3, width: 21, height: 78, zIndex: 10 },
  { id: 'naruto-kakashi', label: 'Kakashi Hatake', subLabel: 'SIXTH HOKAGE', portalIndex: 2, left: 37, top: 46, width: 19, height: 51, zIndex: 20 },
  { id: 'naruto-itachi', label: 'Itachi Uchiha', subLabel: 'MANGEKYO · AKATSUKI', portalIndex: 3, left: 0, top: 33, width: 10, height: 64, zIndex: 20 },
  { id: 'naruto-gaara', label: 'Gaara', subLabel: 'FIFTH KAZEKAGE', portalIndex: 4, left: 55, top: 2, width: 18, height: 31, zIndex: 20 },
  { id: 'naruto-minato', label: 'Minato Namikaze', subLabel: 'FOURTH HOKAGE', portalIndex: 5, left: 28, top: 23, width: 12, height: 36, zIndex: 20 },
  { id: 'naruto-sakura', label: 'Sakura Haruno', subLabel: 'TEAM 7 MEDIC', portalIndex: 6, left: 13, top: 20, width: 8, height: 21, zIndex: 20 },
  { id: 'naruto-hinata', label: 'Hinata Hyuga', subLabel: 'BYAKUGAN PRINCESS', portalIndex: 7, left: 21, top: 19, width: 8, height: 27, zIndex: 20 },
  { id: 'naruto-shikamaru', label: 'Shikamaru Nara', subLabel: 'SHADOW STRATEGIST', portalIndex: 8, left: 31, top: 3, width: 9, height: 23, zIndex: 30 },
  { id: 'naruto-iruka', label: 'Iruka Umino', subLabel: 'ACADEMY SENSEI', portalIndex: 9, left: 21, top: 1, width: 9, height: 18, zIndex: 30 },
  { id: 'naruto-sasori', label: 'Sasori', subLabel: 'AKATSUKI PUPPET', portalIndex: 10, left: 40, top: 8, width: 13, height: 37, zIndex: 20 },
  { id: 'naruto-deidara', label: 'Deidara', subLabel: 'CLAY ARTISAN', portalIndex: 11, left: 10, top: 41, width: 14, height: 47, zIndex: 20 },
];

export const MARVEL_CHARACTER_HOTSPOTS: InteractiveHotspot[] = [
  { id: 'marvel-doom', label: 'Doctor Doom', subLabel: 'LATVERIA SOVEREIGN', portalIndex: 0, left: 28, top: 15, width: 44, height: 27, zIndex: 10 },
  { id: 'marvel-reed', label: 'Mister Fantastic', subLabel: 'EARTH-828 INVENTOR', portalIndex: 1, left: 14, top: 10, width: 13, height: 11, zIndex: 20 },
  { id: 'marvel-sam', label: 'Captain America', subLabel: 'AVENGERS LEADER', portalIndex: 2, left: 6, top: 18, width: 12, height: 10, zIndex: 20 },
  { id: 'marvel-sue', label: 'Invisible Woman', subLabel: 'PSIONIC SHIELD', portalIndex: 3, left: 5, top: 29, width: 15, height: 10, zIndex: 20 },
  { id: 'marvel-steve', label: 'Steve Rogers', subLabel: 'FIRST AVENGER', portalIndex: 4, left: 6, top: 39, width: 17, height: 14, zIndex: 20 },
  { id: 'marvel-thor', label: 'Thor Odinson', subLabel: 'GOD OF THUNDER', portalIndex: 5, left: 4, top: 54, width: 20, height: 22, zIndex: 20 },
  { id: 'marvel-strange', label: 'Doctor Strange', subLabel: 'MASTER OF MYSTIC', portalIndex: 6, left: 52, top: 42, width: 16, height: 13, zIndex: 20 },
  { id: 'marvel-yelena', label: 'Yelena Belova', subLabel: 'THUNDERBOLTS LEAD', portalIndex: 7, left: 40, top: 49, width: 15, height: 13, zIndex: 20 },
  { id: 'marvel-bucky', label: 'Bucky Barnes', subLabel: 'WINTER SOLDIER', portalIndex: 8, left: 38, top: 62, width: 15, height: 14, zIndex: 20 },
  { id: 'marvel-magneto', label: 'Magneto', subLabel: 'OMEGA MUTANT', portalIndex: 9, left: 76, top: 17, width: 19, height: 14, zIndex: 20 },
  { id: 'marvel-cyclops', label: 'Cyclops', subLabel: 'X-MEN COMMANDER', portalIndex: 10, left: 75, top: 32, width: 18, height: 13, zIndex: 20 },
  { id: 'marvel-xavier', label: 'Professor X', subLabel: 'TELEPATHIC NEXUS', portalIndex: 11, left: 70, top: 53, width: 17, height: 15, zIndex: 20 },
];

export const GTA_VI_CHARACTER_HOTSPOTS: InteractiveHotspot[] = [
  { id: 'gta-lucia', label: 'Lucia Caminos', subLabel: 'LEONIDA PROTAGONIST', portalIndex: 0, left: 11, top: 2, width: 32, height: 34, zIndex: 20 },
  { id: 'gta-jason', label: 'Jason Duval', subLabel: 'VICE DUO · CO-LEAD', portalIndex: 1, left: 59, top: 1, width: 38, height: 35, zIndex: 20 },
  { id: 'gta-boobie', label: 'Boobie Ike', subLabel: 'VICE MUSIC MOGUL', portalIndex: 2, left: 38, top: 7, width: 26, height: 22, zIndex: 20 },
  { id: 'gta-brian', label: 'Brian Heder', subLabel: 'KEYS SMUGGLER', portalIndex: 3, left: 33, top: 27, width: 34, height: 22, zIndex: 25 },
  { id: 'gta-raul', label: 'Raul Bautista', subLabel: 'MASTERMIND · FIXER', portalIndex: 4, left: 34, top: 44, width: 34, height: 50, zIndex: 30 },
  { id: 'gta-baeluxe', label: 'Bae-Luxe', subLabel: 'VICE CLUB ICON', portalIndex: 5, left: 10, top: 38, width: 33, height: 26, zIndex: 22 },
  { id: 'gta-roxy', label: 'Roxy', subLabel: 'REAL DIMEZ · VICE', portalIndex: 6, left: 62, top: 37, width: 35, height: 29, zIndex: 22 },
  { id: 'gta-drequan', label: "Dre'Quan Priest", subLabel: 'ONLY RAW RECORDS', portalIndex: 7, left: 4, top: 61, width: 32, height: 38, zIndex: 24 },
  { id: 'gta-cal', label: 'Cal Hampton', subLabel: 'GRASSRIVERS CAPTAIN', portalIndex: 8, left: 62, top: 66, width: 35, height: 21, zIndex: 24 },
  { id: 'gta-chopper', label: 'Vice Air Chopper', subLabel: 'OCEAN SKY PATROL', portalIndex: 9, left: 2, top: 31, width: 17, height: 10, zIndex: 18 },
  { id: 'gta-skyline', label: 'Ocean Drive Skyline', subLabel: 'NEON WATERFRONT', portalIndex: 10, left: 1, top: 42, width: 13, height: 19, zIndex: 18 },
  { id: 'gta-boat', label: 'Leonida Keys Boat', subLabel: 'PORT VICE CHARTER', portalIndex: 11, left: 65, top: 86, width: 34, height: 13, zIndex: 25 },
];

