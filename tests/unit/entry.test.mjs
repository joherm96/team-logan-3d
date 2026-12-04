import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cardStrings } from "../../js/ui/entry.js";

const town = JSON.parse(readFileSync(new URL("../../data/town.json", import.meta.url)));

test("card title comes from the gate place in town.json", () => {
  const gate = town.places.find((p) => p.id === "gate");
  assert.equal(cardStrings(town, false).title, gate.label);
});

test("card words are the short factual labels, and flip to 'Sound off' when muted", () => {
  assert.equal(cardStrings(town, false).button, "Enter the town");
  assert.equal(cardStrings(town, false).note, "Sound on · click anywhere or press a key");
  assert.equal(cardStrings(town, true).note, "Sound off");
});

test("missing or odd town data never throws and invents no title", () => {
  assert.equal(cardStrings(null, false).title, "");
  assert.equal(cardStrings({}, false).title, "");
  assert.equal(cardStrings({ places: [{ id: "build-1", label: "BUILD 1" }] }, false).title, "");
});
