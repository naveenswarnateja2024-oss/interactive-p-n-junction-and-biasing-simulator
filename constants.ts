
export const PHYSICAL_CONSTANTS = {
  k: 1.38e-23, // Boltzmann constant
  q: 1.6e-19,  // Electron charge
  T_room: 300,  // Room temperature
};

export const DIODE_PARAMS = {
  Silicon: {
    cutIn: 0.7,
    I0: 1e-12, // Saturation current approx
    Vb: 0.7,   // Built-in potential
    color: '#3b82f6',
  },
  Germanium: {
    cutIn: 0.3,
    I0: 1e-7,
    Vb: 0.3,
    color: '#10b981',
  }
};
