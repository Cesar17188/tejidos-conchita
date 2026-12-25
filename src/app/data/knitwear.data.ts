import {
  BespokeFiberOption,
  BespokeGarmentOption,
  BespokeStitchOption,
  KnitProduct,
  YarnSwatch,
} from '../models/knitwear.model';

export const BOTANICAL_SWATCHES: YarnSwatch[] = [
  {
    id: 'aubergine',
    name: 'Berenjena Profunda',
    hex: '#3B1D54',
    secondaryHex: '#25053E',
    dyeOrigin: 'Tinte natural de maíz morado y cochinilla fermentada',
  },
  {
    id: 'lavender',
    name: 'Lavanda Tejida',
    hex: '#A855F7',
    secondaryHex: '#8127CF',
    dyeOrigin: 'Flores de lavanda silvestre y líquenes andinos',
  },
  {
    id: 'lilac',
    name: 'Flor de Lila',
    hex: '#D8B4FE',
    secondaryHex: '#C084FC',
    dyeOrigin: 'Primer baño suave de malva real y alumbre',
  },
  {
    id: 'ecru',
    name: 'Vellón Crudo Natural',
    hex: '#F3EDE2',
    secondaryHex: '#E4DDD0',
    dyeOrigin: 'Lana sin blanquear en su tono original de esquila',
  },
  {
    id: 'rosewood',
    name: 'Rosa Cuarzo Seco',
    hex: '#C88EA7',
    secondaryHex: '#9E627A',
    dyeOrigin: 'Raíz de rubia y pétalos de dalia seca',
  },
  {
    id: 'moss',
    name: 'Musgo del Valle',
    hex: '#5F6F52',
    secondaryHex: '#435038',
    dyeOrigin: 'Hojas de eucalipto y chilca recolectadas a mano',
  },
  {
    id: 'oatmeal',
    name: 'Avena Tostada',
    hex: '#D6C7B2',
    secondaryHex: '#B8A58C',
    dyeOrigin: 'Cáscara de nuez tierna y corteza de aliso',
  },
  {
    id: 'midnight',
    name: 'Índigo Nocturno',
    hex: '#240245',
    secondaryHex: '#3A1B5B',
    dyeOrigin: 'Tina artesanal de añil y bayas de saúco',
  },
];

export const KNIT_PRODUCTS: KnitProduct[] = [
  {
    id: 'monedero-boquilla-lavanda',
    name: 'Monedero Clásico Boquilla de Bronce "Doña Conchita"',
    category: 'monederos',
    categoryLabel: 'Monederos',
    price: 68,
    badges: ['Tejido a Mano', '100% Algodón Pima & Merino', 'Pieza Insignia'],
    shortDescription:
      'Monedero tejido a crochet en punto garbanzo tridimensional con boquilla metálica envejecida cosida puntada a puntada.',
    story:
      'El primer diseño con el que Doña Conchita inició su taller hace más de tres décadas. Cada relieve de punto garbanzo protege tus objetos pequeños como un estuche acolchado de lana viva, forrado internamente en lino crudo con bolsillo secreto.',
    fiberComposition: '70% Lana Merino Superfine · 30% Algodón Pima Peinado',
    yarnWeight: 'DK (8 hebras torsionadas)',
    needleSize: 'Crochet 3.25 mm',
    knittingHours: 6,
    dimensions: '13 cm ancho × 11 cm alto × 5 cm fuelle',
    careInstructions: [
      'Limpiar suavemente en seco o lavar a mano en agua fría (máx. 20°C)',
      'No retorcer; presionar con toalla de algodón para retirar humedad',
      'Evitar mojar la boquilla de bronce antiguo',
    ],
    imageMain:
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85',
    imageMacro:
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=85',
    macroStitchName: 'Punto Garbanzo Tupido (Bobble Stitch)',
    macroStitchDescription:
      'Nudos de 5 lazadas cerradas en simultáneo que crean una textura perlada de alta resistencia al roce diario.',
    swatches: [
      BOTANICAL_SWATCHES[0],
      BOTANICAL_SWATCHES[1],
      BOTANICAL_SWATCHES[2],
      BOTANICAL_SWATCHES[3],
    ],
    sizes: ['Estándar (13×11 cm)', 'Maxi Tarjetero (16×13 cm)'],
    inStock: true,
    featured: true,
  },
  {
    id: 'bufanda-infinita-bruma',
    name: 'Bufanda Envolvente "Bruma de Invierno"',
    category: 'bufandas',
    categoryLabel: 'Bufandas',
    price: 165,
    badges: ['100% Lana Merino', 'Tejido a Mano', 'Tinte Botánico'],
    shortDescription:
      'Bufanda de gran caída tejida en punto inglés acanalado con bordes en orillo de cadena y flecos trenzados a mano.',
    story:
      'Diseñada para abrazar el cuello con la suavidad esponjosa del vellón recién hilado. El punto inglés retiene microcámaras de aire tibio sin añadir peso, logrando una prenda que acompaña inviernos enteros sin perder su elasticidad.',
    fiberComposition: '100% Lana Merino Extrafina (18.5 micras, libre de picor)',
    yarnWeight: 'Worsted / Aran artesanal',
    needleSize: 'Palillos de bambú 5.5 mm',
    knittingHours: 14,
    dimensions: '210 cm largo × 34 cm ancho (más 12 cm de flecos trenzados)',
    careInstructions: [
      'Lavar a mano en agua fría con jabón neutro para prendas delicadas',
      'Secar siempre en superficie plana a la sombra',
      'No colgar en percha para preservar la longitud original del tejido',
    ],
    imageMain:
      'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=900&q=85',
    imageMacro:
      'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=900&q=85',
    macroStitchName: 'Punto Inglés Completo (Full Brioche Rib)',
    macroStitchDescription:
      'Columnas reversibles de lazadas dobles que otorgan doble volumen y una esponjosidad incomparable al tacto.',
    swatches: [
      BOTANICAL_SWATCHES[2],
      BOTANICAL_SWATCHES[0],
      BOTANICAL_SWATCHES[3],
      BOTANICAL_SWATCHES[6],
    ],
    sizes: ['Clásica (210 × 34 cm)', 'Extra Envolvente (240 × 45 cm)'],
    inStock: true,
    featured: true,
  },
  {
    id: 'guantes-trenza-andina',
    name: 'Guantes & Mitones Convertibles "Trenza de Alba"',
    category: 'guantes',
    categoryLabel: 'Guantes',
    price: 118,
    badges: ['Baby Alpaca & Merino', 'Tejido en 5 Agujas', 'Sin Costuras'],
    shortDescription:
      'Guantes tejidos en circular con cinco agujas sin costuras laterales, con capucha abatible para dedos y botón de madera de olivo.',
    story:
      'Tejidos pacientemente en circular para que ninguna costura incomode la palma de tu mano. El dorso luce una trenza celta de ocho puntos que concentra el abrigo en los nudillos mientras permite liberar los dedos cuando necesitas escribir o trabajar.',
    fiberComposition: '80% Baby Alpaca Huancavelica · 20% Lana Merino Fina',
    yarnWeight: 'Sport / DK de torsión suave',
    needleSize: 'Juego de 5 agujas de doble punta 3.5 mm',
    knittingHours: 11,
    dimensions: 'Puño elástico de 9 cm · Largo total 24 cm',
    careInstructions: [
      'Sumergir 10 minutos en agua fría con champú suave de lanolina',
      'Enjuagar sin frotar para evitar el afieltrado',
      'Moldear con las manos húmedas sobre una toalla seca',
    ],
    imageMain:
      'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=85',
    imageMacro:
      'https://images.unsplash.com/photo-1584992236310-6edddc08a227?auto=format&fit=crop&w=900&q=85',
    macroStitchName: 'Trenza Ocho Esculpida & Puño Elástico 2×2',
    macroStitchDescription:
      'Cruces cada seis vueltas que crean un bajorrelieve orgánico con ajuste anatómico en la muñeca.',
    swatches: [
      BOTANICAL_SWATCHES[0],
      BOTANICAL_SWATCHES[3],
      BOTANICAL_SWATCHES[4],
      BOTANICAL_SWATCHES[5],
    ],
    sizes: ['S (Palma 16-18 cm)', 'M (Palma 18-20 cm)', 'L (Palma 20-22 cm)'],
    inStock: true,
    featured: true,
  },
  {
    id: 'gorro-beanie-vellon',
    name: 'Gorro Beanie Cúpula Espiga "Cumbre Morada"',
    category: 'gorros',
    categoryLabel: 'Gorros',
    price: 96,
    badges: ['100% Lana Merino', 'Edición Limitada', 'Tejido a Mano'],
    shortDescription:
      'Gorro de doble vuelta en el borde para abrigo extra en las orejas, coronado con disminuciones radiales en espiral.',
    story:
      'Cada gorro lleva el sello característico de Conchita en la corona: seis espirales de disminución simétrica que se cierran como los pétalos de una flor. Su borde doblado ofrece doble capa de lana merino sobre la frente sin apretar.',
    fiberComposition: '100% Lana Merino Orgánica Hilada a Rueca',
    yarnWeight: 'Aran / Bulky ligero',
    needleSize: 'Agujas circulares 5.0 mm',
    knittingHours: 8,
    dimensions: 'Altura 23 cm (con doblez de 7 cm) · Circunferencia adaptable 53–60 cm',
    careInstructions: [
      'Lavar a mano en agua fría por separado',
      'Secar en plano lejos de fuentes directas de calor',
      'Peinar suavemente el pompón opcional con cepillo de cerdas blandas',
    ],
    imageMain:
      'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=900&q=85',
    imageMacro:
      'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=900&q=85',
    macroStitchName: 'Espiga Torcida & Corona en Espiral de 6 Pétalos',
    macroStitchDescription:
      'Puntos derechos retorcidos que definen cada espiga con nitidez editorial y gran memoria elástica.',
    swatches: [
      BOTANICAL_SWATCHES[1],
      BOTANICAL_SWATCHES[0],
      BOTANICAL_SWATCHES[2],
      BOTANICAL_SWATCHES[7],
    ],
    sizes: ['Talla Única Adulto (54-59 cm)', 'Ajuste Holgado / Slouchy'],
    inStock: true,
    featured: true,
  },
  {
    id: 'monedero-trenza-mora',
    name: 'Monedero & Porta-Auriculares "Semilla de Mora"',
    category: 'monederos',
    categoryLabel: 'Monederos',
    price: 54,
    badges: ['Tejido a Mano', 'Cierre Cordón de Lana', '100% Fibra Natural'],
    shortDescription:
      'Bolso miniatura tipo limosnera con cordón trenzado y borlas hechas a mano para monedas, joyas o llaves.',
    story:
      'Inspirado en las antiguas bolsitas de semillas del campo. Su cuerpo tejido en punto mora crea pequeñas esferas acolchadas que amortiguan cualquier objeto delicado que lleves en el bolso.',
    fiberComposition: '100% Algodón Orgánico Pima & Hebra de Seda Natural',
    yarnWeight: 'Fingering doble hebra',
    needleSize: 'Crochet de acero 2.75 mm',
    knittingHours: 5,
    dimensions: '11 cm diámetro base × 12 cm altura',
    careInstructions: [
      'Lavable a mano con jabón de coco o neutro',
      'Secar relleno con papel de seda para conservar su silueta redonda',
    ],
    imageMain:
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85',
    imageMacro:
      'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=900&q=85',
    macroStitchName: 'Punto Mora & Cordón Kumihimo de 4 Cabos',
    macroStitchDescription:
      'Alternancia de puntos bajos y triples que dibujan el relieve de una zarzamora silvestre.',
    swatches: [
      BOTANICAL_SWATCHES[2],
      BOTANICAL_SWATCHES[4],
      BOTANICAL_SWATCHES[0],
      BOTANICAL_SWATCHES[3],
    ],
    sizes: ['Compacto (11×12 cm)'],
    inStock: true,
  },
  {
    id: 'bufanda-chalina-espiga',
    name: 'Bufanda Chalina Calada "Jardín de Lavanda"',
    category: 'bufandas',
    categoryLabel: 'Bufandas',
    price: 185,
    badges: ['Edición Limitada', 'Merino & Seda de Morera', 'Tejido a Mano'],
    shortDescription:
      'Chalina ligera con motivos de hojas caladas que dejan pasar la luz como un encaje botánico.',
    story:
      'Una pieza de transición para tardes frescas de primavera y noches de invierno. La mezcla de lana merino con 25% de seda de morera aporta un brillo perlado sutil que realza cada hoja calada durante el bloqueo artesanal.',
    fiberComposition: '75% Lana Merino Extrafina · 25% Seda de Morera',
    yarnWeight: 'Fingering / Lace',
    needleSize: 'Palillos de madera de abedul 4.0 mm',
    knittingHours: 19,
    dimensions: '195 cm largo × 48 cm ancho bloqueado al vapor',
    careInstructions: [
      'Lavar a mano en agua fría sin frotar',
      'Bloquear sobre esterilla al secar para mantener abiertos los calados de hoja',
    ],
    imageMain:
      'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=900&q=85',
    imageMacro:
      'https://images.unsplash.com/photo-1584992236310-6edddc08a227?auto=format&fit=crop&w=900&q=85',
    macroStitchName: 'Encaje Botánico de Hojas & Lazadas Simétricas',
    macroStitchDescription:
      'Secuencia de lazadas abiertas y disminuciones dobles centradas que dibujan nervaduras de hoja.',
    swatches: [
      BOTANICAL_SWATCHES[1],
      BOTANICAL_SWATCHES[2],
      BOTANICAL_SWATCHES[3],
      BOTANICAL_SWATCHES[4],
    ],
    sizes: ['Estándar (195 × 48 cm)'],
    inStock: true,
  },
  {
    id: 'gorro-boina-calada',
    name: 'Boina Francesa Tejida "Tarde de Otoño"',
    category: 'gorros',
    categoryLabel: 'Gorros',
    price: 112,
    badges: ['100% Baby Alpaca', 'Tejido a Mano', 'Suavidad Extrema'],
    shortDescription:
      'Boina de vuelo clásico con rosetón de trenzas y tallo tejido en la cúspide.',
    story:
      'Ligera como una nube y sumamente cálida gracias a la fibra hueca de la baby alpaca. Su caída lateral suave enmarca el rostro con elegancia editorial.',
    fiberComposition: '100% Baby Alpaca de Primera Esquila',
    yarnWeight: 'DK artesanal',
    needleSize: 'Agujas circulares 4.0 mm',
    knittingHours: 10,
    dimensions: 'Diámetro del plato 27 cm · Banda elástica 54–58 cm',
    careInstructions: [
      'Ventilar al aire libre tras su uso; la alpaca repele olores naturalmente',
      'Lavado manual delicado en agua fría cada fin de temporada',
    ],
    imageMain:
      'https://images.unsplash.com/photo-1511204579483-e5c2b1d69acd?auto=format&fit=crop&w=900&q=85',
    imageMacro:
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=85',
    macroStitchName: 'Rosetón Radial de Arroz Doble',
    macroStitchDescription:
      'Grano fino alternado cada dos vueltas que sostiene el volumen redondeado de la boina sin rigidez.',
    swatches: [
      BOTANICAL_SWATCHES[0],
      BOTANICAL_SWATCHES[4],
      BOTANICAL_SWATCHES[3],
      BOTANICAL_SWATCHES[6],
    ],
    sizes: ['S/M (54-56 cm)', 'M/L (57-59 cm)'],
    inStock: true,
  },
  {
    id: 'chal-manton-conchita',
    name: 'Chal Envolvente Triangular "Abrazo de Conchita"',
    category: 'chales',
    categoryLabel: 'Chales & Abrigos',
    price: 245,
    badges: ['Pieza de Herencia', '100% Lana Merino', '26 Horas de Tejido'],
    shortDescription:
      'Chal triangular de generosa envergadura tejido desde el centro superior con cenefa de espigas y punto arroz.',
    story:
      'Una pieza pensada para pasar de generación en generación. Lleva más de 18,000 puntadas individuales hechas a mano por Doña Conchita, combinando secciones de punto jersey acariciable con una cenefa esculpida de gran caída.',
    fiberComposition: '100% Lana Merino Orgánica Teñida en Madeja',
    yarnWeight: 'Worsted de 4 cabos',
    needleSize: 'Agujas circulares 5.0 mm con cable de 100 cm',
    knittingHours: 26,
    dimensions: '185 cm envergadura superior × 88 cm punta central',
    careInstructions: [
      'Lavar a mano en baño de agua fría con jabón de lanolina',
      'Secar extendido sobre toallas blancas lejos del sol directo',
    ],
    imageMain:
      'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=900&q=85',
    imageMacro:
      'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=900&q=85',
    macroStitchName: 'Cenefa Esculpida de Espiga y Punto Musgo',
    macroStitchDescription:
      'Transición armónica entre tejido liso y borde texturizado que evita que las puntas se enrollen.',
    swatches: [
      BOTANICAL_SWATCHES[0],
      BOTANICAL_SWATCHES[2],
      BOTANICAL_SWATCHES[3],
      BOTANICAL_SWATCHES[5],
    ],
    sizes: ['Talla Única Envolvente (185 × 88 cm)'],
    inStock: true,
  },
];

export const BESPOKE_GARMENTS: BespokeGarmentOption[] = [
  {
    id: 'chompa-medida',
    name: 'Suéter / Chompa Tejida a Medida',
    subtitle: 'Tejida en una sola pieza (Top-Down) según el contorno exacto de tus hombros y torso',
    basePrice: 320,
    baseHours: 34,
    skeinsRequired: 6,
    iconType: 'sweater',
  },
  {
    id: 'cardigan-olivo',
    name: 'Cárdigan Abotonado en Madera de Olivo',
    subtitle: 'Chaqueta abierta con tapeta tejida integrada, bolsillos profundos y botones tallados',
    basePrice: 350,
    baseHours: 38,
    skeinsRequired: 7,
    iconType: 'cardigan',
  },
  {
    id: 'conjunto-invierno',
    name: 'Conjunto Trío: Bufanda + Gorro + Guantes a Medida',
    subtitle: 'Las tres piezas tejidas de la misma partida de tintorería para una armonía cromática total',
    basePrice: 290,
    baseHours: 28,
    skeinsRequired: 5,
    iconType: 'set',
  },
  {
    id: 'chal-ceremonia',
    name: 'Chal o Poncho de Herencia Personalizado',
    subtitle: 'Largo, caída y cenefa calada diseñados exclusivamente para tu estatura',
    basePrice: 270,
    baseHours: 26,
    skeinsRequired: 5,
    iconType: 'shawl',
  },
  {
    id: 'monedero-bordado',
    name: 'Monedero o Bolso con Iniciales & Flores Bordadas',
    subtitle: 'Boquilla a elección, forro de lino bordado con tu nombre y combinación de colores única',
    basePrice: 95,
    baseHours: 9,
    skeinsRequired: 2,
    iconType: 'purse',
  },
];

export const BESPOKE_FIBERS: BespokeFiberOption[] = [
  {
    id: 'merino-extrafina',
    name: '100% Lana Merino Extrafina (18.5µ)',
    composition: 'Esquila ética patagónica, termorreguladora y suave sobre piel sensible',
    origin: 'Hilandería artesanal de alta montaña',
    warmthLevel: 'Abrigo Alto · Tacto Esponjoso',
    priceMultiplier: 1.0,
    badge: 'Más Solicitada',
  },
  {
    id: 'baby-alpaca',
    name: '100% Baby Alpaca Huancavelica',
    composition: 'Fibra hipoalergénica sin lanolina, 7 veces más cálida que la lana común',
    origin: 'Comunidades alpaqueras andinas',
    warmthLevel: 'Abrigo Superior · Caída Sedosa',
    priceMultiplier: 1.18,
    badge: 'Lujo Andino',
  },
  {
    id: 'merino-seda',
    name: 'Mezcla Noble: 75% Merino + 25% Seda de Morera',
    composition: 'Luminosidad sutil y definición extraordinaria para calados y trenzas',
    origin: 'Hilado a mano en rueca tradicional',
    warmthLevel: 'Abrigo Medio · Brillo Perlado',
    priceMultiplier: 1.25,
    badge: 'Edición Atelier',
  },
  {
    id: 'algodon-pima',
    name: '100% Algodón Pima Orgánico Peinado',
    composition: 'Fresco, respirable e ideal para entretiempo o pieles alérgicas a la lana',
    origin: 'Valles costeros de cultivo orgánico',
    warmthLevel: 'Abrigo Suave · 4 Estaciones',
    priceMultiplier: 0.92,
    badge: 'Hipoalergénico',
  },
];

export const BESPOKE_STITCHES: BespokeStitchOption[] = [
  {
    id: 'trenza-celta',
    name: 'Trenza Celta & Ocho Esculpido',
    textureDescription: 'Relieve tridimensional clásico que concentra el calor y estructura la prenda.',
    density: 'Alta densidad térmica',
    extraHours: 6,
    patternSvgType: 'cable',
  },
  {
    id: 'punto-ingles',
    name: 'Punto Inglés Acanalado (Brioche)',
    textureDescription: 'Tejido reversible de doble grosor con efecto almohadillado ultra suave.',
    density: 'Esponjoso y elástico',
    extraHours: 4,
    patternSvgType: 'rib',
  },
  {
    id: 'arroz-doble',
    name: 'Punto Arroz Doble & Trigo',
    textureDescription: 'Grano orgánico parejo que no se deforma y luce impecable en cuellos y puños.',
    density: 'Firmeza equilibrada',
    extraHours: 2,
    patternSvgType: 'moss',
  },
  {
    id: 'garbanzo-artisan',
    name: 'Punto Garbanzo / Bobble de Conchita',
    textureDescription: 'Esferas tejidas a mano que evocan vellón natural y artesanía de autor.',
    density: 'Relieve táctil pronunciado',
    extraHours: 5,
    patternSvgType: 'bobble',
  },
  {
    id: 'calado-hojas',
    name: 'Calado Botánico de Hojas',
    textureDescription: 'Motivos abiertos que aportan ligereza visual y caída fluida.',
    density: 'Ligero y etéreo',
    extraHours: 5,
    patternSvgType: 'lace',
  },
];

