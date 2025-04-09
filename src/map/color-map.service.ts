import { CreateMapDto } from './dto/create-map.dto';

interface ColorMapping {
  [key: string]: string;
  [key: string]: string;
}

export type PriorityType = 'psat' | 'pdb' | 'preliminar';

export class ColorMappingService {
  private static readonly colorMap: ColorMapping = {
    RV: '#6a5acd',
    ACOMPH: '#06bbc7',
    PCONJUNTO: '#0000ff',
    GEFS: '#2e8b57',
    GFS: '#daa520',
    PZERADA: '#f20909',
    'EC-ENSREMVIES': '#00ae00',
    ETA: '#ff00ff',
    ETA40: '#d500ff',
    'PCONJUNTO-EXT': '#81d600',
    GEFSREMVIES: '#e06b0b',
    PMEDIA: '#343837',
    PCONJUNTO2: '#5d21d0',
    'CHUVA-GPM': '#4287f5',
    ECMWF: '#009900',
    'ECMWF-AIFS': '#00bb00',
    'ECMWF-ENS': '#00ae00',
    'ECMWF-EST': '#00cc00',
    'GEFS-EST': '#3da16b',
  };

  public static getColor(
    modelo: string,
    priority?: CreateMapDto['priority'],
  ): string {
    const baseColor = this.colorMap[modelo] || '#ffffff';

    if (!priority) {
      return baseColor;
    }

    return this.adjustColorLightness(baseColor, priority);
  }

  private static adjustColorLightness(
    hexColor: string,
    priority: CreateMapDto['priority'],
  ): string {
    // Convert hex to RGB
    const r = parseInt(hexColor.substring(1, 3), 16);
    const g = parseInt(hexColor.substring(3, 5), 16);
    const b = parseInt(hexColor.substring(5, 7), 16);

    let lightnessAdjustment = 0;

    switch (priority) {
      case 'psat':
        lightnessAdjustment = 0; // Original color (no adjustment)
        break;
      case 'pdb':
        lightnessAdjustment = 0.2; // 20% lighter
        break;
      case 'preliminar':
        lightnessAdjustment = 0.4; // 40% lighter
        break;
    }

    const adjustColor = (colorValue: number): number => {
      return Math.min(
        255,
        Math.round(colorValue + (255 - colorValue) * lightnessAdjustment),
      );
    };

    const newR = adjustColor(r);
    const newG = adjustColor(g);
    const newB = adjustColor(b);

    return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`;
  }
}
