interface ColorMapping {
    [key: string]: string;
}

export class ColorMappingService {
    private static readonly colorMap: ColorMapping = {
        'RV': '#6a5acd',
        'ACOMPH': '#06bbc7',
        'PCONJUNTO': '#0000ff',
        'GEFS': '#2e8b57',
        'GFS': '#daa520',
        'PZERADA': '#f20909',
        'EC-ENSREMVIES': '#00ae00',
        'ETA': '#ff00ff',
        'ETA40REMVIES': '#d500ff',
        'PCONJUNTO-EXT': '#81d600',
        'GEFSREMVIES': '#e06b0b',
        'PMEDIA': '#343837',
        'PCONJUNTO2': '#5d21d0',
        'MLT': '#0e0000',
        'MERGE': '#5e92ce'
    };

    public static getColor(modelo: string): string {
        return this.colorMap[modelo] || '#FF4444';
    }
}
