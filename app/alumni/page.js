'use client'

// Modification : ajout de useRef pour les références aux inputs de fichiers (photo, photos projet, vidéo)
import { useState, useEffect, useCallback, useRef } from 'react'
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
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog'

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
  // Nouvel état : fichier de la photo de profil sélectionné (pour suppression ultérieure)
  const [photoFile, setPhotoFile] = useState(null)
  // Nouvel état : aperçu base64 de la photo de profil
  const [photoPreview, setPhotoPreview] = useState(p?.photo || null)
  // Nouvel état : modal de recadrage de la photo de profil (ouverte/fermée)
  const [cropOpen, setCropOpen] = useState(false)
  // Nouvel état : data URL de l'image en cours de recadrage dans la modal
  const [cropSrc, setCropSrc] = useState(null)
  // Nouvel état : fichiers photos du projet sélectionnés
  const [projectPhotoFiles, setProjectPhotoFiles] = useState([])
  // Nouvel état : aperçus base64 des photos du projet
  const [projectPhotoPreviews, setProjectPhotoPreviews] = useState(p?.project?.photos || [])
  // Référence vers l'input file des photos du projet (pour déclencher le clic depuis le bouton)
  const projectFileInputRef = useRef(null)
  // Nouvel état : fichier de la vidéo du projet sélectionné
  const [projectVideoFile, setProjectVideoFile] = useState(null)
  // Nouvel état : aperçu base64 de la vidéo du projet
  const [projectVideoPreview, setProjectVideoPreview] = useState(p?.project?.video || null)
  // Référence vers l'input file de la vidéo du projet (pour déclencher le clic depuis le bouton)
  const projectVideoInputRef = useRef(null)
  // Flag pour éviter les boucles infinies lors de la traduction automatique
  const [translating, setTranslating] = useState(false)
  // Référence pour le debounce des champs de biographie
  const bioDebounceRef = useRef(null)
  // États bruts (chaîne) pour les zones de texte Résultats obtenus — évite le saut de curseur des inputs contrôlés
  const [resultsFrText, setResultsFrText] = useState((p?.project?.results_fr || []).join('\n'))
  const [resultsEnText, setResultsEnText] = useState((p?.project?.results_en || []).join('\n'))
  const resultsFrRef = useRef(null)
  const resultsEnRef = useRef(null)
  // États bruts (chaîne) pour les zones de texte Description — évite le saut de curseur des inputs contrôlés
  const [descriptionFrText, setDescriptionFrText] = useState(p?.project?.description_fr || '')
  const [descriptionEnText, setDescriptionEnText] = useState(p?.project?.description_en || '')
  const descriptionFrRef = useRef(null)
  const descriptionEnRef = useRef(null)

  // Convertit un fichier en data URL (base64) pour stockage/aperçu
  const toDataUrl = useCallback((file) => new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = reject
    reader.readAsDataURL(file)
  }), [])

  useEffect(() => { api('me/alumni').then((d) => { setP(normalize(d.profile)); setPhotoPreview(d.profile.photo || null); setProjectPhotoPreviews(d.profile.project?.photos || []); setProjectVideoPreview(d.profile.project?.video || null) }).catch((e) => toast.error(e.message)) }, [])

  useEffect(() => {
    return () => clearTimeout(bioDebounceRef.current)
  }, [])

  // Traduction automatique via l'API gratuite Google Translate (sans clé API requise)
  const translateText = async (text, targetLang) => {
    if (!text || text.trim().length === 0) return ''
    try {
      const res = await fetch(`https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(text)}`)
      const data = await res.json()
      return data[0].map((part) => part[0]).join('')
    } catch (e) {
      toast.error('Traduction indisponible')
      return ''
    }
  }

  // Gestion du changement du champ Biographie (FR) avec traduction automatique vers l'EN
  const handleBioFrChange = (e) => {
    const val = e.target.value
    setField('bio_fr', val)
    if (translating) return
    clearTimeout(bioDebounceRef.current)
    bioDebounceRef.current = setTimeout(async () => {
      if (!val) { setField('bio_en', ''); return }
      setTranslating(true)
      const translated = await translateText(val, 'en')
      setField('bio_en', translated)
      setTranslating(false)
    }, 800)
  }

  // Gestion du changement du champ Biographie (EN) avec traduction automatique vers le FR
  const handleBioEnChange = (e) => {
    const val = e.target.value
    setField('bio_en', val)
    if (translating) return
    clearTimeout(bioDebounceRef.current)
    bioDebounceRef.current = setTimeout(async () => {
      if (!val) { setField('bio_fr', ''); return }
      setTranslating(true)
      const translated = await translateText(val, 'fr')
      setField('bio_fr', translated)
      setTranslating(false)
    }, 800)
  }

  // Gestion du changement du champ Résultats obtenus (FR) avec traduction automatique vers l'EN
  const handleResultsFrChange = (e) => {
    const val = e.target.value
    setResultsFrText(val)
    if (translating) return
    clearTimeout(bioDebounceRef.current)
    bioDebounceRef.current = setTimeout(async () => {
      if (!val) { setResultsEnText(''); setProj('results_fr', []); setProj('results_en', []); if (resultsEnRef.current) resultsEnRef.current.value = ''; return }
      setTranslating(true)
      const translated = await translateText(val, 'en')
      setResultsEnText(translated)
      if (resultsEnRef.current) resultsEnRef.current.value = translated
      setProj('results_fr', linesToArr(val))
      setProj('results_en', linesToArr(translated))
      setTranslating(false)
    }, 800)
  }

  // Gestion du changement du champ Résultats obtenus (EN) avec traduction automatique vers le FR
  const handleResultsEnChange = (e) => {
    const val = e.target.value
    setResultsEnText(val)
    if (translating) return
    clearTimeout(bioDebounceRef.current)
    bioDebounceRef.current = setTimeout(async () => {
      if (!val) { setResultsFrText(''); setProj('results_fr', []); setProj('results_en', []); if (resultsFrRef.current) resultsFrRef.current.value = ''; return }
      setTranslating(true)
      const translated = await translateText(val, 'fr')
      setResultsFrText(translated)
      if (resultsFrRef.current) resultsFrRef.current.value = translated
      setProj('results_fr', linesToArr(translated))
      setProj('results_en', linesToArr(val))
      setTranslating(false)
    }, 800)
  }

  // Gestion du changement du champ Description (FR) avec traduction automatique vers l'EN
  const handleDescriptionFrChange = (e) => {
    const val = e.target.value
    setDescriptionFrText(val)
    if (translating) return
    clearTimeout(bioDebounceRef.current)
    bioDebounceRef.current = setTimeout(async () => {
      if (!val) { setDescriptionEnText(''); setProj('description_fr', ''); setProj('description_en', ''); if (descriptionEnRef.current) descriptionEnRef.current.value = ''; return }
      setTranslating(true)
      const translated = await translateText(val, 'en')
      setDescriptionEnText(translated)
      if (descriptionEnRef.current) descriptionEnRef.current.value = translated
      setProj('description_fr', val)
      setProj('description_en', translated)
      setTranslating(false)
    }, 800)
  }

  // Gestion du changement du champ Description (EN) avec traduction automatique vers le FR
  const handleDescriptionEnChange = (e) => {
    const val = e.target.value
    setDescriptionEnText(val)
    if (translating) return
    clearTimeout(bioDebounceRef.current)
    bioDebounceRef.current = setTimeout(async () => {
      if (!val) { setDescriptionFrText(''); setProj('description_fr', ''); setProj('description_en', ''); if (descriptionFrRef.current) descriptionFrRef.current.value = ''; return }
      setTranslating(true)
      const translated = await translateText(val, 'fr')
      setDescriptionFrText(translated)
      if (descriptionFrRef.current) descriptionFrRef.current.value = translated
      setProj('description_fr', translated)
      setProj('description_en', val)
      setTranslating(false)
    }, 800)
  }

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

  // Confirme le recadrage de la photo de profil : applique l'aperçu recadré et met à jour le champ photo du profil
  const handleCropConfirm = (dataUrl) => {
    setPhotoPreview(dataUrl)
    setField('photo', dataUrl)
    setCropOpen(false)
    setCropSrc(null)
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
                {/* === MODIFICATION : Champ photo de profil ===
                    Ancien champ : champ texte URL + cadre carré w-28 h-28
                    Nouveau champ : cadre circulaire avec upload depuis le téléphone (capture="environment"),
                    aperçu immédiat en base64, bouton de suppression ✕ === */}
                <div className="relative w-28 h-28 rounded-full bg-[#F8F9FC] border border-border overflow-hidden flex items-center justify-center">
                  {photoPreview ? (
                    <img src={photoPreview} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="h-8 w-8 text-muted-foreground" />
                  )}
                    <label className="absolute inset-0 flex items-center justify-center bg-black/40 hover:bg-black/60 transition-opacity opacity-0 group-hover:opacity-100 cursor-pointer">
                      <input type="file" accept="image/*" capture="environment" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (!file) return
                        setPhotoFile(file)
                        toDataUrl(file).then((url) => {
                          // === MODIFICATION : on ouvre le recadrage au lieu d'appliquer l'aperçu directement ===
                          setCropSrc(url)
                          setCropOpen(true)
                        })
                      }} />
                    <div className="w-8 h-8 rounded-full bg-[#5C3AA8] flex items-center justify-center text-white shadow-lg">
                      <ImageIcon className="h-5 w-5" />
                    </div>
                  </label>
                  {photoFile && (
                    <button onClick={() => { setPhotoFile(null); setPhotoPreview(null); setField('photo', '') }} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors text-xs">
                      ✕
                    </button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  Choisissez une photo depuis votre téléphone
                </p>
              </div>
              <div className="flex-1 space-y-4">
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
              {/* === MODIFICATION : Champs biographie avec traduction automatique ===
                  Quand l'utilisateur écrit dans un champ, l'autre se remplit automatiquement
                  avec la traduction via l'API Google Translate (debounce 800ms) === */}
              <div><Label className="mb-1.5 block">Biographie (FR)</Label><Textarea rows={3} value={p.bio_fr || ''} onChange={handleBioFrChange} /></div>
              <div><Label className="mb-1.5 block">Biographie (EN)</Label><Textarea rows={3} value={p.bio_en || ''} onChange={handleBioEnChange} /></div>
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
            <div className="mt-4">
              {/* === MODIFICATION : Champ vidéo du projet ===
                  Ancien champ : champ texte URL uniquement
                  Nouveau champ : bouton d'import de vidéo depuis le téléphone (accept="video/*")
                  OU champ texte pour lien YouTube, avec aperçu immédiat (balise <video> ou <iframe>) === */}
              <Label className="mb-1 block text-sm font-medium">Vidéo du projet</Label>
              <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                <div className="relative shrink-0">
                  <input
                    ref={projectVideoInputRef}
                    type="file"
                    accept="video/*"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (!file) return
                      setProjectVideoFile(file)
                      toDataUrl(file).then((url) => {
                        setProjectVideoPreview(url)
                        setProj('video', url)
                      })
                    }}
                  />
                  <Button variant="outline" size="sm" className="bg-[#5C3AA8] text-white hover:bg-[#2B145F] rounded-full px-4 py-2 text-sm font-semibold" onClick={() => projectVideoInputRef.current?.click()}>
                    + Importer une vidéo
                  </Button>
                  {projectVideoFile && (
                    <button onClick={() => { setProjectVideoFile(null); setProjectVideoPreview(null); setProj('video', '') }} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors text-xs">
                      ✕
                    </button>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <Input value={p.project.video || ''} onChange={(e) => { setProjectVideoFile(null); setProjectVideoPreview(null); setProj('video', e.target.value) }} placeholder="ou lien YouTube (ex: https://www.youtube.com/embed/ID)" className="text-sm" />
                </div>
              </div>
              {(projectVideoPreview || p.project.video) && !projectVideoPreview?.startsWith('data:') && (
                <div className="mt-2 aspect-video rounded-xl overflow-hidden bg-[#F8F9FC] flex items-center justify-center">
                  <iframe src={p.project.video} title="video projet" className="w-full h-full" allowFullScreen />
                </div>
              )}
              {projectVideoPreview?.startsWith('data:') && (
                <div className="mt-2 aspect-video rounded-xl overflow-hidden bg-[#F8F9FC]">
                  <video src={projectVideoPreview} className="w-full h-full object-cover" controls />
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-2">
                Choisissez une vidéo depuis votre téléphone ou collez un lien d'intégration YouTube.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              <div><Label className="mb-1.5 block">Description (FR)</Label><Textarea rows={3} ref={descriptionFrRef} defaultValue={descriptionFrText} onChange={handleDescriptionFrChange} /></div>
              <div><Label className="mb-1.5 block">Description (EN)</Label><Textarea rows={3} ref={descriptionEnRef} defaultValue={descriptionEnText} onChange={handleDescriptionEnChange} /></div>
            </div>
            <div className="mt-4">
              {/* === MODIFICATION : Champ photos du projet ===
                  Ancien champ : textarea "une URL par ligne"
                  Nouveau champ : sélecteur multi-fichiers (multiple) avec prévisualisation
                  des photos, ajout de plusieurs photos d'un coup, suppression unitaire === */}
              <Label className="mb-1 block text-sm font-medium">Photos du projet</Label>
              <div className="flex items-end gap-2">
                <input
                  ref={projectFileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(e) => {
                    const files = Array.from(e.target.files || [])
                    if (files.length === 0) return
                    setProjectPhotoFiles((prev) => [...prev, ...files])
                    Promise.all(files.map(toDataUrl)).then((urls) => {
                      setProjectPhotoPreviews((prev) => [...prev, ...urls])
                      setProj('photos', [...(p.project.photos || []), ...urls])
                    })
                  }}
                />
                <Button variant="outline" size="sm" className="bg-[#5C3AA8] text-white hover:bg-[#2B145F] rounded-full px-4 py-2 text-sm font-semibold" onClick={() => projectFileInputRef.current?.click()}>
                  + Ajouter des photos
                </Button>
              </div>
              {(p.project.photos || []).length > 0 && (
                <div className="flex gap-2 mt-3 flex-wrap">
                  {(p.project.photos || []).map((ph, i) => (
                    <div key={i} className="relative group">
                      <img src={ph} alt="" className="w-20 h-20 object-cover rounded-lg border border-border" />
                      <button
                        onClick={() => {
                          const photos = [...(p.project.photos || [])]
                          photos.splice(i, 1)
                          setProj('photos', photos)
                        }}
                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors text-xs opacity-0 group-hover:opacity-100"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <p className="text-xs text-muted-foreground mt-2">
                Sélectionnez plusieurs photos depuis votre téléphone.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              {/* === MODIFICATION : Champs Résultats obtenus avec traduction automatique === */}
              <div><Label className="mb-1.5 block">Résultats obtenus (FR) — une ligne par résultat</Label><Textarea rows={3} ref={resultsFrRef} defaultValue={resultsFrText} onChange={handleResultsFrChange} /></div>
              <div><Label className="mb-1.5 block">Résultats obtenus (EN) — une ligne par résultat</Label><Textarea rows={3} ref={resultsEnRef} defaultValue={resultsEnText} onChange={handleResultsEnChange} /></div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3 sticky bottom-4">
          <Button onClick={save} disabled={saving} className="bg-[#5C3AA8] hover:bg-[#2B145F] rounded-full h-12 px-8 font-semibold shadow-lg">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4 mr-1" /> Enregistrer mon profil</>}
          </Button>
        </div>
        {/* === MODIFICATION : Modal de recadrage de la photo de profil (s'ouvre après sélection d'une image) === */}
        <PhotoCropModal
          open={cropOpen}
          src={cropSrc}
          onConfirm={handleCropConfirm}
          onCancel={() => setCropOpen(false)}
        />
      </div>
    </div>
  )
}

function PhotoCropModal({ open, src, onConfirm, onCancel }) {
  // États locaux du recadrage : position (déplacement), zoom et image courante à recadrer
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [scale, setScale] = useState(1)
  const [currentSrc, setCurrentSrc] = useState(null)
  const posRef = useRef({ x: 0, y: 0 })
  const draggingRef = useRef(false)
  const startRef = useRef({ x: 0, y: 0, clientX: 0, clientY: 0 })
  // Dimensions de l'image courante (pour calculer l'auto-fit après chaque recadrage)
  const imgDimRef = useRef({ w: 0, h: 0 })

  const CROP = 400      // taille logique du canvas de capture (px)
  const DISPLAY = 192   // taille d'affichage CSS du cercle (w-48 = 192px)
  const FACTOR = CROP / DISPLAY // traduit les coordonnées d'affichage vers le canvas

  // Charger les dimensions de l'image courante dès qu'elle change
  useEffect(() => {
    if (!currentSrc) return
    const img = new Image()
    img.src = currentSrc
    img.onload = () => { imgDimRef.current = { w: img.width, h: img.height } }
  }, [currentSrc])

  // Quand une nouvelle image arrive depuis le parent (sélection ou après recadrage), l'initialiser
  useEffect(() => {
    if (src && src !== currentSrc) setCurrentSrc(src)
  }, [src])

  // Quand la modal s'ouvre ou que l'image change : recentrer et ajuster le zoom pour remplir le cercle (auto-fit)
  useEffect(() => {
    if (open && currentSrc && imgDimRef.current.w > 0 && imgDimRef.current.h > 0) {
      const { w, h } = imgDimRef.current
      const scaleFit = Math.max(DISPLAY / w, DISPLAY / h) // cover : l'image remplit le cercle
      setScale(scaleFit)
      setPos({ x: 0, y: 0 })
      posRef.current = { x: 0, y: 0 }
    }
  }, [open, currentSrc])

  // Début du glissement de l'image pour la repositionner dans le cadre circulaire
  const startDrag = (e) => {
    e.preventDefault()
    draggingRef.current = true
    startRef.current = { x: posRef.current.x, y: posRef.current.y, clientX: e.clientX, clientY: e.clientY }
  }

  const handleMove = (e) => {
    if (!draggingRef.current) return
    const dx = e.clientX - startRef.current.clientX
    const dy = e.clientY - startRef.current.clientY
    const newPos = { x: posRef.current.x + dx, y: posRef.current.y + dy }
    posRef.current = newPos
    setPos(newPos)
    startRef.current.clientX = e.clientX
    startRef.current.clientY = e.clientY
  }

  const endDrag = () => { draggingRef.current = false }

  useEffect(() => {
    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseup', endDrag)
    return () => {
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseup', endDrag)
    }
  }, [])

  // Applique le recadrage courant (pos/scale) sur un canvas 400x400 et met à jour currentSrc.
  // Le canvas utilise le même facteur FACTOR que l'affichage CSS => résultat identique à l'aperçu.
  const applyCrop = () => {
    const canvas = document.createElement('canvas')
    canvas.width = CROP
    canvas.height = CROP
    const ctx = canvas.getContext('2d')
    const img = new Image()
    img.src = currentSrc
    img.onload = () => {
      const drawW = img.width * scale * FACTOR
      const drawH = img.height * scale * FACTOR
      const dx = CROP / 2 + pos.x * FACTOR - drawW / 2
      const dy = CROP / 2 + pos.y * FACTOR - drawH / 2
      ctx.drawImage(img, dx, dy, drawW, drawH)
      const result = canvas.toDataURL('image/jpeg', 0.9)
      setCurrentSrc(result)
      // Après recadrage, l'image fait 400x400. Mettre à jour les dimensions pour l'auto-fit suivant.
      imgDimRef.current = { w: CROP, h: CROP }
      // Le useEffect [open, currentSrc] va alors recalculer scale (auto-fit) et recentrer pos.
    }
  }

  // Valide définitivement : ferme la modal et renvoie l'image recadrée au parent
  const finish = () => {
    onConfirm(currentSrc)
  }

  if (!open) return null

  return (
    <Dialog open={open} onOpenChange={onCancel}>
      <DialogContent className="p-0 bg-[#F8F9FC] max-w-md w-full">
        <div className="flex items-center justify-between mb-3">
          <DialogTitle className="text-lg">Recadrer votre photo de profil</DialogTitle>
          <DialogClose className="absolute right-3 top-3 rounded-sm opacity-70 hover:opacity-100">✕</DialogClose>
        </div>
        <DialogDescription className="text-sm text-muted-foreground mb-4">
          Déplacez l'image, ajustez le zoom, puis validez. Vous pouvez recadrer autant de fois que nécessaire.
        </DialogDescription>
        {/* Zone de prévisualisation circulaire simulant le rendu final (cercle masquant l'image) */}
        <div className="w-48 h-48 rounded-full bg-white border-2 border-border overflow-hidden mx-auto mb-6 relative shadow-lg">
          <img
            src={currentSrc}
            alt=""
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`,
              maxWidth: 'none',
              cursor: 'grab',
              userSelect: 'none',
              WebkitUserSelect: 'none',
            }}
            onMouseDown={startDrag}
          />
        </div>
        {/* Contrôle du zoom */}
        <div className="space-y-3 mb-6">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">Zoom</span>
            <span className="text-xs font-medium">{Math.round(scale * 100)}%</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="4"
            step="0.1"
            value={scale}
            onChange={(e) => setScale(parseFloat(e.target.value))}
            className="w-full accent-[#5C3AA8]"
          />
        </div>
        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          {/* Valide ce recadrage : met à jour l'aperçu et reste ouvert pour un nouveau recadrage si besoin */}
          <Button variant="outline" onClick={applyCrop} className="w-full sm:w-auto">Valider ce recadrage</Button>
          {/* Ferme la modal et enregistre l'image recadrée dans le profil */}
          <Button onClick={finish} className="w-full sm:w-auto bg-[#5C3AA8] hover:bg-[#2B145F]">Terminer et enregistrer</Button>
          <Button variant="outline" onClick={onCancel} className="w-full sm:w-auto">Annuler</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
