import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'

const MONGO_URL = process.env.MONGO_URL
const DB_NAME = process.env.DB_NAME || 'yep_niger'

let dbPromise = null

async function initDb() {
  const client = new MongoClient(MONGO_URL)
  await client.connect()
  const db = client.db(DB_NAME)
  await seed(db)
  return db
}

async function getDb() {
  if (!dbPromise) dbPromise = initDb().catch((e) => { dbPromise = null; throw e })
  return dbPromise
}

// ---------- IMAGES ----------
const IMG = {
  hero: 'https://customer-assets.emergentagent.com/job_aeec045d-df39-47ae-a9e0-527869aea184/artifacts/c6ejwoaq_Screenshot%202026-06-19%2015.31.25.png',
  leadership: 'https://images.unsplash.com/photo-1655720348590-c739c860beed?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200',
  leadership2: 'https://images.unsplash.com/photo-1584365098838-50ccef838f4a?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200',
  leadership3: 'https://images.unsplash.com/photo-1543689604-6fe8dbcd1f59?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200',
  students1: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200',
  students2: 'https://images.unsplash.com/photo-1536337005238-94b997371b40?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200',
  students3: 'https://images.unsplash.com/photo-1473649085228-583485e6e4d7?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200',
  entrepreneur: 'https://images.pexels.com/photos/20853659/pexels-photo-20853659.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=750&w=1200',
  volunteers1: 'https://images.unsplash.com/photo-1652971876875-05db98fab376?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200',
  volunteers2: 'https://images.unsplash.com/photo-1509099836639-18ba1795216d?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200',
  volunteers3: 'https://images.pexels.com/photos/19055067/pexels-photo-19055067.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=750&w=1200',
}

// ---------- SEED ----------
async function seed(db) {
  const flag = await db.collection('meta').findOne({ _id: 'seeded_v2' })
  if (flag) return

  // STATS
  await db.collection('stats').deleteMany({})
  await db.collection('stats').insertMany([
    { id: uuidv4(), key: 'participants', value: 250, suffix: '+', label_fr: 'Jeunes formés', label_en: 'Youth trained', icon: 'Users', order: 1 },
    { id: uuidv4(), key: 'projects', value: 45, suffix: '+', label_fr: 'Projets créés', label_en: 'Projects created', icon: 'Lightbulb', order: 2 },
    { id: uuidv4(), key: 'beneficiaries', value: 12000, suffix: '+', label_fr: 'Bénéficiaires touchés', label_en: 'Beneficiaries reached', icon: 'HeartHandshake', order: 3 },
    { id: uuidv4(), key: 'regions', value: 8, suffix: '', label_fr: 'Régions couvertes', label_en: 'Regions covered', icon: 'MapPin', order: 4 },
    { id: uuidv4(), key: 'activities', value: 60, suffix: '+', label_fr: 'Activités réalisées', label_en: 'Activities held', icon: 'CalendarCheck', order: 5 },
  ])

  // EDITIONS
  await db.collection('editions').deleteMany({})
  await db.collection('editions').insertMany([
    {
      id: uuidv4(), year: '2023', order: 1,
      title_fr: 'Édition 2023 — La Genèse', title_en: '2023 Edition — The Genesis',
      description_fr: "La première édition du Youth Empowerment Project a réuni de jeunes talents nigériens autour du leadership, de l'entrepreneuriat et du service communautaire. Un parcours de formation intensif qui a posé les fondations du mouvement YEP.",
      description_en: 'The very first edition of the Youth Empowerment Project gathered young Nigerien talents around leadership, entrepreneurship and community service. An intensive training journey that laid the foundations of the YEP movement.',
      objectives_fr: ['Former 100 jeunes leaders', 'Développer 15 projets communautaires', 'Sensibiliser à la santé mentale', 'Créer un réseau alumni durable'],
      objectives_en: ['Train 100 young leaders', 'Develop 15 community projects', 'Raise mental health awareness', 'Build a lasting alumni network'],
      activities_fr: ['Bootcamp leadership de 3 jours', "Ateliers d'idéation entrepreneuriale", 'Sessions bien-être & santé mentale', 'Journée de service communautaire'],
      activities_en: ['3-day leadership bootcamp', 'Entrepreneurial ideation workshops', 'Wellbeing & mental health sessions', 'Community service day'],
      results_fr: ['120 jeunes formés', '18 projets initiés', '4 régions touchées', '3 000 bénéficiaires directs'],
      results_en: ['120 youth trained', '18 projects launched', '4 regions reached', '3,000 direct beneficiaries'],
      gallery: [IMG.leadership, IMG.students1, IMG.volunteers1, IMG.entrepreneur, IMG.students2, IMG.leadership2],
      cover: IMG.leadership,
    },
    {
      id: uuidv4(), year: '2025', order: 2,
      title_fr: 'Édition 2025 — L\'Expansion', title_en: '2025 Edition — The Expansion',
      description_fr: "L'édition 2025 marque un tournant : un déploiement national à travers les 8 régions du Niger, des cohortes plus larges et un accompagnement renforcé des porteurs de projets vers des solutions à fort impact.",
      description_en: 'The 2025 edition marks a turning point: a nationwide rollout across the 8 regions of Niger, larger cohorts and stronger support for project leaders towards high-impact solutions.',
      objectives_fr: ['Déployer dans les 8 régions', 'Former 250 jeunes', 'Incuber 30 projets', 'Renforcer la santé mentale des jeunes'],
      objectives_en: ['Deploy across all 8 regions', 'Train 250 youth', 'Incubate 30 projects', 'Strengthen youth mental health'],
      activities_fr: ['Académie de leadership avancée', 'Incubateur entrepreneurial', 'Caravane santé mentale', 'Hackathon impact social', 'Forum des alumni'],
      activities_en: ['Advanced leadership academy', 'Entrepreneurship incubator', 'Mental health caravan', 'Social impact hackathon', 'Alumni forum'],
      results_fr: ['250 jeunes formés', '45 projets créés', '8 régions couvertes', '12 000 bénéficiaires'],
      results_en: ['250 youth trained', '45 projects created', '8 regions covered', '12,000 beneficiaries'],
      gallery: [IMG.students3, IMG.volunteers2, IMG.leadership3, IMG.volunteers3, IMG.students1, IMG.entrepreneur],
      cover: IMG.students3,
    },
  ])

  // ALUMNI PROJECTS
  await db.collection('alumni').deleteMany({})
  const domains = ['Leadership', 'Entrepreneuriat', 'Santé Mentale', 'Service Communautaire']
  const regions = ['Niamey', 'Maradi', 'Zinder', 'Tahoua', 'Tillabéri', 'Agadez', 'Dosso', 'Diffa']
  const statuses = ['idea', 'in_progress', 'launched']
  await db.collection('alumni').insertMany([
    { id: uuidv4(), name: 'EcoSahel', founder: 'Aïcha Moussa', promotion: '2023', domain: 'Entrepreneuriat', region: 'Niamey', status: 'launched',
      description_fr: "Une startup de reforestation communautaire qui transforme les déchets organiques en compost et plante des arbres résistants à la sécheresse.",
      description_en: 'A community reforestation startup turning organic waste into compost and planting drought-resistant trees.',
      image: IMG.entrepreneur, website: 'https://example.org', socials: { instagram: '#', linkedin: '#' } },
    { id: uuidv4(), name: 'MindCare Niger', founder: 'Ibrahim Saidou', promotion: '2025', domain: 'Santé Mentale', region: 'Maradi', status: 'in_progress',
      description_fr: "Une plateforme d'écoute et de soutien psychologique pour les jeunes, animée par des pairs formés.",
      description_en: 'A peer-led listening and psychological support platform for young people.',
      image: IMG.students2, website: '', socials: { instagram: '#', linkedin: '#' } },
    { id: uuidv4(), name: 'Leadership Académie', founder: 'Fatima Abdou', promotion: '2023', domain: 'Leadership', region: 'Zinder', status: 'launched',
      description_fr: 'Des clubs de leadership dans les lycées pour former la prochaine génération de décideurs.',
      description_en: 'Leadership clubs in high schools to train the next generation of decision-makers.',
      image: IMG.leadership2, website: '', socials: { instagram: '#', linkedin: '#' } },
    { id: uuidv4(), name: 'Clean Niamey', founder: 'Oumarou Hassane', promotion: '2025', domain: 'Service Communautaire', region: 'Niamey', status: 'in_progress',
      description_fr: 'Une initiative citoyenne de salubrité urbaine mobilisant des centaines de volontaires chaque mois.',
      description_en: 'A citizen-led urban cleanliness initiative mobilising hundreds of volunteers each month.',
      image: IMG.volunteers1, website: '', socials: { instagram: '#', linkedin: '#' } },
    { id: uuidv4(), name: 'AgriTech Maradi', founder: 'Mariama Garba', promotion: '2025', domain: 'Entrepreneuriat', region: 'Maradi', status: 'launched',
      description_fr: "Une solution d'irrigation intelligente à bas coût pour les petits exploitants agricoles.",
      description_en: 'A low-cost smart irrigation solution for smallholder farmers.',
      image: IMG.students1, website: 'https://example.org', socials: { instagram: '#', linkedin: '#' } },
    { id: uuidv4(), name: 'Filles & Sciences', founder: 'Hadiza Yacouba', promotion: '2023', domain: 'Leadership', region: 'Tahoua', status: 'in_progress',
      description_fr: "Un programme de mentorat encourageant les jeunes filles à poursuivre des carrières scientifiques.",
      description_en: 'A mentorship program encouraging young girls to pursue scientific careers.',
      image: IMG.students3, website: '', socials: { instagram: '#', linkedin: '#' } },
    { id: uuidv4(), name: 'Espoir Diffa', founder: 'Ali Boukar', promotion: '2025', domain: 'Service Communautaire', region: 'Diffa', status: 'idea',
      description_fr: "Un projet de réinsertion sociale et de formation pour les jeunes déplacés.",
      description_en: 'A social reintegration and training project for displaced youth.',
      image: IMG.volunteers3, website: '', socials: { instagram: '#', linkedin: '#' } },
    { id: uuidv4(), name: 'Bien-être Étudiant', founder: 'Salamatou Idi', promotion: '2025', domain: 'Santé Mentale', region: 'Tillabéri', status: 'idea',
      description_fr: 'Des espaces de bien-être et de gestion du stress dans les universités.',
      description_en: 'Wellbeing and stress-management spaces in universities.',
      image: IMG.volunteers2, website: '', socials: { instagram: '#', linkedin: '#' } },
  ])

  // TESTIMONIALS
  await db.collection('testimonials').deleteMany({})
  await db.collection('testimonials').insertMany([
    { id: uuidv4(), name: 'Aïcha Moussa', promotion: '2023', region: 'Niamey', photo: IMG.students2,
      text_fr: "YEP a changé ma vie. J'ai appris à croire en mes idées et à les transformer en projet concret pour ma communauté.",
      text_en: 'YEP changed my life. I learned to believe in my ideas and turn them into a real project for my community.' },
    { id: uuidv4(), name: 'Ibrahim Saidou', promotion: '2025', region: 'Maradi', photo: IMG.leadership3,
      text_fr: "Grâce au YEP, j'ai compris que la santé mentale des jeunes est une priorité. Je porte aujourd'hui ce combat.",
      text_en: 'Thanks to YEP, I understood that youth mental health is a priority. I now carry this cause forward.' },
    { id: uuidv4(), name: 'Fatima Abdou', promotion: '2023', region: 'Zinder', photo: IMG.students1,
      text_fr: "Le leadership ne se décrète pas, il se construit. YEP m'a donné les outils pour inspirer les autres.",
      text_en: 'Leadership is not decreed, it is built. YEP gave me the tools to inspire others.' },
    { id: uuidv4(), name: 'Mariama Garba', promotion: '2025', region: 'Maradi', photo: IMG.students3,
      text_fr: "Je suis fière d'être une alumni du YEP. Mon projet agricole nourrit aujourd'hui des familles entières.",
      text_en: 'I am proud to be a YEP alumna. My agricultural project now feeds entire families.' },
    { id: uuidv4(), name: 'Oumarou Hassane', promotion: '2025', region: 'Niamey', photo: IMG.leadership,
      text_fr: "Le service communautaire m'a appris la valeur de l'engagement. Ensemble, nous transformons Niamey.",
      text_en: 'Community service taught me the value of commitment. Together, we are transforming Niamey.' },
  ])

  // GALLERY
  await db.collection('gallery').deleteMany({})
  await db.collection('gallery').insertMany([
    { id: uuidv4(), type: 'photo', category: 'Formation', src: IMG.leadership, title_fr: 'Bootcamp leadership', title_en: 'Leadership bootcamp' },
    { id: uuidv4(), type: 'photo', category: 'Entrepreneuriat', src: IMG.entrepreneur, title_fr: "Atelier d'idéation", title_en: 'Ideation workshop' },
    { id: uuidv4(), type: 'photo', category: 'Service', src: IMG.volunteers1, title_fr: 'Journée communautaire', title_en: 'Community day' },
    { id: uuidv4(), type: 'photo', category: 'Formation', src: IMG.students1, title_fr: 'Session de formation', title_en: 'Training session' },
    { id: uuidv4(), type: 'photo', category: 'Activités', src: IMG.students2, title_fr: 'Travail en équipe', title_en: 'Team work' },
    { id: uuidv4(), type: 'photo', category: 'Service', src: IMG.volunteers2, title_fr: 'Action de terrain', title_en: 'Field action' },
    { id: uuidv4(), type: 'photo', category: 'Formation', src: IMG.leadership2, title_fr: 'Mentorat', title_en: 'Mentoring' },
    { id: uuidv4(), type: 'photo', category: 'Activités', src: IMG.students3, title_fr: 'Cohorte 2025', title_en: '2025 cohort' },
    { id: uuidv4(), type: 'photo', category: 'Service', src: IMG.volunteers3, title_fr: 'Solidarité', title_en: 'Solidarity' },
    { id: uuidv4(), type: 'photo', category: 'Entrepreneuriat', src: IMG.leadership3, title_fr: 'Pitch des projets', title_en: 'Projects pitch' },
  ])

  // NEWS
  await db.collection('news').deleteMany({})
  await db.collection('news').insertMany([
    { id: uuidv4(), category: 'Événement', date: '2025-05-12', image: IMG.leadership,
      title_fr: 'Lancement officiel de l\'édition 2025', title_en: 'Official launch of the 2025 edition',
      excerpt_fr: "Le YEP Niger déploie son programme dans les 8 régions du pays avec une cohorte record.",
      excerpt_en: 'YEP Niger rolls out its program across all 8 regions with a record cohort.',
      content_fr: "Le Youth Empowerment Project a officiellement lancé son édition 2025 à Niamey, en présence de partenaires, mentors et anciens participants. Cette nouvelle édition ambitionne de former 250 jeunes leaders.",
      content_en: 'The Youth Empowerment Project officially launched its 2025 edition in Niamey, with partners, mentors and alumni present. This new edition aims to train 250 young leaders.' },
    { id: uuidv4(), category: 'Opportunité', date: '2025-04-28', image: IMG.entrepreneur,
      title_fr: 'Appel à candidatures : Incubateur YEP', title_en: 'Call for applications: YEP Incubator',
      excerpt_fr: "Vous avez une idée de projet à fort impact ? Rejoignez notre incubateur entrepreneurial.",
      excerpt_en: 'Have a high-impact project idea? Join our entrepreneurship incubator.',
      content_fr: "Les candidatures pour l'incubateur YEP sont ouvertes. Les jeunes de 18 à 30 ans porteurs d'un projet innovant peuvent postuler avant la date limite.",
      content_en: 'Applications for the YEP incubator are open. Young people aged 18 to 30 with an innovative project can apply before the deadline.' },
    { id: uuidv4(), category: 'Annonce', date: '2025-03-15', image: IMG.volunteers1,
      title_fr: 'Caravane santé mentale dans 4 régions', title_en: 'Mental health caravan in 4 regions',
      excerpt_fr: "Une tournée de sensibilisation pour briser les tabous autour de la santé mentale des jeunes.",
      excerpt_en: 'An awareness tour to break taboos around youth mental health.',
      content_fr: "La caravane santé mentale du YEP sillonne le pays pour sensibiliser et offrir un soutien psychologique de proximité aux jeunes.",
      content_en: 'The YEP mental health caravan tours the country to raise awareness and provide local psychological support to young people.' },
    { id: uuidv4(), category: 'Événement', date: '2025-02-20', image: IMG.students2,
      title_fr: 'Forum des alumni : un réseau qui grandit', title_en: 'Alumni Forum: a growing network',
      excerpt_fr: "Plus de 150 anciens participants se sont réunis pour échanger et collaborer.",
      excerpt_en: 'More than 150 alumni gathered to exchange and collaborate.',
      content_fr: "Le premier forum des alumni du YEP a rassemblé des anciens de toutes les éditions autour de panels, ateliers et opportunités de financement.",
      content_en: 'The first YEP alumni forum brought together graduates from all editions around panels, workshops and funding opportunities.' },
  ])

  // REGIONS (Niger interactive map)
  await db.collection('regions').deleteMany({})
  await db.collection('regions').insertMany([
    { id: uuidv4(), name: 'Agadez', x: 56, y: 28, participants: 18, projects: 3, beneficiaries: 900, photo: IMG.volunteers2, testimonial_fr: "Le désert ne limite pas nos ambitions.", testimonial_en: 'The desert does not limit our ambitions.' },
    { id: uuidv4(), name: 'Tahoua', x: 38, y: 56, participants: 32, projects: 6, beneficiaries: 1600, photo: IMG.students3, testimonial_fr: "Tahoua forme ses futurs leaders.", testimonial_en: 'Tahoua is shaping its future leaders.' },
    { id: uuidv4(), name: 'Tillabéri', x: 20, y: 60, participants: 28, projects: 5, beneficiaries: 1400, photo: IMG.volunteers1, testimonial_fr: "Un engagement communautaire fort.", testimonial_en: 'A strong community commitment.' },
    { id: uuidv4(), name: 'Niamey', x: 16, y: 67, participants: 65, projects: 12, beneficiaries: 3200, photo: IMG.leadership, testimonial_fr: "La capitale, cœur du mouvement YEP.", testimonial_en: 'The capital, heart of the YEP movement.' },
    { id: uuidv4(), name: 'Dosso', x: 27, y: 71, participants: 22, projects: 4, beneficiaries: 1100, photo: IMG.students1, testimonial_fr: "Dosso innove pour l'agriculture.", testimonial_en: 'Dosso innovates for agriculture.' },
    { id: uuidv4(), name: 'Maradi', x: 49, y: 72, participants: 41, projects: 8, beneficiaries: 2050, photo: IMG.entrepreneur, testimonial_fr: "Le berceau de nos entrepreneurs.", testimonial_en: 'The cradle of our entrepreneurs.' },
    { id: uuidv4(), name: 'Zinder', x: 64, y: 70, participants: 30, projects: 5, beneficiaries: 1500, photo: IMG.leadership2, testimonial_fr: "Zinder, terre de leadership.", testimonial_en: 'Zinder, land of leadership.' },
    { id: uuidv4(), name: 'Diffa', x: 84, y: 70, participants: 14, projects: 2, beneficiaries: 700, photo: IMG.volunteers3, testimonial_fr: "La résilience au service de l'avenir.", testimonial_en: 'Resilience serving the future.' },
  ])

  await db.collection('meta').insertOne({ _id: 'seeded_v2', at: new Date() })
}

// ---------- HELPERS ----------
function clean(docs) {
  return docs.map(({ _id, ...rest }) => rest)
}
const json = (data, status = 200) => NextResponse.json(data, { status })

// ---------- ROUTES ----------
export async function GET(request, { params }) {
  try {
    const rp = await params
    const path = (rp?.path || []).join('/')
    const db = await getDb()

    if (path === '' || path === 'health') return json({ status: 'ok', service: 'YEP Niger API' })
    if (path === 'stats') return json(clean(await db.collection('stats').find({}).sort({ order: 1 }).toArray()))
    if (path === 'editions') return json(clean(await db.collection('editions').find({}).sort({ order: 1 }).toArray()))
    if (path === 'alumni') return json(clean(await db.collection('alumni').find({}).toArray()))
    if (path === 'testimonials') return json(clean(await db.collection('testimonials').find({}).toArray()))
    if (path === 'gallery') return json(clean(await db.collection('gallery').find({}).toArray()))
    if (path === 'news') return json(clean(await db.collection('news').find({}).sort({ date: -1 }).toArray()))
    if (path === 'regions') return json(clean(await db.collection('regions').find({}).toArray()))

    return json({ error: 'Not found', path }, 404)
  } catch (e) {
    return json({ error: e.message }, 500)
  }
}

export async function POST(request, { params }) {
  try {
    const rp = await params
    const path = (rp?.path || []).join('/')
    const db = await getDb()
    const body = await request.json().catch(() => ({}))

    if (path === 'contact') {
      const doc = { id: uuidv4(), ...body, createdAt: new Date().toISOString() }
      await db.collection('contacts').insertOne(doc)
      return json({ success: true, message: 'Message reçu', id: doc.id })
    }

    return json({ error: 'Not found', path }, 404)
  } catch (e) {
    return json({ error: e.message }, 500)
  }
}
