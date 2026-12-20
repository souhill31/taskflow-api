const fs = require("fs");
const path = require("path");

const contenu = fs.readFileSync(path.join(__dirname, "db.json"), "utf8");

test("db.json est un JSON valide", () => {
  expect(() => JSON.parse(contenu)).not.toThrow();
});

test("db.json contient les trois collections attendues", () => {
  const base = JSON.parse(contenu);

  expect(Array.isArray(base.users)).toBe(true);
  expect(Array.isArray(base.projects)).toBe(true);
  expect(Array.isArray(base.tasks)).toBe(true);
});

test("chaque utilisateur a un email et un mot de passe chiffré", () => {
  const base = JSON.parse(contenu);

  base.users.forEach(function (utilisateur) {
    expect(utilisateur.email).toBeDefined();
    expect(utilisateur.password.startsWith("$2")).toBe(true);
  });
});