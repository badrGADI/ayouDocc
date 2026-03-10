import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Save, FileText, Upload, Link, AlertCircle, Search, Filter, Edit, X } from 'lucide-react';
import { supabase } from './lib/supabase';

interface Author {
  name: string;
  bio: string;
}

interface Article {
  id: string;
  title: string;
  pages: string;
  doi: string;
  pdfUrl?: string;
  articleUrl?: string;
  authors: Author[];
}

interface Archive {
  id: string;
  volume: string;
  issue: string;
  year: string;
  articles: Article[];
}

export default function AdminArchives() {
  const [archives, setArchives] = useState<Archive[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [isScraping, setIsScraping] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [scrapeProgress, setScrapeProgress] = useState(0);
  const [totalToScrape, setTotalToScrape] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [scrapedData, setScrapedData] = useState<Archive | null>(null);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  
  // New States for CRUD & Filtering
  const [searchQuery, setSearchQuery] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);

  // Fetch archives on mount
  useEffect(() => {
    fetchArchives();
  }, []);

  const fetchArchives = async () => {
    try {
      setIsLoading(true);
      // Fetch archives with their associated articles
      const { data, error } = await supabase
        .from('archives')
        .select(`
          *,
          articles (*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Transform raw snake_case data to camelCase to match interface
      const formattedArchives: Archive[] = (data || []).map(arc => ({
        id: arc.id,
        volume: arc.volume,
        issue: arc.issue,
        year: arc.year,
        articles: (arc.articles || []).map((art: any) => ({
          id: art.id,
          title: art.title,
          pages: art.pages,
          doi: art.doi,
          pdfUrl: art.pdf_url,
          articleUrl: art.article_url, // add to db actually if it's there
          authors: art.authors || []
        }))
      }));
      
      setArchives(formattedArchives);
    } catch (error) {
      console.error('Error fetching archives:', error);
      addLog("Erreur de récupération des données depuis Supabase.");
    } finally {
      setIsLoading(false);
    }
  };

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`]);
  };
  
  const [newArchive, setNewArchive] = useState<Archive>({
    id: Date.now().toString(),
    volume: '',
    issue: '',
    year: new Date().getFullYear().toString(),
    articles: [],
  });

  const [currentArticle, setCurrentArticle] = useState<Article>({
    id: Date.now().toString(),
    title: '',
    pages: '',
    doi: '',
    pdfUrl: '',
    articleUrl: '',
    authors: [{ name: '', bio: '' }]
  });

  const handleArchiveChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewArchive({ ...newArchive, [e.target.name]: e.target.value });
  };

  const handleArticleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setCurrentArticle({ ...currentArticle, [e.target.name]: e.target.value });
  };

  const handleAuthorChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const updatedAuthors = [...currentArticle.authors];
    updatedAuthors[index] = { ...updatedAuthors[index], [e.target.name]: e.target.value };
    setCurrentArticle({ ...currentArticle, authors: updatedAuthors });
  };

  const addAuthor = () => {
    setCurrentArticle({
      ...currentArticle,
      authors: [...currentArticle.authors, { name: '', bio: '' }]
    });
  };

  const removeAuthor = (index: number) => {
    const updatedAuthors = currentArticle.authors.filter((_, i) => i !== index);
    setCurrentArticle({ ...currentArticle, authors: updatedAuthors });
  };

  const addArticle = () => {
    if (!currentArticle.title) return; // Simple validation
    
    setNewArchive({
      ...newArchive,
      articles: [...newArchive.articles, { ...currentArticle, id: Date.now().toString() }]
    });
    
    // Reset article form
    setCurrentArticle({
      id: Date.now().toString(),
      title: '',
      pages: '',
      doi: '',
      pdfUrl: '',
      articleUrl: '',
      authors: [{ name: '', bio: '' }]
    });
  };

  const removeArticle = (id: string) => {
    setNewArchive({
      ...newArchive,
      articles: newArchive.articles.filter(a => a.id !== id)
    });
  };

  const deleteArchive = async (id: string) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce volume et TOUS ses articles ? Cette action est irréversible.")) return;
    try {
      const { error } = await supabase.from('archives').delete().eq('id', id);
      if (error) throw error;
      setArchives(prev => prev.filter(a => a.id !== id));
      addLog(`Archive supprimée avec succès.`);
    } catch (err: any) {
      alert(`Erreur de suppression: ${err.message}`);
    }
  };

  const deleteArticle = async (id: string, archiveId: string) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer cet article ?")) return;
    try {
      const { error } = await supabase.from('articles').delete().eq('id', id);
      if (error) throw error;
      setArchives(prev => prev.map(arc => 
        arc.id === archiveId 
          ? { ...arc, articles: arc.articles.filter(a => a.id !== id) } 
          : arc
      ));
      addLog(`Article supprimé avec succès.`);
    } catch (err: any) {
      alert(`Erreur de suppression: ${err.message}`);
    }
  };

  const saveArticleEdit = async () => {
    if (!editingArticle) return;
    try {
      const { error } = await supabase.from('articles').update({
        title: editingArticle.title,
        doi: editingArticle.doi,
        pages: editingArticle.pages,
        pdf_url: editingArticle.pdfUrl
      }).eq('id', editingArticle.id);
      
      if (error) throw error;
      
      // Update local state
      setArchives(prev => prev.map(arc => ({
        ...arc,
        articles: arc.articles.map(a => 
          a.id === editingArticle.id ? editingArticle : a
        )
      })));
      setEditingArticle(null);
      addLog(`Article mis à jour avec succès.`);
    } catch (err: any) {
      alert(`Erreur de mise à jour: ${err.message}`);
    }
  };

  const saveArchive = () => {
    if (!newArchive.volume || !newArchive.year) return; // Simple validation
    
    setArchives([newArchive, ...archives]);
    setIsAdding(false);
    
    // Reset archive form
    setNewArchive({
      id: Date.now().toString(),
      volume: '',
      issue: '',
      year: new Date().getFullYear().toString(),
      articles: [],
    });
  };

  const handleScrapeUrl = async () => {
    if (!urlInput) return;
    setIsLoading(true);
    setLogs([]);
    addLog(`Démarrage de l'extraction de la page : ${urlInput}`);
    
    try {
      addLog("Contournement CORS via proxy local Vite...");
      const proxyUrl = urlInput.replace('https://ijlmh.com', '/api/ijlmh');
      const response = await fetch(proxyUrl);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const htmlContent = await response.text();

      addLog("Page téléchargée avec succès. Analyse du contenu HTML...");
      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlContent, 'text/html');

      const titleText = doc.querySelector('.cat-title')?.textContent?.trim() || '';
      let volume = 'IX';
      let issue = 'I';
      const volumeMatch = titleText.match(/Volume (.*?) – Issue (.*)/);
      if (volumeMatch) {
        volume = volumeMatch[1].trim();
        issue = volumeMatch[2].trim();
        addLog(`Archive détectée : Volume ${volume}, Numéro ${issue}`);
      }

      const preliminaryArticles: any[] = [];
      const boxes = Array.from(doc.querySelectorAll('.blog-box'));
      
      boxes.forEach((box, index) => {
        const titleElem = box.querySelector('h2 a');
        const title = titleElem?.textContent?.trim().replace(/^\d+\.\s*/, '') || '';
        const articleUrl = titleElem?.getAttribute('href') || '';

        const pagesText = box.querySelector('.page')?.textContent?.trim() || '';
        const pagesMatch = pagesText.match(/Page\s*(.*)/);
        const pages = pagesMatch ? pagesMatch[1].trim() : '';

        const doiElem = box.querySelector('.doi a');
        const doiText = doiElem?.textContent?.trim() || '';

        const authors: Author[] = [];
        const authorParas = box.querySelectorAll('.back.affil p');
        authorParas.forEach(p => {
          if (p.querySelector('.autho-img')) {
            const name = p.querySelector('.black')?.textContent?.trim() || '';
            let bioElement = p.nextElementSibling;
            let bio = '';
            
            while (bioElement && bioElement.tagName !== 'P') {
               if (bioElement.classList.contains('black') && bioElement.classList.contains('mr-10')) {
                 bio = bioElement.textContent?.trim() || '';
                 break;
               }
               bioElement = bioElement.nextElementSibling;
            }

            if (name) {
              authors.push({ name, bio });
            }
          }
        });

        if (title) {
          preliminaryArticles.push({
            title,
            pages,
            doi: doiText,
            articleUrl,
            authors: authors.length > 0 ? authors : [{ name: '', bio: '' }]
          });
        }
      });

      addLog(`${preliminaryArticles.length} articles trouvés sur la page principale.`);
      addLog("Lancement de la recherche approfondie des liens PDF...");

      setTotalToScrape(preliminaryArticles.length);
      setScrapeProgress(0);
      let completed = 0;

      setScrapedData({
        id: Date.now().toString(),
        volume,
        issue,
        year: new Date().getFullYear().toString(),
        articles: [],
      });

      const scrapedArticles: Article[] = [];

      // Process in smaller batches of 2 to totally evade proxy rate limits
      for (let i = 0; i < preliminaryArticles.length; i += 2) {
        const batch = preliminaryArticles.slice(i, i + 2);
        
        const batchResults = await Promise.all(batch.map(async (item) => {
          let pdfUrl = ''; // strictly only actual PDF files
          
          if (item.articleUrl) {
            let attempts = 0;
            const maxAttempts = 3;
            let foundPdf = false;
            
            while (attempts < maxAttempts && !foundPdf) {
              try {
                if (attempts > 0) {
                  await new Promise(resolve => setTimeout(resolve, 3000)); // wait 3s before retry
                } else {
                  // even on first attempt, slightly stagger requests in the batch
                  await new Promise(resolve => setTimeout(resolve, Math.random() * 1000));
                }
                
                let htmlText = '';
                // Fast proxy bypass using local Vite server proxy
                const articleProxyUrl = item.articleUrl.replace('https://ijlmh.com', '/api/ijlmh');
                const res = await fetch(articleProxyUrl);
                if (!res.ok) throw new Error(`Proxy HTTP error! status: ${res.status}`);
                htmlText = await res.text();
                
                if (htmlText) {
                  const p = new DOMParser();
                  const dDoc = p.parseFromString(htmlText, 'text/html');
                  const aTags = Array.from(dDoc.querySelectorAll('a'));
                  const specificLink = dDoc.querySelector('.pdfli a') || dDoc.querySelector('a span.abs-pdf')?.closest('a');
                  let foundHref = '';
                  
                  if (specificLink && specificLink.getAttribute('href')) {
                    foundHref = specificLink.getAttribute('href')!;
                  } else {
                    const found = aTags.find(a => {
                      const href = (a.getAttribute('href') || '').toLowerCase();
                      const text = (a.textContent || '').toLowerCase();
                      return href.endsWith('.pdf') || text.includes('download full paper');
                    });
                    if (found) {
                      foundHref = found.getAttribute('href') || '';
                    }
                  }

                  // Accept the link if it was found via the specific `.pdfli a` or `.abs-pdf` selector OR if it looks like a PDF
                  if (foundHref && (specificLink || foundHref.endsWith('.pdf') || foundHref.includes('wp-content/uploads'))) {
                    pdfUrl = foundHref;
                    foundPdf = true; // Found it, stop retrying
                  } else {
                    attempts++;
                  }
                } else {
                  attempts++;
                }
              } catch (err: any) {
                console.error(`Error fetching PDF for ${item.title} (Attempt ${attempts + 1})`, err);
                attempts++;
              }
            }
          }
          
          return {
            id: Date.now().toString() + Math.random().toString(),
            title: item.title,
            pages: item.pages,
            doi: item.doi,
            pdfUrl,
            articleUrl: item.articleUrl,
            authors: item.authors
          };
        }));
        
        batchResults.forEach(article => {
          scrapedArticles.push(article);
          if (article.pdfUrl) {
            addLog(`Lien PDF trouvé pour : "${article.title.substring(0, 30)}..."`);
          } else {
            addLog(`Aucun fichier .pdf trouvé sur la page de : "${article.title.substring(0, 30)}..."`);
          }
        });
        
        completed += batch.length;
        setScrapeProgress(completed);

        // Mettre à jour l'UI en temps réel avec le nouveau batch
        setScrapedData(prev => prev ? {
          ...prev,
          articles: [...scrapedArticles]
        } : null);
        
        // Large delay between batches to keep the proxy happy
        await new Promise(resolve => setTimeout(resolve, 3000));
      }

      addLog("Extraction terminée avec succès !");

      const finalDataToSave = {
        volume,
        issue,
        year: new Date().getFullYear().toString(),
        articles: scrapedArticles,
      };

      setSaveStatus('Enregistrement en cours...');
      setSaveError(null);
      await importScrapedData(finalDataToSave);

    } catch (error: any) {
      console.error("Error fetching or parsing URL:", error);
      addLog(`❌ ERREUR CRITIQUE: ${error.message || "Erreur lors de l'analyse du lien."}`);
      alert("Erreur lors de l'analyse du lien.");
      setIsLoading(false);
    }
  };

  const cancelScraping = () => {
    setIsScraping(false);
    setUrlInput('');
    setScrapedData(null);
    setScrapeProgress(0);
    setTotalToScrape(0);
    setLogs([]);
    setSaveStatus(null);
    setSaveError(null);
  };

  const importScrapedData = async (dataToImport?: any) => {
    // Determine data source (function param or state)
    const data = (dataToImport && dataToImport.volume) ? dataToImport : scrapedData;
    if (!data) return;

    addLog("Début de la sauvegarde automatique dans Supabase...");

    try {
      addLog(`Enregistrement de l'archive Volume ${data.volume} - Issue ${data.issue}...`);
      const { data: archiveData, error: archiveError } = await supabase
        .from('archives')
        .insert({
          volume: data.volume,
          issue: data.issue,
          year: data.year
        })
        .select()
        .single();
        
      if (archiveError) {
        const errObj = JSON.stringify(archiveError);
        setSaveError(`Storage archive error: ${errObj}`);
        throw archiveError;
      }
      if (!archiveData) {
        setSaveError(`Storage archive NULL data! No error was thrown but no row returned!`);
        throw new Error("No archive row returned after insert");
      }

      const articlesToInsert = [];

      for (const a of data.articles) {
        articlesToInsert.push({
          archive_id: archiveData.id,
          title: a.title,
          pages: a.pages,
          doi: a.doi,
          pdf_url: a.pdfUrl,
          authors: a.authors
        });
      }

      console.log("ArchiveData from Supabase:", archiveData);
      console.log("Articles to Insert payload:", articlesToInsert);

      const { error: articlesError } = await supabase
        .from('articles')
        .insert(articlesToInsert);

      if (articlesError) {
        const errArt = JSON.stringify(articlesError);
        setSaveError(`Articles Insert Error: ${errArt}`);
        throw articlesError;
      }

      addLog("Tous les articles ont été sauvegardés !");
      setSaveStatus("Sauvegarde terminée avec SUCCÈS ! Les données sont dans Supabase.");
      
      // Mettre à jour la vue sans la fermer pour que l'utilisateur puisse voir le résultat, 
      // mais enlever l'état de chargement
      setIsLoading(false);
      
      // Force refresh data
      fetchArchives();
    } catch (error: any) {
      console.error("Error saving to Supabase:", error);
      if (!saveError) {
        setSaveError(`Erreur inconnue lors de l'enregistrement dans Supabase : ${error.message || 'Erreur inconnue'}`);
      }
      setIsLoading(false);
    }
  };

  // Derived state for filtering
  const filteredArchives = archives.map(archive => {
    if (yearFilter && archive.year !== yearFilter) return null;

    const filteredArticles = archive.articles.filter(article => {
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
         article.title.toLowerCase().includes(q) ||
         archive.volume.toLowerCase().includes(q) ||
         archive.issue.toLowerCase().includes(q) ||
         (article.authors && article.authors.some(a => a.name.toLowerCase().includes(q)))
      );
    });

    if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const archiveMatches = archive.volume.toLowerCase().includes(q) || archive.issue.toLowerCase().includes(q);
        if (!archiveMatches && filteredArticles.length === 0) return null;
        return { ...archive, articles: archiveMatches ? archive.articles : filteredArticles };
    }

    return archive;
  }).filter(Boolean) as Archive[];

  const availableYears = Array.from(new Set(archives.map(a => String(a.year)))).sort((a, b) => (a as string).localeCompare(b as string));

  return (
    <div className="py-12 md:py-20 bg-stone-50 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <header className="mb-12 flex justify-between items-center">
          <div>
            <h2 className="text-3xl font-serif text-stone-900">Administration des Archives</h2>
            <p className="text-stone-500 mt-2">Gérez les volumes, les numéros et les articles publiés.</p>
          </div>
          {!isAdding && !isScraping && (
            <div className="flex gap-4">
              <button 
                onClick={() => setIsScraping(true)}
                className="px-6 py-3 bg-stone-100 border border-stone-300 text-stone-700 rounded-sm font-medium hover:bg-stone-200 transition-colors flex items-center"
              >
                <Link size={18} className="mr-2" />
                Scraper un Lien
              </button>
              <button 
                onClick={() => setIsAdding(true)}
                className="px-6 py-3 bg-stone-900 text-white rounded-sm font-medium hover:bg-stone-800 transition-colors flex items-center"
              >
                <Plus size={18} className="mr-2" />
                Nouveau Volume
              </button>
            </div>
          )}
        </header>

        {isScraping ? (
          <div className="bg-white border border-stone-200 rounded-sm shadow-sm p-8 max-w-5xl mx-auto">
             <div className="border-b border-stone-200 pb-6 mb-8 flex justify-between items-center">
              <h3 className="text-2xl font-serif">Scraper les thèses depuis le site</h3>
              <button onClick={cancelScraping} className="text-stone-400 hover:text-stone-900">Annuler</button>
            </div>
            
            {!scrapedData ? (
              <>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-stone-700 mb-2">Entrez l'URL de la page d'archive (ex: https://ijlmh.com/...):</label>
                  <input 
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    className="w-full border border-stone-300 rounded-sm px-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-stone-900"
                    placeholder="https://ijlmh.com/publications/volume-ix-issue-i/"
                  />
                  <p className="text-xs text-stone-500 mt-2">Le système va extraire automatiquement les informations du volume, numéro et tous les articles de cette page.</p>
                </div>

                {logs.length > 0 && (
                  <div className="mb-6 bg-stone-900 rounded-sm p-4 h-48 overflow-y-auto font-mono text-xs shadow-inner">
                    <h4 className="text-stone-400 mb-2 border-b border-stone-800 pb-1 flex items-center justify-between">
                      <span>Terminale d'Extraction</span>
                      {isLoading && <span className="animate-pulse w-2 h-2 bg-green-500 rounded-full"></span>}
                    </h4>
                    <div className="space-y-1">
                      {logs.map((log, index) => (
                        <div key={index} className="text-green-400">
                          {log}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-4">
                  <button 
                    onClick={cancelScraping}
                    className="px-6 py-3 bg-white border border-stone-300 text-stone-700 rounded-sm font-medium hover:bg-stone-50 transition-colors"
                  >
                    Annuler
                  </button>
                  <button 
                    onClick={handleScrapeUrl}
                    disabled={!urlInput || isLoading}
                    className="px-6 py-3 bg-stone-900 text-white rounded-sm font-medium hover:bg-stone-800 transition-colors flex items-center disabled:opacity-50"
                  >
                    {isLoading ? (
                      totalToScrape > 0 ? `Recherche PDFs (${scrapeProgress}/${totalToScrape})...` : "Extraction de la page..."
                    ) : (
                      <>
                        <Upload size={18} className="mr-2" />
                        Lancer l'extraction
                      </>
                    )}
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-6">
                <div className="bg-stone-50 p-4 border border-stone-200 rounded-sm">
                  <h4 className="font-bold text-stone-800 text-lg mb-2">Données Extraites avec Succès !</h4>
                  <p className="text-stone-600 text-sm">
                    <strong>Volume:</strong> {scrapedData.volume} | <strong>Issue:</strong> {scrapedData.issue} | <strong>Année:</strong> {scrapedData.year}
                  </p>
                  <p className="text-stone-600 text-sm mt-1">
                    <strong>Nombre d'articles extraits:</strong> {scrapedData.articles.length}
                  </p>
                </div>
                
                <h4 className="font-serif text-xl border-b border-stone-200 pb-2">Tableau des Articles Associés</h4>
                
                <div className="overflow-x-auto border border-stone-200 rounded-sm max-h-[600px] overflow-y-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-stone-100 text-stone-700 font-medium sticky top-0 shadow-sm border-b border-stone-200">
                      <tr>
                        <th className="px-4 py-3">#</th>
                        <th className="px-4 py-3 flex-1 min-w-[250px]">Titre</th>
                        <th className="px-4 py-3">Auteurs</th>
                        <th className="px-4 py-3">Pages</th>
                        <th className="px-4 py-3 min-w-[200px]">Liens</th>
                        <th className="px-4 py-3">PDF</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200">
                      {scrapedData.articles.map((article, idx) => (
                        <tr key={article.id} className="hover:bg-stone-50 bg-white">
                          <td className="px-4 py-3 font-medium text-stone-500">{idx + 1}</td>
                          <td className="px-4 py-3 font-semibold text-stone-800">{article.title}</td>
                          <td className="px-4 py-3">
                            {article.authors.map(a => a.name).join(', ')}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">{article.pages}</td>
                          <td className="px-4 py-3">
                            <div className="flex flex-col gap-1">
                              {article.doi && <a href={article.doi} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-xs shrink-0">Lien DOI</a>}
                              {article.articleUrl && <a href={article.articleUrl} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline text-xs shrink-0">Lien vers la Thèse</a>}
                            </div>
                          </td>
                          <td className="px-4 py-3 min-w-[200px]">
                            {article.pdfUrl ? (
                              <div className="flex flex-col gap-2">
                                <a href={article.pdfUrl} target="_blank" rel="noopener noreferrer" className="text-red-600 hover:underline font-medium text-xs flex items-center">
                                  Lien Original <span className="ml-1 text-[10px]">&#8599;</span>
                                </a>
                                <div className="h-32 w-full border border-stone-200 overflow-hidden bg-stone-100 relative group">
                                  <iframe 
                                    src={article.pdfUrl.replace('https://ijlmh.com', '/api/ijlmh')} 
                                    className="w-full h-full object-cover scale-[0.3] origin-top-left"
                                    title={`PDF Preview ${idx}`}
                                  />
                                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all flex items-center justify-center pointer-events-none">
                                    <span className="bg-black bg-opacity-70 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                      Aperçu
                                    </span>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <span className="text-stone-400 italic">Non trouvé</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {saveStatus && !saveError && (
                  <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-sm text-green-800 font-medium">
                    ✅ {saveStatus}
                  </div>
                )}
                
                {saveError && (
                  <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-sm text-red-800 font-mono text-sm whitespace-pre-wrap break-words">
                    ❌ ERREUR SUPABASE:<br/>
                    {saveError}
                  </div>
                )}

                <div className="flex justify-end gap-4 mt-6">
                  <button 
                    onClick={cancelScraping}
                    className="px-6 py-3 bg-stone-900 text-white rounded-sm font-medium hover:bg-stone-800 transition-colors"
                  >
                    Fermer la vue
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : isAdding ? (
          <div className="bg-white border border-stone-200 rounded-sm shadow-sm p-8 max-w-4xl mx-auto">
            <div className="border-b border-stone-200 pb-6 mb-8 flex justify-between items-center">
              <h3 className="text-2xl font-serif">Ajouter une nouvelle archive</h3>
              <button onClick={() => setIsAdding(false)} className="text-stone-400 hover:text-stone-900">Annuler</button>
            </div>

            {/* Archive Meta Details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">Volume (ex: IX)</label>
                <input 
                  type="text" 
                  name="volume"
                  value={newArchive.volume}
                  onChange={handleArchiveChange}
                  className="w-full border border-stone-300 rounded-sm px-4 py-2 focus:outline-none focus:ring-1 focus:ring-stone-900"
                  placeholder="Volume..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">Issue (ex: I)</label>
                <input 
                  type="text" 
                  name="issue"
                  value={newArchive.issue}
                  onChange={handleArchiveChange}
                  className="w-full border border-stone-300 rounded-sm px-4 py-2 focus:outline-none focus:ring-1 focus:ring-stone-900"
                  placeholder="Numéro/Issue..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">Année de Publication</label>
                <input 
                  type="text" 
                  name="year"
                  value={newArchive.year}
                  onChange={handleArchiveChange}
                  className="w-full border border-stone-300 rounded-sm px-4 py-2 focus:outline-none focus:ring-1 focus:ring-stone-900"
                />
              </div>
            </div>

            {/* Articles List for this Archive */}
            <div className="mb-10">
              <h4 className="text-lg font-serif mb-4 flex items-center">
                <FileText size={18} className="mr-2 text-stone-400"/>
                Articles associés ({newArchive.articles.length})
              </h4>
              
              {newArchive.articles.length === 0 ? (
                <div className="bg-stone-50 border border-dashed border-stone-300 rounded-sm p-6 text-center text-stone-500 text-sm">
                  Aucun article ajouté à cette archive pour le moment.
                </div>
              ) : (
                <div className="space-y-4">
                  {newArchive.articles.map((article, idx) => (
                    <div key={article.id} className="border border-stone-200 p-4 rounded-sm flex justify-between items-start bg-stone-50">
                      <div>
                        <p className="font-medium text-stone-900">{idx + 1}. {article.title}</p>
                        <p className="text-xs text-stone-500 mt-1">Pages: {article.pages} | DOI: {article.doi}</p>
                        <p className="text-xs text-stone-500 mt-1">{article.authors.length} Auteur(s)</p>
                      </div>
                      <button onClick={() => removeArticle(article.id)} className="text-red-500 hover:text-red-700 p-2">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add New Article Form */}
            <div className="bg-stone-50 border border-stone-200 p-6 rounded-sm mb-8">
              <h4 className="text-md font-bold text-stone-900 mb-6">Ajouter un article</h4>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-stone-700 mb-1">Titre de l'article</label>
                  <input 
                    type="text" 
                    name="title"
                    value={currentArticle.title}
                    onChange={handleArticleChange}
                    className="w-full border border-stone-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-stone-900"
                  />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Plage de pages (ex: 01 - 24)</label>
                    <input 
                      type="text" 
                      name="pages"
                      value={currentArticle.pages}
                      onChange={handleArticleChange}
                      className="w-full border border-stone-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-stone-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Lien DOI</label>
                    <input 
                      type="text" 
                      name="doi"
                      value={currentArticle.doi}
                      onChange={handleArticleChange}
                      className="w-full border border-stone-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-stone-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1">Lien PDF (Optionnel)</label>
                    <input 
                      type="text" 
                      name="pdfUrl"
                      value={currentArticle.pdfUrl || ''}
                      onChange={handleArticleChange}
                      className="w-full border border-stone-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-stone-900"
                      placeholder="https://.../article.pdf"
                    />
                  </div>
                </div>

                {/* Authors Section */}
                <div className="mt-6 border-t border-stone-200 pt-4">
                  <div className="flex justify-between items-center mb-4">
                    <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider">Auteurs</label>
                    <button 
                      onClick={addAuthor}
                      className="text-xs font-medium text-stone-600 hover:text-stone-900 flex items-center"
                    >
                      <Plus size={14} className="mr-1" /> Ajouter
                    </button>
                  </div>
                  
                  {currentArticle.authors.map((author, index) => (
                    <div key={index} className="flex gap-3 mb-3 items-start">
                      <div className="flex-1 space-y-2">
                        <input 
                          type="text" 
                          name="name"
                          value={author.name}
                          onChange={(e) => handleAuthorChange(index, e)}
                          placeholder="Nom de l'auteur..."
                          className="w-full border border-stone-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-stone-900"
                        />
                        <input 
                          type="text" 
                          name="bio"
                          value={author.bio}
                          onChange={(e) => handleAuthorChange(index, e)}
                          placeholder="Biographie ou Institution..."
                          className="w-full border border-stone-300 rounded-sm px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-stone-900 opacity-80"
                        />
                      </div>
                      {currentArticle.authors.length > 1 && (
                        <button 
                          onClick={() => removeAuthor(index)}
                          className="p-2 text-stone-400 hover:text-red-500 mt-1"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                
                <div className="flex justify-end pt-4">
                  <button 
                    onClick={addArticle}
                    className="px-4 py-2 bg-stone-200 text-stone-800 rounded-sm text-sm font-medium hover:bg-stone-300 transition-colors"
                  >
                    Valider l'article
                  </button>
                </div>
              </div>
            </div>

            {/* Save Archive Action */}
            <div className="border-t border-stone-200 pt-8 flex justify-end gap-4 mt-8">
              <button 
                onClick={() => setIsAdding(false)}
                className="px-6 py-3 bg-white border border-stone-300 text-stone-700 rounded-sm font-medium hover:bg-stone-50 transition-colors"
              >
                Annuler
              </button>
              <button 
                onClick={saveArchive}
                disabled={!newArchive.volume || !newArchive.year}
                className="px-6 py-3 bg-stone-900 text-white rounded-sm font-medium hover:bg-stone-800 transition-colors flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save size={18} className="mr-2" />
                Sauvegarder l'Archive
              </button>
            </div>
            
          </div>
        ) : (
          /* List Existing Archives */
          <div className="grid grid-cols-1 gap-6">
            <div className="bg-white border border-stone-200 p-4 rounded-sm flex flex-col md:flex-row gap-4 justify-between items-center mb-6 shadow-sm">
              <div className="relative w-full md:w-1/2">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search size={16} className="text-stone-400" />
                </div>
                <input
                  type="text"
                  placeholder="Rechercher par titre, auteur, volume..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-full border border-stone-300 rounded-sm px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-stone-900"
                />
              </div>
              <div className="flex gap-4 w-full md:w-auto">
                <div className="relative w-full md:w-48">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Filter size={16} className="text-stone-400" />
                  </div>
                  <select
                    value={yearFilter}
                    onChange={(e) => setYearFilter(e.target.value)}
                    className="pl-10 w-full border border-stone-300 rounded-sm px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-stone-900 bg-white"
                  >
                    <option value="">Toutes les années</option>
                    {availableYears.map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {filteredArchives.length === 0 ? (
              <div className="bg-white border border-stone-200 rounded-sm p-12 text-center shadow-sm">
                <FileText size={48} className="mx-auto text-stone-300 mb-4" />
                <h3 className="text-xl font-serif text-stone-800 mb-2">Aucune archive trouvée</h3>
                <p className="text-stone-500 mb-6">{archives.length === 0 ? "Commencez par ajouter votre premier volume." : "Aucun résultat ne correspond à votre recherche."}</p>
                {archives.length === 0 && (
                  <button 
                    onClick={() => setIsAdding(true)}
                    className="px-6 py-2 bg-stone-900 text-white rounded-sm font-medium hover:bg-stone-800 inline-flex items-center text-sm"
                  >
                    <Plus size={16} className="mr-2" />
                    Ajouter un volume
                  </button>
                )}
              </div>
            ) : (
              filteredArchives.map(archive => (
                <div key={archive.id} className="bg-white border border-stone-200 rounded-sm shadow-sm overflow-hidden mb-6">
                  <div className="bg-stone-100 px-6 py-4 flex justify-between items-center border-b border-stone-200">
                    <div>
                      <h3 className="text-lg font-serif font-bold text-stone-900">Volume {archive.volume} - Issue {archive.issue}</h3>
                      <p className="text-sm text-stone-500">Année {archive.year} • {archive.articles.length} Article(s)</p>
                    </div>
                    <button 
                      onClick={() => deleteArchive(archive.id)}
                      className="text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-sm text-xs font-medium transition-colors flex items-center"
                    >
                      <Trash2 size={14} className="mr-1"/> Supprimer
                    </button>
                  </div>
                  <div className="p-0">
                    {archive.articles.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left">
                          <thead className="bg-stone-50 text-stone-700 font-medium border-b border-stone-200">
                            <tr>
                              <th className="px-6 py-3 min-w-[300px]">Titre de l'Article</th>
                              <th className="px-6 py-3 min-w-[150px]">Pages & Liens</th>
                              <th className="px-6 py-3">Auteurs</th>
                              <th className="px-6 py-3">Document</th>
                              <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-stone-100">
                            {archive.articles.map((article, idx) => (
                              <tr key={article.id} className="hover:bg-stone-50 relative group">
                                <td className="px-6 py-4 font-medium text-stone-800">
                                  {editingArticle?.id === article.id ? (
                                    <input 
                                      type="text" 
                                      value={editingArticle.title}
                                      onChange={(e) => setEditingArticle({...editingArticle, title: e.target.value})}
                                      className="w-full border border-stone-300 rounded px-2 py-1 text-sm font-normal"
                                    />
                                  ) : article.title}
                                </td>
                                <td className="px-6 py-4">
                                  {editingArticle?.id === article.id ? (
                                    <div className="space-y-2">
                                      <input 
                                        type="text" 
                                        placeholder="Pages"
                                        value={editingArticle.pages}
                                        onChange={(e) => setEditingArticle({...editingArticle, pages: e.target.value})}
                                        className="w-full border border-stone-300 rounded px-2 py-1 text-xs"
                                      />
                                      <input 
                                        type="text" 
                                        placeholder="DOI URL"
                                        value={editingArticle.doi}
                                        onChange={(e) => setEditingArticle({...editingArticle, doi: e.target.value})}
                                        className="w-full border border-stone-300 rounded px-2 py-1 text-xs"
                                      />
                                    </div>
                                  ) : (
                                    <div className="flex flex-col gap-1 text-xs text-stone-600">
                                      <span>p. {article.pages}</span>
                                      {article.doi && (
                                        <a href={article.doi} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline inline-flex items-center">
                                          Lien DOI
                                        </a>
                                      )}
                                      {article.articleUrl && (
                                        <a href={article.articleUrl} target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline inline-flex items-center">
                                          Thèse Originale
                                        </a>
                                      )}
                                    </div>
                                  )}
                                </td>
                                <td className="px-6 py-4 text-xs text-stone-600 whitespace-pre-wrap max-w-xs leading-relaxed">
                                  {article.authors.map(a => `${a.name}${a.bio ? ` (${a.bio})` : ''}`).join('\n')}
                                </td>
                                <td className="px-6 py-4">
                                  {editingArticle?.id === article.id ? (
                                    <input 
                                      type="text" 
                                      placeholder="Lien PDF"
                                      value={editingArticle.pdfUrl || ''}
                                      onChange={(e) => setEditingArticle({...editingArticle, pdfUrl: e.target.value})}
                                      className="w-full border border-stone-300 rounded px-2 py-1 text-xs"
                                    />
                                  ) : article.pdfUrl ? (
                                    <a 
                                      href={article.pdfUrl} 
                                      target="_blank" 
                                      rel="noopener noreferrer" 
                                      className="inline-flex items-center px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-sm border border-red-100 transition-colors text-xs font-medium whitespace-nowrap"
                                    >
                                      Ouvrir le PDF
                                    </a>
                                  ) : (
                                    <span className="text-stone-400 text-xs italic">Aucun PDF</span>
                                  )}
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    {editingArticle?.id === article.id ? (
                                      <>
                                        <button onClick={saveArticleEdit} className="text-green-600 hover:text-green-800 p-1 bg-green-50 rounded">
                                          <Save size={14} />
                                        </button>
                                        <button onClick={() => setEditingArticle(null)} className="text-stone-500 hover:text-stone-800 p-1 bg-stone-100 rounded">
                                          <X size={14} />
                                        </button>
                                      </>
                                    ) : (
                                      <>
                                        <button onClick={() => setEditingArticle(article)} className="text-blue-600 hover:text-blue-800 p-1 bg-blue-50 rounded" title="Modifier">
                                          <Edit size={14} />
                                        </button>
                                        <button onClick={() => deleteArticle(article.id, archive.id)} className="text-red-500 hover:text-red-700 p-1 bg-red-50 rounded" title="Supprimer l'article">
                                          <Trash2 size={14} />
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="text-sm text-stone-500 italic p-6">Aucun article correspond à votre recherche dans ce volume.</p>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
