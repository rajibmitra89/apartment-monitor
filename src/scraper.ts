import { chromium, Browser, Page } from 'playwright';

export interface RawUnit {
  id: string;
  name: string;
  text: string;
  price: string;
  beds: string;
  baths: string;
  sqft: string;
  availability: string;
}

const TARGET_URL = 'https://www.equityapartments.com/new-york-city/brooklyn/the-brooklyner-apartments';

export async function scrapeApartments(): Promise<RawUnit[]> {
  let browser: Browser | null = null;

  try {
    console.log('Launching browser...');
    browser = await chromium.launch({
      headless: true,
    });

    const context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
      viewport: { width: 1920, height: 1080 },
    });

    const page = await context.newPage();

    console.log(`Navigating to ${TARGET_URL}...`);
    await page.goto(TARGET_URL, {
      waitUntil: 'networkidle',
      timeout: 60000
    });

    // Wait for the unit availability section to load
    console.log('Waiting for unit listings to load...');
    await page.waitForSelector('[data-selenium-id="UnitList"], .unit-list, .availability-list', {
      timeout: 30000
    }).catch(() => {
      console.log('Primary selectors not found, trying alternatives...');
    });

    // Give extra time for dynamic content
    await page.waitForTimeout(3000);

    // Extract unit data
    const units = await page.evaluate(() => {
      const results: RawUnit[] = [];

      // Try multiple selector patterns that Equity Apartments might use
      const unitSelectors = [
        '[data-selenium-id="AvailableUnitsTab"] .unit-item',
        '.unit-list .unit-item',
        '.availability-item',
        '[class*="UnitCard"]',
        '[class*="unit-card"]',
        '.floor-plan-unit',
        '[data-unit-id]',
        '.unit'
      ];

      let unitElements: Element[] = [];
      for (const selector of unitSelectors) {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
          unitElements = Array.from(elements);
          console.log(`Found ${elements.length} units with selector: ${selector}`);
          break;
        }
      }

      // If no specific unit elements found, try to extract from the page structure
      if (unitElements.length === 0) {
        // Look for any repeating elements that might contain unit info
        const possibleContainers = document.querySelectorAll('[class*="unit"], [class*="Unit"], [class*="listing"], [class*="Listing"]');
        unitElements = Array.from(possibleContainers);
      }

      unitElements.forEach((element, index) => {
        const text = element.textContent || '';

        // Extract price - look for $ followed by numbers
        const priceMatch = text.match(/\$[\d,]+/);
        const price = priceMatch ? priceMatch[0] : '';

        // Extract beds/baths
        const bedsMatch = text.match(/(\d+)\s*(?:bed|br|bedroom)/i);
        const bathsMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:bath|ba)/i);

        // Extract square footage
        const sqftMatch = text.match(/([\d,]+)\s*(?:sq\.?\s*ft|sqft|sf)/i);

        // Extract availability date
        const availMatch = text.match(/(?:available|avail|move.?in)[:\s]*([A-Za-z]+\s+\d+|\d+\/\d+(?:\/\d+)?|now|immediately)/i);

        // Try to get unit name/number
        const unitNameMatch = text.match(/(?:unit|apt|#)\s*([A-Z0-9-]+)/i);
        const name = unitNameMatch ? unitNameMatch[1] : `Unit-${index + 1}`;

        // Generate unique ID
        const id = element.getAttribute('data-unit-id') ||
                   element.getAttribute('id') ||
                   `unit-${name}-${price}`.replace(/[^a-zA-Z0-9]/g, '-');

        results.push({
          id,
          name,
          text: text.trim().substring(0, 500), // Limit text length
          price,
          beds: bedsMatch ? bedsMatch[1] : '',
          baths: bathsMatch ? bathsMatch[1] : '',
          sqft: sqftMatch ? sqftMatch[1] : '',
          availability: availMatch ? availMatch[1] : '',
        });
      });

      return results;
    });

    console.log(`Scraped ${units.length} units from page`);
    return units;

  } catch (error) {
    console.error('Error scraping apartments:', error);
    throw error;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}
