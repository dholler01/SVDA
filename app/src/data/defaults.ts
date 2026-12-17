import type { Food, Routine, RoutineDay } from '../lib/types'

const ex = (exId: string, sets: number, repMin: number, repMax: number, rest = 90) => ({ exId, sets, repMin, repMax, rest })

// Rutina inicial: 3 días de cuerpo completo (con máquinas y mancuernas de un gym normal) + caminatas. 100% editable.
export const DEFAULT_DAYS: RoutineDay[] = [
  { id: 'd1', name: 'Cuerpo completo A', weekday: 0, kind: 'gym', exercises: [
    ex('Goblet_Squat', 3, 8, 12), ex('Dumbbell_Bench_Press', 3, 8, 12), ex('One-Arm_Dumbbell_Row', 3, 8, 12),
    ex('Seated_Dumbbell_Press', 2, 8, 12), ex('Plank', 2, 20, 40, 60) ] },
  { id: 'w1', name: 'Caminata', weekday: 1, kind: 'walk', exercises: [], walkMin: 30 },
  { id: 'd2', name: 'Cuerpo completo B', weekday: 2, kind: 'gym', exercises: [
    ex('Leg_Press', 3, 10, 15), ex('Wide-Grip_Lat_Pulldown', 3, 8, 12), ex('Butt_Lift_Bridge', 3, 12, 15, 60),
    ex('Leverage_Chest_Press', 2, 8, 12), ex('Dumbbell_Bicep_Curl', 2, 10, 12, 60), ex('Triceps_Pushdown', 2, 10, 12, 60) ] },
  { id: 'w2', name: 'Caminata', weekday: 3, kind: 'walk', exercises: [], walkMin: 30 },
  { id: 'd3', name: 'Cuerpo completo C', weekday: 4, kind: 'gym', exercises: [
    ex('Stiff-Legged_Dumbbell_Deadlift', 3, 8, 12), ex('Seated_Cable_Rows', 3, 8, 12), ex('Dumbbell_Lunges', 2, 8, 10),
    ex('Incline_Push-Up', 2, 8, 15, 60), ex('Side_Lateral_Raise', 2, 12, 15, 60), ex('Dead_Bug', 2, 8, 12, 60) ] },
  { id: 'w3', name: 'Caminata larga', weekday: 5, kind: 'walk', exercises: [], walkMin: 40 },
  { id: 'r1', name: 'Descanso', weekday: 6, kind: 'rest', exercises: [] },
]
export const defaultRoutine = (): Routine => ({ id: 'main', updatedAt: Date.now(), days: DEFAULT_DAYS })

// Valores APROXIMADOS por porción típica. Editables. No son datos médicos.
const f = (id: string, name: string, protein: number, unit: string, kcal?: number): Food =>
  ({ id: 'seed-' + id, name, protein, unit, kcal, favorite: 0, source: 'seed', approx: true, updatedAt: 0 })

export const SEED_FOODS: Food[] = [
  f('huevo', 'Huevo', 6, '1 unidad', 75),
  f('pollo', 'Pollo (pechuga cocida)', 31, '100 g', 165),
  f('carne', 'Carne de res cocida', 26, '100 g', 215),
  f('pescado', 'Pescado (surubí/pacú) cocido', 22, '100 g', 130),
  f('atun', 'Atún en lata (escurrido)', 25, '1 lata', 120),
  f('charque', 'Charque', 40, '100 g', 250),
  f('queso-criollo', 'Queso criollo', 8, '50 g', 150),
  f('yogur', 'Yogur natural', 7, '1 vaso', 110),
  f('leche', 'Leche', 8, '1 vaso', 120),
  f('frijoles', 'Frijoles cocidos', 15, '1 taza', 230),
  f('lentejas', 'Lentejas cocidas', 18, '1 taza', 230),
  f('quinua', 'Quinua cocida', 8, '1 taza', 220),
  f('mani', 'Maní', 7, '1 puñado (30 g)', 170),
  f('soya', 'Soya texturizada hidratada', 16, '1 taza', 120),
  f('majadito', 'Majadito de charque', 25, '1 plato', 650),
  f('salteña', 'Salteña', 10, '1 unidad', 350),
  f('silpancho', 'Silpancho', 38, '1 plato', 900),
  f('pique', 'Pique macho', 40, '1 plato', 950),
  f('sopa-mani', 'Sopa de maní', 15, '1 plato', 450),
  f('fricase', 'Fricasé', 30, '1 plato', 600),
  f('charquekan', 'Charquekan', 35, '1 plato', 850),
  f('sajta', 'Sajta de pollo', 30, '1 plato', 600),
  f('arroz-queso', 'Arroz con queso', 10, '1 plato', 450),
  f('cunape', 'Cuñapé', 4, '1 unidad', 130),
  f('licuado', 'Licuado de leche con fruta', 9, '1 vaso', 200),
]

export interface Idea { titulo: string; proteina: string; tiempo: string; ingredientes: string[]; pasos: string }
export const IDEAS: Idea[] = [
  { titulo: 'Huevos revueltos con queso criollo', proteina: '~20 g', tiempo: '8 min', ingredientes: ['3 huevos', 'queso criollo', 'tomate y cebolla'], pasos: 'Salteá tomate y cebolla, sumá los huevos y el queso en cubitos. Con pan o tostada.' },
  { titulo: 'Yogur natural con maní y plátano', proteina: '~15 g', tiempo: '3 min', ingredientes: ['1 vaso de yogur natural', '1 puñado de maní', '1 plátano'], pasos: 'Mezclá todo en un bowl. Ideal de merienda.' },
  { titulo: 'Pollo a la plancha con arroz y ensalada', proteina: '~35 g', tiempo: '20 min', ingredientes: ['pechuga de pollo', 'arroz', 'tomate, lechuga, limón'], pasos: 'Condimentá el pollo con ajo, sal y limón. Plancha 6-7 min por lado. Servilo con arroz y ensalada.' },
  { titulo: 'Tortilla de charque', proteina: '~28 g', tiempo: '15 min', ingredientes: ['charque desmenuzado y remojado', '3 huevos', 'cebolla y tomate'], pasos: 'Remojá el charque, desmenuzalo y salteá con cebolla y tomate. Sumá los huevos batidos y cuajá.' },
  { titulo: 'Surubí o pacú al horno con yuca', proteina: '~30 g', tiempo: '30 min', ingredientes: ['filete de surubí o pacú', 'yuca hervida', 'limón, ajo'], pasos: 'Marinalo con limón y ajo, horno fuerte 15-20 min. Acompañá con yuca hervida (no frita).' },
  { titulo: 'Lentejas o frijoles con huevo', proteina: '~25 g', tiempo: '20 min', ingredientes: ['1 taza de lentejas/frijoles cocidos', '1 huevo', 'cebolla, ají'], pasos: 'Calentá las legumbres con cebolla y ají, coroná con un huevo cocido o frito en poco aceite.' },
  { titulo: 'Sopa de maní liviana', proteina: '~15 g', tiempo: '40 min', ingredientes: ['maní molido', 'pollo o carne', 'verduras', 'un poco de fideo'], pasos: 'Hervir carne con verduras, sumar el maní molido disuelto y cocinar hasta espesar suave.' },
  { titulo: 'Tostada con atún y tomate', proteina: '~25 g', tiempo: '5 min', ingredientes: ['1 lata de atún', 'pan', 'tomate, limón'], pasos: 'Escurrí el atún, mezclá con limón y tomate picado. Sobre pan tostado.' },
  { titulo: 'Licuado de leche, plátano y avena', proteina: '~14 g', tiempo: '3 min', ingredientes: ['1 vaso de leche', '1 plátano', '2 cucharadas de avena'], pasos: 'Licuá todo. Podés sumar una cucharada de maní molido.' },
  { titulo: 'Quinua con verduras y queso', proteina: '~18 g', tiempo: '25 min', ingredientes: ['quinua', 'zanahoria, locoto suave, cebolla', 'queso criollo'], pasos: 'Cociná la quinua, mezclá con verduras salteadas y queso en cubos.' },
  { titulo: 'Majadito liviano con huevo', proteina: '~28 g', tiempo: '25 min', ingredientes: ['arroz', 'charque', 'huevo', 'plátano al horno'], pasos: 'Arroz con charque desmenuzado, huevo encima y plátano al horno en vez de frito.' },
  { titulo: 'Brochetas de pollo y verduras', proteina: '~32 g', tiempo: '25 min', ingredientes: ['pollo en cubos', 'pimentón, cebolla', 'limón'], pasos: 'Armá las brochetas y cocinalas en sartén o parrilla 10-12 min.' },
]
