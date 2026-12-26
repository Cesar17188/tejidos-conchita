-- ============================================================================
-- TEJIDOS CONCHITA — 04_seed.sql
-- Datos iniciales sincronizados 100% con src/app/data/knitwear.data.ts
-- Idempotente: puede ejecutarse varias veces sin duplicar registros.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. TINTORERÍA BOTÁNICA (BOTANICAL_SWATCHES)
-- ----------------------------------------------------------------------------
INSERT INTO public.yarn_swatches (id, name, hex, secondary_hex, dye_origin, sort_order)
VALUES
  ('aubergine', 'Berenjena Profunda', '#3B1D54', '#25053E', 'Tinte natural de maíz morado y cochinilla fermentada', 1),
  ('lavender', 'Lavanda Tejida', '#A855F7', '#8127CF', 'Flores de lavanda silvestre y líquenes andinos', 2),
  ('lilac', 'Flor de Lila', '#D8B4FE', '#C084FC', 'Primer baño suave de malva real y alumbre', 3),
  ('ecru', 'Vellón Crudo Natural', '#F3EDE2', '#E4DDD0', 'Lana sin blanquear en su tono original de esquila', 4),
  ('rosewood', 'Rosa Cuarzo Seco', '#C88EA7', '#9E627A', 'Raíz de rubia y pétalos de dalia seca', 5),
  ('moss', 'Musgo del Valle', '#5F6F52', '#435038', 'Hojas de eucalipto y chilca recolectadas a mano', 6),
  ('oatmeal', 'Avena Tostada', '#D6C7B2', '#B8A58C', 'Cáscara de nuez tierna y corteza de aliso', 7),
  ('midnight', 'Índigo Nocturno', '#240245', '#3A1B5B', 'Tina artesanal de añil y bayas de saúco', 8)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  hex = EXCLUDED.hex,
  secondary_hex = EXCLUDED.secondary_hex,
  dye_origin = EXCLUDED.dye_origin,
  sort_order = EXCLUDED.sort_order;

-- ----------------------------------------------------------------------------
-- 2. CATÁLOGO DE PRODUCTOS (KNIT_PRODUCTS)
-- ----------------------------------------------------------------------------
INSERT INTO public.products (
  id, name, category, category_label, price, badges, short_description, story,
  fiber_composition, yarn_weight, needle_size, knitting_hours, dimensions,
  care_instructions, image_main, image_macro, macro_stitch_name,
  macro_stitch_description, sizes, stock_quantity, in_stock, featured
)
VALUES
  (
    'monedero-boquilla-lavanda',
    'Monedero Clásico Boquilla de Bronce "Doña Conchita"',
    'monederos',
    'Monederos',
    68.00,
    ARRAY['Tejido a Mano', '100% Algodón Pima & Merino', 'Pieza Insignia'],
    'Monedero tejido a crochet en punto garbanzo tridimensional con boquilla metálica envejecida cosida puntada a puntada.',
    'El primer diseño con el que Doña Conchita inició su taller hace más de tres décadas. Cada relieve de punto garbanzo protege tus objetos pequeños como un estuche acolchado de lana viva, forrado internamente en lino crudo con bolsillo secreto.',
    '70% Lana Merino Superfine · 30% Algodón Pima Peinado',
    'DK (8 hebras torsionadas)',
    'Crochet 3.25 mm',
    6,
    '13 cm ancho × 11 cm alto × 5 cm fuelle',
    ARRAY[
      'Limpiar suavemente en seco o lavar a mano en agua fría (máx. 20°C)',
      'No retorcer; presionar con toalla de algodón para retirar humedad',
      'Evitar mojar la boquilla de bronce antiguo'
    ],
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=85',
    'Punto Garbanzo Tupido (Bobble Stitch)',
    'Nudos de 5 lazadas cerradas en simultáneo que crean una textura perlada de alta resistencia al roce diario.',
    ARRAY['Estándar (13×11 cm)', 'Maxi Tarjetero (16×13 cm)'],
    8, true, true
  ),
  (
    'bufanda-infinita-bruma',
    'Bufanda Envolvente "Bruma de Invierno"',
    'bufandas',
    'Bufandas',
    165.00,
    ARRAY['100% Lana Merino', 'Tejido a Mano', 'Tinte Botánico'],
    'Bufanda de gran caída tejida en punto inglés acanalado con bordes en orillo de cadena y flecos trenzados a mano.',
    'Diseñada para abrazar el cuello con la suavidad esponjosa del vellón recién hilado. El punto inglés retiene microcámaras de aire tibio sin añadir peso, logrando una prenda que acompaña inviernos enteros sin perder su elasticidad.',
    '100% Lana Merino Extrafina (18.5 micras, libre de picor)',
    'Worsted / Aran artesanal',
    'Palillos de bambú 5.5 mm',
    14,
    '210 cm largo × 34 cm ancho (más 12 cm de flecos trenzados)',
    ARRAY[
      'Lavar a mano en agua fría con jabón neutro para prendas delicadas',
      'Secar siempre en superficie plana a la sombra',
      'No colgar en percha para preservar la longitud original del tejido'
    ],
    'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=900&q=85',
    'Punto Inglés Completo (Full Brioche Rib)',
    'Columnas reversibles de lazadas dobles que otorgan doble volumen y una esponjosidad incomparable al tacto.',
    ARRAY['Clásica (210 × 34 cm)', 'Extra Envolvente (240 × 45 cm)'],
    5, true, true
  ),
  (
    'guantes-trenza-andina',
    'Guantes & Mitones Convertibles "Trenza de Alba"',
    'guantes',
    'Guantes',
    118.00,
    ARRAY['Baby Alpaca & Merino', 'Tejido en 5 Agujas', 'Sin Costuras'],
    'Guantes tejidos en circular con cinco agujas sin costuras laterales, con capucha abatible para dedos y botón de madera de olivo.',
    'Tejidos pacientemente en circular para que ninguna costura incomode la palma de tu mano. El dorso luce una trenza celta de ocho puntos que concentra el abrigo en los nudillos mientras permite liberar los dedos cuando necesitas escribir o trabajar.',
    '80% Baby Alpaca Huancavelica · 20% Lana Merino Fina',
    'Sport / DK de torsión suave',
    'Juego de 5 agujas de doble punta 3.5 mm',
    11,
    'Puño elástico de 9 cm · Largo total 24 cm',
    ARRAY[
      'Sumergir 10 minutos en agua fría con champú suave de lanolina',
      'Enjuagar sin frotar para evitar el afieltrado',
      'Moldear con las manos húmedas sobre una toalla seca'
    ],
    'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1584992236310-6edddc08a227?auto=format&fit=crop&w=900&q=85',
    'Trenza Ocho Esculpida & Puño Elástico 2×2',
    'Cruces cada seis vueltas que crean un bajorrelieve orgánico con ajuste anatómico en la muñeca.',
    ARRAY['S (Palma 16-18 cm)', 'M (Palma 18-20 cm)', 'L (Palma 20-22 cm)'],
    6, true, true
  ),
  (
    'gorro-beanie-vellon',
    'Gorro Beanie Cúpula Espiga "Cumbre Morada"',
    'gorros',
    'Gorros',
    96.00,
    ARRAY['100% Lana Merino', 'Edición Limitada', 'Tejido a Mano'],
    'Gorro de doble vuelta en el borde para abrigo extra en las orejas, coronado con disminuciones radiales en espiral.',
    'Cada gorro lleva el sello característico de Conchita en la corona: seis espirales de disminución simétrica que se cierran como los pétalos de una flor. Su borde doblado ofrece doble capa de lana merino sobre la frente sin apretar.',
    '100% Lana Merino Orgánica Hilada a Rueca',
    'Aran / Bulky ligero',
    'Agujas circulares 5.0 mm',
    8,
    'Altura 23 cm (con doblez de 7 cm) · Circunferencia adaptable 53–60 cm',
    ARRAY[
      'Lavar a mano en agua fría por separado',
      'Secar en plano lejos de fuentes directas de calor',
      'Peinar suavemente el pompón opcional con cepillo de cerdas blandas'
    ],
    'https://images.unsplash.com/photo-1576871337632-b9aef4c17ab9?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=900&q=85',
    'Espiga Torcida & Corona en Espiral de 6 Pétalos',
    'Puntos derechos retorcidos que definen cada espiga con nitidez editorial y gran memoria elástica.',
    ARRAY['Talla Única Adulto (54-59 cm)', 'Ajuste Holgado / Slouchy'],
    7, true, true
  ),
  (
    'monedero-trenza-mora',
    'Monedero & Porta-Auriculares "Semilla de Mora"',
    'monederos',
    'Monederos',
    54.00,
    ARRAY['Tejido a Mano', 'Cierre Cordón de Lana', '100% Fibra Natural'],
    'Bolso miniatura tipo limosnera con cordón trenzado y borlas hechas a mano para monedas, joyas o llaves.',
    'Inspirado en las antiguas bolsitas de semillas del campo. Su cuerpo tejido en punto mora crea pequeñas esferas acolchadas que amortiguan cualquier objeto delicado que lleves en el bolso.',
    '100% Algodón Orgánico Pima & Hebra de Seda Natural',
    'Fingering doble hebra',
    'Crochet de acero 2.75 mm',
    5,
    '11 cm diámetro base × 12 cm altura',
    ARRAY[
      'Lavable a mano con jabón de coco o neutro',
      'Secar relleno con papel de seda para conservar su silueta redonda'
    ],
    'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=900&q=85',
    'Punto Mora & Cordón Kumihimo de 4 Cabos',
    'Alternancia de puntos bajos y triples que dibujan el relieve de una zarzamora silvestre.',
    ARRAY['Compacto (11×12 cm)'],
    10, true, false
  ),
  (
    'bufanda-chalina-espiga',
    'Bufanda Chalina Calada "Jardín de Lavanda"',
    'bufandas',
    'Bufandas',
    185.00,
    ARRAY['Edición Limitada', 'Merino & Seda de Morera', 'Tejido a Mano'],
    'Chalina ligera con motivos de hojas caladas que dejan pasar la luz como un encaje botánico.',
    'Una pieza de transición para tardes frescas de primavera y noches de invierno. La mezcla de lana merino con 25% de seda de morera aporta un brillo perlado sutil que realza cada hoja calada durante el bloqueo artesanal.',
    '75% Lana Merino Extrafina · 25% Seda de Morera',
    'Fingering / Lace',
    'Palillos de madera de abedul 4.0 mm',
    19,
    '195 cm largo × 48 cm ancho bloqueado al vapor',
    ARRAY[
      'Lavar a mano en agua fría sin frotar',
      'Bloquear sobre esterilla al secar para mantener abiertos los calados de hoja'
    ],
    'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1584992236310-6edddc08a227?auto=format&fit=crop&w=900&q=85',
    'Encaje Botánico de Hojas & Lazadas Simétricas',
    'Secuencia de lazadas abiertas y disminuciones dobles centradas que dibujan nervaduras de hoja.',
    ARRAY['Estándar (195 × 48 cm)'],
    4, true, false
  ),
  (
    'gorro-boina-calada',
    'Boina Francesa Tejida "Tarde de Otoño"',
    'gorros',
    'Gorros',
    112.00,
    ARRAY['100% Baby Alpaca', 'Tejido a Mano', 'Suavidad Extrema'],
    'Boina de vuelo clásico con rosetón de trenzas y tallo tejido en la cúspide.',
    'Ligera como una nube y sumamente cálida gracias a la fibra hueca de la baby alpaca. Su caída lateral suave enmarca el rostro con elegancia editorial.',
    '100% Baby Alpaca de Primera Esquila',
    'DK artesanal',
    'Agujas circulares 4.0 mm',
    10,
    'Diámetro del plato 27 cm · Banda elástica 54–58 cm',
    ARRAY[
      'Ventilar al aire libre tras su uso; la alpaca repele olores naturalmente',
      'Lavado manual delicado en agua fría cada fin de temporada'
    ],
    'https://images.unsplash.com/photo-1511204579483-e5c2b1d69acd?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=85',
    'Rosetón Radial de Arroz Doble',
    'Grano fino alternado cada dos vueltas que sostiene el volumen redondeado de la boina sin rigidez.',
    ARRAY['S/M (54-56 cm)', 'M/L (57-59 cm)'],
    5, true, false
  ),
  (
    'chal-manton-conchita',
    'Chal Envolvente Triangular "Abrazo de Conchita"',
    'chales',
    'Chales & Abrigos',
    245.00,
    ARRAY['Pieza de Herencia', '100% Lana Merino', '26 Horas de Tejido'],
    'Chal triangular de generosa envergadura tejido desde el centro superior con cenefa de espigas y punto arroz.',
    'Una pieza pensada para pasar de generación en generación. Lleva más de 18,000 puntadas individuales hechas a mano por Doña Conchita, combinando secciones de punto jersey acariciable con una cenefa esculpida de gran caída.',
    '100% Lana Merino Orgánica Teñida en Madeja',
    'Worsted de 4 cabos',
    'Agujas circulares 5.0 mm con cable de 100 cm',
    26,
    '185 cm envergadura superior × 88 cm punta central',
    ARRAY[
      'Lavar a mano en baño de agua fría con jabón de lanolina',
      'Secar extendido sobre toallas blancas lejos del sol directo'
    ],
    'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=900&q=85',
    'https://images.unsplash.com/photo-1576871337622-98d48d1cf531?auto=format&fit=crop&w=900&q=85',
    'Cenefa Esculpida de Espiga y Punto Musgo',
    'Transición armónica entre tejido liso y borde texturizado que evita que las puntas se enrollen.',
    ARRAY['Talla Única Envolvente (185 × 88 cm)'],
    3, true, false
  )
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  badges = EXCLUDED.badges,
  short_description = EXCLUDED.short_description,
  story = EXCLUDED.story,
  fiber_composition = EXCLUDED.fiber_composition,
  knitting_hours = EXCLUDED.knitting_hours,
  sizes = EXCLUDED.sizes;

-- ----------------------------------------------------------------------------
-- 3. RELACIÓN PRODUCTOS <-> TONOS DE MADEJA
-- ----------------------------------------------------------------------------
INSERT INTO public.product_swatches (product_id, swatch_id, sort_order)
VALUES
  ('monedero-boquilla-lavanda', 'aubergine', 1),
  ('monedero-boquilla-lavanda', 'lavender', 2),
  ('monedero-boquilla-lavanda', 'lilac', 3),
  ('monedero-boquilla-lavanda', 'ecru', 4),

  ('bufanda-infinita-bruma', 'lilac', 1),
  ('bufanda-infinita-bruma', 'aubergine', 2),
  ('bufanda-infinita-bruma', 'ecru', 3),
  ('bufanda-infinita-bruma', 'oatmeal', 4),

  ('guantes-trenza-andina', 'aubergine', 1),
  ('guantes-trenza-andina', 'ecru', 2),
  ('guantes-trenza-andina', 'rosewood', 3),
  ('guantes-trenza-andina', 'moss', 4),

  ('gorro-beanie-vellon', 'lavender', 1),
  ('gorro-beanie-vellon', 'aubergine', 2),
  ('gorro-beanie-vellon', 'lilac', 3),
  ('gorro-beanie-vellon', 'midnight', 4),

  ('monedero-trenza-mora', 'lilac', 1),
  ('monedero-trenza-mora', 'rosewood', 2),
  ('monedero-trenza-mora', 'aubergine', 3),
  ('monedero-trenza-mora', 'ecru', 4),

  ('bufanda-chalina-espiga', 'lavender', 1),
  ('bufanda-chalina-espiga', 'lilac', 2),
  ('bufanda-chalina-espiga', 'ecru', 3),
  ('bufanda-chalina-espiga', 'rosewood', 4),

  ('gorro-boina-calada', 'aubergine', 1),
  ('gorro-boina-calada', 'rosewood', 2),
  ('gorro-boina-calada', 'ecru', 3),
  ('gorro-boina-calada', 'oatmeal', 4),

  ('chal-manton-conchita', 'aubergine', 1),
  ('chal-manton-conchita', 'lilac', 2),
  ('chal-manton-conchita', 'ecru', 3),
  ('chal-manton-conchita', 'moss', 4)
ON CONFLICT (product_id, swatch_id) DO NOTHING;

-- ----------------------------------------------------------------------------
-- 4. OPCIONES DEL ATELIER A MEDIDA (GARMENTS, FIBERS, STITCHES, ADDONS)
-- ----------------------------------------------------------------------------
INSERT INTO public.bespoke_garments (id, name, subtitle, base_price, base_hours, skeins_required, icon_type, sort_order)
VALUES
  ('chompa-medida', 'Suéter / Chompa Tejida a Medida', 'Tejida en una sola pieza (Top-Down) según el contorno exacto de tus hombros y torso', 320.00, 34, 6, 'sweater', 1),
  ('cardigan-olivo', 'Cárdigan Abotonado en Madera de Olivo', 'Chaqueta abierta con tapeta tejida integrada, bolsillos profundos y botones tallados', 350.00, 38, 7, 'cardigan', 2),
  ('conjunto-invierno', 'Conjunto Trío: Bufanda + Gorro + Guantes a Medida', 'Las tres piezas tejidas de la misma partida de tintorería para una armonía cromática total', 290.00, 28, 5, 'set', 3),
  ('chal-ceremonia', 'Chal o Poncho de Herencia Personalizado', 'Largo, caída y cenefa calada diseñados exclusivamente para tu estatura', 270.00, 26, 5, 'shawl', 4),
  ('monedero-bordado', 'Monedero o Bolso con Iniciales & Flores Bordadas', 'Boquilla a elección, forro de lino bordado con tu nombre y combinación de colores única', 95.00, 9, 2, 'purse', 5)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  subtitle = EXCLUDED.subtitle,
  base_price = EXCLUDED.base_price,
  base_hours = EXCLUDED.base_hours,
  skeins_required = EXCLUDED.skeins_required;

INSERT INTO public.bespoke_fibers (id, name, composition, origin, warmth_level, price_multiplier, badge, sort_order)
VALUES
  ('merino-extrafina', '100% Lana Merino Extrafina (18.5µ)', 'Esquila ética patagónica, termorreguladora y suave sobre piel sensible', 'Hilandería artesanal de alta montaña', 'Abrigo Alto · Tacto Esponjoso', 1.000, 'Más Solicitada', 1),
  ('baby-alpaca', '100% Baby Alpaca Huancavelica', 'Fibra hipoalergénica sin lanolina, 7 veces más cálida que la lana común', 'Comunidades alpaqueras andinas', 'Abrigo Superior · Caída Sedosa', 1.180, 'Lujo Andino', 2),
  ('merino-seda', 'Mezcla Noble: 75% Merino + 25% Seda de Morera', 'Luminosidad sutil y definición extraordinaria para calados y trenzas', 'Hilado a mano en rueca tradicional', 'Abrigo Medio · Brillo Perlado', 1.250, 'Edición Atelier', 3),
  ('algodon-pima', '100% Algodón Pima Orgánico Peinado', 'Fresco, respirable e ideal para entretiempo o pieles alérgicas a la lana', 'Valles costeros de cultivo orgánico', 'Abrigo Suave · 4 Estaciones', 0.920, 'Hipoalergénico', 4)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  price_multiplier = EXCLUDED.price_multiplier,
  badge = EXCLUDED.badge;

INSERT INTO public.bespoke_stitches (id, name, texture_description, density, extra_hours, hourly_rate_surcharge, pattern_svg_type, sort_order)
VALUES
  ('trenza-celta', 'Trenza Celta & Ocho Esculpido', 'Relieve tridimensional clásico que concentra el calor y estructura la prenda.', 'Alta densidad térmica', 6, 6.00, 'cable', 1),
  ('punto-ingles', 'Punto Inglés Acanalado (Brioche)', 'Tejido reversible de doble grosor con efecto almohadillado ultra suave.', 'Esponjoso y elástico', 4, 6.00, 'rib', 2),
  ('arroz-doble', 'Punto Arroz Doble & Trigo', 'Grano orgánico parejo que no se deforma y luce impecable en cuellos y puños.', 'Firmeza equilibrada', 2, 6.00, 'moss', 3),
  ('garbanzo-artisan', 'Punto Garbanzo / Bobble de Conchita', 'Esferas tejidas a mano que evocan vellón natural y artesanía de autor.', 'Relieve táctil pronunciado', 5, 6.00, 'bobble', 4),
  ('calado-hojas', 'Calado Botánico de Hojas', 'Motivos abiertos que aportan ligereza visual y caída fluida.', 'Ligero y etéreo', 5, 6.00, 'lace', 5)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  extra_hours = EXCLUDED.extra_hours;

INSERT INTO public.bespoke_addons (id, name, description, price, sort_order)
VALUES
  ('olive-buttons', 'Botones tallados en madera de olivo natural', 'Botones artesanales pulidos a mano con cera de abeja', 18.00, 1),
  ('embroidered-initials', 'Bordar iniciales a mano en etiqueta interior de lino', 'Hasta 8 caracteres bordados con hilo de seda', 22.00, 2),
  ('lavender-bag', 'Bolsa protectora de algodón crudo con saquito de lavanda', 'Protección natural contra humedad y polillas', 12.00, 3),
  ('gift-wrap', 'Envoltura artesanal para regalo', 'Papel seda libre de ácido y cordón trenzado de lana', 8.00, 4)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  price = EXCLUDED.price;
