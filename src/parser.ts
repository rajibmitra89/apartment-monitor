import { RawUnit } from './scraper.js';

export interface DenUnit {
  id: string;
  name: string;
  price: string;
  beds: string;
  baths: string;
  sqft: string;
  availability: string;
  rawText: string;
}

export function filterDenUnits(units: RawUnit[]): DenUnit[] {
  const denUnits: DenUnit[] = [];

  for (const unit of units) {
    const textLower = unit.text.toLowerCase();
    const nameLower = unit.name.toLowerCase();

    // Skip units that are not actually available
    // "Notify Me" means the unit type exists but no units are available
    const isNotAvailable = textLower.includes('notify me') ||
                           textLower.includes('join waitlist') ||
                           textLower.includes('waitlist');

    // Must have a price to be considered available
    const hasPrice = unit.price !== '';

    if (isNotAvailable || !hasPrice) {
      continue;
    }

    // Check if any field contains "den" (case-insensitive)
    const hasDen = textLower.includes('den') ||
                   nameLower.includes('den') ||
                   // Also check common patterns like "1BR + Den" or "1 Bed + Den"
                   /\d\s*(?:br|bed|bedroom)\s*\+?\s*den/i.test(unit.text) ||
                   /den\s*$/i.test(unit.name);

    if (hasDen) {
      denUnits.push({
        id: unit.id,
        name: unit.name,
        price: unit.price,
        beds: unit.beds,
        baths: unit.baths,
        sqft: unit.sqft,
        availability: unit.availability,
        rawText: unit.text,
      });
    }
  }

  console.log(`Found ${denUnits.length} available DEN units out of ${units.length} total listings`);
  return denUnits;
}

export function formatUnitSummary(unit: DenUnit): string {
  const parts: string[] = [];

  parts.push(`Unit: ${unit.name}`);

  if (unit.beds) {
    parts.push(`${unit.beds} Bed`);
  }
  if (unit.baths) {
    parts.push(`${unit.baths} Bath`);
  }
  if (unit.sqft) {
    parts.push(`${unit.sqft} sqft`);
  }
  if (unit.price) {
    parts.push(`${unit.price}/mo`);
  }
  if (unit.availability) {
    parts.push(`Available: ${unit.availability}`);
  }

  return parts.join(' | ');
}
