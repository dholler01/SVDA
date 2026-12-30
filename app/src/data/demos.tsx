import { Bench, Cable, Pad, Roller, Seat, Weight, add, D, type Demo, type Joints, type P2, type Pose } from './demoEngine'

const stand = (o: Partial<Pose> = {}): Pose => ({ anchor: 'ankle', at: [150, 196], torso: 180, arm: [0, 0], leg: [0, 0], ...o })
const seated = (o: Partial<Pose> = {}): Pose => ({ anchor: 'hip', at: [105, 154], torso: 188, arm: [60, 90], leg: [90, 5], ...o })
const lying = (o: Partial<Pose> = {}): Pose => ({ anchor: 'hip', at: [150, 184], torso: -90, arm: [180, 180], leg: [135, 0], ...o })

const w = (j: Joints) => <Weight p={j.wrist} />
const ww = (j: Joints) => <><Weight p={j.fWrist} r={7} />{<Weight p={j.wrist} />}</>

export const DEMOS: Record<string, Demo> = {
  Goblet_Squat: {
    a: stand({ arm: [15, 150] }), b: stand({ torso: 158, arm: [20, 150], leg: [82, -25] }),
    draw: j => w(j),
    inicio: 'De pie, mancuerna vertical pegada al pecho, codos hacia abajo.',
    final: 'Cadera atrás y abajo, pecho arriba, talones en el piso, rodillas hacia afuera.',
    ajuste: ['Sostené la mancuerna parada, agarrándola por arriba con las dos manos, contra el pecho.', 'Pies al ancho de hombros (o un poco más), puntas 15–30° hacia afuera.', 'Bajá hasta donde mantengas la espalda recta y los talones apoyados.'],
  },
  Bodyweight_Squat: {
    a: stand({ arm: [90, 90] }), b: stand({ torso: 155, arm: [90, 90], leg: [82, -25] }),
    inicio: 'De pie, pies al ancho de hombros, brazos adelante para equilibrar.', final: 'Cadera atrás como para sentarte, pecho arriba, rodillas siguiendo la línea de los pies.',
    ajuste: ['Sin equipo. Pies al ancho de hombros, puntas apenas hacia afuera.', 'Si los talones se levantan, separá un poco más los pies o poné un disco fino bajo los talones.'],
  },
  Chair_Squat: {
    a: stand({ arm: [90, 90] }), b: stand({ torso: 158, arm: [90, 90], leg: [88, -22] }),
    draw: () => <Bench x1={60} x2={112} y={152} h={48} />,
    inicio: 'De pie, de espaldas al banco, a un paso de distancia.', final: 'Rozá el banco con la cola, sin dejarte caer, y volvé a subir.',
    ajuste: ['Usá un banco firme (que no se mueva) a unos 40–45 cm de alto.', 'Apoyá los pies a unos 20–30 cm delante del banco.'],
  },
  Leg_Press: {
    a: { anchor: 'hip', at: [90, 150], torso: 205, arm: [95, 100], leg: [107, 98] }, b: { anchor: 'hip', at: [90, 150], torso: 205, arm: [95, 100], leg: [140, 62] },
    draw: (j, t) => { const pl = add(j.ankle, D(100), 8); return <g><Seat hip={j.hip} back={25} tall={85} lenSeat={32} /><Pad a={[pl[0] + 4, pl[1] - 34]} b={[pl[0] - 4, pl[1] + 30]} w={8} /><text x="10" y="20" fontSize="10" fill="var(--mut)">{t < 0.5 ? '' : ''}</text></g> },
    inicio: 'Espalda y cola apoyadas, piernas casi estiradas (sin trabar las rodillas).', final: 'Rodillas hacia el pecho, unos 90° (sin que se despegue la cola).',
    ajuste: ['Regulá el respaldo/asiento para que, al bajar, la cola no se levante del asiento ni se redondee la zona lumbar.', 'Pies al ancho de hombros en el centro de la plataforma, puntas apenas hacia afuera.', 'Soltá los seguros con los pies ya bien apoyados; al terminar, volvé a trabarlos.', 'Rodillas siempre en la dirección de los pies. Nunca trabes las rodillas arriba.'],
  },
  'Stiff-Legged_Dumbbell_Deadlift': {
    a: stand({ arm: [0, 0], leg: [8, -4] }), b: stand({ torso: 105, arm: [0, 0], leg: [14, -8] }),
    draw: j => w(j),
    inicio: 'De pie, mancuernas al frente de los muslos, rodillas apenas flexionadas.', final: 'Cadera hacia atrás, espalda recta casi paralela al piso, mancuernas pegadas a las piernas.',
    ajuste: ['Pies al ancho de caderas. Rodillas casi estiradas, pero no trabadas.', 'El movimiento es una bisagra de cadera: la cola va hacia atrás, no hacia abajo.', 'Bajá hasta sentir estirar atrás del muslo; ahí frená y subí empujando la cadera adelante.'],
  },
  Seated_Leg_Curl: {
    a: seated({ arm: [60, 90], leg: [88, 8] }), b: seated({ arm: [60, 90], leg: [88, -12] }),
    draw: j => <g><Seat hip={j.hip} back={8} tall={95} lenSeat={56} /><Pad a={[j.knee[0] - 4, j.knee[1] - 12]} b={[j.knee[0] + 12, j.knee[1] - 12]} w={9} /><Roller p={add(j.ankle, [0, 1], -6)} r={7} /></g>,
    inicio: 'Piernas estiradas, rodillo sobre los tobillos (arriba del talón).', final: 'Llevá los talones hacia abajo y atrás, flexionando la rodilla, y volvé lento.',
    ajuste: ['Ajustá el respaldo para que la rodilla quede alineada con el eje de giro de la máquina (el punto donde pivota).', 'Bajá la almohadilla del muslo hasta que lo sostenga firme, sin aplastarlo.', 'El rodillo va sobre los tobillos, justo arriba del talón.'],
  },
  Lying_Leg_Curls: {
    a: { anchor: 'hip', at: [120, 150], torso: 90, arm: [90, 90], leg: [-90, -90] }, b: { anchor: 'hip', at: [120, 150], torso: 90, arm: [90, 90], leg: [-90, -165] },
    draw: j => <g><Bench x1={30} x2={185} y={158} h={42} /><Roller p={add(j.ankle, [0, 1], 6)} r={7} /></g>,
    inicio: 'Boca abajo, piernas estiradas, rodillo sobre los tobillos.', final: 'Llevá los talones hacia la cola, sin levantar la cadera del banco.',
    ajuste: ['Rodillas justo en el borde del banco, alineadas con el eje de la máquina.', 'Rodillo apoyado sobre los tobillos (arriba del talón).', 'Agarrate de las manijas para no levantar la cadera.'],
  },
  Leg_Extensions: {
    a: seated({ leg: [90, 0], arm: [60, 90] }), b: seated({ leg: [90, 90], arm: [60, 90] }),
    draw: j => <g><Seat hip={j.hip} back={8} tall={95} lenSeat={56} /><Roller p={add(j.ankle, [0, 1], -4)} r={7} /></g>,
    inicio: 'Sentada/o con las rodillas a 90°, rodillo sobre los tobillos.', final: 'Estirá las piernas hasta arriba apretando el muslo un segundo, y bajá lento.',
    ajuste: ['Ajustá el respaldo para que la rodilla quede alineada con el eje de giro de la máquina.', 'El rodillo va apoyado sobre los tobillos (parte baja de la espinilla), no en el pie.', 'Si es regulable, poné el recorrido inicial en una posición que no te fuerce la rodilla.'],
  },
  Standing_Calf_Raises: {
    a: stand({ arm: [0, 0] }), b: stand({ arm: [0, 0], foot: 52, lift: 14 }),
    draw: j => <rect x={j.ankle[0] - 8} y={178} width={44} height={22} rx="4" fill="var(--mut)" opacity=".7" />,
    inicio: 'Puntas de los pies en el borde del escalón, talones bajos (estiramiento).', final: 'Subí en puntas lo más alto posible, pausa corta, y bajá lento.',
    ajuste: ['En la máquina: hombros bajo las almohadillas, puntas de los pies en el borde de la plataforma.', 'Sin máquina: usá un escalón y agarrate de algo firme.', 'Rodillas casi estiradas, recorrido completo (abajo estirá, arriba subí del todo).'],
  },
  Seated_Calf_Raise: {
    a: seated({ arm: [30, 80], leg: [90, 0], foot: 100 }), b: seated({ arm: [30, 80], leg: [90, 28], foot: 55 }),
    draw: j => <g><Seat hip={j.hip} back={8} tall={90} lenSeat={56} /><Pad a={[j.knee[0] - 6, j.knee[1] - 10]} b={[j.knee[0] + 10, j.knee[1] - 10]} w={12} /><rect x={j.ankle[0] - 6} y={190} width={36} height={10} rx="3" fill="var(--mut)" opacity=".7" /></g>,
    inicio: 'Rodillas bajo la almohadilla, puntas en la plataforma, talones abajo.', final: 'Subí los talones al máximo, pausa corta, bajá lento.',
    ajuste: ['Ajustá la almohadilla para que quede firme sobre las rodillas (no sobre el muslo).', 'Puntas de los pies en el borde de la plataforma, talones libres.', 'Recorrido completo: estirá abajo y subí del todo.'],
  },
  Dumbbell_Lunges: {
    a: stand({ arm: [0, 0] }), b: stand({ arm: [0, 0], leg: [88, 2], rear: [-18, -98], at: [185, 196] }),
    draw: j => w(j),
    inicio: 'De pie con una mancuerna en cada mano, brazos estirados al costado.', final: 'Paso largo adelante, rodilla de atrás casi al piso, torso derecho.',
    ajuste: ['Paso suficientemente largo: con las dos rodillas a 90° la rodilla de adelante queda sobre el tobillo.', 'Torso derecho, mirada al frente. Empujá con el talón del pie de adelante para volver.'],
  },
  Bodyweight_Walking_Lunge: {
    a: stand({ arm: [90, 90] }), b: stand({ arm: [90, 90], leg: [88, 2], rear: [-18, -98], at: [185, 196] }),
    inicio: 'De pie, manos adelante o en la cintura.', final: 'Paso largo, rodilla de atrás casi al piso; después avanzás con la otra pierna.',
    ajuste: ['Necesitás unos 4–5 metros de espacio libre.', 'Rodilla de adelante en línea con el pie, torso derecho.'],
  },
  Split_Squat_with_Dumbbells: {
    a: stand({ arm: [0, 0], leg: [40, -5], rear: [-30, -110], at: [180, 196] }), b: stand({ arm: [0, 0], leg: [86, 2], rear: [-18, -98], at: [180, 196] }),
    draw: (j) => <g><Bench x1={j.rAnkle[0] - 28} x2={j.rAnkle[0] + 12} y={j.rAnkle[1] + 6} h={48} />{w(j)}</g>,
    inicio: 'Un pie adelante y el otro atrás apoyado en el banco, mancuernas al costado.', final: 'Bajá recto hasta que la rodilla de adelante llegue a ~90°; después subí con el pie de adelante.',
    ajuste: ['El banco debe quedar a la altura de la rodilla (≈ 40–45 cm).', 'Apoyá el empeine o la punta del pie de atrás en el banco. Pie de adelante lo bastante lejos para que la rodilla no pase la punta.'],
  },
  Butt_Lift_Bridge: {
    a: lying({ anchor: 'ankle', at: [190, 196], arm: [-95, -95], leg: [135, 0], torso: -92 }), b: lying({ anchor: 'ankle', at: [190, 196], arm: [-95, -95], leg: [96, 0], torso: -70 }),
    inicio: 'Boca arriba, rodillas dobladas, pies apoyados al ancho de caderas.', final: 'Subí la cadera apretando glúteos: línea recta de rodillas a hombros.',
    ajuste: ['Talones cerca de los glúteos (a unos 30 cm).', 'Empujá con los talones, no con las puntas.', 'Arriba no arquees la zona lumbar: apretá glúteos y abdomen.'],
  },
  Single_Leg_Glute_Bridge: {
    a: lying({ anchor: 'ankle', at: [190, 196], arm: [-95, -95], leg: [135, 0], rear: [135, 0], torso: -92 }), b: lying({ anchor: 'ankle', at: [190, 196], arm: [-95, -95], leg: [96, 0], rear: [60, 60], torso: -70 }),
    inicio: 'Boca arriba, una pierna doblada con el pie apoyado.', final: 'Subí la cadera con una pierna mientras la otra queda estirada; no dejes caer la cadera.',
    ajuste: ['Empezá con el puente de dos piernas hasta dominar la técnica.', 'Cadera pareja (no la gires hacia un lado).'],
  },
  Dumbbell_Bench_Press: {
    a: { anchor: 'hip', at: [160, 152], torso: -90, arm: [180, 180], leg: [80, 5] }, b: { anchor: 'hip', at: [160, 152], torso: -90, arm: [72, 175], leg: [80, 5] },
    draw: j => <g><Bench x1={60} x2={180} y={160} h={40} />{w(j)}</g>,
    inicio: 'Acostada/o, mancuernas arriba del pecho con los brazos casi estirados.', final: 'Bajá lento hasta que los codos queden un poco por debajo del banco; empujá arriba.',
    ajuste: ['Pies firmes en el piso, espalda apoyada con un pequeño arco natural, omóplatos juntos.', 'Mancuernas alineadas con la mitad del pecho. Codos a unos 45–60° del cuerpo, no abiertos a 90°.', 'Si no podés con el peso, pedí a alguien que te ayude a levantar y dejar las mancuernas.'],
  },
  Leverage_Chest_Press: {
    a: seated({ torso: 186, arm: [-75, 90] }), b: seated({ torso: 186, arm: [84, 90] }),
    draw: j => <g><Seat hip={j.hip} back={6} tall={100} lenSeat={52} /><circle cx={j.wrist[0]} cy={j.wrist[1]} r="6" fill="var(--agua)" /></g>,
    inicio: 'Espalda pegada al respaldo, manijas a la altura del pecho, codos un poco atrás.', final: 'Empujá hacia adelante hasta casi estirar los brazos, sin despegar la espalda.',
    ajuste: ['Subí o bajá el asiento para que las manijas queden a la altura de la mitad del pecho (no de los hombros ni del abdomen).', 'Espalda y cabeza apoyadas, hombros hacia atrás y abajo.', 'No trabes los codos al estirar.'],
  },
  Machine_Bench_Press: {
    a: seated({ torso: 186, arm: [-75, 90] }), b: seated({ torso: 186, arm: [84, 90] }),
    draw: j => <g><Seat hip={j.hip} back={6} tall={100} lenSeat={52} /><circle cx={j.wrist[0]} cy={j.wrist[1]} r="6" fill="var(--agua)" /></g>,
    inicio: 'Espalda pegada, manijas a la altura del pecho.', final: 'Empujá hasta casi estirar los brazos; volvé lento.',
    ajuste: ['Asiento a la altura que deje las manijas a media altura del pecho.', 'Pies firmes en el piso o en el apoyapiés. Espalda apoyada todo el recorrido.'],
  },
  'Incline_Push-Up': {
    a: { anchor: 'ankle', at: [40, 192], torso: 133, arm: [0, 0], leg: [-47, -47], hand: [182, 156], bend: 1 }, b: { anchor: 'ankle', at: [40, 192], torso: 120, arm: [0, 0], leg: [-60, -60], hand: [182, 156], bend: 1 },
    draw: () => <Bench x1={170} x2={235} y={156} h={44} />,
    inicio: 'Manos en el banco, un poco más abiertas que los hombros; cuerpo en línea recta de cabeza a talones.', final: 'Bajá el pecho hacia el banco con los codos a ~45° del cuerpo, sin dejar caer la cadera.',
    ajuste: ['Elegí un banco firme que no se deslice (apoyalo contra una pared si hace falta).', 'Cuanto más alto el banco, más fácil. Con el tiempo, bajá a un banco más bajo.', 'Apretá abdomen y glúteos para que la cadera no se hunda.'],
  },
  Leverage_Shoulder_Press: {
    a: seated({ torso: 184, arm: [8, 188] }), b: seated({ torso: 184, arm: [172, 178] }),
    draw: j => <g><Seat hip={j.hip} back={4} tall={100} lenSeat={52} /><circle cx={j.wrist[0]} cy={j.wrist[1]} r="6" fill="var(--agua)" /></g>,
    inicio: 'Manijas a la altura de los hombros, antebrazos verticales.', final: 'Empujá hacia arriba sin trabar los codos ni arquear la espalda.',
    ajuste: ['Ajustá el asiento para que las manijas empiecen a la altura de los hombros (o un poco más abajo).', 'Espalda apoyada en el respaldo, abdomen firme.', 'Bajá hasta la altura de las orejas, no más.'],
  },
  Seated_Dumbbell_Press: {
    a: seated({ torso: 184, arm: [8, 188] }), b: seated({ torso: 184, arm: [172, 178] }),
    draw: j => <g><Seat hip={j.hip} back={4} tall={100} lenSeat={52} />{w(j)}</g>,
    inicio: 'Sentada/o con el respaldo recto, mancuernas a los lados de los hombros, antebrazos verticales.', final: 'Empujá hacia arriba hasta casi estirar los brazos; bajá controlado.',
    ajuste: ['Banco con respaldo a ~80–90° (casi vertical).', 'Espalda apoyada, abdomen firme; no arquees la zona lumbar.', 'Para arrancar las mancuernas, apoyalas en los muslos y ayudate con las rodillas.'],
  },
  Side_Lateral_Raise: {
    a: stand(), b: stand(), front: { a: 8, b: 88, weight: true },
    inicio: 'De pie, mancuernas livianas al costado, codos apenas flexionados (vista de frente).', final: 'Subí los brazos hacia los costados hasta la altura de los hombros, no más arriba.',
    ajuste: ['Peso liviano: es un ejercicio de técnica.', 'Subí liderando con los codos, sin balancear el cuerpo. Bajá lento.'],
  },
  Seated_Side_Lateral_Raise: {
    a: stand(), b: stand(), front: { a: 8, b: 88, weight: true },
    inicio: 'Sentada/o con la espalda recta, mancuernas livianas al costado (vista de frente).', final: 'Subí los brazos hasta la altura de los hombros y bajá lento.',
    ajuste: ['Sentate en un banco, pies firmes en el piso.', 'Peso liviano, sin balanceo.'],
  },
  'Wide-Grip_Lat_Pulldown': {
    a: seated({ torso: 195, leg: [82, 8], arm: [176, 178], at: [110, 154] }), b: seated({ torso: 197, leg: [82, 8], arm: [-18, 165], at: [110, 154] }),
    draw: (j, _t) => <g><Seat hip={j.hip} back={14} tall={80} lenSeat={50} /><Pad a={[j.knee[0] - 6, j.knee[1] - 12]} b={[j.knee[0] + 12, j.knee[1] - 12]} w={9} /><Cable from={[j.shoulder[0] + 6, 8]} to={j.wrist} /><line x1={j.wrist[0] - 22} y1={j.wrist[1]} x2={j.wrist[0] + 22} y2={j.wrist[1]} stroke="var(--agua)" strokeWidth="5" strokeLinecap="round" /></g>,
    inicio: 'Brazos estirados arriba, agarrando la barra más ancha que los hombros; torso levemente inclinado atrás.', final: 'Tirá la barra a la parte alta del pecho, llevando los codos hacia abajo y atrás.',
    ajuste: ['Bajá la almohadilla de los muslos hasta que quede firme sobre ellos: evita que te levantes.', 'Agarre más ancho que los hombros, palmas hacia adelante.', 'Inclinate unos 15–20° hacia atrás, pecho afuera. Nunca tires la barra por detrás de la nuca.'],
  },
  Seated_Cable_Rows: {
    a: { anchor: 'hip', at: [100, 160], torso: 172, arm: [85, 90], leg: [82, 42] }, b: { anchor: 'hip', at: [100, 160], torso: 188, arm: [-22, 100], leg: [82, 42] },
    draw: (j) => <g><Pad a={[j.ankle[0] + 10, j.ankle[1] - 20]} b={[j.ankle[0] + 10, 200]} w={8} /><Cable from={[260, 170]} to={j.wrist} stack={false} /><Roller p={j.wrist} r={5} /></g>,
    inicio: 'Rodillas apenas flexionadas, espalda recta, brazos estirados al frente.', final: 'Tirá del mango hacia el abdomen juntando los omóplatos, sin echar el cuerpo atrás.',
    ajuste: ['Pies apoyados en la plataforma con las rodillas ligeramente flexionadas.', 'Espalda recta (no redondeada). Torso casi vertical, un leve movimiento atrás es suficiente.', 'Codos pegados al cuerpo. Estirá los brazos del todo al volver, sin soltar la tensión de golpe.'],
  },
  'One-Arm_Dumbbell_Row': {
    a: stand({ torso: 102, leg: [14, -8], arm: [0, 0], far: [0, 0] }), b: stand({ torso: 102, leg: [14, -8], arm: [-100, 0], far: [0, 0] }),
    draw: j => <g><Bench x1={j.fWrist[0] - 30} x2={j.fWrist[0] + 36} y={j.fWrist[1] + 2} h={200 - j.fWrist[1]} />{w(j)}</g>,
    inicio: 'Una mano y una rodilla en el banco, espalda recta y paralela al piso, mancuerna colgando.', final: 'Tirá la mancuerna hacia la cadera llevando el codo hacia atrás, apretando la espalda.',
    ajuste: ['Apoyá la mano y la rodilla del mismo lado en un banco; el otro pie firme en el piso.', 'Espalda recta, cabeza en línea con la columna.', 'El codo sube pegado al cuerpo; evitá girar el torso.'],
  },
  Face_Pull: {
    a: stand({ torso: 184, arm: [88, 92] }), b: stand({ torso: 184, arm: [-85, 118] }),
    draw: j => <g><Cable from={[250, j.head[1] + 6]} to={j.wrist} /><Roller p={j.wrist} r={4} /></g>,
    inicio: 'Cuerda a la altura del rostro, brazos estirados, pies un poco separados.', final: 'Tirá de la cuerda hacia la cara, abriendo los codos hacia los costados.',
    ajuste: ['Poné la polea a la altura de los ojos o la frente, con la cuerda.', 'Agarrá con las palmas mirándose y retrocedé unos pasos para tensar.', 'Peso liviano: los codos suben altos y la espalda alta hace el trabajo.'],
  },
  Dumbbell_Bicep_Curl: {
    a: stand({ arm: [6, 6] }), b: stand({ arm: [6, 160] }),
    draw: j => w(j),
    inicio: 'De pie, mancuernas al costado, codos pegados al cuerpo.', final: 'Subí girando las palmas hacia arriba sin mover los codos; bajá lento.',
    ajuste: ['Pies al ancho de caderas, rodillas apenas flexionadas.', 'Codos fijos al lado del cuerpo; no balancees el torso para subir el peso.'],
  },
  Hammer_Curls: {
    a: stand({ arm: [6, 6] }), b: stand({ arm: [6, 160] }),
    draw: j => w(j),
    inicio: 'De pie, mancuernas con las palmas mirándose, codos pegados.', final: 'Subí sin girar las muñecas (como sosteniendo un martillo), y bajá lento.',
    ajuste: ['Mismo montaje que el curl normal, pero con agarre neutro (palmas enfrentadas).'],
  },
  Machine_Bicep_Curl: {
    a: seated({ torso: 184, arm: [58, 52] }), b: seated({ torso: 184, arm: [58, 208] }),
    draw: j => <g><Seat hip={j.hip} back={4} tall={100} lenSeat={52} /><Pad a={[j.shoulder[0] + 6, j.shoulder[1] + 8]} b={[j.shoulder[0] + 58, j.shoulder[1] + 36]} w={11} /><circle cx={j.wrist[0]} cy={j.wrist[1]} r="5" fill="var(--agua)" /></g>,
    inicio: 'Brazos apoyados en la almohadilla, casi estirados, agarrando las manijas.', final: 'Flexioná los codos llevando las manijas hacia los hombros; bajá lento.',
    ajuste: ['Subí o bajá el asiento para que los codos queden alineados con el eje de giro y los brazos descansen en la almohadilla.', 'Axilas apoyadas en el borde superior de la almohadilla.', 'No levantes los hombros hacia las orejas.'],
  },
  Triceps_Pushdown: {
    a: stand({ torso: 184, arm: [-4, 98] }), b: stand({ torso: 184, arm: [-4, -2] }),
    draw: j => <g><Cable from={[j.shoulder[0] + 4, 10]} to={j.wrist} /><line x1={j.wrist[0] - 3} y1={j.wrist[1]} x2={j.wrist[0] + 3} y2={j.wrist[1]} stroke="var(--agua)" strokeWidth="9" strokeLinecap="round" /></g>,
    inicio: 'Codos pegados a las costillas, antebrazos casi horizontales, barra a la altura del pecho.', final: 'Empujá hacia abajo hasta estirar los brazos; los codos no se mueven.',
    ajuste: ['Polea alta con barra recta o V. Parate cerca, torso levemente inclinado adelante.', 'Agarre a la altura de los hombros, codos pegados a las costillas todo el recorrido.', 'Arriba, no subas más allá de que los antebrazos queden horizontales.'],
  },
  'Triceps_Pushdown_-_Rope_Attachment': {
    a: stand({ torso: 184, arm: [-4, 98] }), b: stand({ torso: 184, arm: [-4, -2] }),
    draw: j => <g><Cable from={[j.shoulder[0] + 4, 10]} to={j.wrist} /><Roller p={j.wrist} r={4} /></g>,
    inicio: 'Codos pegados al cuerpo, cuerda a la altura del pecho, antebrazos casi horizontales.', final: 'Empujá hacia abajo y abrí un poco las manos al final; apretá el tríceps.',
    ajuste: ['Cuerda en la polea alta. Codos fijos al lado del cuerpo.', 'Al final separá las puntas de la cuerda; al subir, volvé lento.'],
  },
  Plank: {
    a: { anchor: 'ankle', at: [50, 188], torso: 102, arm: [0, 90], leg: [-78, -78], foot: 120 }, b: { anchor: 'ankle', at: [50, 188], torso: 102, arm: [0, 90], leg: [-78, -78], foot: 120 },
    inicio: 'Antebrazos en el piso, codos bajo los hombros, cuerpo en línea recta.', final: 'Mantené la línea: abdomen y glúteos apretados, respirando normal.',
    ajuste: ['Sobre una colchoneta. Codos justo debajo de los hombros.', 'Mirada al piso, cuello neutro. Si la cadera cae o sube, descansá y volvé a empezar.'],
  },
  Dead_Bug: {
    a: lying({ arm: [180, 180], far: [180, 180], leg: [180, 90], rear: [180, 90] }), b: lying({ arm: [-92, -92], far: [180, 180], leg: [180, 90], rear: [98, 94] }),
    inicio: 'Boca arriba, brazos al techo y rodillas a 90° sobre la cadera.', final: 'Bajá un brazo atrás y la pierna contraria estirada, sin que la espalda baja se despegue del piso.',
    ajuste: ['Colchoneta. Zona lumbar pegada al piso todo el tiempo (pegala con el abdomen).', 'Movimiento lento y alternado: derecha-izquierda.'],
  },
  Crunches: {
    a: lying({ anchor: 'ankle', at: [190, 196], arm: [150, -150], leg: [135, 0], torso: -92 }), b: lying({ anchor: 'ankle', at: [190, 196], arm: [150, -150], leg: [135, 0], torso: -112 }),
    inicio: 'Boca arriba, rodillas dobladas, manos a los lados de la cabeza.', final: 'Despegá los hombros del piso llevando el pecho hacia las rodillas; bajá lento.',
    ajuste: ['Colchoneta. Pies apoyados al ancho de caderas.', 'Manos al costado de la cabeza (sin tirar del cuello). Mirá al techo.', 'El movimiento es corto: no hace falta sentarse del todo.'],
  },
  Walking_Treadmill: {
    a: { anchor: 'hip', at: [150, 114], torso: 182, arm: [-22, 55], far: [30, 85], leg: [24, 2], rear: [-18, -34] }, b: { anchor: 'hip', at: [150, 114], torso: 182, arm: [30, 85], far: [-22, 55], leg: [-18, -34], rear: [24, 2] },
    draw: () => <g><rect x="20" y="198" width="240" height="8" rx="4" fill="var(--mut)" opacity=".7" /><line x1="250" y1="198" x2="262" y2="110" stroke="var(--mut)" strokeWidth="5" strokeLinecap="round" /><rect x="238" y="96" width="46" height="18" rx="4" fill="none" stroke="var(--mut)" strokeWidth="3" /></g>,
    inicio: 'Postura erguida, mirada al frente, brazos sueltos.', final: 'Paso natural: talón apoya primero, brazos acompañan en sentido contrario.',
    ajuste: ['Empezá a 3–4 km/h unos 3–5 minutos y subí hasta un ritmo en el que puedas conversar.', 'Evitá agarrarte de las barras; si lo necesitás para equilibrio, hacelo livianamente.', 'Enganchá el cable de seguridad de la cinta a la ropa si tiene.'],
  },
  Caminata: {
    a: { anchor: 'hip', at: [150, 114], torso: 182, arm: [-22, 55], far: [30, 85], leg: [24, 2], rear: [-18, -34] }, b: { anchor: 'hip', at: [150, 114], torso: 182, arm: [30, 85], far: [-22, 55], leg: [-18, -34], rear: [24, 2] },
    inicio: 'Postura erguida, mirada al frente.', final: 'Paso cómodo, brazos acompañan. Ritmo en el que podés conversar.',
    ajuste: ['Zapatillas cómodas, agua a mano.', 'En Santa Cruz, mejor temprano a la mañana o al atardecer.'],
  },
}
export type { P2 }
export const demoOf = (id: string) => DEMOS[id]
