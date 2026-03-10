import fs from 'fs';
import * as cheerio from 'cheerio';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const htmlContent = fs.readFileSync(path.join(__dirname, 'data.html'), 'utf8');
const $ = cheerio.load(htmlContent);

const volumeMatch = $('.cat-title').text().trim().match(/Volume (.*) – Issue (.*)/);
const volume = volumeMatch ? volumeMatch[1] : '';
const issue = volumeMatch ? volumeMatch[2] : '';

const articles: any[] = [];

$('.blog-box').each((index, element) => {
  const titleElem = $(element).find('h2 a');
  const title = titleElem.text().trim().replace(/^\d+\.\s*/, '');
  const pdfUrl = titleElem.attr('href');

  const pagesText = $(element).find('.page').text().trim();
  const pagesMatch = pagesText.match(/Page\s*(.*)/);
  const pages = pagesMatch ? pagesMatch[1].trim() : '';

  const doiText = $(element).find('.doi a').text().trim();

  const authors: any[] = [];
  $(element).find('.back.affil p:has(.autho-img)').each((i, el) => {
    const name = $(el).find('.black').text().trim();
    const bio = $(el).next('.black.mr-10').text().trim();
    if (name) {
      authors.push({ name, bio });
    }
  });

  articles.push({
    id: (index + 1).toString(),
    title,
    pages,
    doi: doiText,
    pdfUrl,
    authors,
  });
});

const archive = {
  id: Date.now().toString(),
  volume,
  issue,
  year: '2026',
  articles,
};

fs.writeFileSync(path.join(__dirname, 'output.json'), JSON.stringify(archive, null, 2), 'utf8');
console.log(`Successfully scraped ${articles.length} articles.`);
