-- =============================================================================
-- KOMAL — Pure UGC Creator & Visual Storyteller Portfolio
-- Supabase PostgreSQL Schema, RLS Policies, Storage Setup & Initial Seed
-- =============================================================================
-- IMPORTANT:
-- 1. Paste this entire script into Supabase Dashboard -> SQL Editor -> Run.
-- 2. If you want to change the Admin email allowed to manage the portfolio,
--    replace every occurrence of 'komalpandey23139936@gmail.com' below.
-- 3. Create that same email + password user in Supabase Dashboard:
--    Authentication -> Users -> Add user -> Create new user (auto-confirm).
-- 4. Storage Bucket Setup:
--    This script attempts to create a public bucket named 'portfolio-media'.
--    If your project restricts SQL bucket inserts, create it manually in
--    Storage -> New bucket -> Name: "portfolio-media" -> Public bucket: ON.
-- =============================================================================

create extension if not exists pgcrypto;

-- -----------------------------------------------------------------------------
-- 1. Helper trigger for updated_at timestamps
-- -----------------------------------------------------------------------------
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 2. Tables
-- -----------------------------------------------------------------------------

-- Site Settings (stores editorial copy, profile strip, lanes, pitches)
create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value jsonb not null default '{}'::jsonb,
  status text not null default 'published' check (status in ('published', 'draft')),
  updated_at timestamptz not null default now()
);

-- Media Items (photos, hero/hover/gallery slots, 3-angle switcher, 9:16 videos)
create table if not exists public.media_items (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  category text not null check (category in ('hero', 'hair', 'face', 'hands', 'fashion')),
  slot_type text not null check (slot_type in ('hero', 'hover', 'featured', 'gallery', 'angle', 'video')),
  media_kind text not null default 'image' check (media_kind in ('image', 'video')),
  title text not null,
  caption text not null default '',
  alt_text text not null default '',
  tags text[] not null default '{}',
  media_url text not null default '',
  storage_path text not null default '',
  poster_url text not null default '',
  poster_storage_path text not null default '',
  video_provider text not null default '' check (video_provider in ('', 'youtube', 'gdrive', 'mp4')),
  aspect_ratio text not null default '4/5',
  object_position text not null default 'center' check (
    object_position in ('top', 'center', 'bottom', 'left top', 'right top', '50% 25%', '50% 35%', '50% 65%')
  ),
  angle_label text not null default '',
  status text not null default 'published' check (status in ('published', 'draft', 'pending')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- PR & Brand Wins
create table if not exists public.pr_wins (
  id uuid primary key default gen_random_uuid(),
  brand_name text not null,
  product_name text not null,
  collab_type text not null check (collab_type in ('Gifted/PR', 'Paid UGC', 'Campaign')),
  collab_date text not null default '',
  summary text not null default '',
  deliverable_badge text not null default '',
  image_url text not null default '',
  storage_path text not null default '',
  external_url text not null default '',
  featured boolean not null default false,
  status text not null default 'published' check (status in ('published', 'draft')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- FAQs
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  status text not null default 'published' check (status in ('published', 'draft')),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Brand Inquiries (submitted from /work)
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  brand text not null,
  email text not null,
  product_url text not null default '',
  collab_type text not null default 'Sample / Gifted Collaboration',
  message text not null,
  status text not null default 'New' check (
    status in ('New', 'Replied', 'Sample Shipped', 'Filming', 'Delivered', 'Archived')
  ),
  private_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 3. Indexes
-- -----------------------------------------------------------------------------
create index if not exists idx_media_items_category_sort on public.media_items (category, sort_order);
create index if not exists idx_media_items_status on public.media_items (status);
create index if not exists idx_pr_wins_status_sort on public.pr_wins (status, sort_order);
create index if not exists idx_faqs_status_sort on public.faqs (status, sort_order);
create index if not exists idx_inquiries_status_created on public.inquiries (status, created_at desc);

-- -----------------------------------------------------------------------------
-- 4. Updated_at triggers
-- -----------------------------------------------------------------------------
drop trigger if exists trg_site_settings_updated_at on public.site_settings;
create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_media_items_updated_at on public.media_items;
create trigger trg_media_items_updated_at
  before update on public.media_items
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_pr_wins_updated_at on public.pr_wins;
create trigger trg_pr_wins_updated_at
  before update on public.pr_wins
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_faqs_updated_at on public.faqs;
create trigger trg_faqs_updated_at
  before update on public.faqs
  for each row execute function public.handle_updated_at();

drop trigger if exists trg_inquiries_updated_at on public.inquiries;
create trigger trg_inquiries_updated_at
  before update on public.inquiries
  for each row execute function public.handle_updated_at();

-- -----------------------------------------------------------------------------
-- 5. Row Level Security (RLS)
-- -----------------------------------------------------------------------------
alter table public.site_settings enable row level security;
alter table public.media_items enable row level security;
alter table public.pr_wins enable row level security;
alter table public.faqs enable row level security;
alter table public.inquiries enable row level security;

-- Helper function checking configured admin email from JWT
create or replace function public.is_portfolio_admin()
returns boolean
language sql
stable
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) = lower('komalpandey23139936@gmail.com');
$$;

-- site_settings policies
drop policy if exists "Public can read published site_settings" on public.site_settings;
create policy "Public can read published site_settings"
  on public.site_settings for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Admin full access site_settings" on public.site_settings;
create policy "Admin full access site_settings"
  on public.site_settings for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

-- media_items policies
drop policy if exists "Public can read published media_items" on public.media_items;
create policy "Public can read published media_items"
  on public.media_items for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Admin full access media_items" on public.media_items;
create policy "Admin full access media_items"
  on public.media_items for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

-- pr_wins policies
drop policy if exists "Public can read published pr_wins" on public.pr_wins;
create policy "Public can read published pr_wins"
  on public.pr_wins for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Admin full access pr_wins" on public.pr_wins;
create policy "Admin full access pr_wins"
  on public.pr_wins for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

-- faqs policies
drop policy if exists "Public can read published faqs" on public.faqs;
create policy "Public can read published faqs"
  on public.faqs for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Admin full access faqs" on public.faqs;
create policy "Admin full access faqs"
  on public.faqs for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

-- inquiries policies (anon can INSERT only; NO public SELECT/UPDATE/DELETE)
drop policy if exists "Public can submit inquiries" on public.inquiries;
create policy "Public can submit inquiries"
  on public.inquiries for insert
  to anon, authenticated
  with check (
    length(trim(name)) > 0
    and length(trim(brand)) > 0
    and length(trim(email)) > 0
    and length(trim(message)) > 0
  );

drop policy if exists "Admin full access inquiries" on public.inquiries;
create policy "Admin full access inquiries"
  on public.inquiries for all
  to authenticated
  using (public.is_portfolio_admin())
  with check (public.is_portfolio_admin());

-- -----------------------------------------------------------------------------
-- 6. Storage Bucket ('portfolio-media') & Storage RLS Policies
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  52428800, -- 50MB limit (supports compressed WebP images and short MP4 reels)
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/quicktime']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read portfolio-media" on storage.objects;
create policy "Public read portfolio-media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'portfolio-media');

drop policy if exists "Admin insert portfolio-media" on storage.objects;
create policy "Admin insert portfolio-media"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'portfolio-media' and public.is_portfolio_admin());

drop policy if exists "Admin update portfolio-media" on storage.objects;
create policy "Admin update portfolio-media"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'portfolio-media' and public.is_portfolio_admin())
  with check (bucket_id = 'portfolio-media' and public.is_portfolio_admin());

drop policy if exists "Admin delete portfolio-media" on storage.objects;
create policy "Admin delete portfolio-media"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'portfolio-media' and public.is_portfolio_admin());

-- -----------------------------------------------------------------------------
-- 7. Initial Seed Data (Idempotent)
-- -----------------------------------------------------------------------------

insert into public.site_settings (key, value, status)
values (
  'portfolio_config',
  $json$
  {
    "masthead": "KOMAL",
    "location": "Prayagraj, Uttar Pradesh, India",
    "shippingNote": "Pan-India product shipping & selective travel",
    "roleLine": "Pure UGC Creator • Visual Storyteller • Hair, Beauty & Fashion",
    "email": "komalpandey23139936@gmail.com",
    "whatsapp": "919082165193",
    "whatsappDisplay": "+91 90821 65193",
    "whatsappText": "Hi Komal! I saw your UGC portfolio and would love to discuss sending a sample / collaborating on a product video.",
    "heroHeadline": "I film the products I actually love—clean, expressive, and ready for your brand’s feed.",
    "heroSubline": "Simple, brand-owned demo videos and editorial stills built for your ads, social pages, and product listings—no follower-count requirement, just good light and honest camera presence.",
    "aboutBio1": "By day I’m building my career in software; off the clock I have an eye for great aesthetics, real-world usability, and things that actually belong on your shelf. I’m not trying to chase trends or post twenty times a day—I’d rather pick products I genuinely want to try, step in front of clean natural light, and deliver crisp, thoughtful videos you can run directly on your own channels.",
    "aboutBio2": "Comfortable in both English and Hindi, with natural stage-ready delivery and a strong eye for framing—from long-hair movement and close-up skin texture to clean jewelry and outfit details. Based in Prayagraj with easy Pan-India shipping.",
    "pureUgcCallout": "You get full creative ownership without paying for vanity metrics. Every clip and frame goes straight to your brand—ready for Instagram Reels, website banners, marketplace listings, or paid ads.",
    "profileStrip": [
      { "label": "Base", "value": "Prayagraj, UP" },
      { "label": "Shipping", "value": "Pan-India" },
      { "label": "Languages", "value": "English & Hindi" },
      { "label": "Model", "value": "Pure UGC" },
      { "label": "Background", "value": "Software & Visual Media" },
      { "label": "Focus", "value": "Beauty, Hair, Jewelry & Fashion" }
    ],
    "howItWorks": [
      {
        "step": "01",
        "title": "You share a product I’d love to try",
        "description": "Quick email or brief, and ship the sample to Prayagraj."
      },
      {
        "step": "02",
        "title": "I film cleanly & thoughtfully",
        "description": "Natural lighting, crisp angles, clear product focus, bilingual VO when needed."
      },
      {
        "step": "03",
        "title": "I deliver ready-to-post files",
        "description": "Direct high-res Drive link ready for your brand’s feed, store, or ads."
      }
    ],
    "collabLanes": [
      {
        "id": "gifted",
        "badge": "Primary Focus",
        "title": "Sample / Gifted Collaborations",
        "summary": "Ideal for emerging beauty, haircare, jewelry, and fashion labels looking for crisp, honest product content.",
        "deliverable": "1 short aesthetic demo/unboxing video (15–30s) OR 4–5 crisp styled stills",
        "timeline": "5–7 days from delivery"
      },
      {
        "id": "paid",
        "badge": "Optional",
        "title": "Paid Pure UGC Videos",
        "summary": "Structured creative deliverables when your campaign needs performance hooks, speaking clips, or multi-angle variations.",
        "deliverable": "Scripted hooks, Hindi/English talking-head reviews, bundles, or ad-ready cuts (agreed upfront)",
        "timeline": "5–10 days from brief"
      },
      {
        "id": "campaigns",
        "badge": "Selective",
        "title": "Brand Stills & Selective Campaigns",
        "summary": "Curated editorial shoots for seasonal launches, website hero banners, and lookbook storytelling.",
        "deliverable": "Open selectively for editorial lookbooks, beauty/hair, and jewelry shoots",
        "timeline": "Scheduled per brief"
      }
    ]
  }
  $json$::jsonb,
  'published'
)
on conflict (key) do nothing;

-- Seed Media Slots (published with empty media_url so pages show refined editorial placeholders until uploaded)
insert into public.media_items (
  slug, category, slot_type, media_kind, title, caption, alt_text, tags,
  aspect_ratio, object_position, angle_label, status, sort_order
)
values
  -- Home Hero & Hover Slots
  (
    'home-hero-guitar', 'hero', 'hero', 'image',
    'Home Hero — Guitar Editorial',
    'Signature opening portrait with relaxed confidence and warm natural light.',
    'Komal holding a guitar in warm editorial daylight',
    array['Hero', 'Editorial', 'Warm Light'],
    '4/5', 'top', '', 'published', 1
  ),
  (
    'home-hover-hedge-mirror', 'hero', 'hover', 'image',
    'Dual-Look Mirror & Hedge',
    'Hover reveal frame pairing soft indoor styling with outdoor greenery.',
    'Komal dual look editorial portrait',
    array['Dual Look', 'Natural Light'],
    '4/5', 'center', '', 'published', 2
  ),

  -- Hair Showcase
  (
    'hair-hero-saree-pearl', 'hair', 'hero', 'image',
    'Hair Hero — Saree & Pearl Banner',
    'Wide banner highlighting shine, length, and natural movement against soft ethnic drapery.',
    'Komal showcasing long glossy hair in a saree with pearl details',
    array['Long Hair', 'Shine', 'Ethnic Styling'],
    '16/9', 'top', '', 'published', 10
  ),
  (
    'hair-gallery-movement', 'hair', 'gallery', 'image',
    'Natural Hair Movement',
    'Mid-turn frame capturing volume, softness, and clean light falloff.',
    'Long dark hair movement shot in natural daylight',
    array['Volume', 'Hair Oils & Serums'],
    '4/5', 'top', '', 'published', 11
  ),
  (
    'hair-gallery-texture', 'hair', 'gallery', 'image',
    'Length & Ends Detail',
    'Rear/three-quarter angle focused on glossy length and healthy ends.',
    'Back angle showing long healthy hair ends',
    array['Shampoos & Masks', 'Gloss'],
    '4/5', 'center', '', 'published', 12
  ),
  (
    'hair-gallery-accessory', 'hair', 'gallery', 'image',
    'Hair Accessories & Pin Styling',
    'Close styling frame built for claws, pins, ribbons, and salon tools.',
    'Styled hair featuring minimalist hair accessory',
    array['Hair Accessories & Pins', 'Styling Tools'],
    '4/5', 'top', '', 'published', 13
  ),
  (
    'hair-video-routine', 'hair', 'video', 'video',
    '9:16 Hair Serum / Gloss Reel',
    'Vertical demo slot for application texture, shine reveal, and brush-through shots.',
    'Vertical haircare routine video preview',
    array['9:16 Reel', 'Hair Demo'],
    '9/16', 'top', '', 'published', 14
  ),

  -- Face, Eyes & Expressions
  (
    'face-chin-on-hand', 'face', 'featured', 'image',
    'Editorial Portrait — Chin on Hand',
    'Soft, approachable expression ideal for skincare, lip, and brand-story openers.',
    'Komal editorial portrait resting chin on hand',
    array['Skincare', 'Warm Smile', 'Editorial'],
    '4/5', 'top', '', 'published', 20
  ),
  (
    'face-side-profile', 'face', 'featured', 'image',
    'Clean Side Profile',
    'Sculpted profile angle suited for earrings, blush, highlighter, and fragrance frames.',
    'Komal clean side profile portrait',
    array['Profile', 'Highlighter', 'Jewelry'],
    '4/5', 'top', '', 'published', 21
  ),
  (
    'face-eye-lip-macro', 'face', 'gallery', 'image',
    'Eye & Lip Macro Frame',
    'Close beauty crop designed for kajal, mascara, lip tints, and real skin texture.',
    'Macro close-up of eyes and lips in soft light',
    array['Macro', 'Lip & Eye', 'Skin Texture'],
    '4/5', 'center', '', 'published', 22
  ),
  (
    'face-neutral-headshot', 'face', 'gallery', 'image',
    'Neutral-Wall Casting Headshot',
    'Clean minimal headshot with zero distraction for brand decks and casting boards.',
    'Minimal neutral-wall headshot of Komal',
    array['Headshot', 'Clean Lighting', 'Casting'],
    '4/5', 'top', '', 'published', 23
  ),
  (
    'face-video-speaking', 'face', 'video', 'video',
    '9:16 Bilingual Speaking / Beauty Reel',
    'Natural talking-head sample in English or Hindi—hook, texture demo, and close.',
    'Vertical speaking beauty UGC video preview',
    array['9:16 Reel', 'English & Hindi'],
    '9/16', 'top', '', 'published', 24
  ),

  -- Hands, Nails & Neckline
  (
    'hands-neckline-feature', 'hands', 'featured', 'image',
    'Neckline & Collarbone Framing',
    'Clean neckline crop (reusable from fashion silhouette with custom focal point).',
    'Neckline and collarbone close-up for jewelry framing',
    array['Necklaces', 'Collarbone', 'Minimal'],
    '4/5', '50% 25%', '', 'published', 30
  ),
  (
    'hands-macro-product', 'hands', 'gallery', 'image',
    'Hand & Bottle Product Macro',
    'Balanced grip and clean negative space for serums, creams, and dropper demos.',
    'Hands holding a skincare bottle in natural light',
    array['Product Grip', 'Skincare', 'Packaging'],
    '4/5', 'center', '', 'published', 31
  ),
  (
    'hands-jewelry-rings', 'hands', 'gallery', 'image',
    'Rings, Bracelets & Watch Detail',
    'Natural wrist pose tailored for fine jewelry, everyday watches, and nail colors.',
    'Close-up of hands styled with rings and bracelet',
    array['Jewelry', 'Rings', 'Watches'],
    '4/5', 'center', '', 'published', 32
  ),
  (
    'hands-video-unboxing', 'hands', 'video', 'video',
    '9:16 ASMR Unboxing & Texture Reel',
    'Crisp overhead and tabletop vertical slot for unboxing, swatching, and pours.',
    'Vertical unboxing and texture video preview',
    array['9:16 Reel', 'ASMR', 'Unboxing'],
    '9/16', 'center', '', 'published', 33
  ),

  -- Fashion, Silhouette & Footwear
  (
    'fashion-silhouette-brown-cream', 'fashion', 'featured', 'image',
    'Full-Body Brown & Cream Silhouette',
    'Editorial full-length feature frame highlighting drape, proportion, and earthy styling.',
    'Komal full-body portrait in brown and cream tones',
    array['Full Body', 'Editorial', 'Neutral Palette'],
    '3/4', 'top', '', 'published', 40
  ),
  (
    'fashion-streetwear-angle-1', 'fashion', 'angle', 'image',
    'Streetwear Look — Front Angle',
    'Angle 01: Clean straight-on fit check showing silhouette and proportion.',
    'Streetwear outfit front angle',
    array['Streetwear', 'Fit Check'],
    '3/4', 'top', 'Angle 01 — Front', 'published', 41
  ),
  (
    'fashion-streetwear-angle-2', 'fashion', 'angle', 'image',
    'Streetwear Look — 3/4 Turn',
    'Angle 02: Dynamic turn capturing layering, drape, and movement.',
    'Streetwear outfit three-quarter angle',
    array['Streetwear', 'Movement'],
    '3/4', 'top', 'Angle 02 — 3/4 Turn', 'published', 42
  ),
  (
    'fashion-streetwear-angle-3', 'fashion', 'angle', 'image',
    'Streetwear Look — Detail & Footwear',
    'Angle 03: Lower framing highlighting hem fall, pairing, and footwear stance.',
    'Streetwear outfit footwear and hem angle',
    array['Footwear', 'Details'],
    '3/4', 'bottom', 'Angle 03 — Footwear & Fit', 'published', 43
  ),
  (
    'fashion-upcoming-footwear', 'fashion', 'gallery', 'image',
    'Footwear Close-Up (Upcoming Slot)',
    'Dedicated crop for sneakers, flats, heels, and festive footwear styling.',
    'Upcoming footwear close-up editorial frame',
    array['Footwear', 'Close-Up'],
    '4/5', 'bottom', '', 'published', 44
  ),
  (
    'fashion-upcoming-ethnic', 'fashion', 'gallery', 'image',
    'Ethnic & Festive Styling (Upcoming Slot)',
    'Sarees, kurtas, and festive silhouettes framed for movement and textile detail.',
    'Upcoming ethnic styling editorial frame',
    array['Ethnic', 'Saree', 'Festive'],
    '4/5', 'top', '', 'published', 45
  ),
  (
    'fashion-video-lookbook', 'fashion', 'video', 'video',
    '9:16 Lookbook & Transition Reel',
    'Quick outfit transition and full-body motion clip built for fashion ads and PDPs.',
    'Vertical fashion lookbook video preview',
    array['9:16 Reel', 'Lookbook'],
    '9/16', 'top', '', 'published', 46
  )
on conflict (slug) do nothing;

-- Seed FAQs
insert into public.faqs (question, answer, status, sort_order)
select * from (
  values
    (
      'Do I need you to post on your Instagram account?',
      'No—this is Pure UGC. You receive full creative ownership of the final high-res files to run directly on your brand’s Instagram Reels, website banners, marketplace listings, or paid ads. No follower-count requirement or posting fee.',
      'published',
      1
    ),
    (
      'What products do you take?',
      'I collaborate with brands whose products I genuinely enjoy testing and filming—hair oils, serums, shampoos, styling tools, skincare, lip and eye beauty, everyday jewelry, watches, accessories, clean fashion silhouettes, and footwear. If you are unsure, send a quick link and I will confirm right away.',
      'published',
      2
    ),
    (
      'How long does delivery take?',
      'Standard turnaround is 5–7 days after the sample arrives in Prayagraj (and 5–10 days for multi-hook paid bundles or scripted talking-head cuts). I share everything cleanly via a high-resolution Google Drive link ready to upload.',
      'published',
      3
    ),
    (
      'Can you film in Hindi, English, or Hinglish?',
      'Yes! I am completely comfortable delivering natural voiceovers and talking-head clips in English, Hindi, or conversational Hinglish depending on your target audience.',
      'published',
      4
    ),
    (
      'How does Pan-India shipping work?',
      'Simply reach out via the form below, email, or WhatsApp with your product link and brief. Once confirmed, I share my Prayagraj shipping address—samples from anywhere in India usually arrive in 3–5 business days.',
      'published',
      5
    )
) as seed_faqs(question, answer, status, sort_order)
where not exists (select 1 from public.faqs limit 1);
