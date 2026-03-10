import * as cheerio from 'cheerio';
import fs from 'fs';

async function scrape() {
  const url = 'https://ijlmh.com/publications/volume-ix-issue-i/';
  console.log(`Fetching ${url}...`);
  const response = await fetch(url);
  const htmlContent = await response.text();
  
  const $ = cheerio.load(htmlContent);

  const titleText = $('.cat-title').text().trim();
  let volume = "IX";
  let issue = "I";
  
  const volumeMatch = titleText.match(/Volume (.*?) – Issue (.*)/);
  if (volumeMatch) {
    volume = volumeMatch[1].trim();
    issue = volumeMatch[2].trim();
  }

  const articles: any[] = [];
  const blogBoxes = $('.blog-box').toArray();
  
  // Extract basic info first
  for (let index = 0; index < blogBoxes.length; index++) {
    const element = blogBoxes[index];
    const titleElem = $(element).find('h2 a');
    const title = titleElem.text().trim().replace(/^\d+\.\s*/, '');
    const articleUrl = titleElem.attr('href');

    const pagesText = $(element).find('.page').text().trim();
    const pagesMatch = pagesText.match(/Page\s*(.*)/);
    const pages = pagesMatch ? pagesMatch[1].trim() : '';

    const doiText = $(element).find('.doi a').text().trim();

    const authors: any[] = [];
    $(element).find('.back.affil p:has(.autho-img)').each((i, el) => {
      const name = $(el).find('.black').text().trim();
      let bio = $(el).next('.black.mr-10').text().trim();
      
      if (!bio) {
        bio = $(el).nextAll('.black.mr-10').first().text().trim();
      }

      if (name) {
        authors.push({ name, bio });
      }
    });

    articles.push({
      id: crypto.randomUUID(),
      title,
      pages,
      doi: doiText,
      articleUrl,
      pdfUrl: '',
      authors,
    });
  }

  // Fetch PDFs concurrently with limit
  const limit = 5;
  let active = 0;
  let currentIndex = 0;

  await new Promise<void>((resolve) => {
    const next = async () => {
      if (currentIndex >= articles.length && active === 0) {
        resolve();
        return;
      }
      
      while (active < limit && currentIndex < articles.length) {
        const articleIndex = currentIndex++;
        const article = articles[articleIndex];
        active++;
        
        fetchPdfUrl(article.articleUrl, articleIndex + 1, articles.length)
          .then((pdfUrl) => {
            article.pdfUrl = pdfUrl;
          })
          .catch((err) => {
            console.error(`Failed to fetch PDF for ${article.articleUrl}`, err);
          })
          .finally(() => {
            active--;
            next();
          });
      }
    };
    
    next();
  });

  const archive = {
    id: crypto.randomUUID(),
    volume,
    issue,
    year: '2026',
    articles,
  };

  fs.writeFileSync('output.json', JSON.stringify(archive, null, 2), 'utf8');
  console.log(`Successfully scraped ${articles.length} articles and saved to output.json`);
}

async function fetchPdfUrl(url: string | undefined, index: number, total: number): Promise<string> {
  if (!url) return '';
  console.log(`[${index}/${total}] Fetching ${url}`);
  const res = await fetch(url);
  const html = await res.text();
  const $ = cheerio.load(html);
  
  let pdfUrl = '';
  $('a').each((i, el) => {
    const href = $(el).attr('href');
    if (href && href.toLowerCase().endsWith('.pdf')) {
      pdfUrl = href;
    }
  });
  return pdfUrl;
}

scrape().catch(console.error);
