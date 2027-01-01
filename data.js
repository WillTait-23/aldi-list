// Aisles in the order you walk them. The order can be changed in the app.
const AISLES = {
  fv:'Fruit and veg', mt:'Fresh meat and fish', dy:'Milk, cheese and chilled', tn:'Tins, pasta and rice',
  sc:'Sauces, oils and herbs', br:'Breakfast, snacks and drinks', bb:'Baby and toddler', hh:'Household',
  pt:'Dog food', be:'Bread and eggs', fz:'Freezers'
};

// key | name | aisle | unit | pack size | pack word   (aisle with * = cupboard item you probably have)
const ITEMS = {};
`onion|Onions|fv||7|bag
redonion|Red onions|fv||3|pack
garlic|Garlic|fv|clove|10|bulb
carrot|Carrots|fv||8|bag
pot|Potatoes|fv|g|2000|bag
newpot|Baby potatoes|fv|g|1000|bag
sweetpot|Sweet potatoes|fv|g|1000|bag
pepper|Mixed peppers|fv||3|pack
broc|Broccoli|fv|head|1|head
gbean|Green beans|fv|g|220|pack
spin|Baby spinach|fv|g|240|bag
mush|Mushrooms|fv|g|300|pack
courg|Courgettes|fv||3|pack
ctom|Cherry tomatoes|fv|g|300|pack
tom|Tomatoes|fv||6|pack
cuc|Cucumber|fv|||
gem|Little gem lettuce|fv||2|pack
avo|Avocados|fv||2|pack
lemon|Lemons|fv|||
lime|Limes|fv|||
ginger|Fresh ginger|fv|g|100|piece
cori|Fresh coriander|fv|bunch|1|bunch
pars|Fresh parsley|fv|bunch|1|bunch
celery|Celery|fv|stick|8|head
cabb|Green cabbage|fv|||
redcab|Red cabbage|fv|||
apple|Apples|fv||6|pack
parsnip|Parsnips|fv|g|500|bag
springo|Spring onions|fv|bunch|1|bunch
stirveg|Stir-fry veg|fv|g|300|bag
banana|Bananas|fv||5|bunch
straw|Strawberries|fv|punnet|1|punnet
blue|Blueberries|fv|punnet|1|punnet
cbreast|Chicken breast|mt|g||
cthigh|Chicken thigh fillets|mt|g||
chick|Whole chicken, large|mt|||
mince|Lean beef mince (5% fat)|mt|g||
turkey|Turkey mince|mt|g||
stewb|Diced stewing beef|mt|g||
brisket|Beef brisket joint|mt|g||
shoulder|Pork shoulder joint|mt|g||
chop|Pork chops|mt|||
steak|Rump steaks|mt|||
salmon|Salmon fillets|mt||2|pack
cod|Cod fillets|mt||2|pack
prawn|Raw king prawns|mt|g||
fishmix|Fish pie mix|mt|g||
chorizo|Chorizo ring|mt|g|225|ring
sausage|Good pork sausages (high meat)|mt||6|pack
lamb|Diced lamb|mt|g||
burger|Beef burgers|mt||4|pack
kiev|Chicken kievs|mt||2|pack
milkw|Whole milk, 4 pints|dy|ml|2270|bottle
milks|Semi-skimmed milk, 4 pints|dy|ml|2270|bottle
cheddar|Mature cheddar|dy|g|400|block
feta|Feta|dy|g|200|block
halloumi|Halloumi|dy|g|225|block
yog|Greek yoghurt|dy|g|500|pot
butter|Butter|dy|g|250|block
creme|Crème fraîche|dy|g|300|pot
parm|Parmesan|dy|g|200|wedge
houm|Houmous|dy|g|200|pot
pizza|Pizzas|dy|||
tikka|Chicken tikka masala ready meals|dy|||
slaw|Coleslaw|dy|g|300|pot
ctin|Chopped tomatoes|tn|tin|1|tin
kidney|Kidney beans|tn|tin|1|tin
blackb|Black beans|tn|tin|1|tin
chickp|Chickpeas|tn|tin|1|tin
butterb|Butter beans|tn|tin|1|tin
coco|Coconut milk|tn|tin|1|tin
tuna|Tuna in spring water|tn|tin|1|tin
corn|Sweetcorn|tn|tin|1|tin
beans|Baked beans|tn|tin|1|tin
mushy|Mushy peas|tn|tin|1|tin
lentil|Red lentils|tn|g|500|bag
rice|Brown rice|tn|g|1000|bag
pouch|Microwave brown rice|tn|pouch|1|pouch
pilau|Microwave pilau rice|tn|pouch|1|pouch
price|Paella or risotto rice|tn|g|500|bag
spag|Wholewheat spaghetti|tn|g|500|pack
pasta|Wholewheat pasta|tn|g|500|bag
tagl|Tagliatelle|tn|g|500|pack
macaroni|Macaroni|tn|g|500|bag
noodle|Rice noodles|tn|g|300|pack
passata|Passata|tn|g|500|carton
green|Thai green curry paste|sc|jar|1|jar
salsa|Tomato salsa|sc|jar|1|jar
nachos|Tortilla chips|br|g|200|bag
eggs|Free range eggs|be||12|box
wrap|Wholemeal wraps|be||8|pack
bun|Burger buns|be||4|pack
naan|Naan breads|be||2|pack
bread|Sliced bread|be|loaf|1|loaf
peas|Frozen peas|fz|g|900|bag
chips|Oven chips|fz|g|1500|bag
fishb|Breaded or battered fish|fz||4|box
waffle|Potato waffles|fz||10|box
garlicb|Garlic bread|fz||2|pack
oil|Olive oil|sc*|||
stockc|Chicken stock cubes|sc*|||
stockb|Beef stock cubes|sc*|||
stockv|Veg stock cubes|sc*|||
cumin|Ground cumin|sc*|||
paprika|Smoked paprika|sc*|||
chillif|Chilli flakes|sc*|||
oreg|Dried oregano|sc*|||
herbs|Mixed herbs|sc*|||
curry|Curry powder|sc*|||
turm|Turmeric|sc*|||
garam|Garam masala|sc*|||
puree|Tomato purée|sc*|||
soy|Soy sauce|sc*|||
honey|Honey|sc*|||
cflour|Cornflour|sc*|||
flour|Plain flour|sc*|||
mustard|Mustard|sc*|||
worc|Worcestershire sauce|sc*|||
vin|Cider vinegar|sc*|||
balsam|Balsamic vinegar|sc*|||
mayo|Mayonnaise|sc*|||
bbq|BBQ sauce|sc*|||
ketch|Ketchup|sc*|||`.split('\n').forEach(readItem);
function readItem(l) {
  const [k, name, a, unit, pack, word] = l.split('|');
  ITEMS[k] = { k, name, a: a.replace('*', ''), cup: a.includes('*'), unit, pack: +pack || 0, word };
}

// id | name | picture | good, slow or treat | minutes (or minutes/minutes of work) | main thing | ingredients for 4 | steps
const MEALS = `fajbowl|Chicken fajita bowls|🌮|good|30|chicken|cbreast 600,pepper 3,redonion 2,rice 280,avo 2,gem 2,salsa 0.5,lime 1,cori 0.5,paprika 2tsp,cumin 2tsp,oreg 1tsp,oil 2tbsp|Put the brown rice on to boil (about 25 minutes)./Slice the chicken, peppers and onions. Toss with the oil, paprika, cumin, oregano, salt and pepper./Fry in a hot pan for 8 to 10 minutes until the chicken is cooked through and the veg is charred at the edges./Serve on the rice with shredded lettuce, avocado, salsa, coriander and a squeeze of lime.
chilli|Chilli with brown rice|🌶️|good|45|beef|mince 500,onion 2,pepper 2,garlic 3,ctin 2,kidney 2,rice 280,yog 100,cori 0.5,cumin 2tsp,paprika 2tsp,chillif 0.5tsp,puree 2tbsp,stockb 1cube,oil 1tbsp|Brown the mince in the oil, then add the chopped onion and pepper for 5 minutes./Stir in the garlic, cumin, paprika, chilli flakes and purée for a minute./Add the tomatoes, drained beans and crumbled stock cube. Simmer for 30 minutes until thick./Boil the rice while it cooks. Serve with a spoon of yoghurt and coriander.
bol|Veg-packed bolognese|🍝|good|45|beef|mince 500,onion 1,carrot 2,celery 2,mush 150,garlic 3,ctin 2,spag 350,parm 40,puree 2tbsp,stockb 1cube,oreg 2tsp,oil 1tbsp|Finely chop or grate the onion, carrot, celery and mushrooms. Soften in the oil for 8 minutes./Add the mince and brown it, then the garlic, purée and oregano./Add the tomatoes and stock cube and simmer for 30 minutes./Boil the spaghetti and serve with a little parmesan.
salmontray|Salmon, potato and green bean traybake|🐟|good|40|fish|salmon 4,newpot 800,gbean 220,ctom 300,lemon 1,garlic 2,herbs 1tsp,oil 2tbsp|Oven to 200°C. Halve the potatoes, toss with half the oil, the herbs and salt and roast for 20 minutes./Add the beans, tomatoes and crushed garlic. Sit the salmon on top with lemon slices and the rest of the oil./Roast for 12 to 15 minutes more until the salmon flakes.
chickpeatray|Chicken, chickpea and pepper traybake|🍗|good|45|chicken|cthigh 700,chickp 1,pepper 3,redonion 2,courg 1,ctom 300,lemon 1,pars 0.5,paprika 2tsp,cumin 1tsp,oreg 1tsp,oil 2tbsp|Oven to 200°C. Put the chicken, drained chickpeas and chunks of pepper, onion and courgette on a big tray./Toss with the oil, paprika, cumin, oregano, salt and pepper./Roast for 35 minutes, adding the tomatoes for the last 10. Check the chicken is cooked through./Finish with lemon and parsley.
beefbroc|Beef and broccoli stir-fry|🥦|good|25|beef|steak 3,broc 1,pepper 2,springo 1,ginger 20,garlic 2,rice 280,soy 3tbsp,honey 1tbsp,cflour 1tbsp,oil 1tbsp|Put the rice on to boil first (about 25 minutes)./Slice the steak thinly and toss with the cornflour and a third of the soy./Fry the beef in a very hot pan for 2 minutes and take it out./Stir-fry the broccoli, peppers, ginger and garlic for 5 minutes with a splash of water./Put the beef back with the rest of the soy and the honey for a minute. Top with spring onions.
greencurry|Thai green chicken curry|🍛|good|35|chicken|cthigh 600,green 0.5,coco 1,gbean 220,pepper 2,spin 100,lime 1,cori 0.5,rice 280,soy 1tbsp,oil 1tbsp|Put the rice on to boil. Fry the paste in the oil for a minute, then add the diced chicken and coat it./Pour in the coconut milk and half a tin of water. Simmer for 12 minutes./Add the beans and sliced peppers for 5 minutes, then the spinach to wilt./Season with soy and lime and top with coriander.
fishpie|Homemade fish pie|🥧|good|60|fish|fishmix 600,prawn 150,pot 1000,peas 200,milkw 450,butter 40,eggs 2,cheddar 50,pars 0.5,flour 2tbsp,mustard 1tsp|Oven to 200°C. Boil the potatoes and mash with a third of the butter and a splash of the milk. Boil the eggs for 8 minutes./Melt the rest of the butter, stir in the flour for a minute, then whisk in the rest of the milk until thick. Add the mustard and parsley./Put the fish, prawns, peas and quartered eggs in a dish and pour the sauce over./Top with the mash and cheddar and bake for 30 to 35 minutes until golden and the fish is cooked.
roast|Roast chicken dinner|🍗|good|110|chicken|chick 1,pot 1000,carrot 4,broc 1,cabb 0.5,onion 1,lemon 0.5,herbs 1tsp,stockc 1cube,cflour 1tbsp,oil 2tbsp|Oven to 190°C. Sit the chicken on the sliced onion, lemon half inside, and rub with oil, herbs and salt. Roast for 45 minutes per kilo plus 20 minutes, until the juices run clear./Parboil the potatoes for 8 minutes, shake them up and roast in hot oil for the last hour./Steam the carrots, broccoli and cabbage./Rest the chicken. Make gravy from the tin juices, the stock cube, hot water and cornflour.
cottage|Cottage pie with sweet potato mash|🥔|good|60|beef|mince 500,onion 1,carrot 3,celery 2,peas 150,sweetpot 1000,butter 20,puree 2tbsp,worc 1tbsp,stockb 1cube,flour 1tbsp,oil 1tbsp|Oven to 200°C. Boil the sweet potato for 15 minutes and mash with the butter./Soften the chopped onion, carrot and celery in the oil, then brown the mince./Stir in the flour, purée, Worcestershire sauce, stock cube and 300ml of water. Simmer for 15 minutes and add the peas./Top with the mash and bake for 25 minutes.
burrito|Turkey burrito bowls|🥑|good|35|turkey|turkey 500,blackb 1,corn 1,onion 1,pepper 2,ctin 1,rice 280,avo 2,ctom 150,lime 1,cori 0.5,cumin 2tsp,paprika 2tsp,oil 1tbsp|Put the rice on to boil./Brown the turkey in the oil with the chopped onion and pepper. Add the cumin and paprika for a minute./Add the tomatoes and drained beans and simmer for 15 minutes./Serve over the rice with sweetcorn, chopped tomatoes, avocado, coriander and lime.
hallwraps|Halloumi and roast veg wraps|🌯|good|30|veggie|halloumi 450,pepper 3,courg 2,redonion 1,wrap 8,houm 200,gem 1,lemon 0.5,paprika 1tsp,oil 2tbsp|Oven to 210°C. Roast the sliced peppers, courgettes and onion with the oil and paprika for 20 minutes./Slice the halloumi and fry in a dry pan for 2 minutes a side until golden./Warm the wraps, spread with houmous and fill with veg, halloumi, lettuce and a squeeze of lemon.
mushtag|Mushroom tagliatelle|🍄|good|25|veggie|mush 600,tagl 350,onion 1,garlic 3,spin 150,creme 200,parm 40,pars 0.5,lemon 0.5,oil 2tbsp|Fry the sliced mushrooms in the oil over a high heat until golden, then add the chopped onion and garlic for 5 minutes./Boil the tagliatelle and save a mug of the water./Stir the crème fraîche, spinach and a splash of pasta water into the mushrooms./Toss with the pasta, parsley, lemon and parmesan.
paella|Chicken and prawn paella|🥘|good|45|chicken|cthigh 400,prawn 200,chorizo 75,price 300,onion 1,pepper 2,garlic 2,ctom 150,peas 150,lemon 1,stockc 2cube,turm 1tsp,paprika 2tsp,oil 1tbsp|Fry the diced chorizo and chicken in the oil for 5 minutes. Add the chopped onion, pepper and garlic for 5 more./Stir in the rice, turmeric and paprika, then the tomatoes and 900ml of stock./Simmer without stirring for 18 minutes./Add the prawns and peas for 4 to 5 minutes until the prawns are pink. Serve with lemon.
ccurry|Homemade chicken curry|🍛|good|40|chicken|cbreast 600,onion 2,garlic 3,ginger 20,ctin 1,spin 200,yog 150,rice 280,cori 0.5,curry 2tbsp,garam 1tsp,puree 1tbsp,oil 1tbsp|Put the rice on to boil. Soften the sliced onions in the oil for 10 minutes until golden./Add the garlic, ginger, curry powder and purée for a minute, then the diced chicken./Add the tomatoes and half a tin of water. Simmer for 20 minutes./Stir in the spinach and garam masala. Take off the heat, stir in the yoghurt and top with coriander.
dhal|Lentil and spinach dhal|🫘|good|35|veggie|lentil 300,onion 2,garlic 3,ginger 20,ctin 1,coco 1,spin 200,lime 1,cori 0.5,rice 200,curry 2tbsp,turm 1tsp,cumin 1tsp,oil 1tbsp|Put the rice on to boil. Soften the chopped onions in the oil, then add the garlic, ginger and spices for a minute./Add the rinsed lentils, tomatoes, coconut milk and 500ml of water./Simmer for 20 to 25 minutes, stirring now and then, until thick./Stir in the spinach and finish with lime and coriander.
jackets|Jacket potatoes with tuna and sweetcorn|🥔|good|70|fish|pot 1100,tuna 3,corn 1,springo 0.5,gem 2,ctom 150,cuc 0.5,mayo 3tbsp,oil 1tbsp|Oven to 200°C. Prick the potatoes, rub with oil and salt and bake for an hour or so until soft./Mix the drained tuna and sweetcorn with the mayo and sliced spring onions./Serve with a big salad of lettuce, tomatoes and cucumber.
porkapple|Pork chops, apple and cabbage|🐖|good|40|pork|chop 4,apple 3,cabb 1,sweetpot 1000,onion 1,butter 20,mustard 1tbsp,vin 1tbsp,oil 1tbsp|Boil the sweet potato for 15 minutes and mash with half the butter./Fry the chops in the oil for 5 to 6 minutes a side until cooked through, then rest them./Fry the apple wedges and sliced onion in the same pan for 6 minutes with the vinegar and mustard./Steam the shredded cabbage and toss with the rest of the butter.
meatballs|Homemade meatballs in tomato sauce|🍝|good|45|beef|mince 500,onion 1,courg 1,garlic 3,eggs 1,ctin 2,pasta 320,parm 40,gem 2,cuc 0.5,oreg 2tsp,puree 1tbsp,balsam 1tbsp,oil 1tbsp|Grate the onion and courgette and squeeze out the water. Mix half with the mince, egg, half the oregano, salt and pepper and roll into 20 balls./Brown them in the oil and take them out./Cook the rest of the veg with the garlic for 3 minutes, add the tomatoes, purée, oregano and balsamic, then simmer the meatballs in it for 20 minutes until cooked through./Serve with the pasta, parmesan and salad.
codbean|Cod with chorizo and butter beans|🐟|good|30|fish|cod 4,chorizo 115,butterb 2,ctom 300,onion 1,garlic 2,spin 200,lemon 1,pars 0.5,paprika 1tsp,oil 1tbsp|Fry the diced chorizo until the oil runs, then add the chopped onion and garlic for 5 minutes./Add the tomatoes, drained beans, paprika and a splash of water. Simmer for 10 minutes and wilt in the spinach./Sit the cod on top, put the lid on and cook for 7 to 8 minutes until it flakes./Finish with lemon and parsley.
steakwedge|Steak, homemade wedges and salad|🥩|good|45|beef|steak 4,sweetpot 1000,gem 2,ctom 300,cuc 0.5,avo 1,paprika 1tsp,balsam 1tbsp,mustard 1tsp,oil 3tbsp|Oven to 210°C. Cut the sweet potatoes into wedges, toss with some of the oil, paprika and salt and roast for 30 to 35 minutes./Oil and season the steaks. Fry in a smoking hot pan for 2 to 3 minutes a side, then rest for 5./Toss the salad with the rest of the oil, the balsamic and mustard.
friedrice|Prawn egg fried rice|🍤|good|20|fish|prawn 300,pouch 4,eggs 4,peas 200,carrot 2,springo 1,ginger 20,garlic 2,soy 3tbsp,oil 2tbsp|Scramble the eggs in a little of the oil and take them out./Fry the grated carrot, ginger and garlic for 2 minutes, then the prawns until pink./Add the rice and peas and stir-fry for 5 minutes until piping hot./Stir through the eggs, soy and spring onions.
wedgechick|Chicken, sweet potato wedges and broccoli|🍗|good|40|chicken|cbreast 650,sweetpot 1000,broc 1,lemon 1,garlic 2,yog 100,paprika 2tsp,oil 2tbsp|Oven to 210°C. Toss the sweet potato wedges with half the oil and paprika and roast for 30 minutes./Rub the chicken with the rest of the oil and paprika, the garlic, salt and pepper. Add to the tray for the last 20 to 25 minutes until cooked through./Steam the broccoli. Serve with lemon and a spoon of yoghurt.
koftas|Turkey koftas, houmous and salad|🥙|good|30|turkey|turkey 500,redonion 1,garlic 2,pars 0.5,houm 200,cuc 1,tom 4,gem 2,wrap 4,yog 100,lemon 1,cumin 2tsp,paprika 1tsp,oil 1tbsp|Mix the turkey with half the onion (grated), the garlic, cumin, paprika, salt and pepper. Shape into 12 small sausages./Fry or grill for 10 to 12 minutes, turning, until cooked through./Chop the cucumber, tomatoes, the rest of the onion and the parsley and dress with lemon and oil./Serve with the houmous, yoghurt and warm wraps.
stew|Beef stew with root veg|🍲|slow|500|beef|stewb 800,onion 2,carrot 4,parsnip 300,celery 3,pot 600,garlic 2,cabb 0.5,flour 2tbsp,puree 2tbsp,stockb 2cube,worc 1tbsp,herbs 2tsp,oil 1tbsp|Toss the beef in the flour and brown it in the oil (skip this if you're in a rush)./Put it in the slow cooker with the chopped veg, garlic, purée, herbs, Worcestershire sauce and 600ml of hot stock./Cook on low for 8 hours or high for 5, until the beef falls apart./Steam the cabbage to go with it.
pulled|Pulled pork with slaw and sweet potatoes|🐷|slow|510|pork|shoulder 1300,onion 2,garlic 3,sweetpot 1000,redcab 0.5,carrot 2,apple 1,yog 100,paprika 1tbsp,cumin 2tsp,vin 3tbsp,honey 1tbsp,puree 2tbsp|Rub the pork with the paprika, cumin, salt and pepper. Sit it on the sliced onions in the slow cooker./Mix the garlic, purée, honey and two thirds of the vinegar with a mug of water and pour it round./Cook on low for 8 hours or more, until it pulls apart. Shred it back into the juices./Bake the sweet potatoes. Shred the cabbage, carrot and apple and mix with the yoghurt and the rest of the vinegar.
ragu|Slow cooker beef ragu|🍝|slow|500|beef|brisket 900,onion 1,carrot 2,celery 2,garlic 4,ctin 2,pasta 350,parm 40,puree 3tbsp,stockb 1cube,oreg 2tsp,balsam 2tbsp,oil 1tbsp|Cut the beef into 4 big pieces and brown in the oil if you have time./Put everything except the pasta and parmesan in the slow cooker./Cook on low for 8 hours, then shred the beef into the sauce./Serve over the pasta with parmesan.
slowchick|Slow cooker chicken casserole|🍲|slow|380|chicken|cthigh 800,onion 1,carrot 4,celery 3,mush 300,newpot 750,garlic 3,gbean 220,stockc 2cube,mustard 1tbsp,herbs 2tsp,cflour 2tbsp|Put the chopped veg (not the beans), halved potatoes and chicken in the slow cooker with the garlic, herbs and mustard./Pour over 500ml of hot stock./Cook on low for 6 hours or high for 4, until the chicken is cooked through and the potatoes are soft./Stir in the cornflour mixed with a little cold water for the last 20 minutes. Serve with the green beans.
slowcurry|Slow cooker beef curry|🍛|slow|500|beef|stewb 800,onion 2,garlic 4,ginger 30,ctin 1,coco 1,spin 200,rice 280,cori 0.5,curry 3tbsp,garam 2tsp,puree 2tbsp|Put everything except the spinach, rice and coriander in the slow cooker and stir well./Cook on low for 8 hours or high for 5, until the beef is soft./Boil the rice. Stir the spinach into the curry for the last 10 minutes and top with coriander.
lambpot|Lamb hotpot|🍲|slow|500|lamb|lamb 700,onion 2,carrot 4,pot 800,cabb 0.5,stockb 1cube,worc 2tbsp,flour 2tbsp,herbs 2tsp,butter 15,oil 1tbsp|Toss the lamb in the flour and brown in the oil. Put it in the slow cooker with the onions, carrots, herbs and Worcestershire sauce./Add 450ml of hot stock and layer the thinly sliced potatoes on top. Dot with butter and season./Cook on low for 8 hours or high for 5, until the potatoes are soft./Brown the top under the grill if your pot allows it, and serve with cabbage.
potroast|Slow cooker whole chicken and veg|🍗|slow|380|chicken|chick 1,newpot 800,carrot 4,onion 2,garlic 4,lemon 1,broc 1,paprika 2tsp,herbs 2tsp,stockc 1cube,cflour 1tbsp,oil 1tbsp|Put the potatoes, carrots, onions and garlic in the slow cooker with a mug of stock./Rub the chicken with the oil, paprika, herbs and salt and sit it on top with the lemon inside. It must fit with the lid fully on./Cook on high for 5 to 6 hours, until the juices run clear and the leg pulls away easily./Crisp the skin in a hot oven for 15 minutes. Thicken the juices with cornflour for gravy and steam the broccoli.
beefchilli|Slow cooker chunky beef chilli|🌶️|slow|500|beef|stewb 800,onion 2,pepper 3,garlic 4,ctin 2,blackb 2,rice 280,avo 2,lime 1,cori 0.5,cumin 1tbsp,paprika 1tbsp,chillif 1tsp,puree 2tbsp,stockb 1cube|Put everything except the rice, avocado, lime and coriander in the slow cooker./Cook on low for 8 hours or high for 5, until the beef falls apart./Boil the rice and serve with avocado, lime and coriander.
burgers|Burgers and chips|🍔|treat|30|beef|burger 4,bun 4,chips 800,cheddar 80,gem 1,tom 2,redonion 1,slaw 300,ketch 2tbsp|Put the chips in the oven as it says on the bag./Grill or fry the burgers until cooked through, with the cheese on for the last minute./Build them in toasted buns with lettuce, tomato and onion.
pizzan|Pizza night|🍕|treat|20|pizza|pizza 3,garlicb 2,gem 2,cuc 0.5,ctom 150|Heat the oven and cook the pizzas and garlic bread as it says on the packs./Put a quick salad together so there's something green.
chippy|Fish, chips and mushy peas|🐟|treat|35|fish|fishb 4,chips 1000,mushy 2,lemon 1,ketch 2tbsp,vin 2tbsp|Put the chips in first, then the fish, as it says on the packs./Warm the peas and serve with lemon and plenty of vinegar.
kievs|Chicken kievs, waffles and veg|🍗|treat|35|chicken|kiev 4,waffle 8,peas 300,corn 1|Cook the kievs as it says on the pack, until cooked right through./Add the waffles for the last 15 minutes./Warm the peas and sweetcorn.
macch|Mac and cheese with garlic bread|🧀|treat|45|veggie|macaroni 350,cheddar 250,milkw 600,butter 50,garlicb 2,broc 1,flour 3tbsp,mustard 2tsp|Oven to 200°C. Boil the macaroni for 2 minutes less than it says./Melt the butter, stir in the flour, then whisk in the milk until thick. Add the mustard and most of the cheese./Mix, top with the rest of the cheese and bake for 20 minutes with the garlic bread./Steam the broccoli.
currynight|Curry night|🍛|treat|30|chicken|tikka 4,pilau 2,naan 4,cuc 0.5,yog 150|Cook the curries as it says on the packs./Warm the naans and rice./Grate the cucumber into the yoghurt with a pinch of salt for a dip.
nachosn|Loaded beef nachos|🧀|treat|35|beef|nachos 400,mince 400,kidney 1,ctin 1,cheddar 150,salsa 1,avo 2,creme 150,onion 1,cumin 2tsp,paprika 2tsp,oil 1tbsp|Brown the mince and chopped onion in the oil, then add the spices, tomatoes and beans. Simmer for 15 minutes until thick./Layer the tortilla chips, mince and cheese on a tray and bake at 200°C for 8 minutes./Top with salsa, avocado and crème fraîche.
bangers|Sausage, chips and beans|🌭|treat|35|pork|sausage 8,chips 900,beans 2,ketch 2tbsp|Put the chips and sausages in the oven for 25 to 30 minutes, turning once, until the sausages are cooked through./Warm the beans.`
.split('\n').map(readMeal);
function readMeal(l) {
  const [id, name, pic, kind, mins, main, ing, steps] = l.split('|');
  return { id, name, pic, kind, mins: parseInt(mins), hands: +mins.split('/')[1] || 0, main, steps: steps.split('/'),
    ing: ing.split(',').map(x => { const [k, q] = x.split(' '); const m = q.match(/^([\d.]+)(.*)$/); return { k, q: +m[1], u: m[2] }; }) };
}

// What's on the list every week to start with: [name or item key, how many, aisle, on the list now?]
const START = [
  ['banana', 2], ['apple', 1], ['straw', 1], ['blue', 1], ['cuc', 1],
  ['milkw', 2], ['milks', 1], ['Kids fruit yoghurts', 2, 'dy'], ['Kids fromage frais', 1, 'dy'],
  ['pouch', 4], ['tuna', 4], ['corn', 4],
  ['Oat flakes cereal', 1, 'br'], ['Kids smoothies', 1, 'br'], ['Multipack crisps', 1, 'br'],
  ['Kids oaty bars', 1, 'bb'], ['Nappy pants, size 6', 1, 'bb'], ['Aptamil 1 first milk', 1, 'bb'],
  ['Dry dog food, big bag', 1, 'pt'], ['bread', 1],
  ['Raspberries', 1, 'fv', 0], ['Kiwis', 1, 'fv', 0], ['cheddar', 1, '', 0], ['butter', 1, '', 0], ['yog', 1, '', 0], ['Mini Babybel', 1, 'dy', 0],
  ['Orange juice', 1, 'dy', 0], ['Mayonnaise', 1, 'sc', 0], ['Blackcurrant squash', 1, 'br', 0], ['Tea bags', 1, 'br', 0], ['Coffee', 1, 'br', 0], ['Mint biscuits', 1, 'br', 0],
  ['Oat milk', 1, 'dy', 0], ['Baby wipes', 1, 'bb', 0], ['Toilet roll', 1, 'hh', 0], ['Kitchen roll', 1, 'hh', 0], ['Washing-up liquid', 1, 'hh', 0], ['Dishwasher tablets', 1, 'hh', 0],
  ['Washing liquid', 1, 'hh', 0], ['Bin bags', 1, 'hh', 0], ['Wet dog food', 1, 'pt', 0], ['eggs', 1, '', 0], ['peas', 1, '', 0], ['Frozen mixed veg', 1, 'fz', 0]
];

// Works out the aisle for anything typed in by hand. First match wins.
const GUESS = [
  ['fz', /frozen|ice cream|ice lolly|lollies|fish finger|waffle|oven chip|hash brown|ice cube/],
  ['bb', /napp(y|ies)|wipes|formula|aptamil|mamia|baby|toddler|calpol/],
  ['pt', /dog|puppy|cat food|cat litter/],
  ['hh', /toilet|loo roll|kitchen roll|bin bag|bin liner|washing|dishwasher|bleach|cleaner|sponge|foil|cling|shampoo|conditioner|shower|soap|toothpaste|deodorant|razor|tissue|batter(y|ies)|candle|fabric soft|cotton|sandwich bag|plaster/],
  ['sc', /sauce|ketchup|mayo|mustard|vinegar|\boil\b|stock|gravy|herb|spice|curry|paste|flour|sugar|baking|honey|salt|pepper mill|ground pepper|jam|marmite|peanut butter/],
  ['br', /cereal|oats|porridge|weetabix|granola|crisp|biscuit|chocolate|sweets|nuts|squash|cola|coke|lemonade|water|tea ?bag|coffee|wine|beer|lager|cider|gin|vodka|whisky|prosecco|smoothie|popcorn|cracker|oatcake|\btea\b|juice carton/],
  ['be', /bread|\brolls?\b|bagel|wrap|pitta|naan|bun|crumpet|cake|muffin|croissant|egg|baguette|teacake|pancake/],
  ['tn', /\btins?\b|tinned|beans|tuna|rice|pasta|spaghetti|noodle|lentil|chickpea|sweetcorn|soup|passata|chopped tom/],
  ['mt', /chicken|beef|pork|lamb|mince|steak|sausage|bacon|ham\b|turkey|salmon|cod|fish|prawn|gammon|burger|chorizo|salami/],
  ['dy', /milk|cheese|cheddar|butter|yog|cream|houmous|hummus|pizza|babybel|juice|custard|pastry|coleslaw|feta|halloumi|mozzarella|ready meal|dessert/]
];

// What's already in the house to start with. Numbers are packs, tins or jars; x: is anything the teas don't use.
const START_HAVE = {
  oreg: 1, garam: 1, chillif: 1, stockb: 1, flour: 1, honey: 1, mustard: 1, mayo: 1, peanutb: 1,
  ctin: 2, beans: 2, blackb: 1, mushy: 1, pesto: 1, salsa: 1, pasta: 1,
  'x:fajita kit': 1, 'x:paella mix': 1, 'x:lasagne sheets': 1, 'x:sticky rice': 1, 'x:gravy granules': 1, 'x:orange juice': 1, 'x:blackcurrant squash': 1
};
