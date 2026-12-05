import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { evidenceStations, layoutStation } from "../src/data/bookEvidence";
import { transcriptNotes } from "../src/data/transcriptNotes";
const stations = [layoutStation, ...evidenceStations];

describe("real book evidence", () => {
  it("uses stable, unique IDs and includes all three methods", () => {
    expect(evidenceStations.map(({ topic }) => topic)).toEqual(["版本", "目录", "校勘"]);
    const ids = stations.flatMap(({ id, leaves }) => [id, ...leaves.map((leaf) => leaf.id)]);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has a local image and an identifiable source for every plate", () => {
    for (const leaf of stations.flatMap(({ leaves }) => leaves)) {
      expect(existsSync(new URL(`../public/images/${leaf.file}`, import.meta.url))).toBe(true);
      expect(new URL(leaf.source).protocol).toBe("https:");
      expect(leaf.credit).toMatch(/文件第 \d+ 页/);
      expect(leaf.spots.length).toBeGreaterThan(1);
      for (const spot of leaf.spots) {
        expect(spot.x).toBeGreaterThan(0);
        expect(spot.x).toBeLessThan(100);
        expect(spot.y).toBeGreaterThan(0);
        expect(spot.y).toBeLessThan(100);
        if (spot.detail) {
          const [x,y,w,h] = spot.detail;
          expect(x+w).toBeLessThanOrEqual(leaf.width);
          expect(y+h).toBeLessThanOrEqual(leaf.height);
          expect(leaf.width*spot.x/100).toBeGreaterThan(x);
          expect(leaf.width*spot.x/100).toBeLessThan(x+w);
          expect(leaf.height*spot.y/100).toBeGreaterThan(y);
          expect(leaf.height*spot.y/100).toBeLessThan(y+h);
        }
      }
    }
  });

  it("provides a valid answer and explanation for every example", () => {
    for (const station of stations) {
      expect(new Set(station.cards.map(({ id }) => id)).size).toBe(station.cards.length);
      for (const card of station.cards) {
        expect(station.categories.filter(({ id }) => id === card.answer)).toHaveLength(1);
        expect(card.why.length).toBeGreaterThan(8);
      }
    }
  });

  it("supplies one separate transcript note per pending chapter", () => {
    expect(transcriptNotes).toHaveLength(13);
    expect(transcriptNotes.every(note => note.finding.length > 15 && note.lines.includes("–"))).toBe(true);
  });
});
