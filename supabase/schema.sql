create extension if not exists pg_cron;
create extension if not exists pg_net;

create table public.avis (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  nom text not null check (char_length(nom) between 1 and 80),
  email text not null check (char_length(email) between 3 and 160),
  message text not null check (char_length(message) between 1 and 2000),
  langue text not null default 'fr' check (langue in ('fr', 'en')),
  empreinte text not null,
  lu boolean not null default false
);
alter table public.avis enable row level security;
grant select, insert on public.avis to service_role;
create index avis_empreinte_date on public.avis (empreinte, created_at);

create table public.cadeaux (
  id uuid primary key,
  cree_le timestamptz not null default now(),
  etat text not null default 'brouillon' check (etat in ('brouillon', 'pret', 'reclame')),
  expediteur text not null check (char_length(expediteur) between 1 and 40),
  texte text check (char_length(texte) <= 300),
  voix text,
  photos text[] not null default '{}' check (cardinality(photos) <= 2),
  langue text not null default 'fr' check (langue in ('fr', 'en')),
  code_hash text not null,
  jeton_hash text not null,
  createur_empreinte text not null,
  essais_rates int not null default 0,
  bloque_jusqua timestamptz,
  appareil_hash text,
  couleur text,
  reclame_le timestamptz,
  lectures_restantes int not null default 3 check (lectures_restantes between 0 and 3),
  a_effacer_apres timestamptz,
  contenu_efface boolean not null default false,
  ouvrir_le timestamptz
);
alter table public.cadeaux enable row level security;
grant select, insert, update, delete on public.cadeaux to service_role;
create index cadeaux_appareil on public.cadeaux (appareil_hash);
create index cadeaux_createur_date on public.cadeaux (createur_empreinte, cree_le);
create index cadeaux_a_effacer on public.cadeaux (a_effacer_apres) where a_effacer_apres is not null;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('cadeaux', 'cadeaux', false, 5242880,
        array['audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/ogg', 'image/jpeg', 'image/webp', 'image/png']);

-- À lancer après avoir créé le secret NETTOYAGE_CLE des fonctions (voir README).
-- select vault.create_secret('<la même clé>', 'nettoyage_cle');
-- select cron.schedule('nettoyer-cadeaux', '*/10 * * * *', $$
--   select net.http_post(
--     url := 'https://<projet>.supabase.co/functions/v1/nettoyer-cadeaux',
--     headers := jsonb_build_object('Content-Type', 'application/json',
--       'x-cle-nettoyage', (select decrypted_secret from vault.decrypted_secrets where name = 'nettoyage_cle')),
--     body := '{}'::jsonb);
-- $$);

create or replace function public.compter_essai(p_id uuid, p_max int, p_minutes int)
returns table (essais int, bloque timestamptz)
language sql
security definer
set search_path = public
as $$
  update public.cadeaux c
  set essais_rates = case when c.essais_rates + 1 >= p_max then 0 else c.essais_rates + 1 end,
      bloque_jusqua = case when c.essais_rates + 1 >= p_max then now() + make_interval(mins => p_minutes) else null end
  where c.id = p_id
    and c.appareil_hash is null
    and (c.bloque_jusqua is null or c.bloque_jusqua <= now())
  returning c.essais_rates, c.bloque_jusqua;
$$;
revoke all on function public.compter_essai(uuid, int, int) from public, anon, authenticated;
grant execute on function public.compter_essai(uuid, int, int) to service_role;
