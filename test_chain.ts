import * as cheerio from 'cheerio';

async function testFullChain() {
  const urlInput = "https://ijlmh.com/publications/volume-ix-issue-i/";
  console.log(`Fetching volume page via codetabs...`);

  const response = await fetch(`https://api.codetabs.com/v1/proxy/?quest=${encodeURIComponent(urlInput)}`);
  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
  const htmlContent = await response.text();

  const $ = cheerio.load(htmlContent);
  const preliminaryArticles: any[] = [];
  $('.blog-box').each((i, box) => {
    const titleElem = $(box).find('h2 a');
    const articleUrl = titleElem.attr('href') || '';
    if (articleUrl) {
      preliminaryArticles.push({ articleUrl });
    }
  });

  console.log(`Found ${preliminaryArticles.length} articles`);
  
  if (preliminaryArticles.length > 0) {
    const articleUrl = preliminaryArticles[0].articleUrl;
    console.log(`\nFetching first article: ${articleUrl}`);
    
    const res = await fetch(`https://api.codetabs.com/v1/proxy/?quest=${encodeURIComponent(articleUrl)}`);
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const detailHtml = await res.text();
    
    const $detail = cheerio.load(detailHtml);
    const specificLink = $detail('.pdfli a').first().attr('href') || $detail('a span.abs-pdf').closest('a').attr('href');
    
    let foundHref = specificLink || '';
    if (!foundHref) {
       $detail('a').each((i, a) => {
         const href = ($(a).attr('href') || '').toLowerCase();
         const text = ($(a).text() || '').toLowerCase();
         if (href.endsWith('.pdf') || text.includes('download full paper')) {
           foundHref = $(a).attr('href') || '';
           return false; // break loop
         }
       });
    }
    
    console.log('Final resolved PDF logic link:', foundHref);
  }
}

testFullChain().catch(console.error);
