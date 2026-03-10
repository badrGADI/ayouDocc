import * as cheerio from 'cheerio';

async function testPdfScrape() {
  const url = 'https://ijlmh.com/paper/the-pitfalls-of-fidic-contracts-a-critical-legal-analysis-of-risk-allocation-in-construction-projects/';
  console.log(`Fetching proxy for ${url}...`);
  // Add cache buster
  const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url + '?cb=' + Date.now())}`;
  const response = await fetch(proxyUrl);
  const json = await response.json();
  const htmlContent = json.contents;
  const $ = cheerio.load(htmlContent);
  
  const specificLink = $('.pdfli a').first().attr('href') || $('a span.abs-pdf').closest('a').attr('href');
  console.log('specificLink via proxy (cache busted):', specificLink);
  
  const originalUrlProxy = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
  const response2 = await fetch(originalUrlProxy);
  const json2 = await response2.json();
  const $2 = cheerio.load(json2.contents);
  const specificLink2 = $2('.pdfli a').first().attr('href') || $2('a span.abs-pdf').closest('a').attr('href');
  console.log('specificLink via proxy (standard):', specificLink2);
}

testPdfScrape().catch(console.error);
