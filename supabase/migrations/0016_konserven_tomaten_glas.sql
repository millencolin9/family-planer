-- Konserven: Sorte Tomaten und Einheit Glas
alter table public.freezer drop constraint if exists freezer_unit_check;
alter table public.freezer add constraint freezer_unit_check check (unit in ('kg', 'Stk', 'Pkg', 'Dose', 'Glas'));
alter table public.freezer drop constraint if exists freezer_meat_check;
alter table public.freezer add constraint freezer_meat_check check (meat in ('', 'Brot', 'Fisch', 'Fleisch', 'Huhn', 'Schwein', 'Rind', 'Kalb', 'Reh',
  'Kartoffelprodukte', 'Vegetarisch', 'Obst', 'Gemüse',
  'Nudeln', 'Reis', 'Polenta', 'Konserven', 'Bohnen', 'Mais', 'Tomaten', 'Fertigessen'));
