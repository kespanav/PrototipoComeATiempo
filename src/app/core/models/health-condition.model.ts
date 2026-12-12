export type HealthConditionId = 'hipertension' | 'diabetes' | 'colesterol' | 'anemia' | 'lactosa' | 'celiaquia';

/** Condition the user says they already have. The app never diagnoses. */
export interface HealthCondition {
  id: HealthConditionId;
  name: string;
  icon: string;
  /** General eating guidance taken from the source. */
  guidance: string;
  sourceName: string;
  sourceUrl: string;
}
