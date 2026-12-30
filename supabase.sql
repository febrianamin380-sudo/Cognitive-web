-- Untuk proyek baru. Periksa struktur dan kebijakan jika tabel sudah ada.
create table if not exists public.hasil_tes_kognitif_v2 (
 id uuid primary key default gen_random_uuid(),
 created_at timestamptz default now(),
 nama text not null, nim text not null, usia integer not null, gender text not null,
 waktu_tidur numeric not null, belanja_makan bigint not null,
 skor_memori integer, skor_stroop integer, skor_persepsi integer, skor_koordinasi integer,
 skor_total integer, waktu_memori numeric, waktu_stroop numeric,
 waktu_persepsi numeric, waktu_koordinasi numeric,
 level_stres integer check(level_stres between 1 and 5), keterangan_stres text,
 detail_percobaan jsonb not null
);
alter table public.hasil_tes_kognitif_v2 enable row level security;
revoke all on public.hasil_tes_kognitif_v2 from anon;
grant insert on public.hasil_tes_kognitif_v2 to anon;
create policy peserta_kirim_hasil on public.hasil_tes_kognitif_v2
 for insert to anon with check (
 skor_total = skor_memori + skor_stroop + skor_persepsi
 and jsonb_array_length(detail_percobaan->'raw_trials_per_modul') = 4
 );
