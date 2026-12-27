-- Rezeptsammlung: ganze Familie liest, Eltern ändern. Zutaten stehen eine pro Zeile, Zubereitung ein Schritt pro Zeile.
create table if not exists public.recipes (
  id bigserial primary key,
  name text not null check (length(name) between 1 and 80),
  category text not null default 'Sonstiges' check (length(category) between 1 and 30),
  servings int not null default 4 check (servings between 1 and 50),
  ingredients text not null default '' check (length(ingredients) <= 4000),
  steps text not null default '' check (length(steps) <= 8000),
  created_at timestamptz not null default now()
);
alter table public.recipes enable row level security;
revoke all on public.recipes from anon;
grant select, insert, update, delete on public.recipes to authenticated;
grant usage, select on sequence public.recipes_id_seq to authenticated;
drop policy if exists "family reads" on public.recipes;
drop policy if exists "adults write" on public.recipes;
create policy "family reads" on public.recipes for select to authenticated using (public.is_family());
create policy "adults write" on public.recipes for all to authenticated using (public.is_adult()) with check (public.is_adult());

-- Startbestand, nur solange die Sammlung leer ist
insert into public.recipes (name, category, servings, ingredients, steps)
select v.* from (values
('Spaghetti Bolognese','Fleisch',4,'500 g Spaghetti
500 g Faschiertes
1 Zwiebel
2 Knoblauchzehen
1 Karotte
2 EL Tomatenmark
800 g passierte Tomaten
Olivenöl, Oregano, Salz, Pfeffer
Parmesan','Zwiebel, Knoblauch und Karotte fein schneiden und in Öl anschwitzen.
Faschiertes dazugeben und krümelig braten, bis es Farbe hat.
Tomatenmark kurz mitrösten, Tomaten und Oregano dazugeben.
Mindestens 30 Minuten sanft köcheln lassen, mit Salz und Pfeffer abschmecken.
Spaghetti bissfest kochen und mit Sauce und Parmesan servieren.'),
('Lasagne','Fleisch',6,'250 g Lasagneblätter
500 g Faschiertes
1 Zwiebel
2 Knoblauchzehen
800 g passierte Tomaten
50 g Butter
50 g Mehl
600 ml Milch
150 g geriebener Käse
Salz, Pfeffer, Muskat, Oregano','Zwiebel und Knoblauch anschwitzen, Faschiertes mitbraten, Tomaten und Oregano dazugeben und 20 Minuten köcheln.
Butter schmelzen, Mehl einrühren, Milch nach und nach unterrühren und dicklich kochen. Mit Salz und Muskat würzen.
Fleischsauce, Lasagneblätter und Béchamel abwechselnd in eine Form schichten, mit Béchamel und Käse abschließen.
Bei 180 °C Ober-/Unterhitze etwa 40 Minuten backen, 10 Minuten rasten lassen.'),
('Fleischlaberl mit Erdäpfelpüree','Fleisch',4,'500 g gemischtes Faschiertes
1 altbackene Semmel
1 Ei
1 Zwiebel
1 EL Senf
Petersilie, Majoran, Salz, Pfeffer
1 kg mehlige Erdäpfel
200 ml Milch
40 g Butter
Muskat, Öl','Semmel in Wasser einweichen und gut ausdrücken. Zwiebel fein hacken und anschwitzen.
Mit Faschiertem, Ei, Senf und Gewürzen verkneten und Laberl formen.
Erdäpfel schälen, weich kochen und stampfen. Heiße Milch und Butter einrühren, mit Salz und Muskat würzen.
Laberl in Öl bei mittlerer Hitze auf jeder Seite etwa 5 Minuten braten, bis sie ganz durch sind.'),
('Gulasch mit Nockerl','Fleisch',4,'800 g Rindfleisch (Wadschinken oder Schulter)
600 g Zwiebeln
3 EL edelsüßes Paprikapulver
1 EL Tomatenmark
1 EL Essig
2 Knoblauchzehen
Kümmel, Majoran, Salz, Öl
400 g griffiges Mehl
2 Eier
250 ml Milch
Butter','Zwiebeln fein schneiden und in Öl langsam goldbraun rösten.
Topf vom Herd nehmen, Paprikapulver und Tomatenmark einrühren und sofort mit Essig und etwas Wasser ablöschen.
Fleischwürfel, Knoblauch und Gewürze dazugeben, mit Wasser knapp bedecken und zugedeckt 2 bis 2,5 Stunden weich schmoren.
Mehl, Eier, Milch und Salz kurz zu einem Teig verrühren, durch ein Nockerlsieb in kochendes Salzwasser drücken.
Nockerl abseihen, wenn sie oben schwimmen, und in Butter schwenken.'),
('Wiener Schnitzel mit Erdäpfelsalat','Fleisch',4,'4 Kalbs- oder Schweinsschnitzel
100 g Mehl
2 Eier
150 g Semmelbrösel
Öl oder Butterschmalz zum Ausbacken
1 kg speckige Erdäpfel
1 rote Zwiebel
200 ml Rindsuppe
3 EL Essig
1 TL Senf
4 EL Öl
Salz, Pfeffer, Zitrone','Erdäpfel kochen, schälen und noch warm in Scheiben schneiden.
Zwiebel fein hacken, mit heißer Suppe, Essig, Senf, Öl, Salz und Pfeffer unter die Erdäpfel mischen und ziehen lassen.
Schnitzel dünn klopfen, salzen und in Mehl, verquirltem Ei und Bröseln wenden. Brösel nicht andrücken.
In reichlich heißem Fett (etwa 170 °C) auf jeder Seite 2 bis 3 Minuten goldgelb backen und mit Zitrone servieren.'),
('Schweinsbraten mit Knödel','Fleisch',6,'1,5 kg Schopfbraten
4 Knoblauchzehen
1 EL Kümmel
Salz, Pfeffer
2 Zwiebeln
2 Karotten
500 ml Suppe
300 g Knödelbrot
3 Eier
250 ml Milch
2 EL Mehl
Petersilie','Fleisch mit Knoblauch, Kümmel, Salz und Pfeffer einreiben.
Mit grob geschnittenem Gemüse und etwas Suppe in einen Bräter geben und bei 170 °C etwa 2 Stunden braten. Dabei öfter übergießen, die Kerntemperatur soll mindestens 75 °C erreichen.
Knödelbrot mit warmer Milch, Eiern, Mehl, Petersilie und Salz mischen und 20 Minuten rasten lassen.
Knödel formen und in leicht wallendem Salzwasser etwa 15 Minuten ziehen lassen.
Bratensaft abseihen, abschmecken und zum aufgeschnittenen Fleisch servieren.'),
('Ćevapčići mit Ajvar und Reis','Fleisch',4,'600 g Faschiertes vom Rind (oder fertige Ćevapčići)
3 Knoblauchzehen
1 TL Paprikapulver
1/2 TL Natron
Salz, Pfeffer
250 g Reis
1 Glas Ajvar
1 Zwiebel','Faschiertes mit Knoblauch, Paprika, Natron, Salz und Pfeffer gut verkneten und 1 Stunde kalt stellen.
Fingerdicke Röllchen formen.
Reis nach Packungsangabe kochen.
Röllchen in der Pfanne oder am Grill rundum etwa 10 Minuten durchbraten und mit Ajvar, Reis und roher Zwiebel servieren.'),
('Burger','Fleisch',4,'600 g Faschiertes vom Rind (oder fertige Patties)
4 Burger-Weckerl
4 Scheiben Käse
Salat, Tomate, Gurkerl
1 Zwiebel
Ketchup, Senf, Mayonnaise
Salz, Pfeffer','Aus dem Faschierten vier flache Patties formen, außen salzen und pfeffern.
In der heißen Pfanne auf jeder Seite 4 bis 5 Minuten durchbraten, zum Schluss den Käse darauf schmelzen lassen.
Weckerl aufschneiden und kurz antoasten.
Mit Saucen, Gemüse und Patties belegen.'),
('Rehbraten mit Rotkraut','Wild',6,'1,5 kg Rehbraten (Keule oder Schulter)
1 Zwiebel
2 Karotten
1 Stück Sellerie
1 EL Tomatenmark
250 ml Rotwein
500 ml Wildfond oder Rindsuppe
6 Wacholderbeeren, 2 Lorbeerblätter, Thymian
800 g Rotkraut
2 EL Preiselbeeren
Salz, Pfeffer, Öl','Gefrorenes Fleisch über Nacht im Kühlschrank auftauen, trocken tupfen, salzen und pfeffern.
Fleisch in Öl rundum anbraten und herausnehmen.
Gemüse und Tomatenmark im selben Topf rösten, mit Rotwein ablöschen, Fond und Gewürze dazugeben.
Fleisch einlegen und zugedeckt bei 160 °C 1,5 bis 2 Stunden weich schmoren.
Rotkraut erwärmen, Sauce abseihen, mit Preiselbeeren abschmecken und alles zusammen servieren.'),
('Rehragout mit Preiselbeeren','Wild',4,'800 g Rehfleisch (Schulter oder Schopf)
2 Zwiebeln
1 Karotte
1 Stück Sellerie
1 EL Tomatenmark
1 EL Mehl
250 ml Rotwein
400 ml Wildfond oder Rindsuppe
5 Wacholderbeeren, 2 Lorbeerblätter, Thymian
3 EL Preiselbeeren
Salz, Pfeffer, Öl
Spätzle oder Knödel als Beilage','Fleisch in 3 cm große Würfel schneiden, salzen, pfeffern und in Öl portionsweise kräftig anbraten.
Zwiebeln und Gemüse klein schneiden und mitrösten, Tomatenmark und Mehl einrühren.
Mit Rotwein ablöschen, Fond und Gewürze dazugeben.
Zugedeckt 1,5 bis 2 Stunden sanft schmoren, bis das Fleisch weich ist.
Mit Preiselbeeren abschmecken und mit Spätzle oder Knödel servieren.'),
('Backhendl mit Salat','Huhn',4,'1 kg Hendlteile oder Hendlfilets
100 g Mehl
2 Eier
150 g Semmelbrösel
Öl zum Ausbacken
1 Häuptelsalat
Essig, Öl, Salz, Pfeffer
Zitrone','Hendl salzen und pfeffern, in Mehl, verquirltem Ei und Bröseln wenden.
In heißem Öl (etwa 165 °C) goldbraun backen: Filets rund 6 Minuten, Teile mit Knochen 12 bis 15 Minuten. Innen darf nichts mehr rosa sein.
Auf Küchenpapier abtropfen lassen.
Salat marinieren und mit Zitronenspalten servieren.'),
('Hühnercurry mit Reis','Huhn',4,'600 g Hühnerfilet
1 Zwiebel
2 Knoblauchzehen
1 Stück Ingwer
1 roter Paprika
2 EL Currypulver
400 ml Kokosmilch
250 g Reis
Öl, Salz, Limette','Reis nach Packungsangabe kochen.
Hühnerfilet in Stücke schneiden, in Öl anbraten und herausnehmen.
Zwiebel, Knoblauch, Ingwer und Paprika anschwitzen, Currypulver kurz mitrösten.
Kokosmilch und Fleisch dazugeben und etwa 10 Minuten köcheln, bis das Huhn durch ist.
Mit Salz und Limettensaft abschmecken.'),
('Lachs mit Ofengemüse','Fisch',4,'4 Lachsfilets
600 g Erdäpfel
1 Zucchini
2 Paprika
1 rote Zwiebel
3 EL Olivenöl
Rosmarin, Salz, Pfeffer
1 Zitrone','Gemüse in Stücke schneiden, mit Öl, Rosmarin, Salz und Pfeffer auf einem Blech mischen.
Bei 200 °C etwa 25 Minuten backen.
Lachs salzen, mit Zitronenscheiben auf das Gemüse legen und weitere 12 bis 15 Minuten garen.'),
('Fischstäbchen mit Erdäpfelpüree','Fisch',4,'16 bis 20 Fischstäbchen
1 kg mehlige Erdäpfel
200 ml Milch
40 g Butter
Salz, Muskat
Zitrone','Fischstäbchen nach Packungsangabe im Ofen oder in der Pfanne zubereiten.
Erdäpfel schälen, weich kochen, abseihen und stampfen.
Heiße Milch und Butter einrühren, mit Salz und Muskat würzen und mit Zitrone servieren.'),
('Cremespinat mit Spiegelei und Erdäpfeln','Vegetarisch',4,'800 g Spinat (TK)
1 kg Erdäpfel
30 g Butter
2 EL Mehl
200 ml Milch
2 Knoblauchzehen
4 bis 8 Eier
Salz, Pfeffer, Muskat','Erdäpfel kochen, schälen und in Butter anbraten.
Butter schmelzen, Mehl einrühren, mit Milch aufgießen und glatt rühren.
Spinat und Knoblauch dazugeben und 10 Minuten köcheln, mit Salz, Pfeffer und Muskat würzen.
Spiegeleier braten und alles zusammen anrichten.'),
('Risi-Bisi','Vegetarisch',4,'300 g Langkornreis
300 g Erbsen (TK)
1 Zwiebel
600 ml Gemüsesuppe
30 g Butter
Parmesan, Petersilie, Salz','Zwiebel fein hacken und in Butter glasig dünsten.
Reis kurz mitrösten, mit Suppe aufgießen und zugedeckt etwa 15 Minuten dünsten.
Erbsen in den letzten 5 Minuten dazugeben.
Mit Parmesan und Petersilie servieren.'),
('Käsespätzle','Vegetarisch',4,'400 g Mehl
4 Eier
150 ml Wasser
250 g würziger Bergkäse
3 Zwiebeln
50 g Butter
Salz, Pfeffer, Schnittlauch','Zwiebeln in Ringe schneiden und in Butter langsam goldbraun rösten.
Mehl, Eier, Wasser und Salz zu einem zähen Teig verrühren und 15 Minuten rasten lassen.
Teig durch ein Spätzlesieb in kochendes Salzwasser drücken und abschöpfen, wenn die Spätzle oben schwimmen.
Lagenweise mit geriebenem Käse in eine warme Schüssel schichten und mit Röstzwiebeln und Schnittlauch servieren.'),
('Krautfleckerl','Vegetarisch',4,'400 g Fleckerl
1 kleiner Kopf Weißkraut
1 Zwiebel
2 EL Zucker
4 EL Öl
1 EL Essig
100 ml Gemüsesuppe
Kümmel, Salz, Pfeffer','Kraut in kleine Quadrate schneiden, Zwiebel hacken.
Zucker im Öl hellbraun karamellisieren, Zwiebel und Kraut dazugeben und anrösten.
Mit Essig und Suppe ablöschen, Kümmel dazugeben und etwa 25 Minuten weich dünsten.
Fleckerl kochen, untermischen und kräftig mit Salz und Pfeffer abschmecken.'),
('Pizza','Vegetarisch',4,'500 g Mehl
1 Pkg Trockengerm
300 ml lauwarmes Wasser
2 EL Olivenöl
1 TL Salz
400 g passierte Tomaten
250 g Mozzarella
Oregano, Belag nach Wahl','Mehl, Germ, Wasser, Öl und Salz 8 Minuten zu einem glatten Teig kneten und zugedeckt 1 Stunde gehen lassen.
Tomaten mit Oregano und Salz würzen.
Teig ausrollen, mit Tomaten bestreichen und belegen, Mozzarella darauf verteilen.
Bei 230 °C etwa 12 bis 15 Minuten backen.'),
('Gemüsesuppe','Suppe',4,'3 Karotten
2 Erdäpfel
1 Stange Lauch
1 Stück Sellerie
200 g Brokkoli oder Fisolen
1,2 l Gemüsesuppe
1 EL Öl
Petersilie, Salz, Pfeffer','Gemüse putzen und klein schneiden.
Lauch, Karotten und Sellerie in Öl anschwitzen, mit Suppe aufgießen.
Erdäpfel dazugeben und 10 Minuten kochen, dann das übrige Gemüse weitere 8 Minuten mitgaren.
Abschmecken und mit Petersilie bestreuen.'),
('Rindsuppe mit Frittaten','Suppe',6,'1 kg Suppenfleisch vom Rind
1 Bund Suppengrün
1 Zwiebel
2 Lorbeerblätter
Pfefferkörner, Salz
120 g Mehl
2 Eier
250 ml Milch
Öl, Schnittlauch','Zwiebel halbieren und an der Schnittfläche dunkel anrösten.
Fleisch mit 2,5 l kaltem Wasser, Zwiebel und Gewürzen aufsetzen und etwa 2,5 Stunden leicht wallen lassen. Suppengrün in der letzten Stunde dazugeben.
Mehl, Eier, Milch und Salz verrühren und dünne Palatschinken backen, einrollen und in feine Streifen schneiden.
Suppe abseihen, salzen und mit Frittaten und Schnittlauch servieren.'),
('Kaiserschmarrn mit Beerenröster','Süßes',4,'200 g Mehl
350 ml Milch
5 Eier
2 EL Zucker
50 g Butter
Salz, Rosinen nach Wunsch
Staubzucker
400 g Beeren (frisch oder TK)
50 g Zucker
Zitronensaft','Beeren mit Zucker und Zitronensaft etwa 10 Minuten einkochen.
Eier trennen. Dotter mit Mehl, Milch und einer Prise Salz glatt rühren, Eiklar mit Zucker steif schlagen und unterheben.
Butter in einer großen Pfanne schmelzen, Teig eingießen, nach Wunsch Rosinen darüberstreuen und die Unterseite goldbraun backen.
Wenden, fertig backen und mit zwei Gabeln zerreißen.
Mit Staubzucker und Beerenröster servieren.'),
('Marillenknödel','Süßes',4,'12 Marillen (frisch oder TK)
500 g Topfen
2 Eier
60 g weiche Butter
200 g griffiges Mehl
1 Prise Salz
100 g Semmelbrösel
60 g Butter
Zucker, Zimt','Topfen, Eier, weiche Butter, Mehl und Salz verkneten und 30 Minuten kalt stellen.
Marillen einzeln mit Teig umhüllen und zu Knödeln formen.
In leicht wallendem Salzwasser etwa 12 Minuten ziehen lassen, tiefgekühlte Marillen brauchen 3 bis 5 Minuten länger.
Brösel in Butter goldbraun rösten, Knödel darin wälzen und mit Zucker und Zimt bestreuen.'),
('Palatschinken','Süßes',4,'250 g Mehl
500 ml Milch
3 Eier
1 Prise Salz
Butter oder Öl zum Backen
Marillenmarmelade
Staubzucker','Mehl, Milch, Eier und Salz glatt rühren und 15 Minuten rasten lassen.
Dünn in eine heiße, gefettete Pfanne gießen und auf beiden Seiten goldgelb backen.
Mit Marmelade bestreichen, einrollen und mit Staubzucker bestreuen.')
) as v(name, category, servings, ingredients, steps)
where not exists (select 1 from public.recipes);
