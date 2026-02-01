
export type SemiconductorMaterial = 'Silicon' | 'Germanium';

export interface SimulationState {
  voltage: number;
  material: SemiconductorMaterial;
  temperature: number; // in Kelvin
}

export interface DataPoint {
  voltage: number;
  current: number;
}
