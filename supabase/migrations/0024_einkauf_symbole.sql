-- Einkaufsliste: eigenes Symbol je Artikel (leer = automatisch aus Katalog oder Abteilung)
alter table public.shopping add column if not exists sym text;
alter table public.shopping drop constraint if exists shopping_sym_len;
alter table public.shopping add constraint shopping_sym_len check (sym is null or char_length(sym) between 1 and 16);
