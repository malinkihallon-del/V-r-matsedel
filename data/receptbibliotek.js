/* Receptbiblioteket (länkar till receptsajter) */
const RLIB_SRC={R:['RecipeTin Eats','https://www.recipetineats.com/'],M:['Matinspo','https://matinspo.se/recipe/'],P:['Pinch of Yum','https://pinchofyum.com/'],Z:['Zeinas Kitchen','https://zeinaskitchen.se/'],J:['Jennys Matblogg','https://www.jennysmatblogg.nu/']};
const RLIB=`R|one-pan-chicken-and-gravy-with-potatoes-and-vegetables|One-Pan Chicken and Gravy with Potatoes and Vegetables|kyckling potatis grönsaker||k
R|chicken-beans-casserole-chicken-cassoulet-recipe|Chicken Cassoulet – French Chicken and Bean Casserole|kyckling bönor||k
R|baked-macaroni-cheese-with-chicken-broccoli-one-pot|One Pot Broccoli Chicken Mac and Cheese|kyckling makaroner ost broccoli||k
R|oven-baked-chicken-schnitzel|Oven Baked Chicken Schnitzel|kyckling ströbröd||k
R|one-pan-portuguese-chicken-and-potato-bake|One-pan Portuguese Chicken and Potato Bake|kyckling potatis||k
R|satay-chicken-legs-with-peanut-sauce|Satay Chicken Legs with Peanut Sauce|kycklingben jordnötssås||k
R|taiwanese-three-cup-chicken|Taiwanese Three Cup Chicken|kyckling soja ingefära basilika||k
R|tuscan-chicken-stew|Tuscan Chicken Stew|kyckling tomat bönor||k
R|orange-chicken|Chinese Orange Chicken|kyckling apelsin||k
R|coconut-chicken-curry-quick-easy|Coconut Chicken Curry – quick and easy|kyckling kokosmjölk curry||k
R|french-chicken-au-poivre-sauce|Chicken au Poivre (Creamy Peppercorn Sauce)|kyckling grädde peppar||k
R|thai-grilled-chicken-gai-yang|Thai Chicken (Gai Yang)|kyckling fisksås vitlök||k
R|kalimeras-famous-chicken-gyros|Kalimera's Famous Chicken Gyros|kyckling pita tzatziki||k
R|chicken-chasseur|Chicken Chasseur|kyckling svamp tomat||k
R|portuguese-chicken-and-rice-one-pot-recipe|Nando's Portuguese Chicken and Rice – one pot|kyckling ris||k
R|crispy-chinese-lemon-chicken|Crispy Chinese Lemon Chicken|kyckling citron||k
R|chicken-breast-recipe|My go-to Chicken Breast recipe|kycklingfilé||k
R|ginger-chicken-and-rice|Ginger chicken and rice|kyckling ris ingefära svamp||k
R|whipped-ricotta-one-pot-chicken-pasta|Whipped ricotta one pot chicken pasta|kyckling pasta ricotta soltorkad tomat||k
R|one-pot-chicken-risoni-with-crispy-salami|One pot chicken risoni with crispy salami|kyckling risoni salami||k
R|one-pan-baked-butter-chicken|One-pan Baked Butter Chicken|kyckling smör kryddor||k
R|creamy-tuscan-chicken-soup|Creamy Tuscan Chicken Soup|kyckling grädde spenat||k
R|creamy-chicken-noodle-soup|Creamy chicken noodle soup|kyckling nudlar morot||k
R|chicken-and-sweet-corn-soup-with-noodles|Chicken and Sweet Corn Soup with Noodles|kyckling majs nudlar||k
R|hokkien-noodles|Everyday Hokkien Noodles|nudlar kyckling grönsaker||k
R|singapore-vermicelli-noodles-with-chicken|Singapore Chicken Vermicelli Noodles|kyckling vermicellinudlar curry||k
R|smashed-beef-kofta-with-cucumber-yogurt-sauce|NYT Smashed Beef Kofta with Cucumber Yogurt Sauce|nötfärs gurka yoghurt||n
R|beef-rice-noodles|Beef Rice Noodles|nötkött risnudlar||n
R|slow-cooker-beef-stew|Slow Cooker Beef Stew|nötkött slow cooker||n
R|easy-slow-cooker-bbq-shredded-beef|Easy Slow Cooker BBQ Shredded Beef|nötkött bbq||n
R|one-pot-beef-lasagna-with-layers|One Pot Lasagna – with layers|nötfärs pasta ost||n
R|easy-classic-chinese-beef-stir-fry|Easy Chinese Beef Stir Fry|nötkött soja grönsaker||n
R|korean-beef-bulgogi-rice-bowls-the-easy-way|Korean Beef Bulgogi Rice Bowls|nötkött soja ris||n
R|birria-tacos|Birria Tacos|nötkött tacos||n
R|beef-in-black-bean-sauce|Beef in black bean sauce|nötkött svarta bönor||n
R|thai-sweet-chilli-beef-bowls|Thai Sweet Chilli Beef Bowls|nötfärs sweet chili ris||n
R|one-pot-cajun-beef-pasta|One Pot Cajun Beef Pasta with lots-of-veg|nötfärs pasta grönsaker||n
R|qeema-indian-curried-beef|Qeema – Easy Indian Curried Beef Mince|nötfärs curry||n
R|one-pot-creamy-tomato-beef-pasta|One pot creamy tomato beef pasta|nötfärs pasta tomat grädde||n
R|arayes-lebanese-meat-stuffed-pita|Arayes – Lebanese Meat-Stuffed Crispy Pita|färs pita||n
R|beef-chow-mein-noodles|Beef chow mein|nötfärs nudlar||n
R|one-pan-mongolian-beef-noodles-with-broccoli|One Pan Mongolian Beef Noodles with Broccoli|nötkött nudlar broccoli||n
R|one-pot-moussaka-beef-rice-pilaf|One-pot Moussaka beef rice pilaf|nötfärs ris aubergine||n
R|hungarian-goulash-recipe|Hungarian Goulash|nötkött paprika lök potatis||n
R|quick-chinese-bbq-pork-mince-bowls|Quick Chinese BBQ Pork Mince Bowls|fläskfärs hoisin ris||fl
R|polish-cabbage-rolls-golabki-recipe|Polish Cabbage Rolls (Gołąbki)|kål fläskfärs ris||fl
R|country-pork-meatballs-with-onion-gravy|Country Pork Meatballs with Onion Gravy|fläskfärs lök sås||fl
R|mapo-tofu|Mapo Tofu|tofu fläskfärs||fl
R|french-pork-schnitzel-recipe|French Pork Schnitzel|fläskkotlett ströbröd||fl
R|filipino-pork-adobo|Filipino Pork Adobo|fläsk soja vinäger||fl
R|chinese-eggplant-and-minced-pork|Chinese eggplant and minced pork|aubergine fläskfärs||fl
R|mexican-chipotle-pork-beans|Mexican Chipotle Pork and Beans|fläsk bönor||fl
R|vietnamese-lemongrass-pork-steaks|Vietnamese lemongrass pork steaks|fläsk citrongräs||fl
R|my-best-pulled-pork|My best Pulled Pork|fläskkarré||fl
R|spicy-sichuan-pork-noodles|Spicy Sichuan Pork Noodles|fläsk nudlar||fl
R|saltimbocca|Saltimbocca|kalv skinka salvia||fl
R|creamy-sausage-gnocchi-soup|Creamy Sausage Gnocchi Soup|korv gnocchi grädde||fl
R|zuppa-toscana|Zuppa Toscana|korv potatis grönkål grädde||fl
R|15-minute-sausage-meatballs|15 Minute Sausage Meatballs|korv köttbullar pasta||fl
R|sausage-ragu|Sausage Ragu with Pappardelle Pasta|korv pasta tomat||fl
R|our-secret-family-quick-ramen|Our Secret Family Quick Ramen|ramen fläsk ägg||fl
R|kale-pesto-pasta|Kale Pesto Pasta|grönkål pesto pasta||v
R|aglio-e-olio-garlic-spaghetti|Aglio e Olio (Garlic Oil Spaghetti)|spaghetti vitlök||v
R|vodka-pasta|Vodka Pasta|pasta tomat grädde||v
R|mushroom-ragu-pasta-recipe|Mushroom Ragu Pasta|svamp pasta||v
R|penne-all-arrabbiata-spicy-tomato-pasta|Penne all'Arrabbiata|pasta tomat chili||v
R|easy-ricotta-gnocchi-with-creamy-mushroom-sauce|Easy ricotta gnocchi with creamy mushroom sauce|gnocchi ricotta svamp||v
R|creamy-goat-cheese-roasted-red-pepper-risoni-orzo|Creamy Goat Cheese and Roasted Red Pepper Risoni|risoni getost paprika||v
R|thai-red-lentil-soup|Thai Red Lentil Soup|röda linser kokosmjölk curry||v
R|melting-afghani-chickpea-curry|Melting Afghan chickpea curry|kikärtor curry||v
R|sweet-potato-soup|Sweet Potato Soup|sötpotatis||v
R|country-harvest-root-vegetable-soup|Country harvest root vegetable soup|rotsaker||v
R|vegetable-tian-recipe|Vegetable Tian|grönsaker||v
R|crispy-frozen-pea-fritters|Crispy pea fritters|ärtor||v
R|greek-zucchini-tots-mini-fritters|Greek Zucchini Tots|zucchini||v
R|smoky-roasted-tomato-soup|Smoky Roasted Tomato Soup|tomat||v
R|thai-coconut-pumpkin-soup|Thai Coconut Pumpkin Soup|pumpa kokos||v
R|the-fastest-noodle-stir-fry-i-know|The fastest noodle stir fry I know|nudlar soja grönsaker||v
R|easy-spicy-korean-noodle-soup|15 minute Spicy Korean Noodle Soup|nudlar gochujang ägg||v
R|baked-salmon-fajita-spread|12 Minute Baked Salmon Fajita Spread|lax paprika||f
R|lemon-garlic-salmon-tray-bake-easy-healthy|Lemon garlic salmon tray bake|lax citron||f
R|puttanesca-fish-tray-bake|Puttanesca fish tray bake|fisk tomat||f
R|creamy-baked-fish-on-potato-gratin|Creamy baked fish on potato gratin|fisk potatis grädde||f
R|seafood-chowder|Seafood Chowder|skaldjur potatis grädde||f
P|ricotta-meatballs-with-the-crispy-topping|Ricotta Meatballs with the Crispy Topping|köttbullar ricotta||fl
P|saucy-gochujang-noodles-with-chicken|Saucy Gochujang Noodles with Chicken|kyckling nudlar gochujang||k
P|chickpea-curry|Steph's Chickpea Curry with Spinach and Rice|kikärtor spenat ris||v
P|air-fryer-salmon|Ridiculously Good Air Fryer Salmon|lax airfryer||f
P|broccoli-cheese-soup|Basic + Awesome Broccoli Cheese Soup|broccoli ost||v
P|chicken-tacos|Ridiculously Good Chicken Tacos with Green Sauce|kyckling tacos||k
P|roasted-sweet-potato-stacks-with-chipotle-sauce|Roasted Sweet Potato Stacks with Chipotle Sauce|sötpotatis||v
P|sheet-pan-salmon-with-dill-potatoes|Sheet Pan Salmon with Dill Potatoes|lax potatis dill||f
P|instant-pot-spaghetti|Instant Pot Spaghetti|spaghetti köttfärs||n
P|salmon-tacos|Salmon Tacos with Mango Corn Salsa|lax tacos mango majs||f
P|crispy-chicken-tikka-bowls-with-mint-sauce|Crispy Chicken Tikka Bowls with Mint Sauce|kyckling tikka ris||k
P|garlic-butter-capellini-pomodoro-with-shrimp|Garlic Butter Capellini Pomodoro with Shrimp|räkor pasta tomat||f
P|lo-mein|15 Minute Lo Mein|nudlar grönsaker||v
P|5-ingredient-spicy-pork|5 Ingredient Spicy Pork|fläsk||fl
P|green-curry|5-Ingredient Green Curry|grön curry kokosmjölk||v
P|best-anytime-baked-chicken-meatballs|Best Anytime Baked Chicken Meatballs|kycklingbullar||k
P|instant-pot-cauliflower-curry|Instant Pot Cauliflower Curry|blomkål curry||v
P|sheet-pan-chicken-pitas|Sheet Pan Chicken Pitas with Tzatziki|kyckling pita tzatziki||k
P|queso-chicken-chili|Queso Chicken Chili with Roasted Corn and Jalapeño|kyckling majs chili||k
P|shortcut-sesame-butter-noodles|Shortcut Sesame Butter Noodles|nudlar sesam||v
P|5-ingredient-tomato-soup|5 Ingredient Tomato Soup|tomat||v
P|chili-crunch-tofu|Chili Crunch Tofu|tofu||v
P|butter-chicken-meatballs|Butter Chicken Meatballs|kycklingbullar smörkyckling||k
P|harissa-meatballs-with-whipped-feta|Harissa Meatballs with Whipped Feta|köttbullar harissa feta||fl
P|black-pepper-stir-fried-udon|Black Pepper Stir Fried Udon|udon grönsaker||v
P|coconut-curry-salmon|Coconut Curry Salmon|lax kokosmjölk curry||f
P|garlic-butter-baked-penne|No-Boil Baked Penne with Meatballs|pasta köttbullar||fl
P|creamy-thai-sweet-potato-curry|Creamy Thai Sweet Potato Curry|sötpotatis kokosmjölk||v
P|creamy-kale-pasta-2|Creamy Kale Pasta|pasta grönkål grädde||v
P|sheet-pan-jambalaya|Sheet Pan Jambalaya|korv kyckling||k
P|vegetarian-shepherds-pie|Vegetarian Shepherd's Pie|linser potatis||v
P|vegetarian-chili|Vegetarian Chili|bönor tomat||v
P|cozy-veggie-korma|Cozy Veggie Korma|grönsaker kokosmjölk||v
P|red-curry-lentils|Red Curry Lentils|linser röd curry||v
P|date-night-rigatoni|Date Night Rigatoni with Sausage and Kale|pasta korv grönkål||fl
P|mushroom-fettuccine|Date Night Mushroom Fettuccine|pasta svamp grädde||v
P|chicken-meatballs-with-peppers-and-orzo|Chicken Meatballs with Peppers and Orzo|kyckling paprika orzo||k
P|paprika-chicken-pasta|Paprika Chicken Pasta|kyckling paprika pasta||k
P|greek-baked-orzo|Greek Baked Orzo|orzo feta tomat||v
P|chicken-tetrazzini|Chicken Tetrazzini|kyckling spaghetti svamp||k
P|three-cheese-baked-ziti|Three Cheese Baked Ziti|pasta ricotta mozzarella||v
P|chicken-enchilada-casserole|Chicken Enchilada Casserole|kyckling tortilla ost||k
P|baked-tortellini-with-sausage|Baked Tortellini with Sausage|tortellini korv||fl
P|baked-mac-and-cheese|Baked Mac and Cheese|makaroner ost||v
P|simple-enchiladas-verdes|Simple Enchiladas Verdes|tortilla ost||k
P|chicken-pot-pie-with-biscuits|Chicken Pot Pie with Biscuits|kyckling grönsaker||k
M|smorstekt-gnocchi-med-spenat-fetaost|Smörstekt gnocchi med spenat och fetaost|gnocchi spenat fetaost|35|v
M|rodcurry-nudlar-med-kyckling|Rödcurry nudlar med kyckling|nudlar kyckling röd curry kokosmjölk|35|k
M|minibakpotatis|Minibakpotatis|potatis toppings|55|v
M|pesto-chicken-wrap|Pesto chicken wrap|kyckling pesto wrap|20|k
M|sommarpasta-pasta-med-salsiccia-zucchini-och-tomater|Sommarpasta med salsiccia, zucchini och tomater|pasta salsiccia zucchini tomat|30|fl
M|pasta-pesto-med-kyckling|Pasta pesto med kyckling|pasta pesto kyckling|25|k
M|kramig-myspasta|Krämig myspasta|pasta smör färskost parmesan ruccola|20|v
M|fried-rice-med-chorizo|Fried rice med chorizo|ris chorizo ägg|30|fl
M|butter-chicken|Butter chicken|kyckling smör ris naan|75|k
M|currynudlar-smarrig-currywok-med-kyckling|Currynudlar – currywok med kyckling|kyckling nudlar curry|30|k
M|smakrik-kycklingfars-med-kokosris|Smakrik kycklingfärs med kokosris|kycklingfärs kokosris|30|k
M|pasta-med-kyckling-broccoli-och-cheddar|Pasta med kyckling, broccoli och cheddar|pasta kyckling broccoli cheddar|40|k
M|smorig-nudelwok-med-kyckling|Smörig nudelwok med kyckling|kyckling paprika broccoli linguine|35|k
M|myspastan-med-kyckling-och-svamp|Myspastan med kyckling och svamp|kyckling svamp färskost parmesan|30|k
M|frasig-kyckling-med-ris-och-kall-currysas|Frasig kyckling med ris och kall currysås|kyckling ris currysås gurka|30|k
M|kramig-lovbiffspasta|Krämig lövbiffspasta|lövbiff pasta|40|n
M|kramig-carbonara|Krämig carbonara|pasta bacon ägg|25|fl
M|turkisk-pasta-turkisk-inspirerad-pasta|Turkisk pasta|pasta färs paprika vitlöksyoghurt|35|n
M|laxpasta-med-paprika|Laxpasta med paprika|pasta lax paprika|30|f
M|tacorisoni|Tacorisoni|risoni köttfärs|40|n
M|myspasta-med-kantareller-kramig-kantarellpasta|Myspasta med kantareller|pasta kantareller|30|v
M|hoisinnudlar-med-tofu|Hoisinnudlar med tofu|nudlar tofu hoisin||v
M|kramig-broccolisoppa-med-morot-och-cheddar|Krämig broccolisoppa med morot och cheddar|broccoli morot cheddar|40|v
M|vegetarisk-moussaka|Vegetarisk moussaka|zucchini aubergine tomatsås|100|v
M|sotpotatischili-med-bonor-och-linser|Sötpotatischili med bönor och linser|sötpotatis bönor linser||v
M|koreansk-nudelbowl-japchae-fran-keemchi|Koreansk nudelbowl (japchae)|sötpotatisnudlar morot|45|v
M|tacosoppa|Tacosoppa|köttfärs tacokrydda crème fraiche|50|n
M|potatisgratang-med-kal-kottfarsfras|Potatisgratäng med kål och köttfärsfräs|potatis kål köttfärs|60|n
M|tacolasagne|Tacolasagne|lasagneplattor köttfärs tacokrydda|50|n
M|gnocchi-med-fars-och-kal|Gnocchi med färs och kål|gnocchi färs kål|25|n
M|potatisgratang-med-kottfars-och-purjolok|Potatisgratäng med köttfärs och purjolök|potatis köttfärs purjolök|55|n
M|sticky-beef-med-paprika-och-ris|Sticky beef med paprika och ris|nötkött paprika ris|30|n
M|pannbiff-med-pressad-potatis-och-trattkanatarellsas|Pannbiff med pressad potatis och trattkantarellsås|pannbiff potatis kantarell|45|n
M|ugnsbakad-gnocchi-med-kottfarsas|Ugnsbakad gnocchi med köttfärsås|gnocchi köttfärs|70|n
M|oxfilepinsa-med-bearnaise|Oxfilépinsa med bearnaise|oxfilé bearnaise pinsadeg|25|n
M|biffwok-med-broccoli|Biffwok med broccoli|biff broccoli ris|40|n
M|salamipasta|Salamipasta|pasta salami mozzarella|50|fl
M|lasagnesoppa-med-ravioli|Lasagnesoppa med ravioli|tortelloni soppa|50|v
M|bao-buns-med-rostad-blomkal-och-hoisinmajonnas-vegetariska-bao-buns|Bao buns med rostad blomkål|blomkål hoisin bao||v
Z|kramig-kycklingcurry-med-bambuskott|Krämig kycklingcurry med bambuskott|kyckling bambuskott kokosmjölk||k
Z|tavuklu-cokertme-turkisk-kycklingkebab|Tavuklu çökertme – turkisk kycklingkebab|kyckling potatis||k
Z|hainanesisk-kyckling-med-ris|Hainanesisk kyckling med ris|kyckling ris ingefära||k
Z|brittisk-kycklingpaj-purjolok|Brittisk kycklingpaj med purjolök|kyckling purjolök smördeg||k
Z|bowl-med-kyckling-och-grekisk-sallad|Bowl med kyckling och grekisk sallad|kyckling gurka tomat feta||k
Z|kramig-kycklinggryta-med-paprika|Krämig kycklinggryta med paprika|kyckling paprika grädde||k
Z|kycklingsoppa|Kycklingsoppa|kyckling grönsaker||k
Z|frango-com-arroz|Frango com arroz – brasiliansk ris med kyckling|kyckling ris||k
Z|kycklinggryta-med-pesto|Kycklinggryta med pesto i ugn|kyckling pesto||k
Z|grekisk-kyckling-i-langpanna|Grekisk kyckling med potatis i långpanna|kyckling potatis||k
Z|lattlagad-wok-med-kyckling|Lättlagad wok med kyckling|kyckling grönsaker||k
Z|kramig-kycklinggryta-med-soltorkad-tomat|Krämig kycklinggryta med soltorkad tomat|kyckling soltorkad tomat grädde pasta||k
Z|pollo-saltado-peruansk-kycklinggryta|Pollo saltado – peruansk kycklinggryta|kyckling potatis paprika||k
Z|mexikanskt-ris-med-saftig-kycklingfile|Mexikanskt ris med saftig kycklingfilé|kyckling ris||k
Z|kinesisk-biff-med-kal|Kinesisk biff med kål|nötkött kål soja||n
Z|kiymali-kapuska|Kıymalı kapuska – turkisk kålgryta med färs|kål färs tomat||n
Z|kinesisk-pepparbiff|Kinesisk pepparbiff|biff paprika peppar||n
Z|tas-kebabi-turkisk-gryta-med-potatis|Tas kebabi – turkisk gryta med potatis|kött potatis tomat||n
Z|vindaloo|Vindaloo|kött chili vinäger||n
Z|mexikanska-kottbullar|Mexikanska köttbullar|köttfärs chili spiskummin tomat||n
Z|khoresh-gheime|Khoresh gheime – persisk gryta|nötkött gula ärtor tomat||n
Z|nigeriansk-kottgryta|Nigeriansk köttgryta|nötkött tomat paprika||n
Z|seafood-boil|Seafood boil|räkor majs potatis korv||f
Z|aloo-palak|Aloo palak – indisk spenatgryta med potatis|spenat potatis||v
Z|jelbena-tunisisk-artgryta|Jelbena – tunisisk ärtgryta|ärtor kött harissa||n
Z|libanesisk-moussaka-vegetarisk|Msakaa – libanesisk moussaka|aubergine kikärtor tomat||v
Z|daal-palak|Daal palak|röda linser spenat||v
Z|borani-kadoo-afghansk-pumparatt|Borani kadoo – afghansk pumparätt|pumpa yoghurt||v
Z|fatteh-med-aubergine|Fatteh med aubergine|aubergine kikärtor yoghurt||v
Z|shulbato-palestinsk-bulgurratt|Shulbato – palestinsk bulgurrätt|bulgur kikärtor tomat||v
Z|prasorizo|Prasorizo – grekiskt ris med purjolök|ris purjolök||v
Z|lasagne-med-svamp-och-spenat|Lasagne med svamp och spenat|lasagneplattor svamp spenat||v
Z|pasta-med-zucchini|Pasta med zucchini|pasta zucchini ost||v
Z|fyllda-paprikor-med-bulgur|Fyllda paprikor med bulgur|paprika bulgur||v
Z|lobio-georgisk-bongryta-majsbrod|Lobio – georgisk böngryta|kidneybönor lök valnötter||v
Z|blomkalssoppa-med-potatis-och-purjolok|Blomkålssoppa med potatis och purjolök|blomkål potatis purjolök||v
Z|rostad-paprikasoppa|Rostad paprikasoppa|paprika lök grädde||v
Z|lax-med-kramig-risoni|Lax med krämig risoni|lax risoni grädde citron||f
Z|lattlagad-risonifisk|Lättlagad risonifisk|fisk risoni tomat||f
Z|vietnamesisk-fisk-i-tomatsas|Vietnamesisk fisk i tomatsås|fisk tomat vitlök||f
Z|kokospanerad-fisk-med-mangosalsa|Kokospanerad fisk med mangosalsa|fisk kokos mango ris||f
Z|krispiga-fisktacos|Krispiga fisktacos|fisk tortilla||f
Z|lattlagad-sweet-chili-fisk|Lättlagad sweet chili fisk|fisk sweet chili ris||f
Z|lattlagad-fiskgratang-med-fankalssallad|Lättlagad fiskgratäng med fänkålssallad|fisk grädde ost fänkål||f
Z|ugnsbakad-torsk-med-sparris-och-tomat|Ugnsbakad torsk med sparris och tomat|torsk sparris tomat||f
Z|saganaki|Saganaki med räkor|räkor fetaost tomat||f
Z|parmesanpanerade-fiskpinnar|Parmesanpanerade fiskpinnar|fiskpinnar parmesan||f
J|2026/10/16/kramig-dijonkyckling-med-purjolok|Dijonkyckling med purjolök|kyckling purjolök dijon grädde ris|30|k
J|2021/10/25/kycklinggryta-med-ugnsrostad-potatis|Kycklinggryta med ugnsrostad potatis|kyckling potatis grädde||k
J|2021/10/12/tagliatelle-med-kramig-kycklingsas|Tagliatelle med krämig kycklingsås|tagliatelle kyckling tomatpuré grädde||k
J|2021/03/05/wokad-kyckling-med-gronsaker|Wokad kyckling med grönsaker|kyckling grönsaker soja ingefära||k
J|2021/03/01/butter-chicken|Butter chicken (Jenny)|kycklingfilé yoghurt garam masala||k
J|2021/02/04/kycklinglasagen|Kycklinglasagne|lasagneplattor kyckling mozzarella||k
J|2021/01/19/kycklingwok-med-cashewnotter|Kycklingwok med cashewnötter|kyckling paprika morot cashew||k
J|2023/02/14/kycklingwrap-med-hemgjord-rhode-islandsas|Kycklingwrap med hemgjord Rhode Island-sås|kyckling tortilla||k
J|2025/10/20/nudelsallad-a-la-thai|Nudelsallad à la Thai|kyckling nudlar honung ingefära||k
J|2026/10/30/flaskfilegratang-med-champinjoner-och-timjan|Fläskfilégratäng med champinjoner och timjan|fläskfilé champinjoner timjan ost|45|fl
J|2023/11/07/gryta-pa-flaskfile|Gryta på fläskfilé|fläskfilé bacon crème fraiche tomatpuré||fl
J|2022/09/21/gratinerad-flaskfile-2|Gratinerad fläskfilé|fläskfilé ost rött pesto||fl
J|2021/05/05/pankopanerad-snitzel-med-paron-coleslaw|Pankopanerad snitzel med päron-coleslaw|fläskkotlett panko päron kål|15|fl
J|2020/04/02/kramig-pasta-med-oxfile|Krämig pasta med oxfilé|oxfilé spaghetti grädde färskost||n
J|2010/03/23/biffar-med-fetaost|Biffar med fetaost|nötfärs fetaost||n
J|2018/03/13/baconsas-med-champinjoner|Baconsås med champinjoner|bacon champinjoner||fl
J|2021/09/20/vegetariska-bullar-i-mustig-tomatsas|Vegetariska bullar i mustig tomatsås|vegobullar körsbärstomat||v
J|2021/05/04/bhajiburgare-med-klyftisar-korianderkram|Bhajiburgare med klyftisar och korianderkräm|potatis rödlök halloumi||v
J|2020/11/08/vegetarisk-halloumigryta|Vegetarisk halloumigryta|halloumi tomat morot ajvar||v
J|2020/04/20/halloumi-potatisbullar|Halloumi- och potatisbullar|potatis halloumi ägg||v
J|2020/03/31/raggmunkar-med-potatis-morotsriv|Raggmunkar med potatis- och morotsriv|potatis morot ägg||v
J|2020/02/10/godaste-pastasasen-med-halloumi|Godaste pastasåsen med halloumi|halloumi tomat crème fraiche pasta||v
J|2020/05/27/soppa|Slät potatissoppa|potatis lök||v
J|2026/12/01/saffranssoppa-med-torsk-morotter-och-kraftstjartar|Saffranssoppa med torsk, morötter och kräftstjärtar|torsk morot kräftstjärtar saffran||f
J|2026/11/24/kramig-rakpasta-med-tomater-citron-och-vitlok|Krämig räkpasta med tomater, citron och vitlök|räkor pasta tomat citron||f
J|2026/11/10/morotssoppa-med-roda-linser-och-ingefara|Morotssoppa med röda linser och ingefära|morot röda linser ingefära||v
Z|torskgratang|Torskgratäng|torsk grädde ost vitfisk sej alaskapolock polock kolja||f
Z|torsk-med-aggsas|Torsk med äggsås|torsk ägg potatis vitfisk sej alaskapolock polock kolja||f
Z|ugnsbakad-torsk-med-potatis|Ugnsbakad torsk med potatis och sparris|torsk potatis sparris vitfisk sej alaskapolock polock kolja||f
Z|torsk-med-tomat|Smarrig torsk med tomat|torsk tomat vitfisk sej alaskapolock polock kolja||f
Z|ugnsbakad-torsk-med-pesto|Ugnsbakad torsk med pesto|torsk pesto vitfisk sej alaskapolock polock kolja||f
Z|italiensk-torskfile|Italiensk torskfilé i foliepaket|torsk tomat oliver vitfisk sej alaskapolock polock kolja||f
Z|stekt-torskfile-med-stuvad-spenat|Stekt torskfilé med stuvad spenat|torsk spenat grädde vitfisk sej alaskapolock polock kolja||f
Z|hel-fisk-i-ugn|Hel fisk i ugn|fisk citron vitfisk sej alaskapolock polock kolja||f
Z|fisk-florentine|Fisk florentine|fisk spenat grädde vitfisk sej alaskapolock polock kolja||f
Z|stressad-persiljefisk-pa-15-min|Stressad persiljefisk på 15 min|fisk persilja vitfisk sej alaskapolock polock kolja|15|f
Z|fish-en-papillote-fiskpaket|Fish en papillote – fiskpaket|fisk grönsaker vitfisk sej alaskapolock polock kolja||f
Z|panerad-fisk-med-kall-dillsas-burgare|Panerad fisk med kall dillsås (fiskburgare)|fisk dill burgare vitfisk sej alaskapolock polock kolja||f
Z|dillstuvad-potatis|Dillstuvad potatis med persiljefisk|fisk potatis dill vitfisk sej alaskapolock polock kolja||f
Z|fiskgratang|Fiskgratäng|fisk grädde ost vitfisk sej alaskapolock polock kolja||f
J|2014/01/15/torsk-med-dillsas|Torsk med dillsås|torsk dill vitfisk sej alaskapolock polock kolja||f
J|2013/07/16/torsk-med-smorstekta-kantareller-dillsas-och-kokt-potatis|Torsk med smörstekta kantareller, dillsås och kokt potatis|torsk kantareller dill potatis vitfisk sej alaskapolock polock kolja||f
J|2026/10/23/torsk-i-ugn-med-citron-dill-och-tomater|Torsk i ugn med citron, dill och tomater|torsk citron dill tomat vitfisk sej alaskapolock polock kolja||f
J|2017/10/18/torskplanka|Torskplanka med citron- och hummersås|torsk potatis hummer vitfisk sej alaskapolock polock kolja||f
J|2017/08/12/torsktacos|Torsktacos|torsk tacos vitfisk sej alaskapolock polock kolja||f
J|2017/03/07/torsk-med-mild-kaviarsas|Torsk med mild kaviarsås|torsk kaviar vitfisk sej alaskapolock polock kolja||f
J|2016/07/02/torskrygg-med-aggsas|Torskrygg med äggsås|torsk ägg vitfisk sej alaskapolock polock kolja||f
J|2016/05/03/torskgratang|Torskgratäng med dill och citron|torsk dill citron vitfisk sej alaskapolock polock kolja||f
J|2015/08/03/torsk-kraftgratang|Torsk- och kräftgratäng|torsk kräftor grädde vitfisk sej alaskapolock polock kolja||f
J|2015/07/25/torsk-i-citronsas|Torsk i citronsås|torsk citron vitfisk sej alaskapolock polock kolja||f
J|2017/02/16/citron-ostbakad-torsk|Citron- och ostbakad torsk|torsk citron ost vitfisk sej alaskapolock polock kolja||f
J|2017/01/17/ugnsbakad-torsk-med-orter|Ugnsbakad torsk med örter|torsk örter vitfisk sej alaskapolock polock kolja||f
J|2016/10/22/en-varmande-fisk-skaldjursgryta|Värmande fisk- och skaldjursgryta|fisk skaldjur gryta vitfisk sej alaskapolock polock kolja||f
J|2014/07/11/fiskgratang-med-tacosmaker|Fiskgratäng med tacosmaker|fisk tacos ost vitfisk sej alaskapolock polock kolja||f
J|2014/04/24/fiskburgare-med-gurkdressing|Fiskburgare med gurkdressing|fisk burgare gurka vitfisk sej alaskapolock polock kolja||f
J|2014/03/07/soppa-med-havets-lackerheter|Soppa med havets läckerheter|fisk skaldjur soppa vitfisk sej alaskapolock polock kolja||f
J|2017/09/15/fiskpaket-i-ugnen|Fiskpaket i ugnen|fisk grönsaker vitfisk sej alaskapolock polock kolja||f
J|2017/09/03/fiskknyten-med-ajvar|Fiskknyten med ajvar|fisk ajvar vitfisk sej alaskapolock polock kolja||f
J|2017/08/14/fiskgryta-med-kraftor|Fiskgryta med kräftor|fisk kräftor gryta vitfisk sej alaskapolock polock kolja||f
J|2017/07/31/fiskgryta-med-lax-torsk|Fiskgryta med lax och torsk|lax torsk gryta||f
J|2017/04/04/laxsoppa-med-mjukost|Laxsoppa med mjukost|lax mjukost soppa||f
J|2016/12/30/fiskarfruns-fisksoppa|Fiskarfruns fisksoppa|fisk soppa vitfisk sej alaskapolock polock kolja||f
J|2016/10/15/fiskgryta-med-sotpotatis|Fiskgryta med sötpotatis|fisk sötpotatis gryta vitfisk sej alaskapolock polock kolja||f
J|2016/09/24/fisksoppa|Fisksoppa med röd curry|fisk röd curry soppa vitfisk sej alaskapolock polock kolja||f
J|2016/05/26/fisk-rakgratang-med-dill|Fisk- och räkgratäng med dill|fisk räkor dill vitfisk sej alaskapolock polock kolja||f
M|potatiskrotter-med-smorstekt-torsk-enkel-citronsas-stenbitsrom-och-suger-snaps|Potatiskrotter med smörstekt torsk, citronsås och stenbitsrom|torsk potatis citron vitfisk sej alaskapolock polock kolja||f
M|smorstekttorsk-med-farskpotatis-graddsas-med-brynt-smor-och-sockerartor|Smörstekt torsk med färskpotatis och citrongräddsås|torsk potatis grädde sockerärtor vitfisk sej alaskapolock polock kolja||f
M|kramig-fiskgratang-med-hummersas-och-rakor|Krämig fiskgratäng med hummersås och räkor|fisk räkor grädde vitfisk sej alaskapolock polock kolja||f
M|enkel-graddig-fisksoppa|Enkel gräddig fisksoppa|fisk grädde soppa vitfisk sej alaskapolock polock kolja||f
M|filet-o-fish-fiskburgare|Filet-o-fish – fiskburgare|fisk burgare vitfisk sej alaskapolock polock kolja||f
M|panerad-fisk-med-potatismos-och-syrlig-vinagrett|Panerad fisk med potatismos och syrlig vinägrett|fisk potatismos vitfisk sej alaskapolock polock kolja||f
M|frasigt-panerad-fisk-med-syrlig-potatisallad|Frasigt panerad fisk med syrlig potatissallad|fisk potatis vitfisk sej alaskapolock polock kolja||f
M|fisknuggets-med-citronsas-och-ris|Fisknuggets med citronsås och ris|fisk ris citron vitfisk sej alaskapolock polock kolja||f
M|sushibowl-med-tonfiskrora|Sushibowl med tonfiskröra|tonfisk ris||f
M|kramig-tonfisksallad-med-pasta|Krämig tonfisksallad med pasta|tonfisk pasta||f
M|kramig-tonfisksallad-med-risoni|Krämig tonfisksallad med risoni|tonfisk risoni||f
M|tonfiskpasta-kramig-och-enkel-tonfiskpasta|Krämig tonfiskpasta|tonfisk pasta||f
R|fish-with-white-wine-sauce|Fish with White Wine Sauce|fisk vitvin vitfisk sej alaskapolock polock kolja||f
R|fish-en-papillote-recipe|Fish en Papillote (fish in a bag)|fisk grönsaker vitfisk sej alaskapolock polock kolja||f
R|french-fish-pie-recipe|French Fish Pie|fisk potatis vitfisk sej alaskapolock polock kolja||f
R|fish-ragu-pasta|Calabrian Fish Ragu Pasta|fisk pasta tomat vitfisk sej alaskapolock polock kolja||f
R|sizzling-ginger-steamed-fish|Sizzling Ginger Steamed Fish|fisk ingefära vitfisk sej alaskapolock polock kolja||f
R|fish-koftas|Fish koftas|fisk vitfisk sej alaskapolock polock kolja||f
R|jamaican-jerk-fish|Jerk Fish|fisk vitfisk sej alaskapolock polock kolja||f
R|chilli-lime-fish|Chilli Lime Fish|fisk chili lime vitfisk sej alaskapolock polock kolja||f
R|how-to-cook-fish-with-crispy-skin|Crispy Skin Fish|fisk vitfisk sej alaskapolock polock kolja||f
R|fish-cakes|Fish Cakes|fisk potatis vitfisk sej alaskapolock polock kolja||f
R|golden-turmeric-fish-indonesian|Golden Turmeric Fish|fisk gurkmeja vitfisk sej alaskapolock polock kolja||f
R|acqua-pazza-italian-poached-fish|Acqua Pazza – Italian poached fish|fisk tomat vitfisk sej alaskapolock polock kolja||f
R|crispy-beer-battered-fish|Crispy Beer Battered Fish|fisk vitfisk sej alaskapolock polock kolja||f
R|goan-fish-curry-indian|Goan Fish Curry|fisk curry kokosmjölk vitfisk sej alaskapolock polock kolja||f`.split('\n').map(l=>{const a=l.split('|');if(a.length<6||!RLIB_SRC[a[0]])return null;return {s:RLIB_SRC[a[0]][0],u:RLIB_SRC[a[0]][1]+a[1]+(a[0]==='P'?'':'/'),t:a[2],i:a[3],m:+a[4]||0,c:a[5]};}).filter(Boolean);
