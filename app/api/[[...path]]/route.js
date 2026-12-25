import { NextResponse } from 'next/server'
import { MongoClient } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { sendEmail, buildApprovalEmail, buildRejectionEmail, buildProjectApprovalEmail, buildProjectRejectionEmail } from '@/lib/email'

const MONGO_URL = process.env.MONGO_URL
const DB_NAME = process.env.DB_NAME || 'yep_niger'
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me'
const COOKIE = 'yep_token'

let dbPromise = null

async function initDb() {
  const client = new MongoClient(MONGO_URL)
  await client.connect()
  const db = client.db(DB_NAME)
  await seed(db)
  await seedAdmin(db)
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
  portrait1: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?crop=entropy&cs=srgb&fm=jpg&q=85&w=600',
}

const SAMPLE_VIDEO = 'https://www.youtube.com/embed/ScMzIvxBSi4'

// ---------- AUTH HELPERS ----------
const hashPassword = (p) => bcrypt.hashSync(p, 10)
const verifyPassword = (p, h) => bcrypt.compareSync(p, h)
const signToken = (u) => jwt.sign({ sub: u.id, email: u.email, role: u.role, name: u.name }, JWT_SECRET, { expiresIn: '7d' })

async function seedAdmin(db) {
  const email = (process.env.ADMIN_EMAIL || 'admin@yepniger.org').toLowerCase()
  const password = process.env.ADMIN_PASSWORD || 'admin123'
  const existing = await db.collection('users').findOne({ email })
  if (!existing) {
    await db.collection('users').insertOne({ id: uuidv4(), email, password_hash: hashPassword(password), name: 'Administrateur YEP', role: 'admin', status: 'approved', createdAt: new Date().toISOString() })
  } else {
    const upd = {}
    if (!verifyPassword(password, existing.password_hash)) upd.password_hash = hashPassword(password)
    if (existing.status !== 'approved') upd.status = 'approved'
    if (Object.keys(upd).length) await db.collection('users').updateOne({ email }, { $set: upd })
  }
}

async function getAuthUser(request, db) {
  let token = request.cookies.get(COOKIE)?.value
  if (!token) {
    const h = request.headers.get('authorization') || ''
    if (h.startsWith('Bearer ')) token = h.slice(7)
  }
  if (!token) return null
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    const user = await db.collection('users').findOne({ id: payload.sub })
    if (!user) return null
    return { id: user.id, email: user.email, name: user.name, role: user.role, status: user.status || 'approved' }
  } catch { return null }
}

const isAdmin = (user) => !!user && user.role === 'admin'

// ---------- SEED CONTENT ----------
async function seed(db) {
  const flag = await db.collection('meta').findOne({ _id: 'seeded_v5' })
  if (flag) return

  await db.collection('stats').deleteMany({})
  await db.collection('stats').insertMany([
    { id: uuidv4(), key: 'participants', value: 250, suffix: '+', label_fr: 'Jeunes formés', label_en: 'Youth trained', icon: 'Users', order: 1 },
    { id: uuidv4(), key: 'projects', value: 45, suffix: '+', label_fr: 'Projets créés', label_en: 'Projects created', icon: 'Lightbulb', order: 2 },
    { id: uuidv4(), key: 'beneficiaries', value: 12000, suffix: '+', label_fr: 'Bénéficiaires touchés', label_en: 'Beneficiaries reached', icon: 'HeartHandshake', order: 3 },
    { id: uuidv4(), key: 'regions', value: 8, suffix: '', label_fr: 'Régions couvertes', label_en: 'Regions covered', icon: 'MapPin', order: 4 },
    { id: uuidv4(), key: 'activities', value: 60, suffix: '+', label_fr: 'Activités réalisées', label_en: 'Activities held', icon: 'CalendarCheck', order: 5 },
  ])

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
      title_fr: "Édition 2025 — L'Expansion", title_en: '2025 Edition — The Expansion',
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

  // ALUMNI — full profile + project
  await db.collection('alumni').deleteMany({})
  await db.collection('alumni').insertMany([
    {
      id: uuidv4(), name: 'Aïcha Moussa', photo: IMG.students2, promotion: '2023', region: 'Niamey',
      bio_fr: "Passionnée d'environnement, Aïcha est une jeune leader engagée pour un Niger plus vert. Diplômée en sciences environnementales, elle milite pour la reforestation communautaire.",
      bio_en: 'Passionate about the environment, Aïcha is a young leader committed to a greener Niger. With a degree in environmental sciences, she advocates for community reforestation.',
      socials: { instagram: '#', linkedin: '#', facebook: '#' },
      project: {
        name: 'EcoSahel', domain: 'Entrepreneuriat', status: 'launched', website: 'https://example.org', video: SAMPLE_VIDEO,
        description_fr: "Une startup de reforestation communautaire qui transforme les déchets organiques en compost et plante des arbres résistants à la sécheresse.",
        description_en: 'A community reforestation startup turning organic waste into compost and planting drought-resistant trees.',
        photos: [IMG.entrepreneur, IMG.volunteers1, IMG.students1],
        results_fr: ['5 000 arbres plantés', '3 communautés impliquées', '120 emplois verts créés'],
        results_en: ['5,000 trees planted', '3 communities involved', '120 green jobs created'],
      },
    },
    {
      id: uuidv4(), name: 'Ibrahim Saidou', photo: IMG.leadership3, promotion: '2025', region: 'Maradi',
      bio_fr: "Étudiant en psychologie, Ibrahim a fait de la santé mentale des jeunes son combat. Il forme des pairs-aidants pour briser les tabous.",
      bio_en: 'A psychology student, Ibrahim has made youth mental health his cause. He trains peer supporters to break taboos.',
      socials: { instagram: '#', linkedin: '#' },
      project: {
        name: 'MindCare Niger', domain: 'Santé Mentale', status: 'in_progress', website: '', video: '',
        description_fr: "Une plateforme d'écoute et de soutien psychologique pour les jeunes, animée par des pairs formés.",
        description_en: 'A peer-led listening and psychological support platform for young people.',
        photos: [IMG.students2, IMG.leadership2],
        results_fr: ['300 jeunes accompagnés', '25 pairs-aidants formés'],
        results_en: ['300 youth supported', '25 peer supporters trained'],
      },
    },
    {
      id: uuidv4(), name: 'Fatima Abdou', photo: IMG.students1, promotion: '2023', region: 'Zinder',
      bio_fr: "Fatima croit au pouvoir du leadership dès le plus jeune âge. Elle anime des clubs dans les lycées de Zinder.",
      bio_en: 'Fatima believes in the power of early leadership. She runs clubs in Zinder high schools.',
      socials: { instagram: '#', linkedin: '#', twitter: '#' },
      project: {
        name: 'Leadership Académie', domain: 'Leadership', status: 'launched', website: '', video: SAMPLE_VIDEO,
        description_fr: 'Des clubs de leadership dans les lycées pour former la prochaine génération de décideurs.',
        description_en: 'Leadership clubs in high schools to train the next generation of decision-makers.',
        photos: [IMG.leadership2, IMG.leadership, IMG.students3],
        results_fr: ['12 clubs créés', '480 lycéens formés', '6 lycées partenaires'],
        results_en: ['12 clubs created', '480 students trained', '6 partner schools'],
      },
    },
    {
      id: uuidv4(), name: 'Oumarou Hassane', photo: IMG.leadership, promotion: '2025', region: 'Niamey',
      bio_fr: "Citoyen engagé, Oumarou mobilise les jeunes pour une ville plus propre et plus solidaire.",
      bio_en: 'An engaged citizen, Oumarou mobilises youth for a cleaner and more caring city.',
      socials: { instagram: '#', facebook: '#' },
      project: {
        name: 'Clean Niamey', domain: 'Service Communautaire', status: 'in_progress', website: '', video: '',
        description_fr: 'Une initiative citoyenne de salubrité urbaine mobilisant des centaines de volontaires chaque mois.',
        description_en: 'A citizen-led urban cleanliness initiative mobilising hundreds of volunteers each month.',
        photos: [IMG.volunteers1, IMG.volunteers2],
        results_fr: ['600 volontaires mobilisés', '15 quartiers nettoyés'],
        results_en: ['600 volunteers mobilised', '15 neighbourhoods cleaned'],
      },
    },
    {
      id: uuidv4(), name: 'Mariama Garba', photo: IMG.students3, promotion: '2025', region: 'Maradi',
      bio_fr: "Ingénieure agronome, Mariama met la technologie au service des petits agriculteurs de sa région.",
      bio_en: 'An agricultural engineer, Mariama puts technology at the service of smallholder farmers in her region.',
      socials: { linkedin: '#', twitter: '#' },
      project: {
        name: 'AgriTech Maradi', domain: 'Entrepreneuriat', status: 'launched', website: 'https://example.org', video: SAMPLE_VIDEO,
        description_fr: "Une solution d'irrigation intelligente à bas coût pour les petits exploitants agricoles.",
        description_en: 'A low-cost smart irrigation solution for smallholder farmers.',
        photos: [IMG.students1, IMG.entrepreneur],
        results_fr: ['200 exploitations équipées', '+40% de rendement', '15 familles nourries'],
        results_en: ['200 farms equipped', '+40% yield', '15 families fed'],
      },
    },
    {
      id: uuidv4(), name: 'Hadiza Yacouba', photo: IMG.students2, promotion: '2023', region: 'Tahoua',
      bio_fr: "Hadiza œuvre pour que plus de jeunes filles embrassent des carrières scientifiques.",
      bio_en: 'Hadiza works to encourage more young girls to pursue scientific careers.',
      socials: { instagram: '#', linkedin: '#' },
      project: {
        name: 'Filles & Sciences', domain: 'Leadership', status: 'in_progress', website: '', video: '',
        description_fr: 'Un programme de mentorat encourageant les jeunes filles à poursuivre des carrières scientifiques.',
        description_en: 'A mentorship program encouraging young girls to pursue scientific careers.',
        photos: [IMG.students3, IMG.students1],
        results_fr: ['150 filles mentorées', '20 mentors mobilisées'],
        results_en: ['150 girls mentored', '20 mentors mobilised'],
      },
    },
    {
      id: uuidv4(), name: 'Ali Boukar', photo: IMG.leadership2, promotion: '2025', region: 'Diffa',
      bio_fr: "Ali consacre son énergie à la réinsertion et à la formation des jeunes déplacés de Diffa.",
      bio_en: 'Ali dedicates his energy to the reintegration and training of displaced youth in Diffa.',
      socials: { facebook: '#' },
      project: {
        name: 'Espoir Diffa', domain: 'Service Communautaire', status: 'idea', website: '', video: '',
        description_fr: "Un projet de réinsertion sociale et de formation pour les jeunes déplacés.",
        description_en: 'A social reintegration and training project for displaced youth.',
        photos: [IMG.volunteers3, IMG.volunteers2],
        results_fr: ['Phase pilote en préparation'],
        results_en: ['Pilot phase in preparation'],
      },
    },
    {
      id: uuidv4(), name: 'Salamatou Idi', photo: IMG.students1, promotion: '2025', region: 'Tillabéri',
      bio_fr: "Salamatou milite pour le bien-être étudiant et la gestion du stress dans les universités.",
      bio_en: 'Salamatou advocates for student wellbeing and stress management in universities.',
      socials: { instagram: '#', linkedin: '#' },
      project: {
        name: 'Bien-être Étudiant', domain: 'Santé Mentale', status: 'idea', website: '', video: '',
        description_fr: 'Des espaces de bien-être et de gestion du stress dans les universités.',
        description_en: 'Wellbeing and stress-management spaces in universities.',
        photos: [IMG.volunteers2],
        results_fr: ['Concept validé', '2 universités intéressées'],
        results_en: ['Concept validated', '2 universities interested'],
      },
    },
  ])
  await db.collection('alumni').updateMany({}, { $set: { published: true, reviewStatus: 'approved' } })

  await db.collection('testimonials').deleteMany({})
  await db.collection('testimonials').insertMany([
    { id: uuidv4(), name: 'Aïcha Moussa', promotion: '2023', region: 'Niamey', photo: IMG.students2, text_fr: "YEP a changé ma vie. J'ai appris à croire en mes idées et à les transformer en projet concret pour ma communauté.", text_en: 'YEP changed my life. I learned to believe in my ideas and turn them into a real project for my community.' },
    { id: uuidv4(), name: 'Ibrahim Saidou', promotion: '2025', region: 'Maradi', photo: IMG.leadership3, text_fr: "Grâce au YEP, j'ai compris que la santé mentale des jeunes est une priorité. Je porte aujourd'hui ce combat.", text_en: 'Thanks to YEP, I understood that youth mental health is a priority. I now carry this cause forward.' },
    { id: uuidv4(), name: 'Fatima Abdou', promotion: '2023', region: 'Zinder', photo: IMG.students1, text_fr: "Le leadership ne se décrète pas, il se construit. YEP m'a donné les outils pour inspirer les autres.", text_en: 'Leadership is not decreed, it is built. YEP gave me the tools to inspire others.' },
    { id: uuidv4(), name: 'Mariama Garba', promotion: '2025', region: 'Maradi', photo: IMG.students3, text_fr: "Je suis fière d'être une alumni du YEP. Mon projet agricole nourrit aujourd'hui des familles entières.", text_en: 'I am proud to be a YEP alumna. My agricultural project now feeds entire families.' },
    { id: uuidv4(), name: 'Oumarou Hassane', promotion: '2025', region: 'Niamey', photo: IMG.leadership, text_fr: "Le service communautaire m'a appris la valeur de l'engagement. Ensemble, nous transformons Niamey.", text_en: 'Community service taught me the value of commitment. Together, we are transforming Niamey.' },
  ])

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

  await db.collection('news').deleteMany({})
  await db.collection('news').insertMany([
    { id: uuidv4(), category: 'Événement', date: '2025-05-12', image: IMG.leadership, title_fr: "Lancement officiel de l'édition 2025", title_en: 'Official launch of the 2025 edition', excerpt_fr: "Le YEP Niger déploie son programme dans les 8 régions du pays avec une cohorte record.", excerpt_en: 'YEP Niger rolls out its program across all 8 regions with a record cohort.', content_fr: "Le Youth Empowerment Project a officiellement lancé son édition 2025 à Niamey, en présence de partenaires, mentors et anciens participants. Cette nouvelle édition ambitionne de former 250 jeunes leaders.", content_en: 'The Youth Empowerment Project officially launched its 2025 edition in Niamey, with partners, mentors and alumni present. This new edition aims to train 250 young leaders.' },
    { id: uuidv4(), category: 'Opportunité', date: '2025-04-28', image: IMG.entrepreneur, title_fr: 'Appel à candidatures : Incubateur YEP', title_en: 'Call for applications: YEP Incubator', excerpt_fr: "Vous avez une idée de projet à fort impact ? Rejoignez notre incubateur entrepreneurial.", excerpt_en: 'Have a high-impact project idea? Join our entrepreneurship incubator.', content_fr: "Les candidatures pour l'incubateur YEP sont ouvertes. Les jeunes de 18 à 30 ans porteurs d'un projet innovant peuvent postuler avant la date limite.", content_en: 'Applications for the YEP incubator are open. Young people aged 18 to 30 with an innovative project can apply before the deadline.' },
    { id: uuidv4(), category: 'Annonce', date: '2025-03-15', image: IMG.volunteers1, title_fr: 'Caravane santé mentale dans 4 régions', title_en: 'Mental health caravan in 4 regions', excerpt_fr: "Une tournée de sensibilisation pour briser les tabous autour de la santé mentale des jeunes.", excerpt_en: 'An awareness tour to break taboos around youth mental health.', content_fr: "La caravane santé mentale du YEP sillonne le pays pour sensibiliser et offrir un soutien psychologique de proximité aux jeunes.", content_en: 'The YEP mental health caravan tours the country to raise awareness and provide local psychological support to young people.' },
    { id: uuidv4(), category: 'Événement', date: '2025-02-20', image: IMG.students2, title_fr: 'Forum des alumni : un réseau qui grandit', title_en: 'Alumni Forum: a growing network', excerpt_fr: "Plus de 150 anciens participants se sont réunis pour échanger et collaborer.", excerpt_en: 'More than 150 alumni gathered to exchange and collaborate.', content_fr: "Le premier forum des alumni du YEP a rassemblé des anciens de toutes les éditions autour de panels, ateliers et opportunités de financement.", content_en: 'The first YEP alumni forum brought together graduates from all editions around panels, workshops and funding opportunities.' },
  ])

  await db.collection('regions').deleteMany({})
  await db.collection('regions').insertMany([
    { id: uuidv4(), name: 'Agadez', participants: 18, projects: 3, beneficiaries: 900, photo: IMG.volunteers2, testimonial_fr: "Le désert ne limite pas nos ambitions.", testimonial_en: 'The desert does not limit our ambitions.' },
    { id: uuidv4(), name: 'Tahoua', participants: 32, projects: 6, beneficiaries: 1600, photo: IMG.students3, testimonial_fr: "Tahoua forme ses futurs leaders.", testimonial_en: 'Tahoua is shaping its future leaders.' },
    { id: uuidv4(), name: 'Tillabéri', participants: 28, projects: 5, beneficiaries: 1400, photo: IMG.volunteers1, testimonial_fr: "Un engagement communautaire fort.", testimonial_en: 'A strong community commitment.' },
    { id: uuidv4(), name: 'Niamey', participants: 65, projects: 12, beneficiaries: 3200, photo: IMG.leadership, testimonial_fr: "La capitale, cœur du mouvement YEP.", testimonial_en: 'The capital, heart of the YEP movement.' },
    { id: uuidv4(), name: 'Dosso', participants: 22, projects: 4, beneficiaries: 1100, photo: IMG.students1, testimonial_fr: "Dosso innove pour l'agriculture.", testimonial_en: 'Dosso innovates for agriculture.' },
    { id: uuidv4(), name: 'Maradi', participants: 41, projects: 8, beneficiaries: 2050, photo: IMG.entrepreneur, testimonial_fr: "Le berceau de nos entrepreneurs.", testimonial_en: 'The cradle of our entrepreneurs.' },
    { id: uuidv4(), name: 'Zinder', participants: 30, projects: 5, beneficiaries: 1500, photo: IMG.leadership2, testimonial_fr: "Zinder, terre de leadership.", testimonial_en: 'Zinder, land of leadership.' },
    { id: uuidv4(), name: 'Diffa', participants: 14, projects: 2, beneficiaries: 700, photo: IMG.volunteers3, testimonial_fr: "La résilience au service de l'avenir.", testimonial_en: 'Resilience serving the future.' },
  ])

  await db.collection('meta').insertOne({ _id: 'seeded_v5', at: new Date() })
}

// ---------- HELPERS ----------
const clean = (docs) => docs.map(({ _id, password_hash, ...rest }) => rest)
const json = (data, status = 200) => NextResponse.json(data, { status })
const PUBLIC_COLLECTIONS = ['stats', 'editions', 'alumni', 'testimonials', 'gallery', 'news', 'regions']
const ADMIN_COLLECTIONS = ['stats', 'editions', 'alumni', 'testimonials', 'gallery', 'news', 'regions']

// ---------- GET ----------
export async function GET(request, { params }) {
  try {
    const rp = await params
    const seg = rp?.path || []
    const path = seg.join('/')
    const db = await getDb()

    if (path === '' || path === 'health') return json({ status: 'ok', service: 'YEP Niger API' })
    if (path === 'auth/me') {
      const user = await getAuthUser(request, db)
      if (!user) return json({ error: 'Not authenticated' }, 401)
      return json({ user })
    }
    if (path === 'me/alumni') {
      const user = await getAuthUser(request, db)
      if (!user) return json({ error: 'Not authenticated' }, 401)
      let profile = await db.collection('alumni').findOne({ ownerId: user.id })
      if (!profile) {
        profile = {
          id: uuidv4(), ownerId: user.id, name: user.name || '', photo: '', promotion: '', region: '',
          bio_fr: '', bio_en: '', socials: { instagram: '', linkedin: '', facebook: '', twitter: '' },
          project: { name: '', domain: '', status: 'idea', website: '', video: '', description_fr: '', description_en: '', photos: [], results_fr: [], results_en: [] },
          published: false, reviewStatus: 'draft',
        }
        await db.collection('alumni').insertOne(profile)
      }
      return json({ profile: clean([profile])[0] })
    }
    if (path === 'alumni') {
      return json(clean(await db.collection('alumni').find({ published: true, reviewStatus: 'approved' }).toArray()))
    }
    if (PUBLIC_COLLECTIONS.includes(path)) {
      const sort = path === 'news' ? { date: -1 } : { order: 1 }
      return json(clean(await db.collection(path).find({}).sort(sort).toArray()))
    }
    // ---- ADMIN (role admin only) ----
    if (seg[0] === 'admin') {
      const user = await getAuthUser(request, db)
      if (!isAdmin(user)) return json({ error: 'Not authenticated' }, 401)

      // account requests
      if (seg[1] === 'requests') {
        const users = await db.collection('users').find({ role: 'alumni' }).sort({ createdAt: -1 }).toArray()
        return json(users.map(({ _id, password_hash, ...u }) => u))
      }
      // pending projects (submitted)
      if (seg[1] === 'projects' && seg[2] === 'pending') {
        return json(clean(await db.collection('alumni').find({ reviewStatus: 'submitted' }).toArray()))
      }
      // global dashboard
      if (seg[1] === 'dashboard') {
        const [alumniTotal, alumniPublic, pendingAccounts, pendingProjects, contacts, statsDocs, regions] = await Promise.all([
          db.collection('alumni').countDocuments({}),
          db.collection('alumni').countDocuments({ published: true, reviewStatus: 'approved' }),
          db.collection('users').countDocuments({ role: 'alumni', status: 'pending' }),
          db.collection('alumni').countDocuments({ reviewStatus: 'submitted' }),
          db.collection('contacts').countDocuments({}),
          db.collection('stats').find({}).sort({ order: 1 }).toArray(),
          db.collection('regions').find({}).toArray(),
        ])
        return json({
          counts: { alumniTotal, alumniPublic, pendingAccounts, pendingProjects, contacts },
          impact: clean(statsDocs),
          regions: clean(regions).map((r) => ({ name: r.name, participants: r.participants, projects: r.projects, beneficiaries: r.beneficiaries })),
        })
      }
      // generic collection list
      if (ADMIN_COLLECTIONS.includes(seg[1])) {
        return json(clean(await db.collection(seg[1]).find({}).toArray()))
      }
    }

    return json({ error: 'Not found', path }, 404)
  } catch (e) {
    return json({ error: e.message }, 500)
  }
}

// ---------- POST ----------
export async function POST(request, { params }) {
  try {
    const rp = await params
    const seg = rp?.path || []
    const path = seg.join('/')
    const db = await getDb()
    const body = await request.json().catch(() => ({}))

    if (path === 'contact') {
      const doc = { id: uuidv4(), ...body, createdAt: new Date().toISOString() }
      await db.collection('contacts').insertOne(doc)
      return json({ success: true, message: 'Message reçu', id: doc.id })
    }

    if (path === 'auth/login') {
      const email = (body.email || '').toLowerCase().trim()
      const user = await db.collection('users').findOne({ email })
      if (!user || !verifyPassword(body.password || '', user.password_hash)) {
        return json({ error: 'Identifiants invalides' }, 401)
      }
      const status = user.status || 'approved'
      if (user.role !== 'admin' && status !== 'approved') {
        const msg = status === 'pending'
          ? "Votre compte est en attente de validation par l'administrateur."
          : status === 'info_requested'
            ? "L'administrateur a demandé des informations complémentaires. Vérifiez votre email."
            : "Votre demande de compte a été refusée."
        return json({ error: msg, status }, 403)
      }
      const safe = { id: user.id, email: user.email, name: user.name, role: user.role }
      const token = signToken(safe)
      const res = json({ user: { ...safe, status } })
      res.cookies.set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: true, maxAge: 604800, path: '/' })
      return res
    }

    if (path === 'auth/register') {
      const email = (body.email || '').toLowerCase().trim()
      const name = (body.name || '').trim()
      const password = body.password || ''
      if (!email || !password || password.length < 6) return json({ error: 'Email et mot de passe (min. 6 caractères) requis' }, 400)
      const existing = await db.collection('users').findOne({ email })
      if (existing) return json({ error: 'Un compte existe déjà avec cet email' }, 409)
      const u = { id: uuidv4(), email, password_hash: hashPassword(password), name, role: 'alumni', status: 'pending', createdAt: new Date().toISOString() }
      await db.collection('users').insertOne(u)
      await db.collection('alumni').insertOne({
        id: uuidv4(), ownerId: u.id, name, photo: '', promotion: '', region: '',
        bio_fr: '', bio_en: '', socials: { instagram: '', linkedin: '', facebook: '', twitter: '' },
        project: { name: '', domain: '', status: 'idea', website: '', video: '', description_fr: '', description_en: '', photos: [], results_fr: [], results_en: [] },
        published: false, reviewStatus: 'draft',
      })
      // NOTE: confirmation email is not sent yet (email provider integration pending).
      return json({ pending: true, message: "Demande envoyée ! Votre compte sera activé après validation par l'administrateur." })
    }

    if (path === 'auth/logout') {
      const res = json({ success: true })
      res.cookies.set(COOKIE, '', { httpOnly: true, maxAge: 0, path: '/' })
      return res
    }

    // alumni self-service: submit profile/project for validation
    if (path === 'me/alumni/submit') {
      const user = await getAuthUser(request, db)
      if (!user) return json({ error: 'Not authenticated' }, 401)
      await db.collection('alumni').updateOne({ ownerId: user.id }, { $set: { reviewStatus: 'submitted', submittedAt: new Date().toISOString() } })
      const item = await db.collection('alumni').findOne({ ownerId: user.id })
      return json({ success: true, profile: item ? clean([item])[0] : null })
    }

    // ---- ADMIN actions (role admin only) ----
    if (seg[0] === 'admin') {
      const user = await getAuthUser(request, db)
      if (!isAdmin(user)) return json({ error: 'Not authenticated' }, 401)

      // account request decisions: /admin/requests/<userId>/<approve|reject|info>
      if (seg[1] === 'requests' && seg[2] && seg[3]) {
        const map = { approve: 'approved', reject: 'rejected', info: 'info_requested' }
        const status = map[seg[3]]
        if (!status) return json({ error: 'Action invalide' }, 400)

        // Récupérer l'utilisateur avant la mise à jour pour avoir son email et son nom
        const userDoc = await db.collection('users').findOne({ id: seg[2] })
        const loginUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:5000') + '/login'

        await db.collection('users').updateOne({ id: seg[2] }, { $set: { status, adminNote: body.note || '', reviewedAt: new Date().toISOString() } })

        // === MODIFICATION : envoyer un email de confirmation ou de refus avec un lien de connexion ===
        if (userDoc && userDoc.email && (status === 'approved' || status === 'rejected')) {
          const name = userDoc.name || 'Utilisateur'
          const note = body.note || ''
          if (status === 'approved') {
            const emailContent = buildApprovalEmail({ name, loginUrl })
            await sendEmail({ ...emailContent, to: userDoc.email })
          } else if (status === 'rejected') {
            const emailContent = buildRejectionEmail({ name, loginUrl, note })
            await sendEmail({ ...emailContent, to: userDoc.email })
          }
        }

        return json({ success: true, status })
      }

      // project decisions: /admin/projects/<alumniId>/<approve|reject>
      if (seg[1] === 'projects' && seg[2] && seg[3]) {
        const alumniDoc = await db.collection('alumni').findOne({ id: seg[2] })
        const ownerId = alumniDoc?.ownerId
        const userDoc = ownerId ? await db.collection('users').findOne({ id: ownerId }) : null
        const loginUrl = (process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:5000') + '/alumni'

        if (seg[3] === 'approve') {
          await db.collection('alumni').updateOne({ id: seg[2] }, { $set: { reviewStatus: 'approved', published: true, adminNote: '' } })
        } else if (seg[3] === 'reject') {
          await db.collection('alumni').updateOne({ id: seg[2] }, { $set: { reviewStatus: 'rejected', published: false, adminNote: body.note || '' } })
        } else return json({ error: 'Action invalide' }, 400)

        // === MODIFICATION : envoyer un email de confirmation ou de refus avec un lien vers l'espace alumni ===
        if (userDoc && userDoc.email && (seg[3] === 'approve' || seg[3] === 'reject')) {
          const name = alumniDoc?.name || userDoc.name || 'Utilisateur'
          const projectName = alumniDoc?.project?.name || 'Votre projet'
          const note = body.note || ''
          if (seg[3] === 'approve') {
            const emailContent = buildProjectApprovalEmail({ name, projectName, loginUrl })
            await sendEmail({ ...emailContent, to: userDoc.email })
          } else if (seg[3] === 'reject') {
            const emailContent = buildProjectRejectionEmail({ name, projectName, loginUrl, note })
            await sendEmail({ ...emailContent, to: userDoc.email })
          }
        }

        return json({ success: true })
      }

      // admin create (generic collection)
      if (ADMIN_COLLECTIONS.includes(seg[1])) {
        const doc = { id: uuidv4(), ...body }
        delete doc._id
        await db.collection(seg[1]).insertOne(doc)
        return json({ success: true, item: clean([doc])[0] })
      }
    }

    return json({ error: 'Not found', path }, 404)
  } catch (e) {
    return json({ error: e.message }, 500)
  }
}

// ---------- PUT ----------
export async function PUT(request, { params }) {
  try {
    const rp = await params
    const seg = rp?.path || []
    const db = await getDb()
    const body = await request.json().catch(() => ({}))

    if (seg[0] === 'admin' && ADMIN_COLLECTIONS.includes(seg[1]) && seg[2]) {
      const user = await getAuthUser(request, db)
      if (!isAdmin(user)) return json({ error: 'Not authenticated' }, 401)
      const update = { ...body }; delete update._id; delete update.id
      await db.collection(seg[1]).updateOne({ id: seg[2] }, { $set: update })
      const item = await db.collection(seg[1]).findOne({ id: seg[2] })
      return json({ success: true, item: item ? clean([item])[0] : null })
    }

    // alumni self-service: update own profile (publishing is controlled by admin validation)
    if (seg[0] === 'me' && seg[1] === 'alumni') {
      const user = await getAuthUser(request, db)
      if (!user) return json({ error: 'Not authenticated' }, 401)
      const allow = ['name', 'photo', 'promotion', 'region', 'bio_fr', 'bio_en', 'socials', 'project']
      const update = {}
      for (const k of allow) if (k in body) update[k] = body[k]
      await db.collection('alumni').updateOne({ ownerId: user.id }, { $set: update }, { upsert: false })
      const item = await db.collection('alumni').findOne({ ownerId: user.id })
      return json({ success: true, profile: item ? clean([item])[0] : null })
    }
    return json({ error: 'Not found' }, 404)
  } catch (e) {
    return json({ error: e.message }, 500)
  }
}

// ---------- DELETE ----------
export async function DELETE(request, { params }) {
  try {
    const rp = await params
    const seg = rp?.path || []
    const db = await getDb()

    if (seg[0] === 'admin' && ADMIN_COLLECTIONS.includes(seg[1]) && seg[2]) {
      const user = await getAuthUser(request, db)
      if (!isAdmin(user)) return json({ error: 'Not authenticated' }, 401)
      await db.collection(seg[1]).deleteOne({ id: seg[2] })
      return json({ success: true })
    }
    return json({ error: 'Not found' }, 404)
  } catch (e) {
    return json({ error: e.message }, 500)
  }
}
