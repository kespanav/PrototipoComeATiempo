import { GameQuestion, HealthConditionId } from '@core/models';

/**
 * Words of the hangman game. Each clue only repeats the general guidance of its condition
 * (`health-conditions.ts`), whose official source is shown after each word. Nothing here diagnoses:
 * the game teaches what the sources recommend in general.
 */
const WORDS: Record<HealthConditionId, readonly (readonly [clue: string, answer: string])[]> = {
  anemia: [
    ['Mineral que se busca aportar con la dieta cuando hay anemia por falta de él.', 'Hierro'],
    ['Legumbre que aporta hierro y se prepara en sopas y menestras.', 'Lentejas'],
    ['Fruta cítrica con vitamina C: comerla junto a alimentos con hierro ayuda a absorberlo.', 'Naranja'],
    ['Fruta roja con vitamina C que se recomienda acompañar con alimentos que tienen hierro.', 'Frutillas'],
  ],
  hipertension: [
    ['Condimento que se recomienda reducir para cuidar la presión arterial.', 'Sal'],
    ['Los granos que se recomienda preferir, como el pan o el arroz ___.', 'Integrales'],
    ['Grupo de alimentos que se recomienda comer más, junto con las verduras.', 'Frutas'],
    ['Los lácteos recomendados para la presión alta son bajos en ___.', 'Grasa'],
  ],
  diabetes: [
    ['En el método del plato, la mitad del plato se llena con ___ sin almidón.', 'Verduras'],
    ['Un cuarto del plato es para una ___ magra, como pollo o pescado.', 'Proteína'],
    ['El otro cuarto del plato es para los alimentos con ___.', 'Carbohidratos'],
    ['Nombre del método que divide el plato para planificar las comidas.', 'Plato'],
  ],
  colesterol: [
    ['Tipo de grasa que se recomienda evitar si tienes el colesterol alto.', 'Saturada'],
    ['Cereal con fibra que se recomienda elegir, ideal para el desayuno.', 'Avena'],
    ['Nutriente de la avena, las lentejas y los fréjoles que se recomienda buscar.', 'Fibra'],
    ['Legumbre rica en fibra que se recomienda para el colesterol, igual que las lentejas.', 'Fréjoles'],
  ],
  lactosa: [
    ['Azúcar natural de la leche que algunas personas no digieren bien.', 'Lactosa'],
    ['Así se llaman los lácteos a los que se les quitó la lactosa.', 'Deslactosados'],
    ['Mineral de los lácteos que conviene obtener de otros alimentos si se reducen.', 'Calcio'],
  ],
  celiaquia: [
    ['Lo que no debe tener la dieta de una persona con enfermedad celíaca.', 'Gluten'],
    ['Cereal con gluten con el que se hace el pan común.', 'Trigo'],
    ['Cereal que, junto con el trigo y el centeno, no va en una dieta sin gluten.', 'Cebada'],
    ['Parte del empaque que se recomienda leer siempre, porque muchos productos tienen gluten.', 'Etiqueta'],
  ],
};

export const GAME_QUESTIONS: readonly GameQuestion[] = Object.entries(WORDS).flatMap(([condition, words]) =>
  words.map(([clue, answer], index) => ({ id: `${condition}-${index + 1}`, condition: condition as HealthConditionId, clue, answer })),
);

/** Words of each game: five when all topics are mixed, all of a topic otherwise (up to five). */
export const WORDS_PER_GAME = 5;
