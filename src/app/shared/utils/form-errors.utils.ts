import { ValidationErrors } from '@angular/forms';

type MessageBuilder = (detail: Record<string, number>) => string;

const MESSAGES: Record<string, MessageBuilder> = {
  required: () => 'Este campo es obligatorio.',
  minlength: (d) => `Escribe al menos ${d['requiredLength']} caracteres.`,
  maxlength: (d) => `Usa como máximo ${d['requiredLength']} caracteres.`,
  min: (d) => `El valor debe ser mayor o igual a ${d['min']}.`,
  max: (d) => `El valor debe ser menor o igual a ${d['max']}.`,
  reviewBeforeDate: () => 'La revisión no puede ser antes de la fecha registrada.',
  futureDate: () => 'La fecha no puede estar en el futuro.',
  pattern: () => 'Usa de 3 a 20 letras sin tilde, números, puntos o guiones.',
  usernameTaken: () => 'Ese usuario ya existe. Prueba con otro.',
  whitespace: () => 'Escribe algo más que espacios.',
};

/** Spanish message for the first validation error. */
export function firstErrorMessage(errors: ValidationErrors): string {
  const key = Object.keys(errors)[0];
  const detail = (typeof errors[key] === 'object' ? errors[key] : {}) as Record<string, number>;
  return MESSAGES[key]?.(detail) ?? 'Revisa este campo.';
}
