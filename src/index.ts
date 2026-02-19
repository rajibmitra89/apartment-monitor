import 'dotenv/config';
import { scrapeApartments } from './scraper.js';
import { filterDenUnits, formatUnitSummary } from './parser.js';
import { loadSeenUnits, saveSeenUnits, findNewUnits, updateSeenUnits } from './storage.js';
import { sendNotification } from './notifier.js';

async function main(): Promise<void> {
  console.log('='.repeat(50));
  console.log('Apartment Monitor - The Brooklyner');
  console.log(`Started at: ${new Date().toISOString()}`);
  console.log('='.repeat(50));

  try {
    // Step 1: Scrape the apartment listings
    console.log('\n📡 Step 1: Scraping apartment listings...');
    const allUnits = await scrapeApartments();

    if (allUnits.length === 0) {
      console.log('⚠️  No units found on the page. The page structure may have changed.');
      return;
    }

    // Step 2: Filter for DEN units
    console.log('\n🔍 Step 2: Filtering for DEN units...');
    const denUnits = filterDenUnits(allUnits);

    if (denUnits.length === 0) {
      console.log('ℹ️  No DEN units currently available.');
    } else {
      console.log('\nCurrent DEN units:');
      denUnits.forEach(unit => {
        console.log(`  - ${formatUnitSummary(unit)}`);
      });
    }

    // Step 3: Load previously seen units
    console.log('\n📂 Step 3: Loading previously seen units...');
    const seenUnitIds = loadSeenUnits();

    // Step 4: Find new units
    console.log('\n🆕 Step 4: Finding new units...');
    const newUnits = findNewUnits(denUnits, seenUnitIds);

    if (newUnits.length > 0) {
      console.log('\n✨ NEW DEN units found:');
      newUnits.forEach(unit => {
        console.log(`  ⭐ ${formatUnitSummary(unit)}`);
      });

      // Step 5: Send notification
      console.log('\n📧 Step 5: Sending email notification...');
      await sendNotification(newUnits);
    } else {
      console.log('\nNo new DEN units since last check.');
    }

    // Step 6: Update seen units
    console.log('\n💾 Step 6: Updating seen units...');
    const updatedSeenIds = updateSeenUnits(seenUnitIds, denUnits);
    saveSeenUnits(updatedSeenIds);

    console.log('\n' + '='.repeat(50));
    console.log('✅ Check completed successfully!');
    console.log('='.repeat(50));

  } catch (error) {
    console.error('\n❌ Error during apartment check:', error);
    process.exit(1);
  }
}

main();
