import * as fs from 'fs';
import * as path from 'path';
import { DenUnit } from './parser.js';

const DATA_DIR = path.join(process.cwd(), 'data');
const SEEN_UNITS_FILE = path.join(DATA_DIR, 'seen-units.json');

interface SeenUnitsData {
  lastChecked: string;
  unitIds: string[];
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function loadSeenUnits(): Set<string> {
  ensureDataDir();

  try {
    if (fs.existsSync(SEEN_UNITS_FILE)) {
      const data = JSON.parse(fs.readFileSync(SEEN_UNITS_FILE, 'utf-8')) as SeenUnitsData;
      console.log(`Loaded ${data.unitIds.length} previously seen units (last checked: ${data.lastChecked})`);
      return new Set(data.unitIds);
    }
  } catch (error) {
    console.warn('Could not load seen units file, starting fresh:', error);
  }

  return new Set();
}

export function saveSeenUnits(unitIds: Set<string>): void {
  ensureDataDir();

  const data: SeenUnitsData = {
    lastChecked: new Date().toISOString(),
    unitIds: Array.from(unitIds),
  };

  fs.writeFileSync(SEEN_UNITS_FILE, JSON.stringify(data, null, 2));
  console.log(`Saved ${unitIds.size} seen units to ${SEEN_UNITS_FILE}`);
}

export function findNewUnits(currentUnits: DenUnit[], seenUnitIds: Set<string>): DenUnit[] {
  const newUnits = currentUnits.filter(unit => !seenUnitIds.has(unit.id));
  console.log(`Found ${newUnits.length} NEW den units (not seen before)`);
  return newUnits;
}

export function updateSeenUnits(seenUnitIds: Set<string>, currentUnits: DenUnit[]): Set<string> {
  const updated = new Set(seenUnitIds);
  for (const unit of currentUnits) {
    updated.add(unit.id);
  }
  return updated;
}
