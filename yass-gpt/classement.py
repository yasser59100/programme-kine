"""python classement.py mesures.json > classement.md"""
import sys,json
data=json.load(open(sys.argv[1]))
rows=data['rows']
print('# Appuis de Yass sur nuit ad74c72')
print('\n',len(data['names']),'définitions dont',sum(n.startswith('move:') for n in data['names']),'routines internes,',len(set((r['name'],r['side'],r['pose']) for r in rows)),'poses et variantes latérales,',len(rows),'distances.')
print("""
Ces classements retiennent un maximum par nom et par tableau, avec un seuil de 3 mm. Les routines move: sont séparées pour éviter de compter leurs alias dans la bibliothèque. L ou R indique la variante puis le membre anatomique. Valeurs négatives pour les pénétrations, positives pour les écarts.

Mesure du sommet le plus proche du sol ou le plus enfoncé dans le volume de chaque boîte visible (mur, marche, plateau de table, assise ou dessus de banc). Main entière hors charge, chaussure entière après déformation. Le résultat pour une boîte est une distance signée aux faces les plus proches, pas une correction verticale à appliquer. Un maillage peut traverser une boîte sans sommet intérieur.

Les écarts sont des **candidats à vérifier**. Seules les cibles explicites en coordonnées monde sont retenues, hors mains chargées, près du sol (1 mm pied, 51 mm poignet) ou de la surface (3 et 65 mm). Un geste libre, les mains d’une posture allongée et les contacts de bord ne sont pas forcément des appuis. Pas de mesure continue, ni de rouleaux ou de poulies. Les variantes miroir sont simulées lorsque sides est déclaré.
""")
def top(title,part,sign,internal=False,n=20):
 print('## '+title+'\n\n| mm | Exercice | Pose | Variante / membre | Surface |\n|---:|---|---|---|---|')
 seen=set()
 for r in sorted(rows,key=lambda r:-sign*r['mm']):
  if r['part']!=part or r['name'].startswith('move:')!=internal:continue
  if sign>0 and not r['expected'] or r['name'] in seen or r['mm']*sign<=3:continue
  print('| {mm:+.2f} | {name} | {pose} | {side} / {s} | {surface} |'.format(**r))
  seen.add(r['name'])
  if len(seen)==n:break
 print()
for internal in [False,True]:
 for part in ['pied','main']:
  for sign,title in [(-1,'Pénétration'),(1,'Décollement possible')]:
   top(('Routines · ' if internal else '')+title+' · '+part,part,sign,internal)
