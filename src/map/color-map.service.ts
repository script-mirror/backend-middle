import { CreateMapDto } from './dto/create-map.dto';

interface ColorMapping {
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
    // identificador unico para cada modelo, considerando mapa, rodada, grupo e vies
    modelUnique: string,
  ): string {
    modelUnique = modelUnique.toLowerCase();
    return this.textToColor(modelUnique) || '#6666FF';
  }

  private static hslToHex(h: number, s: number, l: number) {
    s /= 100;
    l /= 100;

    const c = (1 - Math.abs(2 * l - 1)) * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = l - c / 2;

    let r, g, b;

    if (h >= 0 && h < 60) {
      [r, g, b] = [c, x, 0];
    } else if (h >= 60 && h < 120) {
      [r, g, b] = [x, c, 0];
    } else if (h >= 120 && h < 180) {
      [r, g, b] = [0, c, x];
    } else if (h >= 180 && h < 240) {
      [r, g, b] = [0, x, c];
    } else if (h >= 240 && h < 300) {
      [r, g, b] = [x, 0, c];
    } else if (h >= 300 && h < 360) {
      [r, g, b] = [c, 0, x];
    } else {
      [r, g, b] = [0, 0, 0];
    }
    // Converter RGB para Hexadecimal
    r = Math.round((r + m) * 255)
      .toString(16)
      .padStart(2, '0');
    g = Math.round((g + m) * 255)
      .toString(16)
      .padStart(2, '0');
    b = Math.round((b + m) * 255)
      .toString(16)
      .padStart(2, '0');
    return `#${r}${g}${b}`.toUpperCase();
  }

  private static textToColor(text: string) {
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = text.charCodeAt(i) + ((hash << 5) - hash);
    }

    const hue = Math.abs(hash) % 360;
    return this.hslToHex(hue, 80, 60);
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
