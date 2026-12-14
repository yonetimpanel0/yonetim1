'use client';

import { useState, useEffect, ChangeEvent } from 'react';
import {
  Lock,
  Save,
  Plus,
  Trash2,
  ImagePlus,
  CheckCircle2,
  ArrowLeft,
  LogOut,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import { api, uploadImage, SessionExpiredError } from '@/lib/client/adminApi';
import { EMPTY_SETTINGS } from '@/lib/types';
import type { SiteSettings, HeroSlide, ProjectItem } from '@/lib/types';

interface AdminData {
  ready: boolean;
  problem?: string;
  settings: SiteSettings;
  slides: HeroSlide[];
  projects: ProjectItem[];
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');
  const [problem, setProblem] = useState('');

  const [settings, setSettings] = useState<SiteSettings>(EMPTY_SETTINGS);
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);

  const [newSlideFile, setNewSlideFile] = useState<File | null>(null);
  const [newSlidePreview, setNewSlidePreview] = useState('');
  const [newSlideCaption, setNewSlideCaption] = useState('');

  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [newProjectFiles, setNewProjectFiles] = useState<File[]>([]);
  const [newProjectStatus, setNewProjectStatus] = useState<'devam' | 'bitti'>('devam');

  const showNotice = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(''), 3000);
  };

  /** Hata gösterir; oturum bittiyse giriş ekranına döner. */
  const report = (err: unknown, fallback: string) => {
    if (err instanceof SessionExpiredError) {
      setIsAuthenticated(false);
      setPinError(err.message);
      return;
    }
    alert(err instanceof Error ? err.message : fallback);
  };

  const fetchData = async () => {
    try {
      const data = await api<AdminData>('/data');
      setIsAuthenticated(true);
      setSettings({ ...EMPTY_SETTINGS, ...data.settings });
      setSlides(data.slides);
      setProjects(data.projects.map((p) => ({ ...p, images: p.images || [] })));
      setProblem(data.ready ? '' : data.problem || 'Veritabanına ulaşılamıyor.');
    } catch (err) {
      if (!(err instanceof SessionExpiredError)) setPinError(err instanceof Error ? err.message : '');
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginBusy(true);
    setPinError('');
    try {
      await api('/login', { method: 'POST', body: JSON.stringify({ password: pinInput }) });
      setPinInput('');
      setLoading(true);
      await fetchData();
    } catch (err) {
      setPinError(err instanceof Error ? err.message : 'Giriş yapılamadı.');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    try { await api('/logout', { method: 'POST' }); } catch { /* çıkış her durumda yapılır */ }
    setIsAuthenticated(false);
    setPinInput('');
  };

  const handleSaveSettings = async () => {
    setBusy(true);
    try {
      const res = await api<{ settings: SiteSettings }>('/settings', {
        method: 'PUT',
        body: JSON.stringify(settings),
      });
      setSettings({ ...EMPTY_SETTINGS, ...res.settings });
      showNotice('Ayarlar kaydedildi');
    } catch (err) {
      report(err, 'Kaydedilemedi');
    } finally {
      setBusy(false);
    }
  };

  const handleSlideFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (newSlidePreview) URL.revokeObjectURL(newSlidePreview);
    setNewSlideFile(file);
    setNewSlidePreview(URL.createObjectURL(file));
  };

  const handleAddSlide = async () => {
    if (!newSlideFile) return;
    setBusy(true);
    try {
      const url = await uploadImage(newSlideFile, 'slides');
      const res = await api<{ slide: HeroSlide }>('/slides', {
        method: 'POST',
        body: JSON.stringify({ image_url: url, caption: newSlideCaption.trim() }),
      });
      setSlides((prev) => [...prev, res.slide]);
      setNewSlideFile(null);
      if (newSlidePreview) URL.revokeObjectURL(newSlidePreview);
      setNewSlidePreview('');
      setNewSlideCaption('');
      showNotice('Slider fotoğrafı eklendi');
    } catch (err) {
      report(err, 'Yükleme hatası');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSlide = async (id: string) => {
    if (!window.confirm('Bu slider fotoğrafı silinsin mi?')) return;
    setBusy(true);
    try {
      await api(`/slides/${id}`, { method: 'DELETE' });
      setSlides((prev) => prev.filter((s) => s.id !== id));
      showNotice('Slider silindi');
    } catch (err) {
      report(err, 'Silinemedi');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSlideCaption = async (id: string, caption: string) => {
    setBusy(true);
    try {
      await api(`/slides/${id}`, { method: 'PATCH', body: JSON.stringify({ caption }) });
      showNotice('Alt yazı güncellendi');
    } catch (err) {
      report(err, 'Güncellenemedi');
    } finally {
      setBusy(false);
    }
  };

  const handleNewProjectFiles = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setNewProjectFiles((prev) => [...prev, ...files]);
    e.target.value = '';
  };

  /** Görselleri sırayla yükler (her istek küçük kalır, ilerleme gösterilir). */
  const uploadMany = async (files: File[]): Promise<string[]> => {
    const urls: string[] = [];
    for (let i = 0; i < files.length; i++) {
      setSavedNotice(`Yükleniyor ${i + 1}/${files.length}…`);
      urls.push(await uploadImage(files[i], 'projects'));
    }
    return urls;
  };

  const handleAddProject = async () => {
    if (!newProjectTitle.trim()) {
      alert('Lütfen proje başlığı girin.');
      return;
    }
    setBusy(true);
    try {
      const images = await uploadMany(newProjectFiles);
      const res = await api<{ project: ProjectItem }>('/projects', {
        method: 'POST',
        body: JSON.stringify({
          title: newProjectTitle.trim(),
          description: newProjectDesc.trim(),
          images,
          status: newProjectStatus,
        }),
      });
      setProjects((prev) => [{ ...res.project, images: res.project.images || [] }, ...prev]);
      setNewProjectTitle('');
      setNewProjectDesc('');
      setNewProjectFiles([]);
      showNotice('Proje yayınlandı');
    } catch (err) {
      setSavedNotice('');
      report(err, 'Proje eklenirken hata oluştu');
    } finally {
      setBusy(false);
    }
  };

  const handleStatusChange = async (id: string, status: 'devam' | 'bitti') => {
    setBusy(true);
    try {
      await api(`/projects/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, status } : p)));
      showNotice('Durum güncellendi');
    } catch (err) {
      report(err, 'Güncellenemedi');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!window.confirm('Bu proje ve tüm görselleri silinsin mi?')) return;
    setBusy(true);
    try {
      await api(`/projects/${id}`, { method: 'DELETE' });
      setProjects((prev) => prev.filter((p) => p.id !== id));
      showNotice('Proje silindi');
    } catch (err) {
      report(err, 'Silinemedi');
    } finally {
      setBusy(false);
    }
  };

  const handleAppendProjectImages = async (
    project: ProjectItem,
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;
    setBusy(true);
    try {
      const uploaded = await uploadMany(files);
      const updatedImages = [...project.images, ...uploaded];
      await api(`/projects/${project.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ images: updatedImages }),
      });
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, images: updatedImages } : p))
      );
      showNotice('Fotoğraflar eklendi');
    } catch (err) {
      setSavedNotice('');
      report(err, 'Fotoğraf eklenemedi');
    } finally {
      setBusy(false);
    }
  };

  const handleRemoveProjectImage = async (project: ProjectItem, imgIndex: number) => {
    setBusy(true);
    const updatedImages = project.images.filter((_, i) => i !== imgIndex);
    try {
      await api(`/projects/${project.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ images: updatedImages }),
      });
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? { ...p, images: updatedImages } : p))
      );
      showNotice('Görsel kaldırıldı');
    } catch (err) {
      report(err, 'Görsel kaldırılamadı');
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090b] text-white flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-white/70" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#09090b] text-zinc-100 flex items-center justify-center p-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm p-8 rounded-2xl led-panel-dark space-y-6"
        >
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="p-3.5 rounded-2xl bg-white/10 border border-white/15">
              <Lock className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold">Yönetim Paneli</h1>
            <p className="text-xs text-zinc-400">
              Devam etmek için yönetici şifresini girin.
            </p>
          </div>

          <div className="space-y-2">
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Şifre"
              autoFocus
              className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-white/15 text-center text-lg tracking-widest focus:outline-none focus:border-white/50"
            />
            {pinError && <p className="text-xs text-red-400 text-center">{pinError}</p>}
          </div>

          <button
            type="submit"
            disabled={loginBusy}
            className="w-full py-3 rounded-xl bg-white text-zinc-950 font-bold text-sm hover:bg-zinc-200 disabled:opacity-50 transition"
          >
            {loginBusy ? 'Kontrol ediliyor…' : 'Giriş Yap'}
          </button>

          <a
            href="/"
            className="block text-center text-xs text-zinc-500 hover:text-zinc-300 transition"
          >
            ← Siteye Dön
          </a>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 pb-20">
      <header className="sticky top-0 z-40 bg-[#09090b]/90 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <a
              href="/"
              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Siteyi Gör</span>
            </a>
            <h1 className="font-bold text-base sm:text-lg">Yönetim Paneli</h1>
          </div>

          <div className="flex items-center gap-3">
            {busy && <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />}
            {savedNotice && (
              <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                {savedNotice}
              </span>
            )}
            <button
              onClick={handleLogout}
              title="Çıkış Yap"
              className="p-2 rounded-xl bg-white/5 hover:bg-red-500/20 text-zinc-400 hover:text-red-400 border border-white/10 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-10">
        {problem && (
          <div
            role="alert"
            className="flex items-start gap-3 p-4 rounded-xl border border-red-500/40 bg-red-500/10 text-sm text-red-200"
          >
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Kayıt sistemi hazır değil — girdiğiniz bilgiler kaydedilemez.</p>
              <p className="mt-1 text-red-200/80">{problem}</p>
            </div>
          </div>
        )}

        {/* 1. Kurumsal Bilgiler & İletişim Ayarları */}
        <section className="p-6 sm:p-8 rounded-2xl led-panel-dark space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="text-lg font-bold">1. Kurumsal Bilgiler & İletişim Ayarları</h2>
            <button
              onClick={handleSaveSettings}
              disabled={busy}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-zinc-950 font-bold text-xs sm:text-sm hover:bg-zinc-200 disabled:opacity-50 transition"
            >
              <Save className="w-4 h-4" />
              <span>Bilgileri Kaydet</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Site / Firma Başlığı</label>
              <input
                type="text"
                value={settings.site_title || ''}
                onChange={(e) => setSettings({ ...settings, site_title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-white/15 text-sm focus:outline-none focus:border-white/40"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">
                WhatsApp Numarası (Örn: 905551234567)
              </label>
              <input
                type="text"
                value={settings.whatsapp_number || ''}
                onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                placeholder="905xxxxxxxxx"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-white/15 text-sm focus:outline-none focus:border-white/40"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">
                Instagram Kullanıcı Adı (Örn: etic)
              </label>
              <input
                type="text"
                value={settings.instagram_username || ''}
                onChange={(e) => setSettings({ ...settings, instagram_username: e.target.value })}
                placeholder="kullaniciadi"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-white/15 text-sm focus:outline-none focus:border-white/40"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Hakkımızda</label>
            <textarea
              rows={3}
              value={settings.about_text || ''}
              onChange={(e) => setSettings({ ...settings, about_text: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-white/15 text-sm focus:outline-none focus:border-white/40"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Misyonumuz</label>
              <textarea
                rows={3}
                value={settings.mission_text || ''}
                onChange={(e) => setSettings({ ...settings, mission_text: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-white/15 text-sm focus:outline-none focus:border-white/40"
              />
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Vizyonumuz</label>
              <textarea
                rows={3}
                value={settings.vision_text || ''}
                onChange={(e) => setSettings({ ...settings, vision_text: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-white/15 text-sm focus:outline-none focus:border-white/40"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Ulaşım / Adres Bilgisi</label>
            <input
              type="text"
              value={settings.address_text || ''}
              onChange={(e) => setSettings({ ...settings, address_text: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-900 border border-white/15 text-sm focus:outline-none focus:border-white/40"
            />
          </div>
        </section>

        {/* 2. Ana Ekran Dönen Fotoğraflar (Slider) */}
        <section className="p-6 sm:p-8 rounded-2xl led-panel-dark space-y-6">
          <h2 className="text-lg font-bold border-b border-white/10 pb-3">
            2. Ana Ekran Dönen Fotoğraflar (Slider)
          </h2>

          <div className="p-4 rounded-xl bg-zinc-900/70 border border-white/10 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <label className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-dashed border-white/25 hover:border-white/50 cursor-pointer text-sm text-zinc-300 transition">
                <ImagePlus className="w-5 h-5" />
                <span>{newSlideFile ? newSlideFile.name : 'Fotoğraf Seç'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleSlideFileChange}
                  className="hidden"
                />
              </label>

              <input
                type="text"
                value={newSlideCaption}
                onChange={(e) => setNewSlideCaption(e.target.value)}
                placeholder="Alt yazı (İsteğe bağlı - boş bırakırsanız yazı çıkmaz)"
                className="w-full px-3.5 py-3 rounded-xl bg-zinc-950 border border-white/15 text-sm focus:outline-none focus:border-white/40"
              />
            </div>

            {newSlidePreview && (
              <div className="flex items-center justify-between gap-4 pt-2">
                <img
                  src={newSlidePreview}
                  alt="Önizleme"
                  className="h-20 w-36 object-cover rounded-lg border border-white/15"
                />
                <button
                  onClick={handleAddSlide}
                  disabled={busy}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>{busy ? 'Yükleniyor...' : "Slider'a Ekle"}</span>
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {slides.map((slide) => (
              <div
                key={slide.id}
                className="p-3 rounded-xl bg-zinc-900/60 border border-white/10 space-y-3"
              >
                <div className="relative h-36 rounded-lg overflow-hidden">
                  <img
                    src={slide.image_url}
                    alt="Slide"
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => handleDeleteSlide(slide.id)}
                    className="absolute top-2 right-2 p-2 rounded-lg bg-red-600/90 hover:bg-red-600 text-white transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={slide.caption || ''}
                    onChange={(e) =>
                      setSlides((prev) =>
                        prev.map((s) =>
                          s.id === slide.id ? { ...s, caption: e.target.value } : s
                        )
                      )
                    }
                    placeholder="Alt yazı yok (Yazmak için tıklayın)"
                    className="flex-1 px-3 py-2 rounded-lg bg-zinc-950 border border-white/10 text-xs focus:outline-none focus:border-white/35"
                  />
                  <button
                    onClick={() => handleSaveSlideCaption(slide.id, slide.caption || '')}
                    className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium transition"
                  >
                    Kaydet
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Projeler Yönetimi */}
        <section className="p-6 sm:p-8 rounded-2xl led-panel-dark space-y-6">
          <h2 className="text-lg font-bold border-b border-white/10 pb-3">
            3. İşler (Devam Eden / Bitmiş)
          </h2>

          <div className="p-5 rounded-xl bg-zinc-900/70 border border-white/10 space-y-4">
            <h3 className="text-sm font-semibold text-zinc-200">Yeni Proje Ekle</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input
                type="text"
                value={newProjectTitle}
                onChange={(e) => setNewProjectTitle(e.target.value)}
                placeholder="Proje Başlığı"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/15 text-sm focus:outline-none focus:border-white/40"
              />
              <input
                type="text"
                value={newProjectDesc}
                onChange={(e) => setNewProjectDesc(e.target.value)}
                placeholder="Proje Açıklaması (İsteğe bağlı)"
                className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-white/15 text-sm focus:outline-none focus:border-white/40"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <select
                aria-label="İş durumu"
                value={newProjectStatus}
                onChange={(e) => setNewProjectStatus(e.target.value as 'devam' | 'bitti')}
                className="px-3 py-2 rounded-lg bg-zinc-950 border border-white/15 text-xs focus:outline-none focus:border-white/40"
              >
                <option value="devam">Devam eden iş</option>
                <option value="bitti">Bitmiş iş</option>
              </select>

              <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-white/25 hover:border-white/50 cursor-pointer text-xs sm:text-sm text-zinc-300 transition">
                <ImagePlus className="w-4 h-4" />
                <span>Görselleri Seç (Çoklu / Sınırsız)</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleNewProjectFiles}
                  className="hidden"
                />
              </label>

              {newProjectFiles.length > 0 && (
                <span className="text-xs text-emerald-400 font-medium">
                  {newProjectFiles.length} görsel seçildi
                </span>
              )}

              <button
                onClick={handleAddProject}
                disabled={busy}
                className="ml-auto flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold transition"
              >
                <Plus className="w-4 h-4" />
                <span>{busy ? 'Yükleniyor...' : 'Projeyi Yayınla'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {projects.map((proj) => (
              <div
                key={proj.id}
                className="p-4 rounded-xl bg-zinc-900/60 border border-white/10 space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h4 className="font-bold text-base">{proj.title}</h4>
                    {proj.description && (
                      <p className="text-xs text-zinc-400 mt-0.5">{proj.description}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label="İş durumu"
                      value={proj.status === 'devam' ? 'devam' : 'bitti'}
                      onChange={(e) => handleStatusChange(proj.id, e.target.value as 'devam' | 'bitti')}
                      disabled={busy}
                      className="px-3 py-2 rounded-lg bg-zinc-950 border border-white/15 text-xs focus:outline-none focus:border-white/40"
                    >
                      <option value="devam">Devam ediyor</option>
                      <option value="bitti">Bitti</option>
                    </select>
                    <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer text-xs font-medium transition">
                      <ImagePlus className="w-3.5 h-3.5" />
                      <span>Fotoğraf Ekle</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => handleAppendProjectImages(proj, e)}
                        className="hidden"
                      />
                    </label>
                    <button
                      onClick={() => handleDeleteProject(proj.id)}
                      className="p-2 rounded-lg bg-red-600/80 hover:bg-red-600 text-white transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {proj.images.map((img, idx) => (
                    <div key={idx} className="relative shrink-0 group">
                      <img
                        src={img}
                        alt={`${proj.title} ${idx + 1}`}
                        className="h-20 w-24 object-cover rounded-lg border border-white/15"
                      />
                      <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/75 text-[10px]">
                        {idx + 1}/{proj.images.length}
                      </span>
                      <button
                        onClick={() => handleRemoveProjectImage(proj, idx)}
                        className="absolute top-1 right-1 p-1 rounded bg-red-600 text-white opacity-0 group-hover:opacity-100 transition"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
