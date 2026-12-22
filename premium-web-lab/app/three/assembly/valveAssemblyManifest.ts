import type { AssemblyPartSpec } from './assemblyTypes'

/**
 * Data-driven non-colliding explosion choreography aligned with FreeCAD Series V-08 geometry.
 * Outer flanges, inspection cap and lever clear before inner stem, bonnet, seat seals and ball.
 */
export const VALVE_ASSEMBLY_SPECS: AssemblyPartSpec[] = [
  {
    id: 'Valve_BodyCore',
    label: 'Corpo Principal Fundido',
    materialNote: 'Bronze fundido industrial (roughness 0,35–0,47)',
    role: 'Carcaça estrutural B-Rep com pescoço coaxial superior e câmara passante.',
    explodeOffset: [0, 0, 0],
    stageWindow: [0, 0.1]
  },
  {
    id: 'Valve_CutawayCap',
    label: 'Tampa Frontal de Inspeção',
    materialNote: 'Bronze fundido com face usinada de acoplamento',
    role: 'Meia-carcaça frontal removível para visualização em corte da câmara.',
    explodeOffset: [0, 0, 0.165],
    stageWindow: [0.05, 0.4]
  },
  {
    id: 'Valve_InletFlange',
    label: 'Contra-Flange Entrada (-X)',
    materialNote: 'Aço inox escovado com 4 parafusos sextavados',
    role: 'Conexão flangeada de entrada a montante em aço inox.',
    explodeOffset: [-0.085, 0, 0],
    stageWindow: [0.0, 0.3]
  },
  {
    id: 'Valve_OutletFlange',
    label: 'Contra-Flange Saída (+X)',
    materialNote: 'Aço inox escovado com 4 parafusos sextavados',
    role: 'Conexão flangeada de saída a jusante em aço inox.',
    explodeOffset: [0.085, 0, 0],
    stageWindow: [0.0, 0.3]
  },
  {
    id: 'Valve_SeatSeal',
    label: 'Anéis de Vedação EPDM/PTFE',
    materialNote: 'Elastômero técnico fosco (roughness 0,83–0,93)',
    role: 'Duplo anel de estanqueidade lateral posicionado fora do raio da esfera.',
    explodeOffset: [0, 0, 0.105],
    stageWindow: [0.42, 0.78]
  },
  {
    id: 'Valve_ControlBall',
    label: 'Esfera de Controle Usinada',
    materialNote: 'Aço inox polido controlado (roughness 0,14–0,22)',
    role: 'Obturador esférico rotativo (0° aberta -> 90° fechada).',
    explodeOffset: [0, 0, 0.048],
    stageWindow: [0.62, 1.0],
    actuationAxis: 'y',
    actuationMaxRad: Math.PI / 2
  },
  {
    id: 'Valve_BonnetGland',
    label: 'Castelo & Porca Sextavada',
    materialNote: 'Latão usinado CNC com colar e prensa-gaxeta',
    role: 'Guia superior de vedação coaxial à haste.',
    explodeOffset: [0, 0.068, 0],
    stageWindow: [0.35, 0.72]
  },
  {
    id: 'Valve_ControlStem',
    label: 'Haste de Acionamento Inox',
    materialNote: 'Aço inox polido com rasgo de acoplamento',
    role: 'Transmite torque da alavanca para a esfera sem folga radial.',
    explodeOffset: [0, 0.145, 0],
    stageWindow: [0.18, 0.58],
    actuationAxis: 'y',
    actuationMaxRad: Math.PI / 2
  },
  {
    id: 'Valve_ActuatorWheel',
    label: 'Alavanca de Comando',
    materialNote: 'Elastômero vermelho industrial fosco + cubo metálico',
    role: 'Alavanca manual de 1/4 de volta (0° a 90°).',
    explodeOffset: [0, 0.195, 0],
    stageWindow: [0.0, 0.35],
    actuationAxis: 'y',
    actuationMaxRad: Math.PI / 2
  }
]
