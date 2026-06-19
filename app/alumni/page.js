'use client'

import { useState, useEffect } from 'react'
import {
  Loader2, LogOut, Save, UserPlus, LogIn, Home, Eye, EyeOff, ExternalLink, Image as ImageIcon, Rocket, User
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { toast, Toaster } from 'sonner'

const LOGO = 'https://customer-assets.emergentagent.com/job_aeec045d-df39-47ae-a9e0-527869aea184/artifacts/57bknvq4_Screenshot%202026-06-19%2015.32.05.png'
const REGIONS = ['Agadez', 'Diffa', 'Dosso', 'Maradi', 'Niamey', 'Tahoua', 'Tillabéri', 'Zinder']
const DOMAINS = ['Leadership', 'Entrepreneuriat', 'Santé Mentale', 'Service Communautaire']
const STATUSES = [{ v: 'idea', l: 'Idée' }, { v: 'in_progress', l: 'En cours' }, { v: 'launched', l: 'Lancé' }]

const api = (path, opts = {}) =>
  fetch(`/api/${path}`, { credentials: 'include', headers: { 'Content-Type': 'application/json' }, ...opts }).then(async (r) => {
    const data = await r.json().catch(() => ({}))
    if (!r.ok) throw new Error(data.error || 'Erreur')
    return data
  })

export default function AlumniPortal() {
  const [user, setUser] = useState(null) // null=checking, false=guest, obj=auth
  useEffect(() => { api('auth/me').then((d) => setUser(d.user)).catch(() => setUser(false)) }, [])

  if (user === null) return <div className="min-h-screen flex items-center justify-center bg-[#F8F9FC]"><Loader2 className="h-8 w-8 animate-spin text-[#5C3AA8]" /></div>
  if (!user) return <AuthScreen onSuccess={setUser} />
  return <ProfileEditor user={user} onLogout={() => setUser(false)} />
}

function AuthScreen({ onSuccess }) {
  const [tab, setTab] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const set = (k) => (e) => setForm((s) => ({ ...s, [k]: e.target.value }))

  const submit = async (e, mode) => {
    e.preventDefault()
    setLoading(true)
    try {
      const d = await api(`auth/${mode}`, { method: 'POST', body: JSON.stringify(form) })
      if (mode === 'register') { setDone(true); toast.success('Demande envoyée') }
      else { toast.success('Connexion réussie'); onSuccess(d.user) }
    } catch (err) { toast.error(err.message) } finally { setLoading(false) }
  }

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#2B145F] to-[#5C3AA8] p-4">
        <Toaster position="top-center" richColors />
        <Card className="w-full max-w-md border-none shadow-2xl rounded-3xl">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-5"><EyeOff className="h-8 w-8 text-amber-500" /></div>
            <h1 className="text-2xl font-bold text-[#2B145F] mb-2">Demande envoyée !</h1>
            <p className="text-muted-foreground">Votre compte est en <b>attente de validation</b> par l'administrateur. Vous pourrez vous connecter une fois votre compte approuvé.</p>
            <Button onClick={() => { setDone(false); setTab('login') }} className="mt-6 bg-[#5C3AA8] hover:bg-[#2B145F] rounded-full">Retour à la connexion</Button>
            <a href="/" className="flex items-center justify-center gap-1 text-sm text-muted-foreground hover:text-[#5C3AA8] mt-4"><Home className="h-4 w-4" /> Retour au site</a>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#2B145F] to-[#5C3AA8] p-4">
      <Toaster position="top-center" richColors />
      <Card className="w-full max-w-md border-none shadow-2xl rounded-3xl">
        <CardContent className="p-8">
          <div className="text-center mb-6">
            <img src={LOGO} alt="YEP" className="h-14 w-auto mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-[#2B145F]">Espace Alumni</h1>
            <p className="text-sm text-muted-foreground mt-1">Créez votre profil et présentez vos projets</p>
          </div>
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="grid grid-cols-2 w-full mb-6 rounded-full">
              <TabsTrigger value="login" className="rounded-full data-[state=active]:bg-[#5C3AA8] data-[state=active]:text-white">Connexion</TabsTrigger>
              <TabsTrigger value="register" className="rounded-full data-[state=active]:bg-[#5C3AA8] data-[state=active]:text-white">Inscription</TabsTrigger>
            </TabsList>
            <TabsContent value="login">
              <form onSubmit={(e) => submit(e, 'login')} className="space-y-4">
                <div><Label className="mb-1.5 block">Email</Label><Input type="email" required value={form.email} onChange={set('email')} /></div>
                <div><Label className="mb-1.5 block">Mot de passe</Label><Input type="password" required value={form.password} onChange={set('password')} /></div>
                <Button type="submit" disabled={loading} className="w-full bg-[#5C3AA8] hover:bg-[#2B145F] rounded-full h-11 font-semibold">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><LogIn className="mr-1 h-4 w-4" /> Se connecter</>}
                </Button>
              </form>
            </TabsContent>
            <TabsContent value="register">
              <form onSubmit={(e) => submit(e, 'register')} className="space-y-4">
                <div><Label className="mb-1.5 block">Nom complet</Label><Input required value={form.name} onChange={set('name')} /></div>
                <div><Label className="mb-1.5 block">Email</Label><Input type="email" required value={form.email} onChange={set('email')} /></div>
                <div><Label className="mb-1.5 block">Mot de passe (min. 6 caractères)</Label><Input type="password" required minLength={6} value={form.password} onChange={set('password')} /></div>
                <Button type="submit" disabled={loading} className="w-full bg-[#5C3AA8] hover:bg-[#2B145F] rounded-full h-11 font-semibold">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><UserPlus className="mr-1 h-4 w-4" /> Créer mon compte</>}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
          <a href="/" className="flex items-center justify-center gap-1 text-sm text-muted-foreground hover:text-[#5C3AA8] mt-6"><Home className="h-4 w-4" /> Retour au site</a>
        </CardContent>
      </Card>
    </div>
  )
}

function ProfileEditor({ user, onLogout }) {
  const [p, setP] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => { api('me/alumni').then((d) => setP(normalize(d.profile))).catch((e) => toast.error(e.message)) }, [])

  const normalize = (x) => ({
    ...x,
    socials: x.socials || {},
    project: { photos: [], results_fr: [], results_en: [], ...(x.project || {}) },
  })

  const setField = (k, v) => setP((s) => ({ ...s, [k]: v }))
  const setSocial = (k, v) => setP((s) => ({ ...s, socials: { ...s.socials, [k]: v } }))
  const setProj = (k, v) => setP((s) => ({ ...s, project: { ...s.project, [k]: v } }))

  const save = async () => {
    setSaving(true)
    try {
      const d = await api('me/alumni', { method: 'PUT', body: JSON.stringify(p) })
      setP(normalize(d.profile))
      toast.success('Profil enregistré')
    } catch (e) { toast.error(e.message) } finally { setSaving(false) }
  }

  const logout = () => api('auth/logout', { method: 'POST' }).then(() => onLogout())

  if (!p) return <div className="min-h-screen flex items-center justify-center bg-[#F8F9FC]"><Loader2 className="h-8 w-8 animate-spin text-[#5C3AA8]" /></div>

  const linesToArr = (s) => s.split('\n').map((x) => x.trim()).filter(Boolean)

  const rs = p.reviewStatus || 'draft'
  const submit = async () => {
    setSaving(true)
    try {
      await api('me/alumni', { method: 'PUT', body: JSON.stringify(p) }) // save first
      const d = await api('me/alumni/submit', { method: 'POST', body: JSON.stringify({}) })
      setP(normalize(d.profile))
      toast.success('Profil soumis pour validation')
    } catch (e) { toast.error(e.message) } finally { setSaving(false) }
  }
  const RS = {
    draft: { c: 'text-slate-500', bg: 'bg-slate-100', Icon: EyeOff, t: 'Brouillon', d: "Complétez votre profil puis soumettez-le pour validation." },
    submitted: { c: 'text-blue-600', bg: 'bg-blue-100', Icon: Loader2, t: 'En attente de validation', d: "Votre profil a été soumis. L'administrateur va l'examiner." },
    approved: { c: 'text-emerald-600', bg: 'bg-emerald-100', Icon: Eye, t: 'Approuvé & publié', d: 'Votre profil est visible sur le site public. Vos modifications restent en ligne.' },
    rejected: { c: 'text-red-600', bg: 'bg-red-100', Icon: EyeOff, t: 'Refusé', d: p.adminNote ? `Motif : ${p.adminNote}` : 'Modifiez votre profil puis re-soumettez-le.' },
  }[rs]

  return (
    <div className="min-h-screen bg-[#F8F9FC]">
      <Toaster position="top-center" richColors />
      {/* Top bar */}
      <header className="bg-[#1d0d40] text-white sticky top-0 z-40">
        <div className="container flex items-center justify-between py-3">
          <div className="flex items-center gap-2">
            <img src={LOGO} alt="YEP" className="h-9 w-auto bg-white rounded-lg p-1" />
            <span className="font-bold">Espace Alumni</span>
          </div>
          <div className="flex items-center gap-2">
            <a href="/#alumni"><Button variant="ghost" size="sm" className="text-purple-100 hover:bg-white/10 rounded-full"><Eye className="h-4 w-4 mr-1" /> Voir le site</Button></a>
            <Button variant="ghost" size="sm" onClick={logout} className="text-purple-100 hover:bg-white/10 rounded-full"><LogOut className="h-4 w-4 mr-1" /> Déconnexion</Button>
          </div>
        </div>
      </header>

      <div className="container py-8 max-w-3xl">
        {/* Validation status banner */}
        <Card className="border-none shadow-sm rounded-2xl mb-6">
          <CardContent className="p-5 flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className={`w-11 h-11 rounded-full ${RS.bg} flex items-center justify-center`}>
                <RS.Icon className={`h-6 w-6 ${RS.c} ${rs === 'submitted' ? 'animate-spin' : ''}`} />
              </div>
              <div>
                <p className="font-semibold text-[#2B145F]">{RS.t}</p>
                <p className="text-sm text-muted-foreground">{RS.d}</p>
              </div>
            </div>
            {(rs === 'draft' || rs === 'rejected') && (
              <Button onClick={submit} disabled={saving} className="bg-[#5C3AA8] hover:bg-[#2B145F] rounded-full">
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Soumettre pour validation</>}
              </Button>
            )}
          </CardContent>
        </Card>

        {/* PROFILE */}
        <Card className="border-none shadow-sm rounded-2xl mb-6">
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-[#2B145F] flex items-center gap-2 mb-5"><User className="h-5 w-5 text-[#5C3AA8]" /> Mon profil</h2>
            <div className="flex flex-col sm:flex-row gap-5">
              <div className="shrink-0">
                <div className="w-28 h-28 rounded-2xl bg-[#F8F9FC] border border-border overflow-hidden flex items-center justify-center">
                  {p.photo ? <img src={p.photo} alt="" className="w-full h-full object-cover" /> : <ImageIcon className="h-8 w-8 text-muted-foreground" />}
                </div>
              </div>
              <div className="flex-1 space-y-4">
                <div><Label className="mb-1.5 block">Photo (URL)</Label><Input value={p.photo || ''} onChange={(e) => setField('photo', e.target.value)} placeholder="https://..." /></div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div><Label className="mb-1.5 block">Nom complet</Label><Input value={p.name || ''} onChange={(e) => setField('name', e.target.value)} /></div>
                  <div><Label className="mb-1.5 block">Promotion</Label><Input value={p.promotion || ''} onChange={(e) => setField('promotion', e.target.value)} placeholder="2025" /></div>
                </div>
                <div>
                  <Label className="mb-1.5 block">Région</Label>
                  <Select value={p.region || ''} onValueChange={(v) => setField('region', v)}>
                    <SelectTrigger><SelectValue placeholder="Choisir une région" /></SelectTrigger>
                    <SelectContent>{REGIONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              <div><Label className="mb-1.5 block">Biographie (FR)</Label><Textarea rows={3} value={p.bio_fr || ''} onChange={(e) => setField('bio_fr', e.target.value)} /></div>
              <div><Label className="mb-1.5 block">Biographie (EN)</Label><Textarea rows={3} value={p.bio_en || ''} onChange={(e) => setField('bio_en', e.target.value)} /></div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              <div><Label className="mb-1.5 block">Instagram</Label><Input value={p.socials.instagram || ''} onChange={(e) => setSocial('instagram', e.target.value)} placeholder="https://instagram.com/..." /></div>
              <div><Label className="mb-1.5 block">LinkedIn</Label><Input value={p.socials.linkedin || ''} onChange={(e) => setSocial('linkedin', e.target.value)} /></div>
              <div><Label className="mb-1.5 block">Facebook</Label><Input value={p.socials.facebook || ''} onChange={(e) => setSocial('facebook', e.target.value)} /></div>
              <div><Label className="mb-1.5 block">Twitter / X</Label><Input value={p.socials.twitter || ''} onChange={(e) => setSocial('twitter', e.target.value)} /></div>
            </div>
          </CardContent>
        </Card>

        {/* PROJECT */}
        <Card className="border-none shadow-sm rounded-2xl mb-6">
          <CardContent className="p-6">
            <h2 className="text-lg font-bold text-[#2B145F] flex items-center gap-2 mb-5"><Rocket className="h-5 w-5 text-[#5C3AA8]" /> Mon projet</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><Label className="mb-1.5 block">Nom du projet</Label><Input value={p.project.name || ''} onChange={(e) => setProj('name', e.target.value)} /></div>
              <div>
                <Label className="mb-1.5 block">Domaine</Label>
                <Select value={p.project.domain || ''} onValueChange={(v) => setProj('domain', v)}>
                  <SelectTrigger><SelectValue placeholder="Choisir un domaine" /></SelectTrigger>
                  <SelectContent>{DOMAINS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="mb-1.5 block">Niveau d'avancement</Label>
                <Select value={p.project.status || 'idea'} onValueChange={(v) => setProj('status', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{STATUSES.map((s) => <SelectItem key={s.v} value={s.v}>{s.l}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label className="mb-1.5 block">Site web</Label><Input value={p.project.website || ''} onChange={(e) => setProj('website', e.target.value)} placeholder="https://..." /></div>
            </div>
            <div className="mt-4"><Label className="mb-1.5 block">Vidéo (lien d'intégration YouTube, ex: https://www.youtube.com/embed/ID)</Label><Input value={p.project.video || ''} onChange={(e) => setProj('video', e.target.value)} /></div>
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              <div><Label className="mb-1.5 block">Description (FR)</Label><Textarea rows={3} value={p.project.description_fr || ''} onChange={(e) => setProj('description_fr', e.target.value)} /></div>
              <div><Label className="mb-1.5 block">Description (EN)</Label><Textarea rows={3} value={p.project.description_en || ''} onChange={(e) => setProj('description_en', e.target.value)} /></div>
            </div>
            <div className="mt-4">
              <Label className="mb-1.5 block">Photos du projet (une URL par ligne)</Label>
              <Textarea rows={3} value={(p.project.photos || []).join('\n')} onChange={(e) => setProj('photos', linesToArr(e.target.value))} placeholder="https://...&#10;https://..." />
              {(p.project.photos || []).length > 0 && (
                <div className="flex gap-2 mt-2 flex-wrap">{p.project.photos.map((ph, i) => <img key={i} src={ph} alt="" className="w-16 h-16 object-cover rounded-lg" />)}</div>
              )}
            </div>
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              <div><Label className="mb-1.5 block">Résultats obtenus (FR) — une ligne par résultat</Label><Textarea rows={3} value={(p.project.results_fr || []).join('\n')} onChange={(e) => setProj('results_fr', linesToArr(e.target.value))} /></div>
              <div><Label className="mb-1.5 block">Résultats obtenus (EN) — une ligne par résultat</Label><Textarea rows={3} value={(p.project.results_en || []).join('\n')} onChange={(e) => setProj('results_en', linesToArr(e.target.value))} /></div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3 sticky bottom-4">
          <Button onClick={save} disabled={saving} className="bg-[#5C3AA8] hover:bg-[#2B145F] rounded-full h-12 px-8 font-semibold shadow-lg">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4 mr-1" /> Enregistrer mon profil</>}
          </Button>
        </div>
      </div>
    </div>
  )
}
