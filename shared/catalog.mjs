/*
 * Enthält die gemeinsamen Studienorte samt Koordinaten, Interessen und Standardwerte
 * für Profil und Filter. Die Funktion validateProfile prüft Profilangaben nach
 * denselben Regeln im Frontend und im Backend.
 */

// Gemeinsam von Formularen und Servervalidierung verwendet.
export const LOCATIONS = {
  Lörrach: { latitude: 47.6148, longitude: 7.6646 },
  Stuttgart: { latitude: 48.7758, longitude: 9.1829 },
  Karlsruhe: { latitude: 49.0069, longitude: 8.4037 },
  Mannheim: { latitude: 49.4875, longitude: 8.466 },
};
export const CAMPUSES = Object.keys(LOCATIONS).sort();
export const INTERESTS = [
  "Gaming",
  "Kaffee",
  "Kochen",
  "Musik",
  "Reisen",
  "Sport",
];
export const DEFAULT_FILTERS = {
  campus: "all",
  interest: "all",
  minAge: 18,
  maxAge: 35,
};
export const DEFAULT_SELF = {
  id: 0,
  name: "Du",
  age: 22,
  campus: "Lörrach",
  course: "Wirtschaftsinformatik",
  bio: "",
  interests: ["Kaffee", "Musik"],
};

export function validateProfile(input) {
  const errors = {};
  const name = typeof input?.name === "string" ? input.name.trim() : "";
  const course = typeof input?.course === "string" ? input.course.trim() : "";
  if (name.length < 2 || name.length > 40)
    errors.name = "Der Vorname muss 2 bis 40 Zeichen enthalten.";
  if (!Number.isInteger(input?.age) || input.age < 18 || input.age > 120)
    errors.age = "Das Alter muss eine ganze Zahl zwischen 18 und 120 sein.";
  if (!CAMPUSES.includes(input?.campus))
    errors.campus = "Wähle einen angebotenen Studienort.";
  if (course.length < 2 || course.length > 60)
    errors.course = "Der Studiengang muss 2 bis 60 Zeichen enthalten.";
  if (typeof input?.bio !== "string" || input.bio.length > 300)
    errors.bio = "Der Profiltext darf höchstens 300 Zeichen enthalten.";
  if (
    !Array.isArray(input?.interests) ||
    input.interests.length < 1 ||
    input.interests.length > 5 ||
    new Set(input.interests).size !== input.interests.length ||
    !input.interests.every((i) => INTERESTS.includes(i))
  ) {
    errors.interests =
      "Wähle 1 bis 5 unterschiedliche Interessen aus der Liste.";
  }
  return {
    errors,
    value: {
      name,
      age: input?.age,
      campus: input?.campus,
      course,
      bio: input?.bio,
      interests: input?.interests,
    },
  };
}
