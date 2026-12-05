import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { evidenceStations } from "../src/data/bookEvidence";

describe("real book evidence", () => {
  it("uses stable, unique IDs and includes all three methods", () => {
    expect(evidenceStations.map(({ topic }) => topic)).toEqual(["版本", "目录", "校勘"]);
    const ids = evidenceStations.flatMap(({ id, leaves }) => [id, ...leaves.map((leaf) => leaf.id)]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has a local image and an identifiable source for every plate", () => {
    for (const leaf of evidenceStations.flatMap(({ leaves }) => leaves)) {
      expect(existsSync(new URL(`../public/images/${leaf.file}`, import.meta.url))).toBe(true);
      expect(new URL(leaf.source).protocol).toBe("https:");
      expect(leaf.credit).toMatch(/文件第 \d+ 页/);
      expect(leaf.spots.length).toBeGreaterThan(1);
      for (const spot of leaf.spots) {
        expect(spot.x).toBeGreaterThan(0);
        expect(spot.x).toBeLessThan(100);
        expect(spot.y).toBeGreaterThan(0);
        expect(spot.y).toBeLessThan(100);
      }
    }
  });

  it("provides a valid answer and explanation for every example", () => {
    for (const station of evidenceStations) {
      expect(new Set(station.cards.map(({ id }) => id)).size).toBe(station.cards.length);
      for (const card of station.cards) {
        expect(station.categories.filter(({ id }) => id === card.answer)).toHaveLength(1);
        expect(card.why.length).toBeGreaterThan(8);
      }
    }
  });
});
