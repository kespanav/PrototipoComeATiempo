import { HealthCondition, HealthConditionId } from '@core/models';

/** General guidance summarized from official pages in Spanish (NIH and CDC). */
export const HEALTH_CONDITIONS: readonly HealthCondition[] = [
  {
    id: 'hipertension', name: 'Presión arterial alta', icon: 'favorite',
    guidance: 'Se recomienda reducir la sal y comer más frutas, verduras, granos integrales y lácteos bajos en grasa.',
    sourceName: 'MedlinePlus – La hipertensión arterial y la dieta',
    sourceUrl: 'https://medlineplus.gov/spanish/ency/article/007483.htm',
  },
  {
    id: 'diabetes', name: 'Diabetes tipo 2', icon: 'water_drop',
    guidance: 'El método del plato sugiere: la mitad de verduras sin almidón, un cuarto de proteína magra y un cuarto de alimentos con carbohidratos.',
    sourceName: 'CDC – Planificación de comidas para personas con diabetes',
    sourceUrl: 'https://www.cdc.gov/diabetes/es/healthy-eating/planificacion-de-comidas.html',
  },
  {
    id: 'colesterol', name: 'Colesterol alto', icon: 'cardiology',
    guidance: 'Se recomienda evitar alimentos ricos en grasa saturada y elegir los ricos en fibra, como avena, lentejas, fréjoles y arroz integral.',
    sourceName: 'MedlinePlus – Colesterol y estilo de vida',
    sourceUrl: 'https://medlineplus.gov/spanish/ency/patientinstructions/000099.htm',
  },
  {
    id: 'anemia', name: 'Anemia por falta de hierro', icon: 'bloodtype',
    guidance: 'Las carnes y las legumbres aportan hierro. Comerlas junto con alimentos con vitamina C, como cítricos, frutillas o tomate, ayuda a absorberlo.',
    sourceName: 'MedlinePlus – Hierro en la dieta',
    sourceUrl: 'https://medlineplus.gov/spanish/ency/article/002422.htm',
  },
  {
    id: 'lactosa', name: 'Intolerancia a la lactosa', icon: 'icecream',
    guidance: 'Se recomienda reducir los lácteos con lactosa y elegir productos deslactosados u otros alimentos con calcio.',
    sourceName: 'MedlinePlus – Intolerancia a la lactosa',
    sourceUrl: 'https://medlineplus.gov/spanish/ency/article/000276.htm',
  },
  {
    id: 'celiaquia', name: 'Enfermedad celíaca', icon: 'bakery_dining',
    guidance: 'Se recomienda una dieta sin gluten, es decir, sin trigo, cebada ni centeno. Lee siempre la etiqueta: muchos productos pueden contenerlo.',
    sourceName: 'NIDDK – Tratamiento de la enfermedad celíaca',
    sourceUrl: 'https://www.niddk.nih.gov/health-information/informacion-de-la-salud/enfermedades-digestivas/enfermedad-celiaca/tratamiento',
  },
];

export const CONDITION_BY_ID = Object.fromEntries(
  HEALTH_CONDITIONS.map((condition) => [condition.id, condition]),
) as Record<HealthConditionId, HealthCondition>;
