-- Gefriertruhe: Vorauswahl Brot, Fisch, Fleisch, Kartoffelprodukte, Vegetarisch. "Fleisch" und "Vegetarisch" allein heißt: Sorte nicht näher angegeben.
alter table public.freezer drop constraint if exists freezer_meat_check;
alter table public.freezer add constraint freezer_meat_check check (meat in ('', 'Brot', 'Fisch', 'Fleisch', 'Huhn', 'Schwein', 'Rind', 'Kalb', 'Reh',
  'Kartoffelprodukte', 'Vegetarisch', 'Obst', 'Gemüse'));
-- Nur Einträge ohne Angabe zuordnen, und nur wo der Name eindeutig ist
update public.freezer set meat = case
  when name ~* 'knödel' then case when name ~* 'leber' then 'Fleisch' else meat end
  when name ~* 'pommes|kroketten|wedges|rösti|kartoffel|erdäpfel' then 'Kartoffelprodukte'
  when name ~* 'ribisel|beeren|zwetschk|apfelspalten|marille|kirschen|weichsel|rhabarber' then 'Obst'
  when name ~* 'gemüse|fisolen|erbsen|spinat|brokkoli|karotten|zucchini|kohlsprossen|karfiol' then 'Gemüse'
  when name ~* '\mbrot|brot\M|semmeln?\M|weckerl|baguette|gebäck' then 'Brot'
  else meat end
where meat = '';
