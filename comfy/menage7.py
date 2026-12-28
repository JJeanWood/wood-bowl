# Reprises : les cerfs (sortis en lions)
exec(open('comfy/menage.py').read().split("if __name__")[0])
G['ce']=(G['el'][0].replace('furry male, anthro, ',''),"lion, mane, feline, cat, dog, orange fur, "+G['el'][1])
P=[(293,'ce',"(male deer head, red deer stag:1.4), long narrow deer muzzle, black nose, large leaf-shaped deer ears, short brown fur, large branching antlers, calm noble stare, no helmet, "+U+"white jersey with green trim, green steel shoulder pads",'emerald green'),
(294,'ce',"(reindeer head, caribou:1.4), long deer muzzle, black nose, grey and white fur, thick white neck fur, huge white branching antlers, icy blue eyes, snorting, no helmet, "+U+"blue jersey with white trim, silver shoulder pads",'bright orange')]
lot([('%d%s'%(n,v),150000+n*10+j,g,t,f) for n,g,t,f in P for j,v in enumerate('abc')],'mn7')
