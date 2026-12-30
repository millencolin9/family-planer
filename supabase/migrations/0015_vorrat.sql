-- Konserven/Vorrat in derselben Tabelle wie die Gefriertruhe; store trennt die beiden Listen
alter table public.freezer add column if not exists store text not null default 'truhe';
alter table public.freezer drop constraint if exists freezer_store_check;
alter table public.freezer add constraint freezer_store_check check (store in ('truhe', 'vorrat'));
alter table public.freezer drop constraint if exists freezer_unit_check;
alter table public.freezer add constraint freezer_unit_check check (unit in ('kg', 'Stk', 'Pkg', 'Dose'));
alter table public.freezer drop constraint if exists freezer_meat_check;
alter table public.freezer add constraint freezer_meat_check check (meat in ('', 'Brot', 'Fisch', 'Fleisch', 'Huhn', 'Schwein', 'Rind', 'Kalb', 'Reh',
  'Kartoffelprodukte', 'Vegetarisch', 'Obst', 'Gemüse',
  'Nudeln', 'Reis', 'Polenta', 'Konserven', 'Bohnen', 'Mais', 'Fertigessen'));
