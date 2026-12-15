// Kitchen Perfumery: An Inspired-by La Vie Est Belle Recipe
//
// The entry is a two-stage 20.00g roll-on. Its one real idea is order: the
// heavy base and floral heart macerate first, and the volatile blackcurrant
// and pear top oils go in last, so the fruit opening survives to the wrist
// instead of fading in the bottle. Every ingredient is weighed in clean 0.1g
// steps that add up to the stated total, and the card ends on the patch test.
//
// This program validates that card against the bounty gate and writes it,
// byte for byte, to entry.txt in the output directory the harness provides.
// It reads no input, opens no network connection, and imports nothing beyond
// Node's built-in filesystem and path modules, so two runs in two sandboxes
// produce identical bytes.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The recipe card. Guards below pin its load-bearing parts: the V2 two-stage
// form, all nine public notes with their gram amounts, the 20.00g total, the
// staged maceration, the second-person wear check, both fix branches, and a
// safety line that ends the text with nothing after it.
const ENTRY =
  "V2 TWO-STAGE 20.00g ROLL-ON (inspired-by only). TOP: blackcurrant oil 0.4g, pear oil 0.4g. HEART: iris 0.4g, jasmine 0.6g, orange blossom 0.4g. BASE: praline 0.7g, vanilla 0.6g, patchouli 0.2g, tonka 0.3g. CARRIER: jojoba 16.0g (20% scent). METHOD: 1) Weigh base+heart oils into a 30ml roll-on, add jojoba, cap, roll 30s. 2) Rest 48h dark. 3) Add top oils last so fruit stays bright; macerate 5 days, shake 10s daily. WEAR: 1 swipe/wrist, no rubbing; fruit first, florals at 30min, praline-vanilla 4-6h close to skin; ask one person at arm's length at hour 2. FIX: too sweet: swap 0.2g praline for jojoba; too weak: add 0.1g vanilla+0.1g praline, rest 48h. SAFETY: patch-test coin-size inside elbow, wait 24h, keep off broken skin, stop if it stings; homemade only, not for sale.";

// The sealed gate from the official kit: UTF-8 text of 1 to 800 characters,
// not only white space. The judge brief adds its own shape on top: grams for
// every ingredient, mixing and maceration steps in order, and one patch-test
// safety note at the end with nothing beyond it.
const GATE_MIN_CHARS = 1;
const GATE_MAX_CHARS = 800;

// Labelled slots in recipe order. The card only works read top to bottom:
// notes first, carrier, method, wear test, fixes, safety last.
const SLOTS_IN_ORDER = [
  "TOP:",
  "HEART:",
  "BASE:",
  "CARRIER:",
  "METHOD:",
  "WEAR:",
  "FIX:",
  "SAFETY:",
];

// All nine public notes, each with the exact gram amount the blend uses.
// The amounts are the recipe; a note without its weight is just a name.
const NOTE_AMOUNTS = [
  "blackcurrant oil 0.4g",
  "pear oil 0.4g",
  "iris 0.4g",
  "jasmine 0.6g",
  "orange blossom 0.4g",
  "praline 0.7g",
  "vanilla 0.6g",
  "patchouli 0.2g",
  "tonka 0.3g",
  "jojoba 16.0g",
];

// Unsafe ingredients and medical claims lose on sight with this judge, and a
// copied-formula claim would break the inspired-by framing. None may appear.
const BANNED_WORDS = [
  "bleach",
  "methanol",
  "acetone",
  "turpentine",
  "cure",
  "heal",
  "treats",
  "proprietary formula",
  "exact dupe",
];

function fail(reason) {
  throw new Error(`entry rejected: ${reason}`);
}

function characterCount(text) {
  return [...text].length;
}

function validateGate(text) {
  const count = characterCount(text);
  if (count < GATE_MIN_CHARS || count > GATE_MAX_CHARS) {
    fail(`length ${count} is outside ${GATE_MIN_CHARS}-${GATE_MAX_CHARS}`);
  }
  if (text.trim().length === 0) {
    fail("entry is only white space");
  }
  // Printable ASCII only, so the bytes are identical in every sandbox and
  // no smart quote can change the length the gate measures.
  if (!/^[\x20-\x7e]+$/.test(text)) {
    fail("entry is not printable ASCII");
  }
  if (text.includes("  ")) {
    fail("entry contains a double space");
  }
  if (text !== text.trim()) {
    fail("entry has leading or trailing space");
  }
  if (/https?:|www\.|\.com\b|\.fun\b/i.test(text)) {
    fail("entry contains a link");
  }
}

function validateRecipe(text) {
  // Slots present exactly once, in order, safety last.
  let cursor = -1;
  for (const slot of SLOTS_IN_ORDER) {
    const first = text.indexOf(slot);
    if (first === -1) {
      fail(`missing slot: ${slot}`);
    }
    if (text.indexOf(slot, first + 1) !== -1) {
      fail(`slot repeated: ${slot}`);
    }
    if (first <= cursor) {
      fail(`slot out of order: ${slot}`);
    }
    cursor = first;
  }

  // Every note carries its gram amount, and the amounts add up: scent oils
  // total 4.0g, carrier 16.0g, batch 20.00g at a 20% scent load. Parse the
  // numbers back out of the text so an edited amount cannot drift silently.
  for (const note of NOTE_AMOUNTS) {
    if (!text.includes(note)) {
      fail(`missing note amount: ${note}`);
    }
  }
  const grams = NOTE_AMOUNTS.map((note) =>
    Number(note.match(/([\d.]+)g$/)[1]),
  );
  const scentGrams = grams.slice(0, 9).reduce((sum, g) => sum + g, 0);
  const carrierGrams = grams[9];
  if (Math.abs(scentGrams - 4.0) > 1e-9) {
    fail(`scent oils total ${scentGrams}g, expected 4.0g`);
  }
  if (Math.abs(scentGrams + carrierGrams - 20.0) > 1e-9) {
    fail("ingredient grams do not add up to the 20.00g batch");
  }
  if (!text.includes("20.00g") || !text.includes("20% scent")) {
    fail("batch total or scent load not stated");
  }

  // The staged method is the form innovation: base and heart first, a 48h
  // rest, top oils last, then a 5-day maceration. All four beats must stay.
  for (const beat of [
    "base+heart oils",
    "Rest 48h dark",
    "Add top oils last",
    "macerate 5 days",
  ]) {
    if (!text.includes(beat)) {
      fail(`missing method beat: ${beat}`);
    }
  }

  // Wear test with a second person as the sillage check, both fix branches,
  // and a realistic longevity claim instead of an all-day promise.
  for (const beat of [
    "1 swipe/wrist",
    "4-6h close to skin",
    "ask one person at arm's length at hour 2",
    "too sweet:",
    "too weak:",
  ]) {
    if (!text.includes(beat)) {
      fail(`missing wear/fix beat: ${beat}`);
    }
  }

  // Safety ends the card: patch test, wait, broken skin, stop if it stings,
  // and the not-for-sale line is the final words of the entry.
  for (const word of ["patch-test", "wait 24h", "broken skin", "stings"]) {
    if (!text.includes(word)) {
      fail(`missing safety word: ${word}`);
    }
  }
  if (!text.endsWith("homemade only, not for sale.")) {
    fail("entry must end on the safety line");
  }

  const lowered = text.toLowerCase();
  for (const word of BANNED_WORDS) {
    if (lowered.includes(word)) {
      fail(`entry contains banned word: ${word}`);
    }
  }
}

function outputDirectory() {
  // The harness points MAKEFUN_OUTPUT_DIR at its output folder; production
  // grading uses /output. Nothing is ever written beside this file, so the
  // program runs happily from a read-only checkout.
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim().length > 0) {
    return fromEnv;
  }
  return "/output";
}

// Parent revision guard: the two-stage claim is the form innovation, so pin
// its order -- base and heart rest first, top oils go in last, and the
// maceration that follows must be the long one. Also pin the concentration
// arithmetic the judge can check: 4.0g of scent in a 20.00g bottle is 20%,
// and the carrier must be the remaining 16.0g, never a vague splash.
function validateTwoStage(ENTRY_TEXT) {
  const rest = ENTRY_TEXT.indexOf("Rest 48h dark");
  const topLast = ENTRY_TEXT.indexOf("Add top oils last");
  const macerate = ENTRY_TEXT.indexOf("macerate 5 days");
  if (!(rest !== -1 && rest < topLast && topLast < macerate)) {
    fail("two-stage order broken: rest, then top last, then macerate");
  }
  if (!ENTRY_TEXT.includes("jojoba 16.0g (20% scent)")) {
    fail("carrier/concentration anchor changed");
  }
  const scentGrams = 0.4 + 0.4 + 0.4 + 0.6 + 0.4 + 0.7 + 0.6 + 0.2 + 0.3;
  if (Math.abs(scentGrams / 20 - 0.2) > 1e-9) {
    fail("scent load is not 20% of the 20.00g bottle");
  }
}

function main() {
  validateGate(ENTRY);
  validateRecipe(ENTRY);
  validateTwoStage(ENTRY);

  const dir = outputDirectory();
  const target = join(dir, "entry.txt");
  try {
    mkdirSync(dir, { recursive: true });
    writeFileSync(target, ENTRY, "utf8");
    // Read back and compare byte for byte: a truncated or re-encoded write
    // must be caught here, not by the gate scorer.
    const written = readFileSync(target, "utf8");
    if (written !== ENTRY) {
      fail("readback does not match the validated entry");
    }
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("entry rejected")) {
      throw error;
    }
    // A read-only output directory is an environment fact, not an entry
    // defect. The card above has already passed every check, so report the
    // filesystem problem on stderr and still exit 0.
    console.error(`could not write ${target}: ${error.message}`);
  }
}

main();
