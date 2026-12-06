/*
 * Erzeugt die SQLite-Tabellen, fügt anfängliche Demo-Daten ein und kapselt das Lesen
 * und Speichern von Profilen und Entscheidungen. Eine SQL-Abfrage ermittelt Matches
 * aus zwei gegenseitigen Likes; weitere Funktionen setzen die letzte Entscheidung oder
 * die Demo zurück.
 */

import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DEFAULT_SELF } from "../shared/catalog.mjs";
import { PROFILES } from "./seeds.js";

const SELF_ID = 0;
const serialize = (row) => ({ ...row, interests: JSON.parse(row.interests) });

export function openStore(filename) {
  if (filename !== ":memory:")
    mkdirSync(dirname(filename), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS profiles (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL, age INTEGER NOT NULL CHECK(age BETWEEN 18 AND 120),
      campus TEXT NOT NULL, course TEXT NOT NULL, bio TEXT NOT NULL,
      interests TEXT NOT NULL, image TEXT, position TEXT, semester INTEGER,
      prompt TEXT, answer TEXT, date TEXT
    );
    CREATE TABLE IF NOT EXISTS decisions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor INTEGER NOT NULL REFERENCES profiles(id),
      target INTEGER NOT NULL REFERENCES profiles(id),
      decision TEXT NOT NULL CHECK(decision IN ('like', 'skip')),
      UNIQUE(actor, target), CHECK(actor != target)
    );
  `);
  const insertProfile = db.prepare(`INSERT OR IGNORE INTO profiles
    (id, name, age, campus, course, bio, interests, image, position, semester, prompt, answer, date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const seed = (p) =>
    insertProfile.run(
      p.id,
      p.name,
      p.age,
      p.campus,
      p.course,
      p.bio,
      JSON.stringify(p.interests),
      p.image ?? null,
      p.position ?? null,
      p.semester ?? null,
      p.prompt ?? null,
      p.answer ?? null,
      p.date ?? null,
    );
  db.exec("BEGIN");
  try {
    seed(DEFAULT_SELF);
    PROFILES.forEach(seed);
    // Vorbereitete Gegenlikes sind echte Zeilen in der Demo-Datenbank.
    for (const id of [1, 4, 5])
      db.prepare(
        "INSERT OR IGNORE INTO decisions (actor, target, decision) VALUES (?, 0, 'like')",
      ).run(id);
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    db.close();
    throw error;
  }

  function getState() {
    const self = serialize(
      db.prepare("SELECT * FROM profiles WHERE id = ?").get(SELF_ID),
    );
    const profiles = db
      .prepare("SELECT * FROM profiles WHERE id != ? ORDER BY id")
      .all(SELF_ID)
      .map(serialize);
    const decisions = Object.fromEntries(
      db
        .prepare("SELECT target, decision FROM decisions WHERE actor = ?")
        .all(SELF_ID)
        .map((d) => [d.target, d.decision]),
    );
    // Ein Match braucht zwei gerichtete Likes; ein Skip oder ein einzelnes Like reicht nicht.
    const matches = db
      .prepare(
        `SELECT p.* FROM profiles p
      JOIN decisions outgoing ON outgoing.target = p.id AND outgoing.actor = ? AND outgoing.decision = 'like'
      JOIN decisions incoming ON incoming.actor = p.id AND incoming.target = ? AND incoming.decision = 'like'
      ORDER BY outgoing.id DESC`,
      )
      .all(SELF_ID, SELF_ID)
      .map(serialize);
    return {
      self,
      profiles,
      decisions,
      matches,
      canUndo: Object.keys(decisions).length > 0,
    };
  }
  return {
    getState,
    hasProfile: (id) =>
      !!db.prepare("SELECT id FROM profiles WHERE id = ? AND id != 0").get(id),
    hasDecision: (id) =>
      !!db
        .prepare("SELECT id FROM decisions WHERE actor = 0 AND target = ?")
        .get(id),
    decide(id, decision) {
      db.prepare(
        "INSERT INTO decisions (actor, target, decision) VALUES (0, ?, ?)",
      ).run(id, decision);
      return getState();
    },
    undo() {
      db.prepare(
        "DELETE FROM decisions WHERE id = (SELECT id FROM decisions WHERE actor = 0 ORDER BY id DESC LIMIT 1)",
      ).run();
      return getState();
    },
    reset() {
      db.prepare("DELETE FROM decisions WHERE actor = 0").run();
      return getState();
    },
    saveProfile(p) {
      db.prepare(
        "UPDATE profiles SET name = ?, age = ?, campus = ?, course = ?, bio = ?, interests = ? WHERE id = 0",
      ).run(
        p.name,
        p.age,
        p.campus,
        p.course,
        p.bio,
        JSON.stringify(p.interests),
      );
      return getState();
    },
    close() {
      db.close();
    },
  };
}
