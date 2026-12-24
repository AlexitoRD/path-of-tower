import type { MapDefinition, ThemeId } from '../../types';

export const MAP_WIDTH = 640;
export const MAP_HEIGHT = 480;
export const ROAD_WIDTH = 40;

type Pts = Array<[number, number]>;

const themeOf = (number: number): ThemeId =>
  number <= 3 ? 'grassland' : number <= 6 ? 'autumn' : number <= 8 ? 'desert' : 'snow';

const map = (number: number, name: string, length: number, pts: Pts): MapDefinition => ({
  number,
  name,
  theme: themeOf(number),
  width: MAP_WIDTH,
  height: MAP_HEIGHT,
  roadWidth: ROAD_WIDTH,
  length,
  centerline: pts.map(([x, y]) => ({ x, y })),
});

/** Ordered from the longest road to the shortest. */
export const MAPS: MapDefinition[] = [
  map(1, 'Long Serpent', 1897, [[0, 60], [280, 50], [540, 60], [590, 115], [540, 170], [320, 165], [100, 175], [50, 235], [100, 295], [320, 290], [500, 300], [560, 360], [640, 400]]),
  map(2, 'Switchback', 1784, [[0, 70], [250, 60], [500, 75], [560, 150], [500, 225], [300, 225], [130, 240], [80, 315], [140, 395], [350, 405], [640, 390]]),
  map(3, 'Fish Hook', 1771, [[0, 230], [180, 235], [330, 210], [400, 125], [480, 75], [555, 130], [570, 235], [500, 315], [340, 320], [200, 320], [140, 375], [200, 430], [400, 425], [640, 420]]),
  map(4, 'Castle Teeth', 1580, [[0, 390], [60, 360], [90, 240], [115, 120], [170, 70], [225, 120], [245, 240], [265, 360], [320, 410], [375, 360], [395, 240], [415, 120], [470, 70], [525, 120], [550, 240], [580, 350], [640, 390]]),
  map(5, 'Inner Bend', 1493, [[0, 300], [70, 260], [100, 150], [180, 75], [340, 60], [500, 75], [555, 140], [500, 205], [350, 215], [260, 275], [330, 335], [450, 340], [540, 385], [640, 400]]),
  map(6, 'Tall Waves', 1321, [[0, 90], [90, 100], [140, 240], [190, 385], [260, 410], [310, 330], [330, 200], [370, 85], [440, 70], [490, 160], [520, 300], [570, 380], [640, 390]]),
  map(7, 'The Hill', 954, [[0, 380], [120, 360], [190, 230], [260, 110], [340, 85], [420, 120], [480, 240], [540, 350], [640, 380]]),
  map(8, 'Staircase', 758, [[0, 80], [110, 90], [170, 160], [280, 190], [340, 265], [450, 295], [510, 365], [640, 390]]),
  map(9, 'River Bend', 705, [[0, 150], [180, 140], [310, 230], [450, 330], [640, 320]]),
  map(10, 'Straight Road', 640, [[0, 240], [640, 240]]),
];

export const DEFAULT_MAP = MAPS[0];
