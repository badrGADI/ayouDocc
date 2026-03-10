/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Menu, 
  X, 
  BookOpen, 
  Send, 
  Layers, 
  CreditCard, 
  Users, 
  Mail, 
  ChevronRight, 
  ExternalLink,
  Globe,
  Award,
  FileText,
  Search,
  CheckCircle,
  MessageCircle,
  ArrowLeft,
  Settings
} from 'lucide-react';

import AdminArchives from './AdminArchives';
import { supabase } from './lib/supabase';

type Page = 'home' | 'submissions' | 'issues' | 'payment' | 'editorial' | 'contact' | 'indexing' | 'admin-archives';

export default function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  // Close menu on page change
  useEffect(() => {
    setIsMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const navItems = [
    { id: 'home', path: '/', label: 'Accueil', icon: Globe },
    { id: 'submissions', path: '/submissions', label: 'Soumissions', icon: Send },
    { id: 'indexing', path: '/indexing', label: 'Indexation', icon: Search },
    { id: 'issues', path: '/issues', label: 'Les Numéros', icon: Layers },
    { id: 'payment', path: '/payment', label: 'Paiement', icon: CreditCard },
    { id: 'editorial', path: '/editorial', label: 'Comité Éditorial', icon: Users },
    { id: 'contact', path: '/contact', label: 'Contact', icon: Mail },
    { id: 'admin-archives', path: '/admin-archives', label: 'Admin', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#fcfbf7]/90 backdrop-blur-md border-b border-stone-200/50 shadow-sm transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20">
          <div className="flex justify-between items-center h-full">
            <Link 
              to="/"
              className="flex items-center cursor-pointer group h-full" 
            >
              <div className="bg-gradient-to-br from-stone-800 to-stone-900 text-white p-2.5 rounded-lg shadow-sm mr-3 group-hover:shadow-md transition-all group-hover:scale-[1.05] duration-300">
                <BookOpen size={22} strokeWidth={2.2} />
              </div>
              <div className="flex flex-col justify-center">
                <h1 className="text-xl lg:text-2xl font-serif font-bold leading-none tracking-tight text-stone-900">
                  IJLMH
                </h1>
                <p className="text-[9px] uppercase tracking-[0.25em] font-bold text-stone-400 mt-1 hidden sm:block">
                  International Journal
                </p>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden xl:flex h-full space-x-4 lg:space-x-8">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.id}
                    to={item.path}
                    className={`relative flex items-center h-full text-sm font-medium transition-colors ${
                      isActive ? 'text-stone-900' : 'text-stone-500 hover:text-stone-800'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <motion.div
                        layoutId="nav-underline"
                        className="absolute bottom-0 left-0 right-0 h-[3px] bg-stone-900 rounded-t-full"
                        transition={{ type: 'spring', bounce: 0.25, duration: 0.6 }}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Mobile Menu Button */}
            <div className="xl:hidden flex items-center h-full">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 -mr-2 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-full transition-colors focus:outline-none"
              >
                {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="xl:hidden flex flex-col bg-[#fcfbf7] border-b border-stone-200 shadow-inner overflow-hidden"
            >
              <div className="px-4 pt-2 pb-6 space-y-1">
                {navItems.map((item) => (
                  <Link
                    key={item.id}
                    to={item.path}
                    className={`flex items-center w-full px-3 py-4 text-base font-medium rounded-md ${
                      location.pathname === item.path 
                        ? 'bg-stone-100 text-stone-900' 
                        : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                    }`}
                  >
                    <item.icon className="mr-4" size={20} />
                    {item.label}
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <Routes location={location}>
               <Route path="/" element={<Home />} />
               <Route path="/submissions" element={<Submissions />} />
               <Route path="/issues" element={<Issues />} />
               <Route path="/payment" element={<Payment />} />
               <Route path="/editorial" element={<Editorial />} />
               <Route path="/contact" element={<Contact />} />
               <Route path="/indexing" element={<Indexing />} />
               <Route path="/admin-archives" element={<AdminArchives />} />
               <Route path="*" element={<Home />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-stone-900 text-stone-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 border-b border-stone-800 pb-12">
            <div className="col-span-1 md:col-span-1">
              <div className="flex items-center mb-6 text-white">
                <BookOpen size={24} className="mr-3" />
                <span className="text-xl font-serif font-bold italic">IJLMH</span>
              </div>
              <p className="text-sm leading-relaxed max-w-xs">
                Une plateforme pour l'avancement de la recherche interdisciplinaire en Droit, Management et Sciences Humaines.
              </p>
            </div>
            <div>
              <h4 className="text-white font-serif text-lg mb-6">Navigation</h4>
              <ul className="space-y-3 text-sm">
                {navItems.slice(0, 3).map((item) => (
                  <li key={item.id}>
                    <Link to={item.path} className="hover:text-white transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-white font-serif text-lg mb-6">Informations</h4>
              <ul className="space-y-3 text-sm">
                <li>ISSN: 2581-5369</li>
                <li>Email: info@ijlmh.org</li>
                <li>© 2026 International Journal of Law Management and Humanities</li>
              </ul>
            </div>
          </div>
          <div className="mt-12 flex flex-col md:flex-row justify-between items-center text-xs tracking-widest uppercase opacity-50">
            <p>Tous droits réservés.</p>
            <div className="flex items-center mt-4 md:mt-0">
              <a href="https://wa.me/yournumber" target="_blank" rel="noopener noreferrer" className="flex items-center hover:text-white transition-colors">
                <MessageCircle size={14} className="mr-2" />
                WhatsApp us
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Indexing() {
  const navigate = useNavigate();
  const logos = [
    { name: 'Google Scholar', url: 'https://upload.wikimedia.org/wikipedia/commons/2/28/Google_Scholar_logo.png' },
    { name: 'HeinOnline', url: 'https://picsum.photos/seed/hein/200/100' },
    { name: 'Manupatra', url: 'https://picsum.photos/seed/manu/200/100' },
    { name: 'DRJI', url: 'https://picsum.photos/seed/drji/200/100' },
    { name: 'Road', url: 'https://picsum.photos/seed/road/200/100' },
    { name: 'Saji', url: 'https://picsum.photos/seed/saji/200/100' },
    { name: 'Crossref', url: 'https://picsum.photos/seed/crossref/200/100' },
    { name: 'ISI', url: 'https://picsum.photos/seed/isi/200/100' },
  ];

  return (
    <div className="py-20 md:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-20 text-center">
          <h2 className="text-4xl md:text-5xl font-serif mb-6">Indexation de la Revue</h2>
          <div className="w-24 h-1 bg-stone-900 mx-auto mb-8"></div>
          <p className="text-xl text-stone-600 font-serif italic max-w-3xl mx-auto">
            HeinOnline, MANUPATRA, Google Scholar Indexed
          </p>
        </header>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-20">
          {logos.map((logo, idx) => (
            <div key={idx} className="bg-white border border-stone-100 p-8 flex items-center justify-center rounded-sm hover:shadow-md transition-shadow grayscale hover:grayscale-0">
              <img 
                src={logo.url} 
                alt={logo.name} 
                className="max-h-12 object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
          ))}
        </div>

        <div className="bg-stone-50 border border-stone-200 p-8 md:p-12 rounded-sm mb-16">
          <div className="flex items-start mb-6">
            <CheckCircle className="text-stone-900 mr-4 mt-1 flex-shrink-0" size={24} />
            <p className="text-stone-700 leading-relaxed italic">
              Il est important de noter que cette indexation s'applique à la revue dans son ensemble, et pas nécessairement aux articles individuels. L'inclusion d'articles spécifiques dans une base de données donnée est soumise aux politiques et aux délais de la base de données d'indexation respective. Les auteurs sont avisés que le statut d'indexation des articles individuels peut varier et que le moment de leur inclusion dans ces bases de données échappe à notre contrôle.
            </p>
          </div>
        </div>

        <div className="bg-stone-900 text-white p-12 rounded-sm text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mt-32 blur-3xl"></div>
          <div className="relative z-10">
            <h3 className="text-3xl font-serif mb-6">Prenez une longueur d'avance</h3>
            <p className="text-xl text-stone-400 mb-10 max-w-2xl mx-auto">
              Obtenez un DOI GRATUIT avec votre publication dans une revue indexée par MANUPATRA et GOOGLE SCHOLAR.
            </p>
            <button 
              onClick={() => navigate('/submissions')}
              className="px-10 py-4 bg-white text-stone-900 rounded-sm font-bold hover:bg-stone-100 transition-all"
            >
              Soumettre ici
            </button>
          </div>
        </div>

        <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="space-y-6">
            <h4 className="text-lg font-serif font-bold border-b border-stone-200 pb-2">Informations sur la revue</h4>
            <ul className="space-y-3 text-sm text-stone-600">
              <li className="hover:text-stone-900 cursor-pointer" onClick={() => navigate('/')}>À propos de la revue</li>
              <li className="hover:text-stone-900 cursor-pointer" onClick={() => navigate('/editorial')}>Équipe éditoriale</li>
              <li className="hover:text-stone-900 cursor-pointer" onClick={() => navigate('/submissions')}>Soumettez votre article</li>
            </ul>
          </div>
          <div className="space-y-6">
            <h4 className="text-lg font-serif font-bold border-b border-stone-200 pb-2">Pour les manuscrits soumis</h4>
            <ul className="space-y-3 text-sm text-stone-600">
              <li className="hover:text-stone-900 cursor-pointer">Suivre le manuscrit</li>
              <li className="hover:text-stone-900 cursor-pointer" onClick={() => navigate('/payment')}>Soumission des frais – Inde</li>
              <li className="hover:text-stone-900 cursor-pointer" onClick={() => navigate('/payment')}>Soumission des frais – International</li>
            </ul>
          </div>
          <div className="space-y-6">
            <h4 className="text-lg font-serif font-bold border-b border-stone-200 pb-2">Numéros récents</h4>
            <ul className="space-y-3 text-sm text-stone-600">
              <li className="hover:text-stone-900 cursor-pointer" onClick={() => navigate('/issues')}>Volume V Numéro V</li>
              <li className="hover:text-stone-900 cursor-pointer" onClick={() => navigate('/issues')}>Volume V Numéro IV</li>
              <li className="hover:text-stone-900 cursor-pointer" onClick={() => navigate('/issues')}>Volume V Numéro III</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function Home() {
  const navigate = useNavigate();
  return (
    <div>
      {/* Hero Section */}
      <section className="relative py-32 md:py-48 overflow-hidden bg-stone-900">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&q=80&w=2000" 
            alt="Library background" 
            className="w-full h-full object-cover opacity-40"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-stone-900/60 to-stone-900/80"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <motion.span 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-block px-4 py-1.5 mb-6 text-[10px] font-bold tracking-[0.3em] uppercase bg-white/10 text-stone-200 backdrop-blur-sm rounded-full border border-white/10"
            >
              Revue Scientifique à Comité de Lecture
            </motion.span>
            <h1 className="text-5xl md:text-7xl font-serif font-light text-white mb-8 leading-[1.1]">
              Une plateforme pour l'avancement de la <span className="italic">recherche interdisciplinaire</span>
            </h1>
            <p className="text-xl text-stone-300 mb-12 font-serif italic max-w-2xl mx-auto">
              Droit, Management & Sciences Humaines
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <button 
                onClick={() => navigate('/issues')}
                className="px-8 py-4 bg-white text-stone-900 rounded-sm font-medium hover:bg-stone-100 transition-all flex items-center justify-center group"
              >
                Consulter les Archives
                <ChevronRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
              </button>
              <button 
                onClick={() => navigate('/submissions')}
                className="px-8 py-4 border border-white/30 text-white rounded-sm font-medium hover:bg-white/10 transition-all backdrop-blur-sm"
              >
                Soumettre un Manuscrit
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Welcome Section */}
      <section className="py-20 bg-white border-y border-stone-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-serif mb-8">Bienvenue</h2>
              <div className="space-y-6 text-stone-600 leading-relaxed text-lg">
                <p>
                  L'International Journal of Law Management and Humanities est une revue scientifique à comité de lecture qui publie des recherches originales en droit, management et sciences humaines.
                </p>
                <p>
                  Notre objectif est de fournir une plateforme pour les chercheurs et les universitaires pour diffuser leurs travaux à un public international, favorisant ainsi le dialogue entre les disciplines.
                </p>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-[4/3] bg-stone-100 rounded-sm overflow-hidden shadow-2xl">
                <img 
                  src="https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80&w=1200" 
                  alt="Law and Justice" 
                  className="w-full h-full object-cover opacity-90"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 bg-stone-900 text-white p-8 rounded-sm hidden sm:block">
                <div className="flex items-center mb-2">
                  <Award size={20} className="mr-2 text-stone-400" />
                  <span className="text-xs uppercase tracking-widest font-bold">ISSN</span>
                </div>
                <p className="text-2xl font-serif">2581-5369</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-24 bg-[#fcfbf7]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-serif mb-6 italic">Appel à contributions</h2>
          <p className="text-xl text-stone-600 mb-10 max-w-2xl mx-auto">
            Rejoignez une communauté de chercheurs en pleine croissance. Soumettez votre manuscrit pour nos prochains numéros.
          </p>
          <div className="inline-flex items-center p-1 bg-white border border-stone-200 rounded-full shadow-sm">
            <div className="px-6 py-2 text-sm font-medium text-stone-500">
              Prochain numéro: <span className="text-stone-900 font-bold">Volume IX, 2026</span>
            </div>
            <button 
              onClick={() => navigate('/submissions')}
              className="px-6 py-2 bg-stone-900 text-white rounded-full text-sm font-medium hover:bg-stone-800 transition-all"
            >
              En savoir plus
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function Submissions() {
  return (
    <div className="py-20 md:py-32">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-16 text-center">
          <h2 className="text-4xl md:text-5xl font-serif mb-6">Soumettre un article</h2>
          <div className="w-24 h-1 bg-stone-900 mx-auto mb-8"></div>
          <p className="text-xl text-stone-600 font-serif italic">
            Partagez vos recherches avec la communauté académique mondiale.
          </p>
        </header>

        <div className="bg-white border border-stone-200 p-8 md:p-12 rounded-sm shadow-sm mb-12">
          <div className="flex items-start mb-8">
            <div className="bg-stone-100 p-3 rounded-sm mr-6">
              <FileText size={24} className="text-stone-900" />
            </div>
            <div>
              <h3 className="text-2xl font-serif mb-4">Processus de soumission</h3>
              <p className="text-stone-600 leading-relaxed">
                Le processus de soumission se fait via notre formulaire sécurisé Google Forms. Cliquez sur le bouton ci-dessous pour accéder au formulaire, remplir les informations requises et téléverser votre manuscrit.
              </p>
            </div>
          </div>

          <div className="bg-stone-50 border-l-4 border-stone-900 p-6 mb-10">
            <p className="text-stone-900 font-medium">
              Date limite pour le prochain numéro : <span className="font-bold">30 Avril 2026</span>
            </p>
          </div>

          <a 
            href="https://docs.google.com/forms/d/e/1FAIpQLSe0BFjOQWj34yVtEyJ2H1B3qflyjG0eutgI6XHjSuYVSgGEIg/viewform" 
            target="_blank" 
            rel="noopener noreferrer"
            className="w-full py-4 bg-stone-900 text-white rounded-sm font-medium hover:bg-stone-800 transition-all flex items-center justify-center group"
          >
            Accéder au Formulaire de Soumission
            <ExternalLink size={18} className="ml-2 opacity-70 group-hover:opacity-100" />
          </a>
          <p className="text-center text-xs text-stone-400 mt-4 italic">
            Note : Le formulaire s'ouvrira dans un nouvel onglet de votre navigateur.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-stone-900 text-white p-8 rounded-sm">
            <h3 className="text-xl font-serif mb-4 flex items-center">
              <CreditCard size={20} className="mr-3 text-stone-400" />
              Frais de soumission
            </h3>
            <p className="text-stone-400 text-sm leading-relaxed mb-6">
              Les frais de publication s'élèvent à <span className="text-white font-bold">70 euros</span>. Ces frais ne sont dus qu'après l'acceptation de votre article pour publication.
            </p>
            <p className="text-xs text-stone-500 italic">
              Les instructions de paiement vous seront envoyées par email après l'évaluation par les pairs.
            </p>
          </div>
          <div className="bg-white border border-stone-200 p-8 rounded-sm">
            <h3 className="text-xl font-serif mb-4 text-stone-900">Directives</h3>
            <ul className="space-y-3 text-sm text-stone-600">
              <li className="flex items-center">
                <ChevronRight size={14} className="mr-2 text-stone-400" />
                Format MS Word (.doc, .docx)
              </li>
              <li className="flex items-center">
                <ChevronRight size={14} className="mr-2 text-stone-400" />
                Langue: Français ou Anglais
              </li>
              <li className="flex items-center">
                <ChevronRight size={14} className="mr-2 text-stone-400" />
                Résumé (Abstract) obligatoire
              </li>
              <li className="flex items-center">
                <ChevronRight size={14} className="mr-2 text-stone-400" />
                Mots-clés (Keywords) requis
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function Issues() {
  const [archives, setArchives] = useState<any[]>([]);
  const [selectedArchive, setSelectedArchive] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchPublicArchives();
  }, []);

  const fetchPublicArchives = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('archives')
        .select(`
          *,
          articles (*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setArchives(data || []);
    } catch (err) {
      console.error('Error fetching public archives:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (selectedArchive) {
    return (
      <div className="py-20 md:py-32">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <button 
            onClick={() => setSelectedArchive(null)}
            className="flex items-center text-stone-500 hover:text-stone-900 mb-12 transition-colors group"
          >
            <ArrowLeft size={20} className="mr-2 group-hover:-translate-x-1 transition-transform" />
            Retour aux archives
          </button>

          <header className="mb-16">
            <h2 className="text-3xl md:text-4xl font-serif mb-2">Volume {selectedArchive.volume} – Issue {selectedArchive.issue}</h2>
            <p className="text-stone-500 font-serif italic">Année {selectedArchive.year}</p>
            <div className="w-24 h-1 bg-stone-900 mt-6"></div>
          </header>

          <div className="space-y-12">
            {!selectedArchive.articles || selectedArchive.articles.length === 0 ? (
               <div className="text-center p-12 bg-stone-50 border border-stone-200 rounded-sm text-stone-500">
                  Aucun article disponible pour ce volume actuellement.
               </div>
            ) : (
                selectedArchive.articles.map((article: any, idx: number) => (
                  <div key={article.id} className="bg-white border border-stone-200 p-8 rounded-sm shadow-sm hover:border-stone-400 transition-colors">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                      <div className="flex-grow">
                        <h3 className="text-xl font-serif font-bold text-stone-900 mb-4 leading-tight">
                          {idx + 1}. {article.title}
                        </h3>
                        
                        <div className="flex flex-wrap gap-6 text-sm text-stone-500 mb-6">
                          {article.pages && (
                            <div className="flex items-center">
                              <FileText size={16} className="mr-2" />
                              Page {article.pages}
                            </div>
                          )}
                          {article.doi && (
                            <div className="flex items-center">
                              <ExternalLink size={16} className="mr-2" />
                              DOI: <a href={article.doi} target="_blank" rel="noopener noreferrer" className="ml-1 text-stone-900 hover:underline">Lien DOI</a>
                            </div>
                          )}
                          {article.article_url && (
                             <div className="flex items-center text-emerald-600 hover:underline">
                                <a href={article.article_url} target="_blank" rel="noopener noreferrer">Thèse Originale</a>
                             </div>
                          )}
                        </div>

                        <div className="space-y-4">
                          {(article.authors || []).map((author: any, authorIdx: number) => (
                            <div key={authorIdx} className="border-l-2 border-stone-100 pl-4">
                              <p className="text-sm font-bold text-stone-800 flex items-center">
                                <span className="text-[10px] uppercase tracking-widest text-stone-400 mr-2">Auteur</span>
                                {author.name}
                              </p>
                              {author.bio && <p className="text-xs text-stone-500 italic mt-1">{author.bio}</p>}
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      {article.pdf_url ? (
                        <a 
                          href={article.pdf_url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="px-6 py-2 border border-stone-900 text-stone-900 text-sm font-medium hover:bg-stone-900 hover:text-white transition-all rounded-sm whitespace-nowrap self-start inline-block text-center"
                        >
                          PDF Full Text
                        </a>
                      ) : (
                        <span className="text-xs text-stone-400 italic px-6 py-2 self-start whitespace-nowrap">PDF Non Disponible</span>
                      )}
                    </div>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-20 md:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-20 text-center">
          <h2 className="text-4xl md:text-5xl font-serif mb-6">Archives de la Revue</h2>
          <div className="w-24 h-1 bg-stone-900 mx-auto mb-8"></div>
          <p className="text-xl text-stone-600 font-serif italic">
            Consultez les volumes publiés et explorez les travaux de recherche.
          </p>
        </header>

        {isLoading ? (
          <div className="flex justify-center items-center py-20">
             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-stone-900"></div>
          </div>
        ) : archives.length === 0 ? (
          <div className="text-center py-20 bg-stone-50 border border-stone-200 rounded-sm">
             <BookOpen size={48} className="mx-auto text-stone-300 mb-4" />
             <h3 className="text-xl font-serif text-stone-800 mb-2">Aucune archive publiée</h3>
             <p className="text-stone-500">Revenez plus tard pour consulter nos volumes et numéros.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {archives.map((archive) => (
              <div key={archive.id} className="group cursor-pointer" onClick={() => setSelectedArchive(archive)}>
                <div className="aspect-[3/4] bg-stone-100 rounded-sm mb-6 flex flex-col items-center justify-center p-12 text-center relative overflow-hidden transition-transform group-hover:-translate-y-2 group-hover:bg-stone-900 group-hover:text-white border border-stone-200">
                  {/* The paper texture background effect when hovered */}
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-10 bg-[url('https://www.transparenttextures.com/patterns/paper-fibers.png')] transition-opacity duration-300"></div>
                  
                  <div className="border border-stone-300 group-hover:border-stone-700 p-8 w-full h-full flex flex-col items-center justify-center z-10 transition-colors duration-300">
                    <span className="text-stone-400 group-hover:text-stone-500 text-xs uppercase tracking-[0.3em] mb-4 transition-colors">Volume {archive.volume}</span>
                    <h3 className="text-stone-800 group-hover:text-white text-3xl font-serif mb-2 transition-colors">Année {archive.year}</h3>
                    <div className="w-12 h-px bg-stone-300 group-hover:bg-stone-700 my-6 transition-colors"></div>
                    <p className="text-stone-500 group-hover:text-stone-400 text-xs flex items-center gap-2">
                       <FileText size={14} /> {archive.articles ? archive.articles.length : 0} Articles
                    </p>
                  </div>
                </div>
                <h4 className="text-lg font-serif text-stone-900 group-hover:underline">Volume {archive.volume} - Issue {archive.issue} ({archive.year})</h4>
                <p className="text-sm text-stone-500">Explorer ce volume</p>
              </div>
            ))}

            {/* Static Past Volumes for 2025 (Vol 8) and 2024 (Vol 7) */}
            {[8, 7].map((vol) => (
              <div key={vol} className="group cursor-pointer opacity-70 hover:opacity-100 transition-opacity" onClick={() => alert("Ces archives seront bientôt disponibles.")}>
                <div className="aspect-[3/4] bg-stone-100 rounded-sm mb-6 flex flex-col items-center justify-center p-12 text-center border border-stone-200 transition-transform hover:-translate-y-2">
                  <span className="text-stone-400 text-xs uppercase tracking-[0.3em] mb-4">Volume {vol === 8 ? 'VIII' : 'VII'}</span>
                  <h3 className="text-stone-800 text-3xl font-serif mb-2">Année {2026 - (9 - vol)}</h3>
                  <div className="w-12 h-px bg-stone-300 my-6"></div>
                  <BookOpen size={24} className="text-stone-300" />
                </div>
                <h4 className="text-lg font-serif text-stone-900 group-hover:underline">Volume {vol === 8 ? 'VIII' : 'VII'} ({2026 - (9 - vol)})</h4>
                <p className="text-sm text-stone-500">Archives à venir</p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-24 p-12 bg-stone-50 rounded-sm text-center border border-stone-200">
          <p className="text-stone-600 italic font-serif text-lg mb-8">
            "Tous les volumes publiés sont consultables en libre accès. Explorez nos travaux de recherche."
          </p>
        </div>
      </div>
    </div>
  );
}

function Payment() {
  return (
    <div className="py-20 md:py-32">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-stone-200 rounded-sm shadow-xl overflow-hidden">
          <div className="bg-stone-900 p-12 text-center text-white">
            <CreditCard size={48} className="mx-auto mb-6 text-stone-400" />
            <h2 className="text-3xl md:text-4xl font-serif mb-4">Paiement des Frais</h2>
            <p className="text-stone-400 font-serif italic">
              Règlement des frais de publication pour les articles acceptés.
            </p>
          </div>
          
          <div className="p-10 md:p-16">
            <div className="space-y-8 mb-12">
              <div className="flex items-start">
                <div className="bg-stone-100 p-2 rounded-full mr-4 mt-1">
                  <ChevronRight size={16} className="text-stone-900" />
                </div>
                <p className="text-stone-600 leading-relaxed">
                  Cette page est destinée au règlement des frais de publication de <span className="text-stone-900 font-bold">70€</span> pour les articles acceptés par l'International Journal of Law Management and Humanities.
                </p>
              </div>
              
              <div className="bg-stone-50 p-8 rounded-sm border border-stone-100">
                <h3 className="text-lg font-serif mb-4 text-stone-900">Procédure de Paiement</h3>
                <p className="text-sm text-stone-600 leading-relaxed">
                  Pour finaliser la publication de votre article, veuillez cliquer sur le bouton ci-dessous. Vous serez redirigé vers notre portail de paiement sécurisé Stripe.
                </p>
              </div>
            </div>

            <button className="w-full py-5 bg-stone-900 text-white rounded-sm font-bold text-lg hover:bg-stone-800 transition-all shadow-lg flex items-center justify-center group">
              Procéder au Paiement de 70€
              <ChevronRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
            </button>
            
            <div className="mt-12 flex items-center justify-center space-x-6 opacity-30 grayscale">
              <img src="https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg" alt="Stripe" className="h-6" referrerPolicy="no-referrer" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" alt="Visa" className="h-4" referrerPolicy="no-referrer" />
              <img src="https://upload.wikimedia.org/wikipedia/commons/2/2a/Mastercard-logo.svg" alt="Mastercard" className="h-8" referrerPolicy="no-referrer" />
            </div>
            
            <p className="text-center text-xs text-stone-400 mt-8 italic">
              Note : Une nouvelle page sécurisée gérée par Stripe s'ouvrira pour le paiement. Votre transaction est entièrement sécurisée.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Editorial() {
  return (
    <div className="py-20 md:py-32">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-20 text-center">
          <h2 className="text-4xl md:text-5xl font-serif mb-6">Comité Éditorial</h2>
          <div className="w-24 h-1 bg-stone-900 mx-auto mb-8"></div>
          <p className="text-xl text-stone-600 font-serif italic">
            Notre comité est composé d'experts reconnus dans leurs domaines respectifs.
          </p>
        </header>

        <div className="mb-24">
          <h3 className="text-2xl font-serif mb-12 text-center uppercase tracking-widest text-stone-400">Rédacteur en chef</h3>
          <div className="max-w-md mx-auto bg-white border border-stone-200 p-10 text-center rounded-sm shadow-sm">
            <div className="w-24 h-24 bg-stone-100 rounded-full mx-auto mb-6 flex items-center justify-center">
              <Users size={40} className="text-stone-300" />
            </div>
            <h4 className="text-xl font-serif font-bold text-stone-900 mb-2">Dr. [Nom du rédacteur en chef]</h4>
            <p className="text-stone-500 italic">[Université/Institution]</p>
          </div>
        </div>

        <div>
          <h3 className="text-2xl font-serif mb-12 text-center uppercase tracking-widest text-stone-400">Membres du comité</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white border border-stone-200 p-8 text-center rounded-sm hover:border-stone-400 transition-colors">
                <h4 className="text-lg font-serif font-bold text-stone-900 mb-2">
                  {i % 2 === 0 ? 'Dr.' : 'Pr.'} [Nom du membre]
                </h4>
                <p className="text-stone-500 text-sm italic">[Université/Institution]</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Contact() {
  return (
    <div className="py-20 md:py-32">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-16 text-center">
          <h2 className="text-4xl md:text-5xl font-serif mb-6">Contactez-nous</h2>
          <div className="w-24 h-1 bg-stone-900 mx-auto mb-8"></div>
          <p className="text-xl text-stone-600 font-serif italic">
            Nous sommes à votre écoute pour toute question ou suggestion.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="bg-stone-900 text-white p-12 rounded-sm flex flex-col justify-center">
            <h3 className="text-2xl font-serif mb-8">Informations de contact</h3>
            <div className="space-y-8">
              <div className="flex items-start">
                <Mail className="mr-6 text-stone-400" size={24} />
                <div>
                  <p className="text-xs uppercase tracking-widest text-stone-500 mb-1">Email Général</p>
                  <p className="text-lg">info@ijlmh.org</p>
                </div>
              </div>
              <div className="flex items-start">
                <Send className="mr-6 text-stone-400" size={24} />
                <div>
                  <p className="text-xs uppercase tracking-widest text-stone-500 mb-1">Soumissions</p>
                  <p className="text-lg">submissions@ijlmh.org</p>
                </div>
              </div>
              <div className="flex items-start">
                <Globe className="mr-6 text-stone-400" size={24} />
                <div>
                  <p className="text-xs uppercase tracking-widest text-stone-500 mb-1">Site Web</p>
                  <p className="text-lg">www.ijlmh.org</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-stone-200 p-10 rounded-sm">
            <h3 className="text-2xl font-serif mb-8 text-stone-900">Envoyez-nous un message</h3>
            <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
              <div>
                <label className="block text-xs uppercase tracking-widest font-bold text-stone-500 mb-2">Nom Complet</label>
                <input type="text" className="w-full p-3 border border-stone-200 rounded-sm focus:outline-none focus:border-stone-900 transition-colors" placeholder="Votre nom..." />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest font-bold text-stone-500 mb-2">Email</label>
                <input type="email" className="w-full p-3 border border-stone-200 rounded-sm focus:outline-none focus:border-stone-900 transition-colors" placeholder="votre@email.com" />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest font-bold text-stone-500 mb-2">Message</label>
                <textarea rows={4} className="w-full p-3 border border-stone-200 rounded-sm focus:outline-none focus:border-stone-900 transition-colors" placeholder="Comment pouvons-nous vous aider ?"></textarea>
              </div>
              <button className="w-full py-4 bg-stone-900 text-white rounded-sm font-medium hover:bg-stone-800 transition-all">
                Envoyer le Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
