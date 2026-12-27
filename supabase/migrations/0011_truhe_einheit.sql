-- Gefriertruhe: Einheit (kg, Stk, Pkg) statt Fach; Menge mit einer Nachkommastelle für kg
alter table public.freezer add column if not exists unit text not null default 'Stk' check (unit in ('kg', 'Stk', 'Pkg'));
alter table public.freezer alter column qty type numeric(4,1) using qty::numeric;
alter table public.freezer alter column qty set default 1;
