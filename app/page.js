'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, useInView, useScroll, useTransform, AnimatePresence } from 'framer-motion'
import {
  Trophy, Lightbulb, Brain, HeartHandshake, Users, MapPin, CalendarCheck,
  Menu, X, Globe, ArrowRight, ChevronRight, Quote, Search, Mail, Phone,
  Send, Facebook, Instagram, Linkedin, Twitter, ExternalLink, Play, Sparkles,
  Target, Eye, Rocket, CheckCircle2, Calendar
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { toast, Toaster } from 'sonner'
import dynamic from 'next/dynamic'

const NigerMap = dynamic(() => import('@/components/NigerMap'), {
  ssr: false,
  loading: () => <div className="aspect-square flex items-center justify-center text-purple-200/70">Chargement de la carte…</div>,
})

const LOGO = 'https://customer-assets.emergentagent.com/job_aeec045d-df39-47ae-a9e0-527869aea184/artifacts/57bknvq4_Screenshot%202026-06-19%2015.32.05.png'
const HERO_PHOTO = 'https://customer-assets.emergentagent.com/job_aeec045d-df39-47ae-a9e0-527869aea184/artifacts/c6ejwoaq_Screenshot%202026-06-19%2015.31.25.png'

const PILLAR_ICONS = { Trophy, Lightbulb, Brain, HeartHandshake }
const STAT_ICONS = { Users, Lightbulb, HeartHandshake, MapPin, CalendarCheck }

// ---------------- TRANSLATIONS ----------------
const T = {
  fr: {
    nav: { about: 'À propos', pillars: 'Piliers', editions: 'Éditions', alumni: 'Alumni', map: 'Carte', gallery: 'Galerie', impact: 'Impact', news: 'Actualités', contact: 'Contact' },
    hero: {
      tag: 'Youth Empowerment Project — Niger',
      title: "Empowering Niger's Future Leaders",
      subtitle: "Former aujourd'hui les leaders, entrepreneurs et acteurs du changement de demain.",
      cta1: 'Découvrir le programme', cta2: 'Voir les éditions',
    },
    about: {
      tag: 'À propos du YEP',
      title: 'Une initiative pour la jeunesse nigérienne',
      intro: "Le Youth Empowerment Project (YEP) est un programme dédié à l'autonomisation des jeunes Nigériens. Nous formons une nouvelle génération de leaders, d'entrepreneurs et de citoyens engagés, capables de transformer durablement leurs communautés.",
      missionT: 'Mission', missionD: "Donner aux jeunes les compétences, la confiance et les outils nécessaires pour devenir des acteurs du changement.",
      visionT: 'Vision', visionD: "Un Niger porté par une jeunesse autonome, innovante et engagée au service du développement.",
      objT: 'Objectifs', objD: "Former, accompagner et connecter les jeunes talents autour du leadership, de l'entrepreneuriat, de la santé mentale et du service communautaire.",
      timelineT: "L'évolution du projet",
      timeline: [
        { year: '2022', t: 'Naissance du projet', d: "L'idée du YEP prend forme : un mouvement pour la jeunesse nigérienne." },
        { year: '2023', t: 'Première édition', d: '120 jeunes formés et 18 projets initiés dès la première cohorte.' },
        { year: '2024', t: 'Structuration', d: 'Mise en place du réseau alumni et renforcement des partenariats.' },
        { year: '2025', t: 'Déploiement national', d: 'Expansion dans les 8 régions du Niger et 250 jeunes formés.' },
      ],
    },
    pillars: { tag: 'Nos fondements', title: 'Les 4 Piliers du YEP', subtitle: 'Quatre dimensions complémentaires pour une autonomisation complète des jeunes.' },
    editions: { tag: 'Notre parcours', title: 'Les Éditions du Programme', subtitle: 'Chaque édition est une nouvelle étape vers plus d\'impact.', objectives: 'Objectifs', activities: 'Activités réalisées', results: 'Résultats obtenus', gallery: 'Galerie' },
    alumni: { tag: 'Ils sont passés par le YEP', title: 'Alumni & Projets Initiés', subtitle: 'Des anciens participants qui transforment leurs idées en impact réel.', all: 'Tous', promotion: 'Promotion', region: 'Région', domain: 'Domaine', status: 'Statut', founder: 'Porteur', details: 'Voir la fiche', visit: 'Visiter le site', results: 'Résultats obtenus', portal: 'Espace Alumni — Créer / éditer mon profil' },
    statuses: { idea: 'Idée', in_progress: 'En cours', launched: 'Lancé' },
    map: { tag: 'Présence nationale', title: 'Carte Interactive du Niger', subtitle: 'Cliquez sur une région pour découvrir nos participants, projets et impacts.', participants: 'Participants', projects: 'Projets', beneficiaries: 'Bénéficiaires', select: 'Sélectionnez une région sur la carte' },
    gallery: { tag: 'Médias', title: 'Galerie', subtitle: 'Photos et moments forts de nos formations et activités.', search: 'Rechercher...', all: 'Tout' },
    impact: { tag: 'Nos résultats', title: "Tableau d'Impact", subtitle: 'Des chiffres qui témoignent de notre engagement.' },
    testimonials: { tag: 'Témoignages', title: 'Ce qu\'ils en disent', subtitle: 'Les voix de notre communauté.' },
    news: { tag: 'Actualités', title: 'Blog & Opportunités', subtitle: 'Articles, événements, opportunités et annonces.', search: 'Rechercher un article...', read: 'Lire' },
    contact: { tag: 'Contact', title: 'Échangeons ensemble', subtitle: 'Une question, un partenariat, une candidature ? Écrivez-nous.', name: 'Nom complet', email: 'Email', phone: 'Téléphone', subject: 'Sujet', message: 'Message', send: 'Envoyer le message', success: 'Message envoyé avec succès !', location: 'Niamey, Niger' },
    footer: { rights: 'Tous droits réservés.', quick: 'Navigation rapide', tagline: "Autonomiser la jeunesse nigérienne pour bâtir l'avenir." },
  },
  en: {
    nav: { about: 'About', pillars: 'Pillars', editions: 'Editions', alumni: 'Alumni', map: 'Map', gallery: 'Gallery', impact: 'Impact', news: 'News', contact: 'Contact' },
    hero: {
      tag: 'Youth Empowerment Project — Niger',
      title: "Empowering Niger's Future Leaders",
      subtitle: "Training today the leaders, entrepreneurs and change-makers of tomorrow.",
      cta1: 'Discover the program', cta2: 'View the editions',
    },
    about: {
      tag: 'About YEP',
      title: 'An initiative for Nigerien youth',
      intro: "The Youth Empowerment Project (YEP) is a program dedicated to empowering young Nigeriens. We are training a new generation of leaders, entrepreneurs and engaged citizens, able to sustainably transform their communities.",
      missionT: 'Mission', missionD: 'Give young people the skills, confidence and tools to become change-makers.',
      visionT: 'Vision', visionD: 'A Niger driven by an autonomous, innovative and committed youth serving development.',
      objT: 'Objectives', objD: 'Train, support and connect young talents around leadership, entrepreneurship, mental health and community service.',
      timelineT: 'The journey of the project',
      timeline: [
        { year: '2022', t: 'The project is born', d: 'The YEP idea takes shape: a movement for Nigerien youth.' },
        { year: '2023', t: 'First edition', d: '120 youth trained and 18 projects launched in the first cohort.' },
        { year: '2024', t: 'Structuring', d: 'Building the alumni network and strengthening partnerships.' },
        { year: '2025', t: 'National rollout', d: 'Expansion across all 8 regions of Niger and 250 youth trained.' },
      ],
    },
    pillars: { tag: 'Our foundations', title: 'The 4 Pillars of YEP', subtitle: 'Four complementary dimensions for a complete empowerment of youth.' },
    editions: { tag: 'Our journey', title: 'Program Editions', subtitle: 'Each edition is a new step towards greater impact.', objectives: 'Objectives', activities: 'Activities held', results: 'Results achieved', gallery: 'Gallery' },
    alumni: { tag: 'They went through YEP', title: 'Alumni & Launched Projects', subtitle: 'Former participants turning their ideas into real impact.', all: 'All', promotion: 'Promotion', region: 'Region', domain: 'Domain', status: 'Status', founder: 'Founder', details: 'View details', visit: 'Visit website', results: 'Results achieved', portal: 'Alumni Portal — Create / edit my profile' },
    statuses: { idea: 'Idea', in_progress: 'In progress', launched: 'Launched' },
    map: { tag: 'National presence', title: 'Interactive Map of Niger', subtitle: 'Click a region to discover our participants, projects and impacts.', participants: 'Participants', projects: 'Projects', beneficiaries: 'Beneficiaries', select: 'Select a region on the map' },
    gallery: { tag: 'Media', title: 'Gallery', subtitle: 'Photos and highlights of our trainings and activities.', search: 'Search...', all: 'All' },
    impact: { tag: 'Our results', title: 'Impact Dashboard', subtitle: 'Numbers that reflect our commitment.' },
    testimonials: { tag: 'Testimonials', title: 'What they say', subtitle: 'Voices from our community.' },
    news: { tag: 'News', title: 'Blog & Opportunities', subtitle: 'Articles, events, opportunities and announcements.', search: 'Search an article...', read: 'Read' },
    contact: { tag: 'Contact', title: "Let's connect", subtitle: 'A question, a partnership, an application? Write to us.', name: 'Full name', email: 'Email', phone: 'Phone', subject: 'Subject', message: 'Message', send: 'Send message', success: 'Message sent successfully!', location: 'Niamey, Niger' },
    footer: { rights: 'All rights reserved.', quick: 'Quick links', tagline: 'Empowering Nigerien youth to build the future.' },
  },
}

const PILLARS = [
  { icon: 'Trophy', emoji: '🏆', key: 'leadership', title_fr: 'Leadership', title_en: 'Leadership',
    text_fr: 'Le leadership permet aux jeunes de développer leur capacité à inspirer, mobiliser et conduire le changement dans leurs communautés.',
    text_en: 'Leadership enables young people to develop their ability to inspire, mobilise and lead change in their communities.' },
  { icon: 'Lightbulb', emoji: '💡', key: 'entrepreneurship', title_fr: 'Entrepreneuriat', title_en: 'Entrepreneurship',
    text_fr: "Le YEP encourage l'innovation et accompagne les jeunes dans la transformation de leurs idées en projets à fort impact.",
    text_en: 'YEP fosters innovation and supports young people in turning their ideas into high-impact projects.' },
  { icon: 'Brain', emoji: '🧠', key: 'mental', title_fr: 'Santé Mentale', title_en: 'Mental Health',
    text_fr: 'La santé mentale est essentielle pour développer la résilience, l\'équilibre personnel et la confiance nécessaire pour relever les défis du futur.',
    text_en: 'Mental health is essential to build the resilience, personal balance and confidence needed to face future challenges.' },
  { icon: 'HeartHandshake', emoji: '🤝', key: 'community', title_fr: 'Service Communautaire', title_en: 'Community Service',
    text_fr: 'Le service communautaire permet aux jeunes de devenir des citoyens engagés et de contribuer activement au développement de leurs communautés.',
    text_en: 'Community service enables young people to become engaged citizens and actively contribute to the development of their communities.' },
]

// ---------------- HELPERS ----------------
const api = (p) => fetch(`/api/${p}`).then((r) => r.json())

function Counter({ to, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  const [val, setVal] = useState(0)
  useEffect(() => {
    if (!inView) return
    let raf, start
    const dur = 1800
    const step = (ts) => {
      if (!start) start = ts
      const p = Math.min((ts - start) / dur, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setVal(Math.floor(eased * to))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [inView, to])
  return <span ref={ref}>{val.toLocaleString('fr-FR')}{suffix}</span>
}

const fade = {
  hidden: { opacity: 0, y: 30 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] } }),
}

function SectionTitle({ tag, title, subtitle, light }) {
  return (
    <div className="max-w-2xl mx-auto text-center mb-14">
      <motion.span variants={fade} initial="hidden" whileInView="show" viewport={{ once: true }}
        className={`inline-block text-sm font-semibold tracking-wider uppercase mb-3 ${light ? 'text-[#C9B6F0]' : 'text-[#5C3AA8]'}`}>
        {tag}
      </motion.span>
      <motion.h2 variants={fade} initial="hidden" whileInView="show" viewport={{ once: true }} custom={1}
        className={`text-3xl md:text-4xl lg:text-5xl font-bold mb-4 ${light ? 'text-white' : 'text-[#2B145F]'}`}>
        {title}
      </motion.h2>
      {subtitle && (
        <motion.p variants={fade} initial="hidden" whileInView="show" viewport={{ once: true }} custom={2}
          className={`text-base md:text-lg ${light ? 'text-purple-100/80' : 'text-muted-foreground'}`}>
          {subtitle}
        </motion.p>
      )}
    </div>
  )
}

export default function App() {
  const [lang, setLang] = useState('fr')
  const t = T[lang]
  const L = (o, f) => (o ? o[`${f}_${lang}`] || o[`${f}_fr`] : '')

  const [data, setData] = useState({ stats: [], editions: [], alumni: [], testimonials: [], gallery: [], news: [], regions: [] })
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    Promise.all([
      api('stats'), api('editions'), api('alumni'), api('testimonials'), api('gallery'), api('news'), api('regions'),
    ]).then(([stats, editions, alumni, testimonials, gallery, news, regions]) => {
      setData({ stats, editions, alumni, testimonials, gallery, news, regions })
    }).catch(() => {})
  }, [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const navItems = [
    ['about', t.nav.about], ['pillars', t.nav.pillars], ['editions', t.nav.editions], ['alumni', t.nav.alumni],
    ['map', t.nav.map], ['gallery', t.nav.gallery], ['impact', t.nav.impact], ['news', t.nav.news], ['contact', t.nav.contact],
  ]
  const scrollTo = (id) => {
    setMenuOpen(false)
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-white text-foreground overflow-x-hidden">
      <Toaster position="top-center" richColors />

      {/* NAVBAR */}
      <header className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/90 backdrop-blur-md shadow-sm py-2' : 'bg-transparent py-4'}`}>
        <nav className="container flex items-center justify-between">
          <button onClick={() => scrollTo('hero')} className="flex items-center gap-2">
            <img src={LOGO} alt="YEP Niger" className="h-10 md:h-12 w-auto object-contain" />
          </button>
          <div className="hidden lg:flex items-center gap-1">
            {navItems.map(([id, label]) => (
              <button key={id} onClick={() => scrollTo(id)}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors hover:text-[#5C3AA8] ${scrolled ? 'text-[#2B145F]' : 'text-white/90 hover:text-white'}`}>
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold border transition-colors ${scrolled ? 'border-[#5C3AA8]/30 text-[#5C3AA8] hover:bg-[#5C3AA8]/10' : 'border-white/40 text-white hover:bg-white/10'}`}>
              <Globe className="h-4 w-4" /> {lang === 'fr' ? 'EN' : 'FR'}
            </button>
            <div className="lg:hidden">
              <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
                <SheetTrigger asChild>
                  <button className={`p-2 rounded-md ${scrolled ? 'text-[#2B145F]' : 'text-white'}`}><Menu className="h-6 w-6" /></button>
                </SheetTrigger>
                <SheetContent side="right" className="w-72">
                  <div className="flex flex-col gap-1 mt-8">
                    <img src={LOGO} alt="YEP" className="h-12 w-auto object-contain mb-4" />
                    {navItems.map(([id, label]) => (
                      <button key={id} onClick={() => scrollTo(id)}
                        className="text-left px-4 py-3 rounded-lg text-[#2B145F] font-medium hover:bg-[#5C3AA8]/10">
                        {label}
                      </button>
                    ))}
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </nav>
      </header>

      <HeroSection t={t} scrollTo={scrollTo} stats={data.stats} lang={lang} />
      <AboutSection t={t} />
      <PillarsSection t={t} lang={lang} />
      <EditionsSection t={t} L={L} editions={data.editions} />
      <AlumniSection t={t} L={L} alumni={data.alumni} />
      <MapSection t={t} L={L} regions={data.regions} />
      <GallerySection t={t} L={L} gallery={data.gallery} />
      <ImpactSection t={t} stats={data.stats} lang={lang} />
      <TestimonialsSection t={t} L={L} testimonials={data.testimonials} />
      <NewsSection t={t} L={L} news={data.news} lang={lang} />
      <ContactSection t={t} />
      <FooterSection t={t} navItems={navItems} scrollTo={scrollTo} />
    </div>
  )
}

// ---------------- HERO ----------------
function HeroSection({ t, scrollTo, stats, lang }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 150])
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  return (
    <section id="hero" ref={ref} className="relative min-h-screen flex items-center overflow-hidden">
      <motion.div style={{ y }} className="absolute inset-0">
        <img src={HERO_PHOTO} alt="YEP Niger" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#2B145F]/95 via-[#5C3AA8]/90 to-[#7A5CC9]/80" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(122,92,201,0.4),transparent_50%)]" />
      </motion.div>

      {/* abstract shapes */}
      <motion.div animate={{ y: [0, -20, 0] }} transition={{ duration: 6, repeat: Infinity }} className="absolute top-32 right-20 w-72 h-72 rounded-full bg-[#7A5CC9]/30 blur-3xl" />
      <motion.div animate={{ y: [0, 20, 0] }} transition={{ duration: 7, repeat: Infinity }} className="absolute bottom-20 left-10 w-80 h-80 rounded-full bg-[#5C3AA8]/30 blur-3xl" />

      <motion.div style={{ opacity }} className="container relative z-10 pt-24">
        <div className="max-w-3xl">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm text-white/90 text-sm font-medium mb-6">
            <Sparkles className="h-4 w-4 text-[#C9B6F0]" /> {t.hero.tag}
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}
            className="text-4xl md:text-6xl lg:text-7xl font-extrabold text-white leading-[1.05] mb-6">
            {t.hero.title}
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.25 }}
            className="text-lg md:text-xl text-purple-100/90 mb-8 max-w-2xl">
            {t.hero.subtitle}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.4 }}
            className="flex flex-wrap gap-4">
            <Button size="lg" onClick={() => scrollTo('pillars')}
              className="bg-white text-[#2B145F] hover:bg-purple-50 font-semibold rounded-full px-7 h-12 shadow-lg shadow-purple-900/30">
              {t.hero.cta1} <ArrowRight className="ml-1 h-4 w-4" />
            </Button>
            <Button size="lg" variant="outline" onClick={() => scrollTo('editions')}
              className="border-white/50 bg-white/5 text-white hover:bg-white/15 font-semibold rounded-full px-7 h-12 backdrop-blur-sm">
              {t.hero.cta2}
            </Button>
          </motion.div>

          {/* stats */}
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.6 }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-14 max-w-2xl">
            {(Array.isArray(stats) ? stats : []).slice(0, 4).map((s) => (
              <div key={s.key} className="text-white">
                <div className="text-3xl md:text-4xl font-extrabold"><Counter to={s.value} suffix={s.suffix} /></div>
                <div className="text-sm text-purple-100/70 mt-1">{lang === 'fr' ? s.label_fr : s.label_en}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </motion.div>
    </section>
  )
}

// ---------------- ABOUT ----------------
function AboutSection({ t }) {
  const cards = [
    { icon: Target, title: t.about.missionT, desc: t.about.missionD },
    { icon: Eye, title: t.about.visionT, desc: t.about.visionD },
    { icon: Rocket, title: t.about.objT, desc: t.about.objD },
  ]
  return (
    <section id="about" className="py-24 bg-[#F8F9FC]">
      <div className="container">
        <SectionTitle tag={t.about.tag} title={t.about.title} />
        <motion.p variants={fade} initial="hidden" whileInView="show" viewport={{ once: true }}
          className="max-w-3xl mx-auto text-center text-lg text-muted-foreground mb-16 -mt-6">
          {t.about.intro}
        </motion.p>

        <div className="grid md:grid-cols-3 gap-6 mb-20">
          {cards.map((c, i) => (
            <motion.div key={i} variants={fade} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i}>
              <Card className="h-full border-none shadow-md hover:shadow-xl transition-shadow rounded-2xl bg-white">
                <CardContent className="p-8">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[#5C3AA8] to-[#7A5CC9] flex items-center justify-center mb-5">
                    <c.icon className="h-7 w-7 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-[#2B145F] mb-3">{c.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{c.desc}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* TIMELINE */}
        <h3 className="text-2xl font-bold text-[#2B145F] text-center mb-12">{t.about.timelineT}</h3>
        <div className="relative max-w-4xl mx-auto">
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#5C3AA8] to-[#7A5CC9] md:-translate-x-1/2" />
          <div className="space-y-10">
            {t.about.timeline.map((item, i) => (
              <motion.div key={i} variants={fade} initial="hidden" whileInView="show" viewport={{ once: true }}
                className={`relative flex items-center gap-6 md:gap-0 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                <div className="hidden md:block md:w-1/2" />
                <div className="absolute left-4 md:left-1/2 w-4 h-4 rounded-full bg-[#5C3AA8] ring-4 ring-[#5C3AA8]/20 md:-translate-x-1/2 z-10" />
                <div className={`ml-12 md:ml-0 md:w-1/2 ${i % 2 === 0 ? 'md:pl-12' : 'md:pr-12 md:text-right'}`}>
                  <Card className="border-none shadow-md rounded-xl">
                    <CardContent className="p-5">
                      <Badge className="bg-[#5C3AA8] hover:bg-[#5C3AA8] mb-2">{item.year}</Badge>
                      <h4 className="font-bold text-[#2B145F] text-lg">{item.t}</h4>
                      <p className="text-sm text-muted-foreground mt-1">{item.d}</p>
                    </CardContent>
                  </Card>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

// ---------------- PILLARS ----------------
function PillarsSection({ t, lang }) {
  return (
    <section id="pillars" className="py-24 bg-white">
      <div className="container">
        <SectionTitle tag={t.pillars.tag} title={t.pillars.title} subtitle={t.pillars.subtitle} />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {PILLARS.map((p, i) => {
            const Icon = PILLAR_ICONS[p.icon]
            return (
              <motion.div key={p.key} variants={fade} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i}
                whileHover={{ y: -10 }} className="group">
                <Card className="h-full border border-[#5C3AA8]/10 rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-[#5C3AA8]/20 transition-all duration-300">
                  <CardContent className="p-7">
                    <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-[#2B145F] to-[#7A5CC9] flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                      <Icon className="h-8 w-8 text-white" />
                      <span className="absolute -top-2 -right-2 text-2xl">{p.emoji}</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#2B145F] mb-3">{lang === 'fr' ? p.title_fr : p.title_en}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{lang === 'fr' ? p.text_fr : p.text_en}</p>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// ---------------- EDITIONS ----------------
function EditionsSection({ t, L, editions }) {
  if (!editions.length) return <section id="editions" className="py-24" />
  return (
    <section id="editions" className="py-24 bg-[#F8F9FC]">
      <div className="container">
        <SectionTitle tag={t.editions.tag} title={t.editions.title} subtitle={t.editions.subtitle} />
        <Tabs defaultValue={editions[editions.length - 1].year} className="max-w-5xl mx-auto">
          <TabsList className="mx-auto flex w-fit bg-white shadow-sm rounded-full p-1 mb-10">
            {editions.map((e) => (
              <TabsTrigger key={e.id} value={e.year} className="rounded-full px-8 py-2 data-[state=active]:bg-[#5C3AA8] data-[state=active]:text-white font-semibold">
                {e.year}
              </TabsTrigger>
            ))}
          </TabsList>
          {editions.map((e) => (
            <TabsContent key={e.id} value={e.year}>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                <div className="grid lg:grid-cols-2 gap-8 items-start">
                  <div>
                    <img src={e.cover} alt={e.year} className="w-full h-72 object-cover rounded-2xl shadow-lg mb-6" />
                    <h3 className="text-2xl font-bold text-[#2B145F] mb-3">{L(e, 'title')}</h3>
                    <p className="text-muted-foreground leading-relaxed">{L(e, 'description')}</p>
                  </div>
                  <div className="grid sm:grid-cols-2 gap-5">
                    <EditionList title={t.editions.objectives} items={L(e, 'objectives')} icon={Target} />
                    <EditionList title={t.editions.activities} items={L(e, 'activities')} icon={CalendarCheck} />
                    <div className="sm:col-span-2">
                      <EditionList title={t.editions.results} items={L(e, 'results')} icon={Trophy} highlight />
                    </div>
                  </div>
                </div>
                <h4 className="text-lg font-bold text-[#2B145F] mt-12 mb-4">{t.editions.gallery}</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                  {(e.gallery || []).map((g, i) => (
                    <motion.img key={i} whileHover={{ scale: 1.05 }} src={g} alt="" className="w-full h-28 object-cover rounded-lg shadow-sm cursor-pointer" />
                  ))}
                </div>
              </motion.div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  )
}

function EditionList({ title, items, icon: Icon, highlight }) {
  return (
    <div className={`rounded-2xl p-5 ${highlight ? 'bg-gradient-to-br from-[#2B145F] to-[#5C3AA8] text-white' : 'bg-white shadow-sm'}`}>
      <div className="flex items-center gap-2 mb-3">
        <Icon className={`h-5 w-5 ${highlight ? 'text-[#C9B6F0]' : 'text-[#5C3AA8]'}`} />
        <h5 className={`font-bold ${highlight ? 'text-white' : 'text-[#2B145F]'}`}>{title}</h5>
      </div>
      <ul className="space-y-2">
        {(items || []).map((it, i) => (
          <li key={i} className={`flex items-start gap-2 text-sm ${highlight ? 'text-purple-100' : 'text-muted-foreground'}`}>
            <CheckCircle2 className={`h-4 w-4 mt-0.5 shrink-0 ${highlight ? 'text-[#C9B6F0]' : 'text-[#7A5CC9]'}`} />
            <span>{it}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

// ---------------- ALUMNI ----------------
function AlumniSection({ t, L, alumni }) {
  const [filters, setFilters] = useState({ promotion: 'all', region: 'all', domain: 'all', status: 'all' })
  const [selected, setSelected] = useState(null)
  // === MODIFICATION : garantir que alumni est toujours un tableau pour éviter .map is not a function ===
  const alumniList = Array.isArray(alumni) ? alumni : []
  const uniqA = (k) => ['all', ...Array.from(new Set(alumniList.map((a) => a[k]).filter(Boolean)))]
  const uniqDomain = ['all', ...Array.from(new Set(alumniList.map((a) => a.project?.domain).filter(Boolean)))]
  const filtered = alumniList.filter((a) =>
    (filters.promotion === 'all' || a.promotion === filters.promotion) &&
    (filters.region === 'all' || a.region === filters.region) &&
    (filters.domain === 'all' || a.project?.domain === filters.domain) &&
    (filters.status === 'all' || a.project?.status === filters.status))

  const statusColor = { idea: 'bg-amber-100 text-amber-700', in_progress: 'bg-blue-100 text-blue-700', launched: 'bg-emerald-100 text-emerald-700' }
  const Social = ({ url, icon: Icon }) => url ? <a href={url} target="_blank" rel="noreferrer" className="w-9 h-9 rounded-full bg-[#5C3AA8]/10 hover:bg-[#5C3AA8] hover:text-white text-[#5C3AA8] flex items-center justify-center transition-colors"><Icon className="h-4 w-4" /></a> : null

  const FilterSelect = ({ k, label, options, render }) => (
    <Select value={filters[k]} onValueChange={(v) => setFilters((f) => ({ ...f, [k]: v }))}>
      <SelectTrigger className="w-full sm:w-44 rounded-full bg-white"><SelectValue placeholder={label} /></SelectTrigger>
      <SelectContent>
        {options.map((o) => <SelectItem key={o} value={o}>{o === 'all' ? `${label}: ${t.alumni.all}` : (render ? render(o) : o)}</SelectItem>)}
      </SelectContent>
    </Select>
  )

  return (
    <section id="alumni" className="py-24 bg-white">
      <div className="container">
        <SectionTitle tag={t.alumni.tag} title={t.alumni.title} subtitle={t.alumni.subtitle} />
        <div className="flex justify-center mb-10 -mt-4">
          <a href="/alumni">
            <Button className="bg-[#5C3AA8] hover:bg-[#2B145F] rounded-full px-6 h-11 font-semibold shadow-md">
              <Rocket className="mr-2 h-4 w-4" /> {t.alumni.portal}
            </Button>
          </a>
        </div>
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          <FilterSelect k="promotion" label={t.alumni.promotion} options={uniqA('promotion')} />
          <FilterSelect k="region" label={t.alumni.region} options={uniqA('region')} />
          <FilterSelect k="domain" label={t.alumni.domain} options={uniqDomain} />
          <FilterSelect k="status" label={t.alumni.status} options={['all', 'idea', 'in_progress', 'launched']} render={(o) => t.statuses[o]} />
        </div>

        <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <AnimatePresence>
            {filtered.map((a) => (
              <motion.div key={a.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                whileHover={{ y: -8 }} className="group cursor-pointer" onClick={() => setSelected(a)}>
                <Card className="h-full overflow-hidden border-none shadow-md hover:shadow-2xl transition-all rounded-2xl">
                  <div className="relative h-44 overflow-hidden">
                    <img src={a.photo} alt={a.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    <Badge className={`absolute top-3 right-3 border-none ${statusColor[a.project?.status]}`}>{t.statuses[a.project?.status]}</Badge>
                    <Badge className="absolute top-3 left-3 bg-[#5C3AA8] hover:bg-[#5C3AA8] border-none">{t.alumni.promotion} {a.promotion}</Badge>
                  </div>
                  <CardContent className="p-5">
                    <h3 className="font-bold text-[#2B145F] text-lg">{a.name}</h3>
                    <p className="text-sm text-muted-foreground flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {a.region}</p>
                    <div className="mt-3 pt-3 border-t border-border">
                      <Badge variant="outline" className="mb-1.5 text-[#5C3AA8] border-[#5C3AA8]/30">{a.project?.domain}</Badge>
                      <p className="font-semibold text-[#2B145F] text-sm flex items-center gap-1"><Rocket className="h-3.5 w-3.5 text-[#7A5CC9]" /> {a.project?.name}</p>
                    </div>
                    <div className="flex items-center gap-1 text-[#5C3AA8] text-sm font-semibold mt-3 group-hover:gap-2 transition-all">
                      {t.alumni.details} <ChevronRight className="h-4 w-4" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
          <DialogContent className="max-w-2xl p-0 overflow-hidden max-h-[88vh] overflow-y-auto">
            {selected && (
              <div>
                {/* Profile header */}
                <div className="bg-gradient-to-br from-[#2B145F] to-[#5C3AA8] p-6 text-white">
                  <div className="flex items-center gap-4">
                    <img src={selected.photo} alt={selected.name} className="w-20 h-20 rounded-2xl object-cover ring-4 ring-white/20" />
                    <div>
                      <DialogHeader><DialogTitle className="text-2xl text-white text-left">{selected.name}</DialogTitle></DialogHeader>
                      <p className="text-sm text-purple-100/90 flex items-center gap-2 mt-1">
                        <span>{t.alumni.promotion} {selected.promotion}</span> · <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {selected.region}</span>
                      </p>
                      <div className="flex gap-2 mt-3">
                        <Social url={selected.socials?.instagram} icon={Instagram} />
                        <Social url={selected.socials?.linkedin} icon={Linkedin} />
                        <Social url={selected.socials?.facebook} icon={Facebook} />
                        <Social url={selected.socials?.twitter} icon={Twitter} />
                      </div>
                    </div>
                  </div>
                  <p className="text-purple-100/90 text-sm leading-relaxed mt-4">{L(selected, 'bio')}</p>
                </div>

                {/* Project */}
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Rocket className="h-5 w-5 text-[#5C3AA8]" />
                    <h4 className="font-bold text-[#2B145F] text-lg">{selected.project?.name}</h4>
                    <Badge className={`border-none ml-auto ${statusColor[selected.project?.status]}`}>{t.statuses[selected.project?.status]}</Badge>
                  </div>
                  <Badge variant="outline" className="mb-3 text-[#5C3AA8] border-[#5C3AA8]/30">{selected.project?.domain}</Badge>
                  <p className="text-muted-foreground leading-relaxed mb-4">{L(selected.project, 'description')}</p>

                  {/* Project photos */}
                  {selected.project?.photos?.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 mb-4">
                      {selected.project.photos.map((p, i) => <img key={i} src={p} alt="" className="w-full h-24 object-cover rounded-lg" />)}
                    </div>
                  )}

                  {/* Video */}
                  {selected.project?.video && (
                    <div className="aspect-video rounded-xl overflow-hidden mb-4">
                      <iframe src={selected.project.video} title="video" className="w-full h-full" allowFullScreen />
                    </div>
                  )}

                  {/* Results */}
                  {L(selected.project, 'results')?.length > 0 && (
                    <div className="bg-[#F8F9FC] rounded-xl p-4 mb-4">
                      <h5 className="font-semibold text-[#2B145F] mb-2 flex items-center gap-2"><Trophy className="h-4 w-4 text-[#7A5CC9]" /> {t.alumni.results}</h5>
                      <ul className="space-y-1.5">
                        {L(selected.project, 'results').map((r, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground"><CheckCircle2 className="h-4 w-4 mt-0.5 text-[#7A5CC9] shrink-0" /> {r}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {selected.project?.website && (
                    <a href={selected.project.website} target="_blank" rel="noreferrer">
                      <Button className="bg-[#5C3AA8] hover:bg-[#2B145F] rounded-full">{t.alumni.visit} <ExternalLink className="ml-1 h-4 w-4" /></Button>
                    </a>
                  )}
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </section>
  )
}

// ---------------- MAP ----------------
function MapSection({ t, L, regions }) {
  const [active, setActive] = useState(null)
  useEffect(() => { if (regions.length && !active) setActive(regions.find((r) => r.name === 'Niamey') || regions[0]) }, [regions])

  return (
    <section id="map" className="py-24 bg-gradient-to-br from-[#2B145F] to-[#5C3AA8] text-white">
      <div className="container">
        <SectionTitle tag={t.map.tag} title={t.map.title} subtitle={t.map.subtitle} light />
        <div className="grid lg:grid-cols-2 gap-10 items-center">
          {/* Real Niger map */}
          <div className="relative rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm overflow-hidden p-4">
            <NigerMap regions={regions} activeName={active?.name} onSelect={(name) => setActive(regions.find((r) => r.name === name))} />
          </div>

          {/* details panel */}
          <AnimatePresence mode="wait">
            {active && (
              <motion.div key={active.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                className="bg-white/10 border border-white/15 rounded-3xl p-7 backdrop-blur-md">
                <div className="flex items-center gap-3 mb-5">
                  <MapPin className="h-6 w-6 text-[#C9B6F0]" />
                  <h3 className="text-2xl font-bold">{active.name}</h3>
                </div>
                <img src={active.photo} alt={active.name} className="w-full h-44 object-cover rounded-2xl mb-5" />
                <div className="grid grid-cols-3 gap-3 mb-5">
                  {[[active.participants, t.map.participants], [active.projects, t.map.projects], [active.beneficiaries, t.map.beneficiaries]].map(([v, l], i) => (
                    <div key={i} className="bg-white/10 rounded-xl p-3 text-center">
                      <div className="text-2xl font-extrabold">{v.toLocaleString('fr-FR')}</div>
                      <div className="text-xs text-purple-100/80 mt-1">{l}</div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3 items-start">
                  <Quote className="h-5 w-5 text-[#C9B6F0] shrink-0" />
                  <p className="text-purple-100 italic">{L(active, 'testimonial')}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

// ---------------- GALLERY ----------------
function GallerySection({ t, L, gallery }) {
  const [cat, setCat] = useState('all')
  const [q, setQ] = useState('')
  const [lightbox, setLightbox] = useState(null)
  const cats = ['all', ...Array.from(new Set(gallery.map((g) => g.category)))]
  const filtered = gallery.filter((g) => (cat === 'all' || g.category === cat) && L(g, 'title').toLowerCase().includes(q.toLowerCase()))

  return (
    <section id="gallery" className="py-24 bg-[#F8F9FC]">
      <div className="container">
        <SectionTitle tag={t.gallery.tag} title={t.gallery.title} subtitle={t.gallery.subtitle} />
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-10">
          <div className="flex flex-wrap gap-2">
            {cats.map((c) => (
              <button key={c} onClick={() => setCat(c)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${cat === c ? 'bg-[#5C3AA8] text-white' : 'bg-white text-[#2B145F] hover:bg-[#5C3AA8]/10'}`}>
                {c === 'all' ? t.gallery.all : c}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.gallery.search} className="pl-9 rounded-full bg-white" />
          </div>
        </div>

        <div className="columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4">
          {filtered.map((g) => (
            <motion.div key={g.id} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
              whileHover={{ scale: 1.02 }} className="relative break-inside-avoid rounded-2xl overflow-hidden shadow-md cursor-pointer group"
              onClick={() => setLightbox(g)}>
              <img src={g.src} alt={L(g, 'title')} className="w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2B145F]/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4">
                <div>
                  <Badge className="bg-[#7A5CC9] mb-1">{g.category}</Badge>
                  <p className="text-white font-medium text-sm">{L(g, 'title')}</p>
                </div>
              </div>
              {g.type === 'video' && <div className="absolute inset-0 flex items-center justify-center"><div className="w-12 h-12 rounded-full bg-white/80 flex items-center justify-center"><Play className="h-5 w-5 text-[#5C3AA8] ml-0.5" /></div></div>}
            </motion.div>
          ))}
        </div>

        <Dialog open={!!lightbox} onOpenChange={(o) => !o && setLightbox(null)}>
          <DialogContent className="max-w-3xl p-2 bg-black/95 border-none">
            {lightbox && (
              <div>
                <img src={lightbox.src} alt="" className="w-full max-h-[75vh] object-contain rounded-lg" />
                <p className="text-center text-white py-3 font-medium">{L(lightbox, 'title')}</p>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </section>
  )
}

// ---------------- IMPACT ----------------
function ImpactSection({ t, stats, lang }) {
  return (
    <section id="impact" className="py-24 bg-white">
      <div className="container">
        <SectionTitle tag={t.impact.tag} title={t.impact.title} subtitle={t.impact.subtitle} />
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-5">
          {stats.map((s, i) => {
            const Icon = STAT_ICONS[s.icon] || Users
            return (
              <motion.div key={s.key} variants={fade} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i}>
                <Card className="text-center border-none shadow-md hover:shadow-xl transition-shadow rounded-2xl bg-gradient-to-br from-white to-[#F8F9FC] h-full">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 mx-auto rounded-xl bg-gradient-to-br from-[#5C3AA8] to-[#7A5CC9] flex items-center justify-center mb-4">
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <div className="text-3xl md:text-4xl font-extrabold text-[#2B145F]"><Counter to={s.value} suffix={s.suffix} /></div>
                    <div className="text-sm text-muted-foreground mt-2">{lang === 'fr' ? s.label_fr : s.label_en}</div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

// ---------------- TESTIMONIALS ----------------
function TestimonialsSection({ t, L, testimonials }) {
  const [idx, setIdx] = useState(0)
  useEffect(() => {
    if (!testimonials.length) return
    const id = setInterval(() => setIdx((i) => (i + 1) % testimonials.length), 5000)
    return () => clearInterval(id)
  }, [testimonials])
  if (!testimonials.length) return null
  const item = testimonials[idx]

  return (
    <section className="py-24 bg-[#F8F9FC]">
      <div className="container">
        <SectionTitle tag={t.testimonials.tag} title={t.testimonials.title} subtitle={t.testimonials.subtitle} />
        <div className="max-w-3xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div key={item.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.4 }}>
              <Card className="border-none shadow-xl rounded-3xl bg-white">
                <CardContent className="p-10 text-center">
                  <Quote className="h-10 w-10 text-[#7A5CC9]/40 mx-auto mb-4" />
                  <p className="text-lg md:text-xl text-[#2B145F] leading-relaxed mb-8 italic">"{L(item, 'text')}"</p>
                  <img src={item.photo} alt={item.name} className="w-16 h-16 rounded-full object-cover mx-auto mb-3 ring-4 ring-[#5C3AA8]/15" />
                  <div className="font-bold text-[#2B145F]">{item.name}</div>
                  <div className="text-sm text-muted-foreground">{t.alumni.promotion} {item.promotion} · {item.region}</div>
                </CardContent>
              </Card>
            </motion.div>
          </AnimatePresence>
          <div className="flex justify-center gap-2 mt-6">
            {testimonials.map((_, i) => (
              <button key={i} onClick={() => setIdx(i)} className={`h-2 rounded-full transition-all ${i === idx ? 'w-8 bg-[#5C3AA8]' : 'w-2 bg-[#5C3AA8]/30'}`} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

// ---------------- NEWS ----------------
function NewsSection({ t, L, news, lang }) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)
  const filtered = news.filter((n) => L(n, 'title').toLowerCase().includes(q.toLowerCase()) || L(n, 'excerpt').toLowerCase().includes(q.toLowerCase()))
  const fmt = (d) => new Date(d).toLocaleDateString(lang === 'fr' ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <section id="news" className="py-24 bg-white">
      <div className="container">
        <SectionTitle tag={t.news.tag} title={t.news.title} subtitle={t.news.subtitle} />
        <div className="relative max-w-md mx-auto mb-12">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.news.search} className="pl-9 rounded-full" />
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((n, i) => (
            <motion.div key={n.id} variants={fade} initial="hidden" whileInView="show" viewport={{ once: true }} custom={i}
              whileHover={{ y: -8 }} className="group cursor-pointer" onClick={() => setOpen(n)}>
              <Card className="h-full overflow-hidden border-none shadow-md hover:shadow-2xl transition-all rounded-2xl">
                <div className="h-44 overflow-hidden">
                  <img src={n.image} alt={L(n, 'title')} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                </div>
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-2 text-xs text-muted-foreground">
                    <Badge className="bg-[#5C3AA8] hover:bg-[#5C3AA8]">{n.category}</Badge>
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {fmt(n.date)}</span>
                  </div>
                  <h3 className="font-bold text-[#2B145F] mb-2 line-clamp-2">{L(n, 'title')}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-3">{L(n, 'excerpt')}</p>
                  <div className="flex items-center gap-1 text-[#5C3AA8] text-sm font-semibold mt-3 group-hover:gap-2 transition-all">{t.news.read} <ArrowRight className="h-4 w-4" /></div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
          <DialogContent className="max-w-2xl p-0 overflow-hidden max-h-[85vh] overflow-y-auto">
            {open && (
              <div>
                <img src={open.image} alt="" className="w-full h-60 object-cover" />
                <div className="p-7">
                  <div className="flex items-center gap-2 mb-3 text-sm text-muted-foreground">
                    <Badge className="bg-[#5C3AA8]">{open.category}</Badge>
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {fmt(open.date)}</span>
                  </div>
                  <DialogHeader><DialogTitle className="text-2xl text-[#2B145F] text-left">{L(open, 'title')}</DialogTitle></DialogHeader>
                  <p className="text-muted-foreground leading-relaxed mt-4">{L(open, 'content')}</p>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </section>
  )
}

// ---------------- CONTACT ----------------
function ContactSection({ t }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' })
  const [loading, setLoading] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      toast.success(t.contact.success)
      setForm({ name: '', email: '', phone: '', subject: '', message: '' })
    } catch { toast.error('Error') } finally { setLoading(false) }
  }
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  return (
    <section id="contact" className="py-24 bg-[#F8F9FC]">
      <div className="container">
        <SectionTitle tag={t.contact.tag} title={t.contact.title} subtitle={t.contact.subtitle} />
        <div className="grid lg:grid-cols-2 gap-10 max-w-5xl mx-auto">
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-[#2B145F] to-[#5C3AA8] rounded-3xl p-8 text-white">
              <h3 className="text-xl font-bold mb-6">YEP Niger</h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center"><MapPin className="h-5 w-5" /></div><span>{t.contact.location}</span></div>
                <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center"><Mail className="h-5 w-5" /></div><span>contact@yepniger.org</span></div>
                <div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-white/15 flex items-center justify-center"><Phone className="h-5 w-5" /></div><span>+227 00 00 00 00</span></div>
              </div>
              <div className="flex gap-3 mt-8">
                {[Facebook, Instagram, Linkedin, Twitter].map((Ic, i) => (
                  <a key={i} href="#" className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/30 transition-colors flex items-center justify-center"><Ic className="h-5 w-5" /></a>
                ))}
              </div>
            </div>
          </div>
          <Card className="border-none shadow-lg rounded-3xl">
            <CardContent className="p-8">
              <form onSubmit={submit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div><Label className="mb-1.5 block">{t.contact.name}</Label><Input required value={form.name} onChange={set('name')} /></div>
                  <div><Label className="mb-1.5 block">{t.contact.email}</Label><Input required type="email" value={form.email} onChange={set('email')} /></div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div><Label className="mb-1.5 block">{t.contact.phone}</Label><Input value={form.phone} onChange={set('phone')} /></div>
                  <div><Label className="mb-1.5 block">{t.contact.subject}</Label><Input value={form.subject} onChange={set('subject')} /></div>
                </div>
                <div><Label className="mb-1.5 block">{t.contact.message}</Label><Textarea required rows={5} value={form.message} onChange={set('message')} /></div>
                <Button type="submit" disabled={loading} className="w-full bg-[#5C3AA8] hover:bg-[#2B145F] rounded-full h-12 font-semibold">
                  {loading ? '...' : <>{t.contact.send} <Send className="ml-1 h-4 w-4" /></>}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}

// ---------------- FOOTER ----------------
function FooterSection({ t, navItems, scrollTo }) {
  return (
    <footer className="bg-[#1d0d40] text-white pt-16 pb-8">
      <div className="container">
        <div className="grid md:grid-cols-3 gap-10 mb-12">
          <div>
            <img src={LOGO} alt="YEP Niger" className="h-14 w-auto object-contain bg-white rounded-xl p-2 mb-4" />
            <p className="text-purple-200/70 text-sm leading-relaxed max-w-xs">{t.footer.tagline}</p>
          </div>
          <div>
            <h4 className="font-bold mb-4 text-[#C9B6F0]">{t.footer.quick}</h4>
            <div className="grid grid-cols-2 gap-2">
              {navItems.map(([id, label]) => (
                <button key={id} onClick={() => scrollTo(id)} className="text-left text-sm text-purple-200/70 hover:text-white transition-colors">{label}</button>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-bold mb-4 text-[#C9B6F0]">Social</h4>
            <div className="flex gap-3">
              {[Facebook, Instagram, Linkedin, Twitter].map((Ic, i) => (
                <a key={i} href="#" className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#5C3AA8] transition-colors flex items-center justify-center"><Ic className="h-5 w-5" /></a>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 pt-6 text-center text-sm text-purple-200/60">
          © {new Date().getFullYear()} YEP Niger — Youth Empowerment Project. {t.footer.rights}
          <a href="/admin" className="ml-2 text-purple-200/40 hover:text-white transition-colors">· Admin</a>
        </div>
        <div className="text-center text-xs text-purple-200/50 mt-3">
          Réalisé avec excellence par <span className="font-semibold text-[#C9B6F0]">Oasis</span>
        </div>
      </div>
    </footer>
  )
}
