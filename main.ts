// Deterministic BotArena bidding strategy.
// Revised 2026-12-24: documentation only; the bidding logic is unchanged.
//
// Input: first line N, then N lines "order size ceiling capacity seat".
// Output: one line per order, a whole-number bid or "pass".
//
// How a bid is chosen: a bid is only possible when the order fits the
// capacity left and the ceiling beats the 3-points-per-unit cost. The bid
// then takes roughly three fifths of the surplus between cost and ceiling
// (cost + 1 + floor(0.6 * (ceiling - cost - 1))), so it always stays above
// cost and never above the ceiling, while leaving margin on every win.
// When capacity is scarce relative to the orders still to come in the
// 30-order duel, thin-margin orders are passed to save units for better
// ones; late in the duel (order 27+) leftover capacity is spent on any
// profitable order. Seat is ignored: the same moment always gets the same
// answer, so two runs write identical bytes. No randomness, no clock.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const inputName = readdirSync(inDir).find((name) => name.endsWith(".in"));
const text = readFileSync(join(inDir, inputName), "utf8");
const lines = text.split("\n").filter((line) => line.trim() !== "");
const count = Number.parseInt(lines[0], 10);
const answers = [];

for (let i = 1; i <= count && i < lines.length; i++) {
  const parts = lines[i].trim().split(/\s+/).map(Number);
  const order = parts[0];
  const size = parts[1];
  const ceiling = parts[2];
  const capacity = parts[3];
  const cost = 3 * size;
  if (!(size >= 1) || size > capacity || ceiling <= cost) {
    answers.push("pass");
    continue;
  }
  const surplus = ceiling - cost;
  const ordersLeft = Math.max(0, 30 - order);
  const scarce = capacity < ordersLeft * 2;
  if (scarce && order < 27 && surplus < size * 2) {
    answers.push("pass");
    continue;
  }
  let bid = cost + 1 + Math.floor(0.6 * (surplus - 1));
  if (order >= 27) bid = cost + 1 + Math.floor(0.4 * (surplus - 1));
  if (bid <= cost) bid = cost + 1;
  if (bid > ceiling) bid = ceiling;
  answers.push(String(bid));
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, inputName.replace(/\.in$/, ".out")), answers.join("\n") + "\n");
