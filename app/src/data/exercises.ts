// Catálogo curado. Datos base: free-exercise-db (Unlicense / dominio público para el JSON).
// Los textos en español están escritos a mano para este proyecto.
export type Grupo = 'piernas' | 'empuje' | 'tiron' | 'core' | 'brazos' | 'hombros' | 'gluteos' | 'cardio'
export type Tipo = 'peso' | 'cuerpo' | 'tiempo' | 'cardio'

export interface Ejercicio {
  id: string
  nombre: string
  grupo: Grupo
  musculos: string[]
  equipo: string
  tipo: Tipo
  /** cuánto subir de a poco (kg) cuando completás todas las repeticiones */
  salto: number
  pasos: string[]
  errores: string[]
  alternativas: string[]
}

export const IMG_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/'
export const imgUrl = (id: string, n = 0) => `${IMG_BASE}${id}/${n}.jpg`

const E = (
  id: string, nombre: string, grupo: Grupo, equipo: string, musculos: string[], tipo: Tipo, salto: number,
  pasos: string[], errores: string[], alternativas: string[] = [],
): Ejercicio => ({ id, nombre, grupo, equipo, musculos, tipo, salto, pasos, errores, alternativas })

export const EJERCICIOS: Ejercicio[] = [
  E('Goblet_Squat', 'Sentadilla goblet', 'piernas', 'Mancuerna o pesa rusa', ['Cuádriceps', 'Glúteos', 'Core'], 'peso', 2,
    ['Agarrá una mancuerna vertical con las dos manos, pegada al pecho.', 'Parate con los pies un poco más abiertos que los hombros, puntas apenas hacia afuera.', 'Bajá sentándote hacia atrás y abajo, con el pecho arriba, hasta donde llegues cómoda/o.', 'Empujá el piso con todo el pie para subir y estirá las caderas arriba.'],
    ['Que las rodillas se vayan hacia adentro.', 'Despegar los talones del piso.', 'Encorvar la espalda al bajar.'],
    ['Leg_Press', 'Bodyweight_Squat', 'Chair_Squat']),
  E('Leg_Press', 'Prensa de piernas', 'piernas', 'Máquina', ['Cuádriceps', 'Glúteos', 'Isquiotibiales'], 'peso', 5,
    ['Sentate en la máquina con la espalda y la cola bien apoyadas.', 'Poné los pies en la plataforma al ancho de los hombros.', 'Soltá los seguros y bajá controlando hasta que las rodillas formen unos 90 grados.', 'Empujá sin estirar las rodillas del todo (que no queden trabadas) y volvé a bajar.'],
    ['Despegar la cola del asiento al bajar demasiado.', 'Trabar las rodillas arriba.', 'Cargar demasiado peso y rebotar.'],
    ['Goblet_Squat', 'Bodyweight_Squat']),
  E('Bodyweight_Squat', 'Sentadilla con tu peso', 'piernas', 'Sin equipo', ['Cuádriceps', 'Glúteos'], 'cuerpo', 0,
    ['Parate con los pies al ancho de los hombros y los brazos al frente.', 'Bajá llevando la cola hacia atrás, como si te sentaras en una silla.', 'Subí empujando el piso con todo el pie.'],
    ['Rodillas hacia adentro.', 'Talones en el aire.'], ['Chair_Squat', 'Goblet_Squat']),
  E('Chair_Squat', 'Sentadilla a la silla', 'piernas', 'Banco o silla', ['Cuádriceps', 'Glúteos'], 'cuerpo', 0,
    ['Parate frente a un banco, de espaldas a él.', 'Bajá hasta rozar el banco con la cola, sin dejarte caer.', 'Subí empujando el piso con los talones.'],
    ['Dejarse caer de golpe en el banco.', 'Inclinarse demasiado hacia adelante.'], ['Bodyweight_Squat']),
  E('Stiff-Legged_Dumbbell_Deadlift', 'Peso muerto rumano con mancuernas', 'piernas', 'Mancuernas', ['Isquiotibiales', 'Glúteos', 'Zona lumbar'], 'peso', 2,
    ['Parate con una mancuerna en cada mano, apoyadas al frente de los muslos.', 'Con las rodillas apenas flexionadas, llevá la cola hacia atrás y bajá las mancuernas pegadas a las piernas.', 'Bajá hasta sentir el estiramiento atrás del muslo (por debajo de las rodillas, o hasta donde la espalda siga recta).', 'Subí empujando la cadera hacia adelante.'],
    ['Redondear la espalda.', 'Doblar mucho las rodillas (se vuelve sentadilla).', 'Alejar las mancuernas del cuerpo.'],
    ['Seated_Leg_Curl', 'Butt_Lift_Bridge']),
  E('Seated_Leg_Curl', 'Curl femoral sentado', 'piernas', 'Máquina', ['Isquiotibiales'], 'peso', 2.5,
    ['Ajustá el asiento para que la rodilla quede alineada con el eje de la máquina.', 'Apoyá la espalda y poné los tobillos sobre el rodillo.', 'Flexioná las rodillas llevando el rodillo hacia abajo y atrás.', 'Volvé lento, sin soltar el peso de golpe.'],
    ['Usar impulso con el cuerpo.', 'Subir muy rápido.'], ['Lying_Leg_Curls', 'Stiff-Legged_Dumbbell_Deadlift']),
  E('Lying_Leg_Curls', 'Curl femoral acostada/o', 'piernas', 'Máquina', ['Isquiotibiales'], 'peso', 2.5,
    ['Acostate boca abajo en la máquina con el rodillo sobre los tobillos.', 'Flexioná las rodillas llevando los talones hacia la cola.', 'Bajá lento hasta estirar casi del todo.'],
    ['Levantar la cadera del banco.', 'Dejar caer el peso.'], ['Seated_Leg_Curl']),
  E('Leg_Extensions', 'Extensión de cuádriceps', 'piernas', 'Máquina', ['Cuádriceps'], 'peso', 2.5,
    ['Sentate con la espalda apoyada y el rodillo sobre los tobillos.', 'Estirá las rodillas hasta arriba, apretando el muslo un segundo.', 'Bajá lento, sin dejar caer el peso.'],
    ['Patear con impulso.', 'Peso excesivo que te levanta de la cola.'], ['Goblet_Squat', 'Leg_Press']),
  E('Standing_Calf_Raises', 'Elevación de talones (pantorrillas)', 'piernas', 'Máquina o escalón', ['Pantorrillas'], 'peso', 5,
    ['Poné las puntas de los pies en el borde de la plataforma, talones al aire.', 'Subí en puntas lo más alto que puedas.', 'Bajá lento hasta sentir el estiramiento y repetí.'],
    ['Rebotar rápido.', 'Recorrido corto.'], ['Seated_Calf_Raise']),
  E('Seated_Calf_Raise', 'Pantorrillas sentada/o', 'piernas', 'Máquina', ['Pantorrillas'], 'peso', 2.5,
    ['Sentate y apoyá las rodillas bajo el cojín con las puntas en la plataforma.', 'Subí los talones al máximo, pausa corta.', 'Bajá lento.'], ['Rebotar.', 'Recorrido corto.'], ['Standing_Calf_Raises']),
  E('Dumbbell_Lunges', 'Zancadas con mancuernas', 'piernas', 'Mancuernas', ['Cuádriceps', 'Glúteos'], 'peso', 2,
    ['Parate con una mancuerna en cada mano, brazos estirados al costado.', 'Da un paso largo al frente y bajá hasta que las dos rodillas formen unos 90 grados.', 'Empujá con el pie de adelante para volver al inicio.', 'Cambiá de pierna.'],
    ['Paso demasiado corto (la rodilla pasa mucho la punta).', 'Torso muy inclinado.', 'Perder el equilibrio por apurarte.'],
    ['Bodyweight_Walking_Lunge', 'Split_Squat_with_Dumbbells']),
  E('Bodyweight_Walking_Lunge', 'Zancadas caminando (sin peso)', 'piernas', 'Sin equipo', ['Cuádriceps', 'Glúteos'], 'cuerpo', 0,
    ['Da un paso largo al frente y bajá hasta que las dos rodillas queden cerca de 90 grados.', 'Empujá y avanzá con la otra pierna.'], ['Paso corto.', 'Rodilla hacia adentro.'], ['Dumbbell_Lunges']),
  E('Split_Squat_with_Dumbbells', 'Sentadilla búlgara / dividida con mancuernas', 'piernas', 'Mancuernas', ['Cuádriceps', 'Glúteos'], 'peso', 2,
    ['Poné un pie adelante y el otro atrás, apoyado en un banco bajo si querés.', 'Bajá recto hacia abajo hasta que la rodilla de adelante llegue a unos 90 grados.', 'Subí empujando con el pie de adelante. Terminá todas las repeticiones y cambiá de lado.'],
    ['Apoyar todo el peso en la pierna de atrás.', 'Inclinarse mucho hacia adelante.'], ['Dumbbell_Lunges']),
  E('Butt_Lift_Bridge', 'Puente de glúteos', 'gluteos', 'Sin equipo', ['Glúteos', 'Isquiotibiales'], 'cuerpo', 0,
    ['Acostate boca arriba con las rodillas dobladas y los pies apoyados al ancho de las caderas.', 'Subí la cadera apretando los glúteos hasta formar una línea rodillas-cadera-hombros.', 'Pausa de un segundo arriba y bajá controlando.'],
    ['Arquear mucho la zona lumbar arriba.', 'Empujar con la punta de los pies en vez del talón.'], ['Single_Leg_Glute_Bridge']),
  E('Single_Leg_Glute_Bridge', 'Puente de glúteos a una pierna', 'gluteos', 'Sin equipo', ['Glúteos', 'Isquiotibiales'], 'cuerpo', 0,
    ['Acostate boca arriba, una pierna doblada con el pie apoyado y la otra estirada en el aire.', 'Subí la cadera empujando con el talón apoyado.', 'Bajá lento y repetí. Después cambiá de pierna.'], ['Dejar caer la cadera de un lado.', 'Ir muy rápido.'], ['Butt_Lift_Bridge']),
  E('Dumbbell_Bench_Press', 'Press de pecho con mancuernas', 'empuje', 'Mancuernas y banco', ['Pecho', 'Tríceps', 'Hombros'], 'peso', 2,
    ['Acostate en el banco con una mancuerna en cada mano a la altura del pecho.', 'Empujá hacia arriba hasta estirar los brazos, sin chocar las mancuernas.', 'Bajá lento (el doble de lo que tardás en subir) hasta que los codos queden un poco por debajo del banco.'],
    ['Abrir demasiado los codos.', 'Arquear la espalda levantando la cola.', 'Rebotar abajo.'],
    ['Leverage_Chest_Press', 'Incline_Push-Up', 'Machine_Bench_Press']),
  E('Leverage_Chest_Press', 'Press de pecho en máquina', 'empuje', 'Máquina', ['Pecho', 'Tríceps', 'Hombros'], 'peso', 2.5,
    ['Ajustá el asiento para que las manijas queden a la altura del pecho.', 'Empujá hacia adelante hasta casi estirar los brazos.', 'Volvé lento, sin que las pesas se apoyen de golpe.'],
    ['Encoger los hombros hacia las orejas.', 'Despegar la espalda del respaldo.'], ['Dumbbell_Bench_Press', 'Incline_Push-Up']),
  E('Machine_Bench_Press', 'Press de banca en máquina', 'empuje', 'Máquina', ['Pecho', 'Tríceps'], 'peso', 2.5,
    ['Sentate con la espalda apoyada y las manos en las manijas.', 'Empujá hasta casi estirar los brazos.', 'Volvé controlando.'], ['Despegar la espalda.', 'Usar impulso.'], ['Leverage_Chest_Press']),
  E('Incline_Push-Up', 'Flexiones inclinadas (manos en banco)', 'empuje', 'Banco o barra baja', ['Pecho', 'Tríceps', 'Hombros'], 'cuerpo', 0,
    ['Poné las manos en un banco firme, un poco más abiertas que los hombros, cuerpo en línea recta.', 'Bajá el pecho hacia el banco con los codos a unos 45 grados del cuerpo.', 'Empujá hasta estirar los brazos.'],
    ['Dejar caer la cadera.', 'Codos muy abiertos.', 'Bajar solo la cabeza.'], ['Dumbbell_Bench_Press', 'Leverage_Chest_Press']),
  E('Leverage_Shoulder_Press', 'Press de hombros en máquina', 'hombros', 'Máquina', ['Hombros', 'Tríceps'], 'peso', 2.5,
    ['Ajustá el asiento para que las manijas queden a la altura de los hombros.', 'Empujá hacia arriba sin trabar los codos.', 'Bajá lento hasta la altura de las orejas.'],
    ['Arquear la espalda.', 'Subir los hombros hacia las orejas.'], ['Seated_Dumbbell_Press', 'Side_Lateral_Raise']),
  E('Seated_Dumbbell_Press', 'Press de hombros con mancuernas sentada/o', 'hombros', 'Mancuernas', ['Hombros', 'Tríceps'], 'peso', 2,
    ['Sentate con la espalda apoyada y una mancuerna a cada lado de los hombros.', 'Empujá hacia arriba hasta casi estirar los brazos.', 'Bajá controlando hasta la altura de las orejas.'],
    ['Arquear mucho la espalda.', 'Usar impulso con las piernas.'], ['Leverage_Shoulder_Press']),
  E('Side_Lateral_Raise', 'Elevaciones laterales', 'hombros', 'Mancuernas', ['Hombros'], 'peso', 1,
    ['Parate con una mancuerna liviana en cada mano al costado.', 'Subí los brazos hacia los costados hasta la altura de los hombros, codos apenas doblados.', 'Bajá lento. Usá poco peso: este ejercicio es de técnica.'],
    ['Balancear el cuerpo para subir.', 'Subir más arriba de los hombros.', 'Peso excesivo.'], ['Seated_Side_Lateral_Raise']),
  E('Seated_Side_Lateral_Raise', 'Elevaciones laterales sentada/o', 'hombros', 'Mancuernas', ['Hombros'], 'peso', 1,
    ['Sentate en un banco con una mancuerna liviana en cada mano.', 'Subí los brazos a los costados hasta la altura de los hombros.', 'Bajá lento.'], ['Usar impulso.', 'Peso excesivo.'], ['Side_Lateral_Raise']),
  E('Wide-Grip_Lat_Pulldown', 'Jalón al pecho', 'tiron', 'Polea', ['Dorsales', 'Bíceps'], 'peso', 2.5,
    ['Sentate y ajustá la almohadilla para que te sostenga los muslos.', 'Agarrá la barra más ancha que los hombros y recostate apenas hacia atrás con el pecho afuera.', 'Tirá de la barra hasta la parte alta del pecho, llevando los codos hacia abajo y atrás.', 'Subí lento hasta estirar los brazos.'],
    ['Tirar la barra detrás de la nuca.', 'Balancear todo el cuerpo.', 'Tirar con los brazos y no con la espalda.'],
    ['Seated_Cable_Rows', 'One-Arm_Dumbbell_Row']),
  E('Seated_Cable_Rows', 'Remo sentada/o en polea', 'tiron', 'Polea', ['Espalda media', 'Bíceps'], 'peso', 2.5,
    ['Sentate con los pies apoyados y las rodillas apenas flexionadas, agarrando el mango.', 'Con la espalda recta, tirá del mango hacia el abdomen juntando los omóplatos.', 'Volvé lento estirando los brazos, sin redondear la espalda.'],
    ['Balancear el torso hacia atrás.', 'Encoger los hombros.', 'Redondear la espalda al estirar.'], ['One-Arm_Dumbbell_Row', 'Wide-Grip_Lat_Pulldown']),
  E('One-Arm_Dumbbell_Row', 'Remo con mancuerna a una mano', 'tiron', 'Mancuerna y banco', ['Espalda media', 'Dorsales', 'Bíceps'], 'peso', 2,
    ['Apoyá una mano y una rodilla en el banco, espalda recta y paralela al piso.', 'Con la otra mano, tirá de la mancuerna hacia la cadera llevando el codo hacia atrás.', 'Bajá lento hasta estirar el brazo. Terminá y cambiá de lado.'],
    ['Girar el torso para ayudarte.', 'Tirar con el bíceps y no con la espalda.'], ['Seated_Cable_Rows']),
  E('Face_Pull', 'Face pull (tirón a la cara)', 'tiron', 'Polea con cuerda', ['Hombros (parte de atrás)', 'Espalda alta'], 'peso', 1,
    ['Poné la polea a la altura del rostro con una cuerda.', 'Tirá de la cuerda hacia la cara abriendo los codos hacia los costados.', 'Volvé lento. Usá poco peso.'], ['Cargar mucho peso.', 'Inclinarse hacia atrás.'], ['Seated_Cable_Rows']),
  E('Dumbbell_Bicep_Curl', 'Curl de bíceps con mancuernas', 'brazos', 'Mancuernas', ['Bíceps'], 'peso', 1,
    ['Parate con una mancuerna en cada mano y los codos pegados al cuerpo.', 'Subí las mancuernas girando las palmas hacia arriba.', 'Bajá lento hasta estirar los brazos.'],
    ['Balancear el cuerpo.', 'Despegar los codos hacia adelante.'], ['Hammer_Curls', 'Machine_Bicep_Curl']),
  E('Hammer_Curls', 'Curl martillo', 'brazos', 'Mancuernas', ['Bíceps', 'Antebrazos'], 'peso', 1,
    ['Parate con las mancuernas con las palmas mirándose entre sí.', 'Subí sin girar las muñecas, codos pegados.', 'Bajá lento.'], ['Balancear.', 'Subir los hombros.'], ['Dumbbell_Bicep_Curl']),
  E('Machine_Bicep_Curl', 'Curl de bíceps en máquina', 'brazos', 'Máquina', ['Bíceps'], 'peso', 2.5,
    ['Ajustá el asiento para que los codos queden alineados con el eje.', 'Flexioná los codos llevando las manijas hacia los hombros.', 'Volvé lento.'], ['Despegar los codos.', 'Usar impulso.'], ['Dumbbell_Bicep_Curl']),
  E('Triceps_Pushdown', 'Tríceps en polea (empuje hacia abajo)', 'brazos', 'Polea', ['Tríceps'], 'peso', 2.5,
    ['Parate frente a la polea alta, codos pegados a las costillas.', 'Empujá la barra o cuerda hacia abajo hasta estirar los brazos.', 'Subí lento hasta que los antebrazos queden casi paralelos al piso.'],
    ['Abrir los codos.', 'Inclinarse y usar el peso del cuerpo.'], ['Triceps_Pushdown_-_Rope_Attachment']),
  E('Triceps_Pushdown_-_Rope_Attachment', 'Tríceps en polea con cuerda', 'brazos', 'Polea con cuerda', ['Tríceps'], 'peso', 2.5,
    ['Parate frente a la polea alta con la cuerda, codos pegados al cuerpo.', 'Empujá hacia abajo separando apenas las manos al final.', 'Volvé lento.'], ['Abrir los codos.', 'Balancearse.'], ['Triceps_Pushdown']),
  E('Plank', 'Plancha', 'core', 'Sin equipo', ['Abdomen', 'Core'], 'tiempo', 0,
    ['Apoyá antebrazos y puntas de los pies en el piso, codos bajo los hombros.', 'Mantené el cuerpo en una línea recta, apretando abdomen y glúteos.', 'Respirá normal y sostené el tiempo indicado.'],
    ['Dejar caer la cadera.', 'Subir la cola.', 'Aguantar la respiración.'], ['Dead_Bug', 'Crunches']),
  E('Dead_Bug', 'Bicho muerto', 'core', 'Sin equipo', ['Abdomen', 'Core'], 'cuerpo', 0,
    ['Acostate boca arriba con brazos estirados al techo y rodillas dobladas a 90 grados en el aire.', 'Bajá lentamente el brazo derecho y la pierna izquierda sin despegar la zona lumbar del piso.', 'Volvé y alterná.'], ['Arquear la espalda.', 'Ir demasiado rápido.'], ['Plank', 'Crunches']),
  E('Crunches', 'Abdominales cortos', 'core', 'Sin equipo', ['Abdomen'], 'cuerpo', 0,
    ['Acostate con rodillas dobladas y manos al costado de la cabeza (sin tirar del cuello).', 'Subí los hombros despegándolos apenas del piso mientras sacás el aire.', 'Bajá controlando.'], ['Tirar del cuello.', 'Subir todo el torso.'], ['Dead_Bug', 'Plank']),
  E('Walking_Treadmill', 'Caminata en cinta', 'cardio', 'Cinta', ['Piernas', 'Corazón'], 'cardio', 0,
    ['Empezá a paso suave 3-5 minutos.', 'Subí a un ritmo en el que puedas hablar con algo de esfuerzo.', 'Terminá bajando el ritmo los últimos minutos.'], ['Agarrarte fuerte de las barras.', 'Empezar demasiado rápido.'], []),
  E('Caminata', 'Caminata al aire libre', 'cardio', 'Sin equipo', ['Piernas', 'Corazón'], 'cardio', 0,
    ['Elegí un horario fresco y un lugar tranquilo (en Santa Cruz, temprano a la mañana o al atardecer).', 'Caminá a paso en el que puedas conversar.', 'Hidratate antes y después.'], ['Salir en las horas de más calor.'], ['Walking_Treadmill']),
]

export const EJ_MAP: Record<string, Ejercicio> = Object.fromEntries(EJERCICIOS.map(e => [e.id, e]))
export const GRUPOS: { id: Grupo | 'todos'; label: string }[] = [
  { id: 'todos', label: 'Todos' }, { id: 'piernas', label: 'Piernas' }, { id: 'gluteos', label: 'Glúteos' },
  { id: 'empuje', label: 'Pecho' }, { id: 'tiron', label: 'Espalda' }, { id: 'hombros', label: 'Hombros' },
  { id: 'brazos', label: 'Brazos' }, { id: 'core', label: 'Core' }, { id: 'cardio', label: 'Caminata' },
]
