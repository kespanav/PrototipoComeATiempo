import { Tip } from '@core/models';

const WHO = {
  sourceName: 'OMS – Cinco claves para la inocuidad de los alimentos',
  sourceUrl: 'https://www.who.int/es/news-room/fact-sheets/detail/food-safety',
};
const FAO = {
  sourceName: 'FAO – Inocuidad y calidad de los alimentos',
  sourceUrl: 'https://www.fao.org/food-safety/es/',
};
const FOODKEEPER = {
  sourceName: 'FoodSafety.gov – FoodKeeper',
  sourceUrl: 'https://www.foodsafety.gov/keep-food-safe/foodkeeper-app',
};

/** General, prudent guidance. Every tip carries its official source. */
export const MOCK_TIPS: readonly Tip[] = [
  {
    id: 't-manos', category: 'higiene', icon: 'clean_hands', ...WHO,
    title: 'Lávate las manos antes de cocinar',
    summary: 'Agua y jabón antes de tocar alimentos y después de ir al baño o tocar alimentos crudos.',
    body: 'La primera de las cinco claves de la OMS es mantener la limpieza. Lávate las manos con agua y jabón antes de preparar alimentos, mientras cocinas cada vez que toques alimentos crudos y después de ir al baño.',
  },
  {
    id: 't-superficies', category: 'higiene', icon: 'cleaning_services', ...WHO,
    title: 'Mantén limpias superficies y utensilios',
    summary: 'Lava tablas, cuchillos y mesones después de usarlos.',
    body: 'Lava y desinfecta las superficies y los utensilios que usas para preparar alimentos. Mantén la cocina libre de insectos, mascotas y otros animales.',
  },
  {
    id: 't-agua', category: 'higiene', icon: 'water_drop', ...WHO,
    title: 'Usa agua potable y materias primas de confianza',
    summary: 'Lava frutas y verduras y elige alimentos frescos y bien conservados.',
    body: 'Usa agua potable para lavar y preparar alimentos. Lava las frutas y verduras, sobre todo si se comen crudas, y no uses alimentos después de su fecha de caducidad indicada en el envase.',
  },
  {
    id: 't-separar', category: 'contaminacion-cruzada', icon: 'call_split', ...WHO,
    title: 'Separa los alimentos crudos de los cocinados',
    summary: 'Guarda carnes y pescados crudos en recipientes cerrados y en la parte baja del refrigerador.',
    body: 'Guarda carnes y pescados crudos en recipientes cerrados y en la parte baja del refrigerador, para que sus jugos no caigan sobre alimentos listos para comer.',
  },
  {
    id: 't-tablas', category: 'contaminacion-cruzada', icon: 'restaurant', ...WHO,
    title: 'Usa tablas y cuchillos distintos para lo crudo',
    summary: 'No uses el mismo utensilio para carne cruda y para alimentos listos para comer sin lavarlo antes.',
    body: 'Usa utensilios distintos para manipular carnes crudas y alimentos ya cocinados o que se comen crudos. Si solo tienes uno, lávalo muy bien entre un uso y otro.',
  },
  {
    id: 't-dos-horas', category: 'refrigeracion', icon: 'schedule', ...WHO,
    title: 'Refrigera pronto lo cocinado',
    summary: 'La OMS recomienda no dejar alimentos cocinados a temperatura ambiente más de 2 horas.',
    body: 'Mantén los alimentos a temperaturas adecuadas. Según la OMS, no dejes alimentos cocinados a temperatura ambiente durante más de 2 horas y refrigera lo antes posible los que vayas a guardar.',
  },
  {
    id: 't-temperatura', category: 'refrigeracion', icon: 'device_thermostat', ...FOODKEEPER,
    title: 'Vigila la temperatura del refrigerador',
    summary: 'Un termómetro de refrigerador te ayuda a saber si enfría bien.',
    body: 'FoodSafety.gov recomienda mantener el refrigerador a 4 °C (40 °F) o menos y el congelador a -18 °C (0 °F). Un termómetro sencillo te ayuda a comprobarlo.',
  },
  {
    id: 't-orden', category: 'refrigeracion', icon: 'kitchen', ...FAO,
    title: 'Ordena el refrigerador sin llenarlo de más',
    summary: 'Deja espacio para que el aire frío circule y pon delante lo que debes revisar primero.',
    body: 'Un refrigerador muy lleno enfría peor. Deja espacio entre los recipientes y coloca adelante lo que tienes que revisar o consumir antes, para no olvidarlo.',
  },
  {
    id: 't-descongelar', category: 'congelacion', icon: 'ac_unit', ...FOODKEEPER,
    title: 'Descongela en el refrigerador',
    summary: 'Evita descongelar sobre el mesón a temperatura ambiente.',
    body: 'Descongela los alimentos dentro del refrigerador, en agua fría que cambies con frecuencia o en el microondas si los vas a cocinar enseguida. Evita dejarlos sobre el mesón.',
  },
  {
    id: 't-etiquetar', category: 'congelacion', icon: 'label', ...FOODKEEPER,
    title: 'Etiqueta lo que congelas',
    summary: 'Anota qué es y la fecha en que lo guardaste.',
    body: 'Escribe en cada bolsa o recipiente qué contiene y la fecha en que lo congelaste. Registrarlo también en COME A TIEMPO te ayuda a recordar revisarlo.',
  },
  {
    id: 't-recipientes', category: 'sobras', icon: 'takeout_dining', ...FOODKEEPER,
    title: 'Guarda las sobras en recipientes pequeños',
    summary: 'Recipientes poco profundos y bien cerrados enfrían más rápido.',
    body: 'Divide las sobras en porciones pequeñas, en recipientes poco profundos y con tapa, y llévalas al refrigerador pronto. Así se enfrían de forma más pareja.',
  },
  {
    id: 't-recalentar', category: 'sobras', icon: 'local_fire_department', ...WHO,
    title: 'Recalienta bien las sobras',
    summary: 'Calienta hasta que estén bien calientes en todo su interior.',
    body: 'La OMS recomienda cocinar completamente los alimentos y recalentar bien la comida ya cocinada. Revuelve mientras calientas para que el calor llegue a todas partes.',
  },
  {
    id: 't-foodkeeper', category: 'sobras', icon: 'menu_book', ...FOODKEEPER,
    title: 'Consulta guías oficiales de conservación',
    summary: 'FoodKeeper ofrece tiempos orientativos para muchos alimentos.',
    body: 'Los tiempos de conservación cambian según el alimento y cómo se guardó. Consulta guías oficiales como FoodKeeper y, si tienes dudas sobre un alimento, no lo consumas.',
  },
];
