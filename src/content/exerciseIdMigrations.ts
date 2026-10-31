const exerciseIdMigrations: Record<string, string> = {
  "minecraft-a1": "minecraft-a2",
  "bluey-a1": "bluey-a2",
  "finding-nemo-a1": "finding-nemo-a2",
  "friends-a2": "friends-b1",
  "toy-story-a2": "toy-story-b1",
  "the-office-b2": "the-office-b1",
  "red-dead-redemption-2-c1": "red-dead-redemption-2-b2",
  "black-mirror-c1": "black-mirror-b2",
  "interstellar-c1": "interstellar-b2",
  "disco-elysium-c2": "disco-elysium-c1",
  "succession-c2": "succession-c1",
  "the-godfather-c2": "the-godfather-c1",
};

export function migrateExerciseId(exerciseId: string): string {
  return exerciseIdMigrations[exerciseId] ?? exerciseId;
}

export function migrateExerciseRecord<T>(
  record: Record<string, T>,
): Record<string, T> {
  return Object.entries(record).reduce<Record<string, T>>(
    (migratedRecord, [exerciseId, value]) => {
      const currentId = migrateExerciseId(exerciseId);
      if (!(currentId in migratedRecord) || currentId === exerciseId) {
        migratedRecord[currentId] = value;
      }
      return migratedRecord;
    },
    {},
  );
}
