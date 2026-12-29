import { supabase, isSupabaseConfigured, STORAGE_BUCKET } from './supabase'
import {
  SEED_SETTINGS,
  SEED_MEDIA_ITEMS,
  SEED_PR_WINS,
  SEED_FAQS,
} from '../data/seed'
import { sanitizeFilename } from './mediaUtils'

// ---------------------------------------------------------------------------
// Public Portfolio Data Fetchers (with clean seed fallback)
// ---------------------------------------------------------------------------

export async function fetchPortfolioBootstrap() {
  if (!isSupabaseConfigured || !supabase) {
    return {
      settings: SEED_SETTINGS,
      mediaItems: SEED_MEDIA_ITEMS,
      prWins: SEED_PR_WINS,
      faqs: SEED_FAQS,
      source: 'seed',
    }
  }

  try {
    const [settingsRes, mediaRes, winsRes, faqsRes] = await Promise.all([
      supabase
        .from('site_settings')
        .select('value')
        .eq('key', 'portfolio_config')
        .eq('status', 'published')
        .maybeSingle(),
      supabase
        .from('media_items')
        .select('*')
        .eq('status', 'published')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: true }),
      supabase
        .from('pr_wins')
        .select('*')
        .eq('status', 'published')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false }),
      supabase
        .from('faqs')
        .select('*')
        .eq('status', 'published')
        .order('sort_order', { ascending: true }),
    ])

    const mergedSettings = settingsRes.data?.value
      ? { ...SEED_SETTINGS, ...settingsRes.data.value }
      : SEED_SETTINGS

    const mediaItems =
      !mediaRes.error && Array.isArray(mediaRes.data) && mediaRes.data.length > 0
        ? mediaRes.data
        : SEED_MEDIA_ITEMS

    const prWins = !winsRes.error && Array.isArray(winsRes.data) ? winsRes.data : SEED_PR_WINS

    const faqs =
      !faqsRes.error && Array.isArray(faqsRes.data) && faqsRes.data.length > 0
        ? faqsRes.data
        : SEED_FAQS

    return {
      settings: mergedSettings,
      mediaItems,
      prWins,
      faqs,
      source: 'supabase',
    }
  } catch {
    return {
      settings: SEED_SETTINGS,
      mediaItems: SEED_MEDIA_ITEMS,
      prWins: SEED_PR_WINS,
      faqs: SEED_FAQS,
      source: 'seed',
    }
  }
}

export async function submitInquiry(payload) {
  const cleanPayload = {
    name: String(payload.name || '').trim(),
    brand: String(payload.brand || '').trim(),
    email: String(payload.email || '').trim(),
    product_url: String(payload.product_url || '').trim(),
    collab_type: String(payload.collab_type || 'Sample / Gifted Collaboration').trim(),
    message: String(payload.message || '').trim(),
  }

  if (!isSupabaseConfigured || !supabase) {
    // Store locally in demo mode so form UX stays testable before Supabase setup
    return { ok: true, mode: 'demo', data: { ...cleanPayload, id: `local-${Date.now()}` } }
  }

  const { error } = await supabase.from('inquiries').insert([cleanPayload])
  if (error) throw new Error(error.message || 'Could not submit inquiry. Please try again.')
  return { ok: true, mode: 'supabase' }
}

// ---------------------------------------------------------------------------
// Admin Auth Helpers
// ---------------------------------------------------------------------------

export async function getAdminSession() {
  if (!isSupabaseConfigured || !supabase) return null
  const { data } = await supabase.auth.getSession()
  return data?.session || null
}

export async function signInAdmin(email, password) {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env.')
  }
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw new Error(error.message)
  return data
}

export async function signOutAdmin() {
  if (!isSupabaseConfigured || !supabase) return
  await supabase.auth.signOut()
}

// ---------------------------------------------------------------------------
// Storage Upload & Removal Helpers
// ---------------------------------------------------------------------------

export async function uploadMediaFile(file, folder = 'uploads') {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Connect Supabase in .env to upload files to Storage.')
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || 'webp'
  const base = sanitizeFilename(file.name.replace(/\.[^.]+$/, ''))
  const path = `${folder}/${Date.now()}-${base}.${ext}`

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, file, {
      cacheControl: '31536000',
      upsert: false,
      contentType: file.type || undefined,
    })

  if (error) throw new Error(error.message)

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path)
  return {
    publicUrl: data.publicUrl,
    storagePath: path,
  }
}

export async function removeStorageFile(storagePath) {
  if (!isSupabaseConfigured || !supabase || !storagePath) return
  try {
    await supabase.storage.from(STORAGE_BUCKET).remove([storagePath])
  } catch {
    // Non-fatal cleanup
  }
}

// ---------------------------------------------------------------------------
// Admin CMS CRUD Operations
// ---------------------------------------------------------------------------

export async function fetchAllAdminData() {
  if (!isSupabaseConfigured || !supabase) {
    return {
      settings: SEED_SETTINGS,
      mediaItems: SEED_MEDIA_ITEMS,
      prWins: SEED_PR_WINS,
      faqs: SEED_FAQS,
      inquiries: [],
    }
  }

  const [settingsRes, mediaRes, winsRes, faqsRes, inqRes] = await Promise.all([
    supabase.from('site_settings').select('*').eq('key', 'portfolio_config').maybeSingle(),
    supabase
      .from('media_items')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabase
      .from('pr_wins')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false }),
    supabase.from('faqs').select('*').order('sort_order', { ascending: true }),
    supabase.from('inquiries').select('*').order('created_at', { ascending: false }),
  ])

  if (mediaRes.error) throw new Error(mediaRes.error.message)
  if (winsRes.error) throw new Error(winsRes.error.message)
  if (faqsRes.error) throw new Error(faqsRes.error.message)
  if (inqRes.error) throw new Error(inqRes.error.message)

  return {
    settings: settingsRes.data?.value
      ? { ...SEED_SETTINGS, ...settingsRes.data.value }
      : SEED_SETTINGS,
    mediaItems: mediaRes.data || [],
    prWins: winsRes.data || [],
    faqs: faqsRes.data || [],
    inquiries: inqRes.data || [],
  }
}

export async function saveSiteSettings(value) {
  if (!isSupabaseConfigured || !supabase) throw new Error('Supabase not configured.')
  const { error } = await supabase.from('site_settings').upsert(
    {
      key: 'portfolio_config',
      value,
      status: 'published',
    },
    { onConflict: 'key' }
  )
  if (error) throw new Error(error.message)
}

export async function upsertMediaItem(item) {
  if (!isSupabaseConfigured || !supabase) throw new Error('Supabase not configured.')
  const payload = { ...item }
  if (!payload.id || String(payload.id).startsWith('seed-') || String(payload.id).startsWith('temp-')) {
    delete payload.id
  }
  if (!payload.slug) {
    delete payload.slug
  }
  const { data, error } = payload.id
    ? await supabase.from('media_items').update(payload).eq('id', payload.id).select().single()
    : await supabase.from('media_items').insert([payload]).select().single()

  if (error) throw new Error(error.message)
  return data
}

export async function deleteMediaItem(item) {
  if (!isSupabaseConfigured || !supabase) throw new Error('Supabase not configured.')
  const { error } = await supabase.from('media_items').delete().eq('id', item.id)
  if (error) throw new Error(error.message)
  if (item.storage_path) await removeStorageFile(item.storage_path)
  if (item.poster_storage_path) await removeStorageFile(item.poster_storage_path)
}

export async function upsertPrWin(win) {
  if (!isSupabaseConfigured || !supabase) throw new Error('Supabase not configured.')
  const payload = { ...win }
  if (!payload.id || String(payload.id).startsWith('temp-')) {
    delete payload.id
  }
  const { data, error } = payload.id
    ? await supabase.from('pr_wins').update(payload).eq('id', payload.id).select().single()
    : await supabase.from('pr_wins').insert([payload]).select().single()
  if (error) throw new Error(error.message)
  return data
}

export async function deletePrWin(win) {
  if (!isSupabaseConfigured || !supabase) throw new Error('Supabase not configured.')
  const { error } = await supabase.from('pr_wins').delete().eq('id', win.id)
  if (error) throw new Error(error.message)
  if (win.storage_path) await removeStorageFile(win.storage_path)
}

export async function upsertFaq(faq) {
  if (!isSupabaseConfigured || !supabase) throw new Error('Supabase not configured.')
  const payload = { ...faq }
  if (!payload.id || String(payload.id).startsWith('seed-') || String(payload.id).startsWith('temp-')) {
    delete payload.id
  }
  const { data, error } = payload.id
    ? await supabase.from('faqs').update(payload).eq('id', payload.id).select().single()
    : await supabase.from('faqs').insert([payload]).select().single()
  if (error) throw new Error(error.message)
  return data
}

export async function deleteFaq(id) {
  if (!isSupabaseConfigured || !supabase) throw new Error('Supabase not configured.')
  const { error } = await supabase.from('faqs').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function updateInquiry(id, patch) {
  if (!isSupabaseConfigured || !supabase) throw new Error('Supabase not configured.')
  const { data, error } = await supabase
    .from('inquiries')
    .update(patch)
    .eq('id', id)
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function deleteInquiry(id) {
  if (!isSupabaseConfigured || !supabase) throw new Error('Supabase not configured.')
  const { error } = await supabase.from('inquiries').delete().eq('id', id)
  if (error) throw new Error(error.message)
}
