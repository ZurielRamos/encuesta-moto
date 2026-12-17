// Definición del cuestionario SILLINES 2026.
// Tipos de paso: info | single | multi | text | email | scale | matrix | rank | group

import { monthName, STRICT_PLATE_CHECK } from '../lib/api'

export const SURVEY_TITLE = 'SILLINES 2026'

export const SECTIONS = [
  { id: 'aut', label: 'Autorización' },
  { id: 'I', label: 'La moto y su uso' },
  { id: 'II', label: 'Relación con el sillín' },
  { id: 'III', label: 'Telas frías' },
  { id: 'IV', label: 'Reconocimiento de marcas' },
  { id: 'V', label: 'Preferencia y compra' },
  { id: 'VI', label: 'Relevancia en la compra' },
  { id: 'VII', label: 'Perfil del encuestado' },
  { id: 'contacto', label: 'Tus datos' },
]

const SI_NO = ['Si', 'No']
const SI_NO_NR = ['Si', 'No', 'No recuerda']

const ATRIBUTOS = [
  'Nivel de soporte y estabilidad que ofrece el Sillín',
  'Ergonomía o adaptación a la forma del cuerpo',
  'Durabilidad',
  'Que no se caliente demasiado en el sol',
  'Impermeabilidad',
  'Facilidad de limpieza y mantenimiento',
  'Diseño y apariencia (Colores, costuras, acabados y materiales)',
  'Posibilidad de personalizar el Sillín (colores, materiales, costuras y otros detalles)',
  'Textura y agarre del material',
]

const MARCAS = [
  { id: 'Thermoliner™', ask: 'Thermoliner™', n: '15' },
  { id: 'Thermofibra', ask: 'Thermofibra', n: '15.1' },
  { id: 'Thermo Pro', ask: 'Thermo pro', n: '15.2' },
  { id: 'Touratech', ask: 'Touratech', n: '15.3' },
]

const MEDIOS = [
  'En el Concesionario.',
  'Al Vendedor de la Moto.',
  'En las Redes sociales.',
  'Vi Publicidad digital.',
  'A varios amigos o familiares.',
  'En los Eventos de motocicletas.',
  'En los Talleres.',
  'Observé que ya venía en unas motocicletas.',
]

const CARACTERISTICAS = [
  'Reduce la sensación de calor',
  'Brinda mayor comodidad',
  'Tiene una mejor ergonomía adaptada al cuerpo',
  'Mantiene el confort durante trayectos prolongados',
  'Se percibe de mayor firmeza en general',
  'Se ve de mayor durabilidad',
  'Se ve más innovador',
  'Se ve de mejor diseño',
]

const has = (a, key, value) => Array.isArray(a[key]) && a[key].includes(value)

export const PRIVACY_EMAIL = 'contact@strategee.us'
export const PRIVACY_PATH = '#/tratamiento-de-datos'

export const CONSENT_TEXT = [
  'Introducción: Buenos días/tardes. Estamos realizando un estudio sobre el uso de motocicletas y algunos de sus componentes.',
  'Importante: Autorización para el tratamiento de datos personales. Strategee LLC, compañía americana domiciliada en Boca Ratón e inscrita en el registro Público de compañías del estado de La Florida en Estados Unidos. En adelante “Strategee”.',
  'De conformidad con la Ley 1581 de 2012, sus decretos y/o normas reglamentarias, Strategee solicita a sus Usuarios tratar sus datos personales obtenidos a través de este cuestionario para las siguientes finalidades:',
  '· Utilizar sus datos para hacer inferencia estadística para la toma de decisiones.',
  '· Transferir los datos a la compañía contratante del presente estudio, quien, en calidad de responsable del Tratamiento de Datos Personales, podrá utilizarlos con el objetivo de: registro, contacto, envío de información, y en general, cualquier actividad comercial y de mercadeo, además de hacer inferencia estadística para tomar decisiones.',
  'Se entiende por tratamiento de datos personales: recolectar, almacenar, mantener, usar, transferir y/o transmitir tanto local como internacionalmente sus datos personales. El tratamiento de datos sensibles tiene el carácter de facultativo.',
  'Esta autorización permanecerá vigente, hasta tanto sea revocada según los eventos previstos en la ley, sin que pueda ser revocada total o parcialmente, en vigencia del registro y en virtud de las normas jurídicas que obliguen a Strategee y/o a la compañía contratante a mantener la información en sus bases de datos. En caso de que el Usuario solicite la supresión de sus datos personales, Strategee procederá a suprimir aquella información personal que no sea requerida para el cumplimiento de obligaciones de ley.',
  'Strategee tiene su Política de Tratamiento de Datos Personales disponible para consulta en su página web www.strategee.us, en cumplimiento de lo establecido en la Ley 1581 de 2012, el Decreto 1377 de 2013 y demás normas reglamentarias.',
  'Por último, le informamos que usted puede ejercer sus derechos a conocer, actualizar, rectificar y solicitar la supresión de sus datos personales en cualquier momento, y siempre que una ley especial no lo impida. El canal dispuesto para este asunto es: ' + PRIVACY_EMAIL + '.',
]

export const STEPS = [
  // ───────────── Autorización
  {
    id: 'aut_info', section: 'aut', type: 'info',
    title: 'Autorización para el tratamiento de datos personales',
    paragraphs: CONSENT_TEXT,
  },
  {
    id: 'aut_a', section: 'aut', type: 'single', required: true,
    title: 'A. ¿Nos autorizas de manera expresa e inequívoca para mantener y manejar toda tu información?',
    hint: 'Tu información será de uso exclusivo y confidencial solamente para este estudio. Eventualmente podrías volver a ser contactado para el control de calidad.',
    notice: '¡Importante! Una vez hayas completado la encuesta, nos pondremos nuevamente en contacto contigo para gestionar el pago correspondiente. Por eso, es fundamental que registres un número de celular actualizado y con WhatsApp activo, ya que nos comunicaremos contigo por este medio para solicitarte la información necesaria para realizar el pago.',
    options: SI_NO,
    endWhen: (a) => a.aut_a === 'No',
    endTitle: 'Gracias por tu tiempo',
    endText: 'Sin tu autorización para el tratamiento de datos no podemos continuar con la encuesta.',
  },

  // ───────────── Marca de la moto (primera pregunta tras los términos)
  {
    id: 'q2', section: 'I', type: 'single', required: true, columns: 2,
    title: '1. ¿Por favor dinos cuál es la marca de la motocicleta que utilizas principalmente?',
    options: ['Bajaj', 'Suzuki', 'Hero', 'Akt motos', 'Honda', 'Yamaha', 'Royal enfield', 'KTM', 'Bmw motorrad', 'Sym'],
    other: 'Otra (especifique)',
  },

  // ───────────── I
  {
    id: 'q1', section: 'I', type: 'single', required: true,
    title: '2. ¿Podrías por favor informarnos si actualmente conduces una motocicleta de manera habitual?',
    options: SI_NO,
    endWhen: (a) => a.q1 === 'No',
    endTitle: 'Gracias por tu tiempo',
    endText: 'Esta encuesta es solamente para personas que manejan moto de manera habitual, por lo que no podemos continuar.',
  },
  {
    id: 'placa', section: 'I', type: 'text', required: true, lookup: true,
    title: '¿Cuál es la placa de tu motocicleta?',
    hint: 'La usaremos para verificar que la encuesta corresponde a una moto real. Ejemplo: ABC12D',
    uppercase: true, maxLength: 6, autoComplete: 'off',
    pattern: /^[A-Z]{3}\d{2}[A-Z]?$/,
    patternMsg: 'Escribe una placa válida (ej. ABC12D)',
  },
  {
    id: 'placa_verif', section: 'I', type: 'single', required: true, dynamic: 'techno', columns: 3,
    title: '¿En qué mes vence la revisión técnico-mecánica de tu moto?',
    hint: 'Elige el mes de vencimiento que aparece en tu documento.',
    options: [],
    endWhen: (a) => STRICT_PLATE_CHECK && a.placa_verif !== monthName(a.__techno?.vencimiento),
    endTitle: 'No pudimos verificar tu moto',
    endText: 'La información no coincide con la placa ingresada, por lo que no podemos continuar con la encuesta. Gracias por tu tiempo.',
  },
  { id: 'q3', section: 'I', type: 'text', required: true, title: '3. ¿Podrías por favor decirnos cuál es el modelo de esa motocicleta?' },
  {
    id: 'q4', section: 'I', type: 'single', required: true,
    title: '4. Por favor cuéntanos, en una semana normal, ¿cuántos días a la semana utilizas tu motocicleta?',
    options: ['1–2 días', '3–4 días', '5–6 días', 'Todos los días'],
  },
  { id: 'q5', section: 'I', type: 'text', required: true, title: '5. ¿Cuéntanos por favor hace cuánto manejas esta moto?' },
  {
    id: 'q6', section: 'I', type: 'single', required: true,
    title: '6. ¿Cuéntanos por favor cuál es el uso principal que le das a la moto?',
    options: [
      'Como mi herramienta de trabajo',
      'Para mi desplazamiento al estudio',
      'Para mi desplazamiento al trabajo y al estudio',
      'Trabajo en plataformas o domicilios',
    ],
    other: 'Otro (especifique)',
  },

  // ───────────── II
  {
    id: 'q7', section: 'II', type: 'matrix', required: true,
    title: '7. ¿Qué tan importante es cada atributo para ti en un sillín de motocicleta?',
    hint: 'Usa una escala donde 1 es “nada importante” y 10 es “muy importante”. Puedes dar calificaciones intermedias.',
    rows: ATRIBUTOS, low: 'Nada importante', high: 'Muy importante',
  },
  {
    id: 'q8', section: 'II', type: 'rank', required: true, max: 5,
    title: '8. De todos los atributos anteriores, ¿cuáles son los cinco más importantes para ti?',
    hint: 'Lee todos los atributos con calma. Toca en orden: primero el más importante (8.1), luego el segundo (8.2), y así hasta el quinto (8.5).',
    options: ATRIBUTOS,
    rankLabels: ['Primero', 'Segundo', 'Tercero', 'Cuarto', 'Quinto'],
  },
  {
    id: 'q9', section: 'II', type: 'multi', required: true,
    title: '9. ¿Cuáles son los principales problemas o molestias que has experimentado con el sillín de tu motocicleta?',
    hint: 'Puedes dar múltiples respuestas.',
    options: [
      'Se calienta demasiado en el sol',
      'Se siente incomodidad después de cierto tiempo manejando',
      'Se siente el material resbaloso',
      'Se le ve el deterioro o desgaste',
      'Siento que absorbe agua o humedad',
      'Veo su diseño poco atractivo',
      'Me parece que su tamaño o forma es incómoda',
      'No me gusta su diseño',
      'Ningún problema',
    ],
    exclusive: ['Ningún problema'],
    other: 'Otro (especifique)',
  },

  // ───────────── III
  {
    id: 'q10', section: 'III', type: 'single', required: true,
    title: '10. ¿Antes de esta encuesta habías escuchado específicamente la expresión “Tela fría” aplicada a los sillines de motocicleta?',
    options: SI_NO_NR,
  },
  { id: 'q10_1', section: 'III', type: 'text', required: true, long: true, title: '10.1 ¿Qué habías escuchado?', showIf: (a) => a.q10 === 'Si' },
  {
    id: 'q11', section: 'III', type: 'single', required: true,
    title: '11. ¿Conoces o recuerdas algunos materiales, tecnologías o productos que ayuden a reducir el calor del sillín de la motocicleta?',
    options: SI_NO_NR,
  },
  { id: 'q11_1', section: 'III', type: 'text', required: true, long: true, title: '11.1 ¿Cuáles materiales o tecnologías recuerdas?', showIf: (a) => a.q11 === 'Si' },
  {
    id: 'q12', section: 'III', type: 'single', required: true,
    title: '12. ¿Has utilizado o tenido alguna vez una motocicleta cuyo sillín tuviera una tela o material diseñado específicamente para reducir la sensación de calor?',
    options: SI_NO_NR,
  },
  { id: 'q12_1', section: 'III', type: 'text', required: true, title: '12.1 ¿Cuál motocicleta?', showIf: (a) => a.q12 === 'Si' },

  // ───────────── IV
  {
    id: 'q13', section: 'IV', type: 'text', required: true, long: true,
    title: '13. Independientemente de que sus sillines reduzcan o no el calor, ¿qué marcas de sillines de motocicleta recuerdas?',
  },
  {
    id: 'q14', section: 'IV', type: 'multi', required: true, columns: 2,
    title: '14. De las siguientes marcas de sillines de motos, ¿cuáles has escuchado o visto alguna vez?',
    hint: 'Puedes marcar varias.',
    options: ['Thermofibra', 'Fresh Control', 'Thermoliner™', 'Thermo Pro', 'Fresh Touch', 'AKTIVKOMFORT', 'Touratech', 'Ninguno'],
    exclusive: ['Ninguno'],
    other: 'Otro (especifique)',
  },
  ...MARCAS.map((m) => ({
    id: `q15_${m.id}`, section: 'IV', type: 'multi', required: true, columns: 2,
    title: `${m.n}. ¿Dónde conociste o escuchaste hablar acerca de ${m.ask}?`,
    hint: 'Puedes dar múltiples respuestas.',
    options: MEDIOS,
    other: 'Otro (especifique)',
    showIf: (a) => has(a, 'q14', m.id),
  })),
  ...MARCAS.map((m, i) => ({
    id: `q16_${m.id}`, section: 'IV', type: 'matrix', required: true, allowNA: true,
    title: `16${i ? '.' + i : ''}. ¿Qué tanto relacionas la marca ${m.ask} con cada característica?`,
    hint: `Según lo que conoces de ${m.ask}, califica de 1 a 10: 10 es la máxima relación con la marca y 1 es que casi no tiene relación. Puedes dar calificaciones intermedias.`,
    rows: CARACTERISTICAS, low: 'Casi no se relaciona', high: 'Máxima relación',
    showIf: (a) => has(a, 'q14', m.id),
  })),

  // ───────────── V
  {
    id: 'q17', section: 'V', type: 'scale', required: true,
    title: '17. ¿Qué tanto influiría en tu decisión de compra de una motocicleta que ésta incorpore un sillín diseñado para reducir la sensación de calor?',
    hint: '1 representa que no influiría nada y 10 que influiría mucho.',
    low: 'No influiría nada', high: 'Influiría mucho',
  },
  {
    id: 'q18', section: 'V', type: 'single', required: true,
    title: '18. Imagina dos motocicletas similares en marca, precio y características. Una tiene un sillín convencional y la otra uno elaborado con Tela Fría. ¿Cuál preferirías?',
    hint: 'La Tela Fría reduce la temperatura cuando la moto está expuesta al sol y brinda un mayor confort.',
    options: ['La que tiene Sillín convencional', 'La que tiene Tela Fría', 'Me sería indiferente', 'No tengo suficiente información para decidir'],
  },
  {
    id: 'q19', section: 'V', type: 'single', required: true, columns: 2,
    title: '19. De las siguientes marcas de materiales tipo Tela Fría, ¿cuál preferirías para tu moto?',
    options: ['Thermoliner', 'Thermofibra', 'Thermo pro', 'Touratech'],
  },

  // ───────────── VI
  {
    id: 'q20', section: 'VI', type: 'scale', required: true,
    title: '20. ¿Qué tanto tuviste en cuenta las características del sillín cuando compraste tu motocicleta actual?',
    hint: '1 es que no lo tuviste en cuenta para nada y 10 que sí lo tuviste muy en cuenta.',
    low: 'Nada en cuenta', high: 'Muy en cuenta',
  },
  {
    id: 'q21', section: 'VI', type: 'single', required: true,
    title: '21. Cuando compraste tu motocicleta actual, ¿el vendedor o asesor te habló específicamente de las características del sillín?',
    options: SI_NO_NR,
  },
  { id: 'q21_1', section: 'VI', type: 'text', required: true, long: true, title: '21.1 ¿Qué te dijo?', showIf: (a) => a.q21 === 'Si' },
  {
    id: 'q22', section: 'VI', type: 'single', required: true,
    title: '22. ¿El vendedor te mencionó alguna característica relacionada con el material, confort o reducción de la temperatura o del calor del sillín?',
    options: SI_NO_NR,
  },
  { id: 'q22_1', section: 'VI', type: 'text', required: true, long: true, title: '22.1 ¿Qué recuerdas que te haya dicho?', showIf: (a) => a.q22 === 'Si' },
  {
    id: 'q23', section: 'VI', type: 'scale', required: true,
    title: '23. ¿Qué tanta influencia tuvo la recomendación del vendedor en tu decisión final de compra de la moto?',
    hint: '1 es que no tuvo ninguna influencia y 10 que tuvo mucha influencia.',
    low: 'Ninguna influencia', high: 'Mucha influencia',
  },
  {
    id: 'q24', section: 'VI', type: 'single', required: true,
    title: '24. ¿En algún momento has requerido el servicio de postventa de tu sillín?',
    options: SI_NO,
  },
  {
    id: 'q24_1', section: 'VI', type: 'scale', required: true,
    title: '24.1 ¿Cómo calificarías el servicio de postventa de tu sillín?',
    hint: '1 es muy malo y 10 es excelente.',
    low: 'Muy malo', high: 'Excelente',
    showIf: (a) => a.q24 === 'Si',
  },
  { id: 'q24_2', section: 'VI', type: 'text', required: true, long: true, title: '24.2 ¿Podrías decirnos por qué diste esta calificación?', showIf: (a) => a.q24 === 'Si' },

  // ───────────── VII
  {
    id: 'q29', section: 'VII', type: 'single', required: true,
    title: '25. Cuéntanos tu edad',
    options: ['18 a 25 años', '26 a 35 años', '36 a 50 años', '51 a 70 años', 'Mayor de 71 años'],
  },
  { id: 'q30', section: 'VII', type: 'single', required: true, title: '26. Género', options: ['Hombre', 'Mujer'], other: 'Otro (especifique)' },
  { id: 'q31', section: 'VII', type: 'text', required: true, title: '27. Cuéntanos cuál es tu ocupación' },
  {
    id: 'q32', section: 'VII', type: 'single', required: true, columns: 3,
    title: '28. ¿En cuál estrato vives?',
    options: ['1', '2', '3', '4', '5', '6'],
    compact: true,
  },
  // ───────────── Datos de contacto (último paso)
  {
    id: 'contacto', section: 'contacto', type: 'group',
    title: 'Tus datos de contacto',
    hint: 'Último paso: los usaremos para validar tu encuesta y coordinar el pago de tu bono.',
    fields: [
      {
        id: 'q25', type: 'text', required: true, label: 'Nombre completo', autoComplete: 'name', span: 2,
        mask: 'letters', pattern: /^\p{L}[\p{L}\s'.-]+$/u, patternMsg: 'Escribe tu nombre usando solo letras',
      },
      {
        id: 'q26', type: 'text', required: false, label: 'Teléfono celular (WhatsApp)', optional: true, span: 2,
        note: 'Este número debe tener WhatsApp activo: te contactaremos por ahí para verificar tu encuesta y realizar el pago de tu bono.',
        inputMode: 'numeric', autoComplete: 'tel-national',
        mask: 'phoneCO', prefix: '+57', placeholder: '300 123 4567',
        pattern: /^3\d{2} \d{3} \d{4}$/, patternMsg: 'Escribe un celular colombiano de 10 dígitos que empiece por 3',
      },
      { id: 'q27', type: 'email', required: true, label: 'Correo electrónico', autoComplete: 'email', placeholder: 'nombre@correo.com' },
      {
        id: 'q28', type: 'text', required: true, label: 'Ciudad', autoComplete: 'address-level2',
        mask: 'letters', pattern: /^\p{L}[\p{L}\s'.-]+$/u, patternMsg: 'Escribe la ciudad usando solo letras',
      },
    ],
  },
]
