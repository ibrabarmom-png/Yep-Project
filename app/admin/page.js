'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  LayoutDashboard, LogOut, Plus, Pencil, Trash2, Save, X, Loader2, Lock,
  Calendar, Users, MessageSquareQuote, Images, Newspaper, BarChart3, MapPin,
  Inbox, ShieldCheck, CheckCircle2, XCircle, MessageCircle, Clock, ExternalLink
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { toast, Toaster } from 'sonner'

const LOGO = 'https://customer-assets.emergentagent.com/job_aeec045d-df39-47ae-a9e0-527869aea184/artifacts/57bknvq4_Screenshot%202026-06-19%2015.32.05.png'

const COLLECTIONS = [
  { key: 'editions', label: 'Éditions', icon: Calendar, template: { year: '', order: 1, title_fr: '', title_en: '', description_fr: '', description_en: '', objectives_fr: [], objectives_en: [], activities_fr: [], activities_en: [], results_fr: [], results_en: [], gallery: [], cover: '' } },
  { key: 'alumni', label: 'Alumni & Projets', icon: Users, template: { name: '', photo: '', promotion: '', region: '', bio_fr: '', bio_en: '', socials: { instagram: '', linkedin: '', facebook: '', twitter: '' }, project: { name: '', domain: '', status: 'idea', website: '', video: '', description_fr: '', description_en: '', photos: [], results_fr: [], results_en: [] }, published: true, reviewStatus: 'approved' } },
  { key: 'testimonials', label: 'Témoignages', icon: MessageSquareQuote, template: { name: '', promotion: '', region: '', photo: '', text_fr: '', text_en: '' } },
  { key: 'gallery', label: 'Galerie', icon: Images, template: { type: 'photo', category: '', src: '', title_fr: '', title_en: '' } },
  { key: 'news', label: 'Actualités', icon: Newspaper, template: { category: '', date: '', image: '', title_fr: '', title_en: '', excerpt_fr: '', excerpt_en: '', content_fr: '', content_en: '' } },
  { key: 'stats', label: "Tableau d'impact", icon: BarChart3, template: { key: '', value: 0, suffix: '+', label_fr: '', label_en: '', icon: 'Users', order: 1 } },
  { key: 'regions', label: 'Régions (Carte)', icon: MapPin, template: { name: '', participants: 0, projects: 0, beneficiaries: 0, photo: '', testimonial_fr: '', testimonial_en: '' } },
]

const LONG = /(description|content|bio|text|excerpt)_(fr|en)$/

// detect editor kind from a value
function kindOf(key, value) {
  if (typeof value === 'number') return 'number'
  if (Array.isArray(value)) return value.every((v) => typeof v === 'string') ? 'lines' : 'json'
  if (value && typeof value === 'object') return 'json'
  if (LONG.test(key)) return 'textarea'
  return 'text'
}

function itemLabel(item) {
  return item.name || item.title_fr || item.label_fr || item.year || item.key || item.category || item.id
}

const api = (path, opts = {}) =>
  fetch(`/api/${path}`, { credentials: 'include', headers: { 'Content-Type': 'application/json' }, ...opts }).then(async (r) => {
    const data = await r.json().catch(() => ({}))
    if (!r.ok) throw new Error(data.error || 'Erreur')
    return data
  })

export default function AdminPage() {
  const [user, setUser] = useState(null) // null=checking, false=guest, obj=auth
  const [active, setActive] = useState('dashboard')
  // === MODIFICATION : compteurs de notifications (demandes de comptes + projets en attente) ===
  const [notifs, setNotifs] = useState({ pendingAccounts: 0, pendingProjects: 0 })

  useEffect(() => {
    api('auth/me').then((d) => setUser(d.user)).catch(() => setUser(false))
  }, [])

  // === MODIFICATION : charge les compteurs de notifications depuis le tableau de bord ===
  const refreshNotifs = useCallback(async () => {
    try {
      const d = await api('admin/dashboard')
      setNotifs({
        pendingAccounts: d.counts?.pendingAccounts ?? 0,
        pendingProjects: d.counts?.pendingProjects ?? 0,
      })
    } catch (e) { /* silencieux en cas d'erreur */ }
  }, [])

  useEffect(() => {
    refreshNotifs()
  }, [refreshNotifs])

  if (user === null) {
    return <div className="min-h-screen flex items-center justify-center bg-[#F8F9FC]"><Loader2 className="h-8 w-8 animate-spin text-[#5C3AA8]" /></div>
  }
  if (!user) return <Login onSuccess={setUser} />

  const SPECIAL = [
    { key: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { key: 'requests', label: 'Demandes de comptes', icon: Inbox },
    { key: 'validation', label: 'Validation projets', icon: ShieldCheck },
  ]

  return (
    <div className="min-h-screen bg-[#F8F9FC] flex">
      <Toaster position="top-center" richColors />
      {/* Sidebar */}
      <aside className="w-64 bg-[#1d0d40] text-white flex flex-col fixed h-screen">
        <div className="p-5 border-b border-white/10 flex items-center gap-2">
          <img src={LOGO} alt="YEP" className="h-9 w-auto bg-white rounded-lg p-1" />
          <span className="font-bold">Admin</span>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {SPECIAL.map((c) => {
            // === MODIFICATION : badge de notification sur Demandes de comptes et Validation projets ===
            let badge = null
            if (c.key === 'requests') badge = <Badge variant="destructive" className="ml-auto px-2 py-0.5 text-[10px]">{notifs.pendingAccounts || 0}</Badge>
            if (c.key === 'validation') badge = <Badge variant="destructive" className="ml-auto px-2 py-0.5 text-[10px]">{notifs.pendingProjects || 0}</Badge>
            return (
              <button key={c.key} onClick={() => setActive(c.key)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${active === c.key ? 'bg-[#5C3AA8] text-white' : 'text-purple-100/70 hover:bg-white/10'}`}>
                <c.icon className="h-4 w-4" /> {c.label}{badge}
              </button>
            )
          })}
          <div className="pt-3 mt-2 border-t border-white/10 text-[10px] uppercase tracking-wider text-purple-200/40 px-3 pb-1">Contenu</div>
          {COLLECTIONS.map((c) => (
            <button key={c.key} onClick={() => setActive(c.key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${active === c.key ? 'bg-[#5C3AA8] text-white' : 'text-purple-100/70 hover:bg-white/10'}`}>
              <c.icon className="h-4 w-4" /> {c.label}
            </button>
          ))}
        </nav>
        <div className="p-3 border-t border-white/10">
          <div className="text-xs text-purple-200/60 px-3 mb-2 truncate">{user.email}</div>
          <button onClick={() => api('auth/logout', { method: 'POST' }).then(() => setUser(false))}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-purple-100/70 hover:bg-white/10">
            <LogOut className="h-4 w-4" /> Déconnexion
          </button>
        </div>
      </aside>

      <main className="flex-1 ml-64 p-8">
        {active === 'dashboard' ? <DashboardView />
          : active === 'requests' ? <RequestsView onRefresh={refreshNotifs} />
          : active === 'validation' ? <ValidationView onRefresh={refreshNotifs} />
          : <CollectionManager collection={COLLECTIONS.find((c) => c.key === active)} />}
      </main>
    </div>
  )
}

function Login({ onSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const d = await api('auth/login', { method: 'POST', body: JSON.stringify({ email, password }) })
      toast.success('Connexion réussie')
      onSuccess(d.user)
    } catch (err) { toast.error(err.message || 'Identifiants invalides') } finally { setLoading(false) }
  }
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#2B145F] to-[#5C3AA8] p-4">
      <Toaster position="top-center" richColors />
      <Card className="w-full max-w-md border-none shadow-2xl rounded-3xl">
        <CardContent className="p-8">
          <div className="text-center mb-6">
            <img src={LOGO} alt="YEP" className="h-14 w-auto mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-[#2B145F]">Espace Administrateur</h1>
            <p className="text-sm text-muted-foreground mt-1">Connectez-vous pour gérer le contenu</p>
          </div>
          <form onSubmit={submit} className="space-y-4">
            <div><Label className="mb-1.5 block">Email</Label><Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@yepniger.org" /></div>
            <div><Label className="mb-1.5 block">Mot de passe</Label><Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
            <Button type="submit" disabled={loading} className="w-full bg-[#5C3AA8] hover:bg-[#2B145F] rounded-full h-11 font-semibold">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Lock className="mr-1 h-4 w-4" /> Se connecter</>}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

function CollectionManager({ collection }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null) // item being edited/created

  const load = useCallback(() => {
    setLoading(true)
    api(`admin/${collection.key}`).then(setItems).catch((e) => toast.error(e.message)).finally(() => setLoading(false))
  }, [collection.key])

  useEffect(() => { load() }, [load])

  const onDelete = async (id) => {
    if (!confirm('Supprimer cet élément ?')) return
    try { await api(`admin/${collection.key}/${id}`, { method: 'DELETE' }); toast.success('Supprimé'); load() }
    catch (e) { toast.error(e.message) }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#2B145F] flex items-center gap-2"><collection.icon className="h-6 w-6 text-[#5C3AA8]" /> {collection.label}</h1>
          <p className="text-sm text-muted-foreground">{items.length} élément(s)</p>
        </div>
        <Button onClick={() => setEditing({ ...structuredClone(collection.template), __new: true })} className="bg-[#5C3AA8] hover:bg-[#2B145F] rounded-full">
          <Plus className="mr-1 h-4 w-4" /> Ajouter
        </Button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-[#5C3AA8]" /></div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <Card key={item.id} className="border-none shadow-sm hover:shadow-md transition-shadow rounded-2xl overflow-hidden">
              {(item.photo || item.image || item.cover || item.src) && (
                <img src={item.photo || item.image || item.cover || item.src} alt="" className="w-full h-32 object-cover" />
              )}
              <CardContent className="p-4">
                <h3 className="font-semibold text-[#2B145F] truncate">{itemLabel(item)}</h3>
                <p className="text-xs text-muted-foreground truncate">{item.project?.name || item.promotion || item.category || item.region || ''}</p>
                <div className="flex gap-2 mt-3">
                  <Button size="sm" variant="outline" onClick={() => setEditing(structuredClone(item))} className="flex-1 rounded-full text-[#5C3AA8] border-[#5C3AA8]/30"><Pencil className="h-3.5 w-3.5 mr-1" /> Modifier</Button>
                  <Button size="sm" variant="outline" onClick={() => onDelete(item.id)} className="rounded-full text-red-500 border-red-200 hover:bg-red-50"><Trash2 className="h-3.5 w-3.5" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {editing && <ItemEditor collection={collection} item={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load() }} />}
    </div>
  )
}

function ItemEditor({ collection, item, onClose, onSaved }) {
  const isNew = !!item.__new
  // Build editable fields from template merged with item
  const base = { ...collection.template, ...item }
  delete base.__new; delete base._id
  const keys = Object.keys(base).filter((k) => k !== 'id')

  // form state: store edit-friendly strings
  const [form, setForm] = useState(() => {
    const f = {}
    keys.forEach((k) => {
      const kind = kindOf(k, base[k])
      if (kind === 'lines') f[k] = (base[k] || []).join('\n')
      else if (kind === 'json') f[k] = JSON.stringify(base[k] ?? (Array.isArray(collection.template[k]) ? [] : {}), null, 2)
      else f[k] = base[k] ?? ''
    })
    return f
  })
  const [saving, setSaving] = useState(false)
  const set = (k) => (e) => setForm((s) => ({ ...s, [k]: e.target.value }))

  const save = async () => {
    const payload = {}
    try {
      keys.forEach((k) => {
        const kind = kindOf(k, base[k])
        if (kind === 'number') payload[k] = Number(form[k]) || 0
        else if (kind === 'lines') payload[k] = String(form[k]).split('\n').map((s) => s.trim()).filter(Boolean)
        else if (kind === 'json') payload[k] = JSON.parse(form[k] || (Array.isArray(collection.template[k]) ? '[]' : '{}'))
        else payload[k] = form[k]
      })
    } catch (e) { toast.error('JSON invalide dans un champ : ' + e.message); return }

    setSaving(true)
    try {
      if (isNew) await api(`admin/${collection.key}`, { method: 'POST', body: JSON.stringify(payload) })
      else await api(`admin/${collection.key}/${item.id}`, { method: 'PUT', body: JSON.stringify(payload) })
      toast.success(isNew ? 'Créé' : 'Modifié')
      onSaved()
    } catch (e) { toast.error(e.message) } finally { setSaving(false) }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle className="text-[#2B145F]">{isNew ? 'Ajouter' : 'Modifier'} — {collection.label}</DialogTitle></DialogHeader>
        <div className="space-y-4 py-2">
          {keys.map((k) => {
            const kind = kindOf(k, base[k])
            return (
              <div key={k}>
                <Label className="mb-1.5 block text-sm font-medium capitalize">{k.replace(/_/g, ' ')}{kind === 'json' && <span className="text-xs text-muted-foreground ml-1">(JSON)</span>}{kind === 'lines' && <span className="text-xs text-muted-foreground ml-1">(une ligne par élément)</span>}</Label>
                {kind === 'number' ? (
                  <Input type="number" value={form[k]} onChange={set(k)} />
                ) : kind === 'text' ? (
                  <Input value={form[k]} onChange={set(k)} />
                ) : (
                  <Textarea rows={kind === 'json' ? 6 : 3} value={form[k]} onChange={set(k)} className={kind === 'json' ? 'font-mono text-xs' : ''} />
                )}
              </div>
            )
          })}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="rounded-full"><X className="h-4 w-4 mr-1" /> Annuler</Button>
          <Button onClick={save} disabled={saving} className="bg-[#5C3AA8] hover:bg-[#2B145F] rounded-full">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4 mr-1" /> Enregistrer</>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}


// ---------------- DASHBOARD ----------------
function DashboardView() {
  const [d, setD] = useState(null)
  useEffect(() => { api('admin/dashboard').then(setD).catch((e) => toast.error(e.message)) }, [])
  if (!d) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-[#5C3AA8]" /></div>

  const cards = [
    { label: 'Alumni publiés', value: d.counts.alumniPublic, icon: Users, color: 'from-[#5C3AA8] to-[#7A5CC9]' },
    { label: 'Alumni (total)', value: d.counts.alumniTotal, icon: Users, color: 'from-[#2B145F] to-[#5C3AA8]' },
    { label: 'Comptes en attente', value: d.counts.pendingAccounts, icon: Inbox, color: 'from-amber-500 to-orange-500' },
    { label: 'Projets à valider', value: d.counts.pendingProjects, icon: ShieldCheck, color: 'from-blue-500 to-indigo-500' },
    { label: 'Messages contact', value: d.counts.contacts, icon: MessageCircle, color: 'from-emerald-500 to-teal-500' },
  ]
  return (
    <div>
      <h1 className="text-2xl font-bold text-[#2B145F] flex items-center gap-2 mb-1"><LayoutDashboard className="h-6 w-6 text-[#5C3AA8]" /> Tableau de bord</h1>
      <p className="text-sm text-muted-foreground mb-6">Vue d'ensemble du programme YEP</p>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {cards.map((c, i) => (
          <Card key={i} className="border-none shadow-sm rounded-2xl overflow-hidden">
            <CardContent className="p-5">
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${c.color} flex items-center justify-center mb-3`}><c.icon className="h-5 w-5 text-white" /></div>
              <div className="text-3xl font-extrabold text-[#2B145F]">{c.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{c.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <h2 className="font-bold text-[#2B145F] mb-3">Indicateurs d'impact</h2>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {d.impact.map((s) => (
          <Card key={s.key} className="border-none shadow-sm rounded-2xl">
            <CardContent className="p-5 text-center">
              <div className="text-2xl font-extrabold text-[#5C3AA8]">{s.value?.toLocaleString('fr-FR')}{s.suffix}</div>
              <div className="text-xs text-muted-foreground mt-1">{s.label_fr}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <h2 className="font-bold text-[#2B145F] mb-3">Impact par région</h2>
      <Card className="border-none shadow-sm rounded-2xl">
        <CardContent className="p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-[#F8F9FC] text-[#2B145F]"><tr>
              <th className="text-left p-3 font-semibold">Région</th>
              <th className="text-right p-3 font-semibold">Participants</th>
              <th className="text-right p-3 font-semibold">Projets</th>
              <th className="text-right p-3 font-semibold">Bénéficiaires</th>
            </tr></thead>
            <tbody>
              {d.regions.map((r) => (
                <tr key={r.name} className="border-t border-border">
                  <td className="p-3 font-medium text-[#2B145F]">{r.name}</td>
                  <td className="p-3 text-right">{r.participants}</td>
                  <td className="p-3 text-right">{r.projects}</td>
                  <td className="p-3 text-right">{r.beneficiaries?.toLocaleString('fr-FR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  )
}

// ---------------- ACCOUNT REQUESTS ----------------
const STATUS_BADGE = {
  pending: { c: 'bg-amber-100 text-amber-700', t: 'En attente' },
  approved: { c: 'bg-emerald-100 text-emerald-700', t: 'Approuvé' },
  rejected: { c: 'bg-red-100 text-red-700', t: 'Refusé' },
  info_requested: { c: 'bg-blue-100 text-blue-700', t: 'Infos demandées' },
}

function RequestsView({ onRefresh }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  // === MODIFICATION : utilisateur sélectionné pour le détail et ouverture de la modal ===
  const [detailUser, setDetailUser] = useState(null)
  const [detailOpen, setDetailOpen] = useState(false)

  const load = () => { setLoading(true); api('admin/requests').then(setItems).catch((e) => toast.error(e.message)).finally(() => setLoading(false)) }
  useEffect(() => { load() }, [])

  const act = async (id, action) => {
    let note = ''
    if (action === 'reject') note = prompt('Motif du refus (optionnel) :') ?? ''
    try { await api(`admin/requests/${id}/${action}`, { method: 'POST', body: JSON.stringify({ note }) }); toast.success(action === 'approve' ? 'Compte approuvé' : 'Compte refusé'); load(); onRefresh?.() } // === MODIFICATION : rafraîchit les badges après chaque action ===
    catch (e) { toast.error(e.message) }
  }

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-[#5C3AA8]" /></div>
  const pending = items.filter((u) => u.status === 'pending')
  return (
    <div>
      <h1 className="text-2xl font-bold text-[#2B145F] flex items-center gap-2 mb-1"><Inbox className="h-6 w-6 text-[#5C3AA8]" /> Demandes de comptes</h1>
      <p className="text-sm text-muted-foreground mb-6">{pending.length} demande(s) en attente · {items.length} compte(s) alumni au total</p>
      <div className="space-y-3">
        {items.map((u) => {
          const b = STATUS_BADGE[u.status] || STATUS_BADGE.pending
          return (
            <Card key={u.id} className="border-none shadow-sm rounded-2xl">
              <CardContent className="p-4 flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-[#2B145F]">{u.name || '(sans nom)'}</h3>
                    <Badge className={`border-none ${b.c}`}>{b.t}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{u.email}</p>
                  {u.adminNote && <p className="text-xs text-muted-foreground mt-1 italic">Note : {u.adminNote}</p>}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => act(u.id, 'approve')} className="bg-emerald-600 hover:bg-emerald-700 rounded-full"><CheckCircle2 className="h-4 w-4 mr-1" /> Approuver</Button>
                  {/* === MODIFICATION : le bouton Infos ouvre le détail de l'utilisateur au lieu d'un simple prompt === */}
                  <Button size="sm" variant="outline" onClick={() => { setDetailUser(u); setDetailOpen(true) }} className="rounded-full text-blue-600 border-blue-200"><MessageCircle className="h-4 w-4 mr-1" /> Infos</Button>
                  <Button size="sm" variant="outline" onClick={() => act(u.id, 'reject')} className="rounded-full text-red-600 border-red-200"><XCircle className="h-4 w-4 mr-1" /> Refuser</Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
        {items.length === 0 && <p className="text-center text-muted-foreground py-12">Aucune demande pour le moment.</p>}
      </div>

      {/* === MODIFICATION : Modal affichant toutes les informations de l'utilisateur avec validation/refus === */}
      <Dialog open={detailOpen} onOpenChange={(o) => { setDetailOpen(o); if (!o) setDetailUser(null) }}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-[#2B145F]">Détail de la demande — {detailUser?.name || '(sans nom)'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid sm:grid-cols-2 gap-4">
              <div><Label className="mb-1 block text-xs text-muted-foreground uppercase">Nom</Label><p className="text-sm font-medium">{detailUser?.name || '—'}</p></div>
              <div><Label className="mb-1 block text-xs text-muted-foreground uppercase">Email</Label><p className="text-sm font-medium">{detailUser?.email || '—'}</p></div>
              <div className="col-span-2"><Label className="mb-1 block text-xs text-muted-foreground uppercase">Statut actuel</Label><Badge className={`border-none ${STATUS_BADGE[detailUser?.status]?.c || STATUS_BADGE.pending.c}`}>{STATUS_BADGE[detailUser?.status]?.t || 'En attente'}</Badge></div>
              {detailUser?.adminNote && (
                <div className="col-span-2"><Label className="mb-1 block text-xs text-muted-foreground uppercase">Note administrateur</Label><p className="text-sm italic">{detailUser.adminNote}</p></div>
              )}
            </div>
          </div>
          <DialogFooter className="flex flex-col sm:flex-row gap-2">
            <Button variant="outline" onClick={() => { setDetailOpen(false); setDetailUser(null) }} className="w-full sm:w-auto">Fermer</Button>
            <Button size="sm" onClick={() => { act(detailUser?.id, 'approve'); setDetailOpen(false); setDetailUser(null) }} className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700"><CheckCircle2 className="h-4 w-4 mr-1" /> Approuver</Button>
            <Button size="sm" variant="outline" onClick={() => { const n = prompt('Motif du refus (optionnel) :') ?? ''; act(detailUser?.id, 'reject'); setDetailOpen(false); setDetailUser(null) }} className="w-full sm:w-auto text-red-600 border-red-200"><XCircle className="h-4 w-4 mr-1" /> Refuser</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ---------------- PROJECT VALIDATION ----------------
function ValidationView({ onRefresh }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const load = () => { setLoading(true); api('admin/projects/pending').then(setItems).catch((e) => toast.error(e.message)).finally(() => setLoading(false)) }
  useEffect(() => { load() }, [])

  const act = async (id, action) => {
    let note = ''
    if (action === 'reject') note = prompt('Motif du rejet (optionnel) :') ?? ''
    try { await api(`admin/projects/${id}/${action}`, { method: 'POST', body: JSON.stringify({ note }) }); toast.success(action === 'approve' ? 'Projet publié' : 'Projet rejeté'); load(); onRefresh?.() } // === MODIFICATION : rafraîchit les badges de notification après chaque action ===
    catch (e) { toast.error(e.message) }
  }

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-[#5C3AA8]" /></div>
  return (
    <div>
      <h1 className="text-2xl font-bold text-[#2B145F] flex items-center gap-2 mb-1"><ShieldCheck className="h-6 w-6 text-[#5C3AA8]" /> Validation des projets</h1>
      <p className="text-sm text-muted-foreground mb-6">{items.length} projet(s) en attente de validation</p>
      <div className="grid md:grid-cols-2 gap-4">
        {items.map((a) => (
          <Card key={a.id} className="border-none shadow-sm rounded-2xl overflow-hidden">
            {a.photo && <img src={a.photo} alt="" className="w-full h-36 object-cover" />}
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-bold text-[#2B145F]">{a.name}</h3>
                <Badge variant="outline" className="text-[#5C3AA8] border-[#5C3AA8]/30">{a.promotion || '—'}</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-2">{a.region}</p>
              {a.project?.name && <p className="font-semibold text-[#2B145F] text-sm">Projet : {a.project.name} <span className="text-muted-foreground font-normal">({a.project.domain})</span></p>}
              <p className="text-sm text-muted-foreground line-clamp-3 mt-1">{a.project?.description_fr}</p>
              {a.project?.photos?.length > 0 && (
                <div className="flex gap-2 mt-3">{a.project.photos.slice(0, 4).map((p, i) => <img key={i} src={p} alt="" className="w-14 h-14 object-cover rounded-lg" />)}</div>
              )}
              <div className="flex gap-2 mt-4">
                <Button size="sm" onClick={() => act(a.id, 'approve')} className="bg-emerald-600 hover:bg-emerald-700 rounded-full flex-1"><CheckCircle2 className="h-4 w-4 mr-1" /> Approuver & publier</Button>
                <Button size="sm" variant="outline" onClick={() => act(a.id, 'reject')} className="rounded-full text-red-600 border-red-200"><XCircle className="h-4 w-4 mr-1" /> Rejeter</Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {items.length === 0 && <p className="text-center text-muted-foreground py-12 md:col-span-2">Aucun projet en attente de validation.</p>}
      </div>
    </div>
  )
}
