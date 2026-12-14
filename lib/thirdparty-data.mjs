// 第三方市場價格資料庫（2026-12-14 大量查證整理）
// 原則：有第三方市場價的用第三方價計入並標來源；查不到誠實標推估，不編數字。
// 掛單價普遍高於成交價，明細會註明「掛單價」。
export const THIRDPARTY_CHECKED_AT = '2026-12-14';
// 美金換算 R$：本站匯率 NT$0.30/R$、約 US$1≈105 R$（與帳齡表一致）
export const USD_TO_ROBUX = 105;

// Toy code 飾品第三方市場價（Adurite 專門市場最低掛單，2026-12-14 查核；
// GGWTB/eBay 交叉核對。Adurite 926 件 listing，本表收錄查證到的代表品項，
// 以名稱對應官方飾品；Deadly Dark Dominus 僅單一賣家掛單 US$25,726，
// 可信度低，不收錄計價。）
export const TOYCODE_PRICES_USD = {
  'lady of the federation necklace': { usd: 130, source: 'Adurite $111／GGWTB $149，中位共識' },
  'golden horns of pwnage': { usd: 111, source: 'Adurite 最低掛單（eBay $119.99）' },
  'rainbow barf face': { usd: 200, source: 'Adurite $163／eBay $214.99-264.99，中位共識' },
  'feathered felt fedora': { usd: 32, source: 'Adurite 最低掛單' },
  'pizza face': { usd: 35, source: 'Adurite 最低掛單（eBay $39.99）' },
  'white sword cane': { usd: 45, source: 'Adurite 最低掛單（Eldorado.gg $67.58）' },
  'navy queen of the night': { usd: 513, source: 'Adurite 最低掛單（Eldorado.gg $549.99 交叉驗證）' },
  'golden bowler': { usd: 661, source: 'Adurite 最低掛單' },
  'developer longsword': { usd: 881, source: 'Adurite 最低掛單' },
  'bobux cloud': { usd: 881, source: 'Adurite 最低掛單' },
  'the fire skull of evermoor': { usd: 1098, source: 'Adurite 最低掛單' },
  'redvalk': { usd: 2416, source: 'Adurite 最低掛單（Etsy $4,249 灌水不採）' },
  "death's grin": { usd: 190, source: 'eBay 掛單' },
  'biteymcface': { usd: 203, source: 'eBay 掛單' },
  'golden cursed flames': { usd: 139, source: 'GGWTB 掛單' },
  'raven hunter hood': { usd: 5.42, source: 'eBay $5.42-5.85／PlayerAuctions $5-7／Eneba $1.43，中位共識' },
  'famous at 18': { usd: 166, source: 'Adurite 最低掛單' },
  'frozen hair for cold people': { usd: 199, source: 'Adurite 最低掛單' },
  'official shrek backpack': { usd: 221, source: 'Adurite 最低掛單' },
  'jackpot r bag': { usd: 309, source: 'Adurite 最低掛單' },
  'mm2 shark seeker': { usd: 41, source: 'Adurite 最低掛單（Eldorado.gg $70，價差大取低）' },
  'swordburst solstice': { usd: 51, source: 'Adurite 最低掛單' },
  // v2.0 五大交易平台查證（2026-12-14，刊登價）
  'pretty pastel bee wings': { usd: 12, source: 'Eldorado.gg 刊登' },
  'dominus palliolum': { usd: 52.57, source: 'Eldorado.gg 刊登（Black 版 $120.16）' },
  'mm2 dartbringer': { usd: 200, source: 'Eldorado.gg toy code 刊登' },
  'strawberry prince shoulder plushies': { usd: 17.14, source: 'G2G toy code 刊登' },
  'top hat of gift cards past': { usd: 6.27, source: 'G2G $6.62／Eneba $5.92，中位共識' },
  'blurple 8-bit wings': { usd: 1.50, source: 'G2G toy code 刊登' },
  'hungry orca hat': { usd: 1.23, source: 'Eneba code 刊登（PlayerAuctions $5 為平台最低刊登門檻，不採）' },
  'evil clown mask': { usd: 7, source: 'PlayerAuctions $7.00-8.99／Eneba $4.29-5.16／eBay $13.50，中位共識' },
  'mardi gras steampunk mask': { usd: 7.99, source: 'PlayerAuctions code 刊登' },
  'flaming hot chip head': { usd: 15, source: 'PlayerAuctions DLC code 刊登' },

  // v2.1 大量補齊（2026-12-14 查核，刊登價非成交價；多來源取中位/最低可信，
  // 單一賣家異常灌水價不收錄：Deadly Dark Dominus $25,726、Confetti Leaf Crown
  // $1,699、Fire Wyrm's Helm $498.59、Chicken Sim 360VR $617.99 皆僅單一刊登）
  // Adurite toy code 專區
  'tsundere expression': { usd: 221, source: 'Adurite 最低掛單（eBay $239.99）' },
  'tsuendere expression': { usd: 221, source: 'Adurite 最低掛單（eBay $239.99）' },
  'toothy deer man antlers': { usd: 221, source: 'Adurite 最低掛單' },
  'blade of the dusekkar': { usd: 166, source: 'Adurite 最低掛單' },
  'delinquent demon': { usd: 13.4, source: 'Adurite $15／Eneba $11.72，中位共識' },
  'adurite swordpack': { usd: 359.99, source: 'Skycoach 刊登（Goranked $569.96-672.60 偏高不採）' },
  // Eldorado.gg
  'adopt me dalmatian': { usd: 167, source: 'Eldorado.gg toy code 刊登' },
  'heroic hero visor': { usd: 12.99, source: 'Eldorado.gg 刊登' },
  'virtual nomad bundle': { usd: 14.49, source: 'Eldorado.gg 刊登' },
  // eBay toy code 臉部/飾品刊登（PicClick 彙整，Buy It Now/Best Offer）
  'winning smile': { usd: 219.99, source: 'eBay 刊登' },
  'sorority star face': { usd: 199.99, source: 'eBay 刊登' },
  "persephone's e-girl glam face": { usd: 110, source: 'eBay 刊登 $110-279.99 取低' },
  'zombie rusher bundle': { usd: 158.59, source: 'eBay 刊登' },
  'purple traffic cone': { usd: 149.99, source: 'eBay 刊登' },
  'red traffic cone': { usd: 124.99, source: 'eBay 刊登 $124.99-149.99 取低' },
  'ninja mask of furious speed': { usd: 124.99, source: 'eBay 刊登' },
  'starry eyes sparkling': { usd: 76, source: 'eBay 刊登 $76-121.59 取低' },
  'princess alexis face': { usd: 99.99, source: 'eBay 刊登 $99.99-119.99 取低' },
  'the golden robloxian': { usd: 114.99, source: 'eBay 刊登' },
  'otakufaic face': { usd: 111.09, source: 'eBay 刊登 $111.09-164.59 取低' },
  'squinty assassin face': { usd: 89.99, source: 'eBay 刊登 $89.99-99.99 取低' },
  'sapphire gaze': { usd: 89.99, source: 'eBay 刊登 $89.99-129.99 取低（Rolimons 無 RAP/value）' },
  "sparkling's friendly wink": { usd: 79.99, source: 'eBay 刊登 $79.99-89.99 取低' },
  'mermaid mystique': { usd: 79.99, source: 'eBay 刊登' },
  'mod vision': { usd: 79.99, source: 'eBay 刊登' },
  'isabella face': { usd: 62, source: 'eBay 刊登' },
  "mixologist's smile": { usd: 59.95, source: 'eBay 刊登 $59.95-71.88 取低' },
  "kandi's sprinkle face": { usd: 49.99, source: 'eBay 刊登 $49.99-89.99 取低' },
  'mon cheri face': { usd: 49.99, source: 'eBay 刊登' },
  'tears of sorrow face': { usd: 49.99, source: 'eBay 刊登' },
  'super pink heart makeup face': { usd: 35, source: 'eBay 刊登 $35-49.99 取低' },
  'rogueish good looks': { usd: 46.34, source: 'eBay 刊登' },
  'halo with stars': { usd: 45.69, source: 'eBay 刊登' },
  'skeleton face': { usd: 39.99, source: 'eBay 刊登' },
  'catseye pauldrons': { usd: 34.99, source: 'eBay 刊登' },
  'dodgeball helmet': { usd: 35, source: 'eBay 刊登' },
  'surprised cat face mask': { usd: 17.50, source: 'eBay 刊登' },
  'inferno fury mask': { usd: 15, source: 'eBay 刊登' },
  'merciless ninja face': { usd: 93.54, source: 'eBay 刊登' },
  'extra domino top hat': { usd: 400, source: 'eBay 已售罄刊登（僅供參考）' },
  // Eneba DLC code 市場（禮品卡/Prime Gaming code 轉售，刊登價；部分為 UGC 轉售 key，僅官方同名品套用）
  "ravenous witch's hat": { usd: 42.06, source: 'Eneba code 刊登（2026-10 禮品卡）' },
  'neon vector wings': { usd: 14.19, source: 'Eneba $20.38／eBay $7.99，中位共識（2026-11 禮品卡）' },
  'horus wings': { usd: 21.56, source: 'Eneba code 刊登' },
  'snow covered ice wings': { usd: 32.31, source: 'Eneba code 刊登' },
  'blue steel mohawk helmet': { usd: 32.31, source: 'Eneba code 刊登' },
  'anubis headress': { usd: 32.34, source: 'Eneba code 刊登' },
  'the horse fair horse': { usd: 32.34, source: 'Eneba code 刊登' },
  'coconut pauldrons': { usd: 48.45, source: 'Eneba code 刊登' },
  'lion sallet': { usd: 32.34, source: 'Eneba code 刊登' },
  'quartz bird': { usd: 21.56, source: 'Eneba code 刊登' },
  'tech-head hat': { usd: 6.66, source: 'Eneba code 刊登 $6.47-6.86 中位' },
  'cyberpunk wolf hat': { usd: 4.75, source: 'Eneba code 刊登（2025-02 禮品卡；Eldorado $30 單一刊登偏高不採）' },
  'peanut butter and jelly hat': { usd: 86.22, source: 'Eneba code 刊登 $86.16-86.28 中位' },
  'plasma wings': { usd: 18.52, source: 'Eneba code 刊登 $18.40-18.64 中位' },
  'tiki shoulder buddy': { usd: 5.43, source: 'Eneba code 刊登' },
  // Prime Gaming promo code（Eneba/PlayerAuctions/eBay 交叉，取中位/最低可信）
  'doggy backpack': { usd: 3.97, source: 'Eneba $3.62-3.97／PlayerAuctions $5.99，中位共識' },
  'hungry orca': { usd: 1.23, source: 'Eneba code 刊登' },
  'void sheep shoulder pet': { usd: 0.63, source: 'Eneba code 刊登（PlayerAuctions $5 門檻價不採）' },
  'freaky fly face': { usd: 0.92, source: 'Eneba code 刊登（PlayerAuctions $5 門檻價不採）' },
  'knife crown': { usd: 1.37, source: 'Eneba code 刊登 $1.26-1.47 中位' },
  'futuristic mech sled': { usd: 2.74, source: 'Eneba code 刊登（PlayerAuctions $7.99-19.99 偏高）' },
  'eel wrap': { usd: 4.99, source: 'eBay code 刊登（2026-08 禮品卡 bonus，已售 4 件）' },
  'medusa snakes': { usd: 6.99, source: 'eBay code 刊登（2026-09 禮品卡 bonus，已售 9 件；Eneba 售罄）' },
  'neon vector hood': { usd: 4.66, source: 'eBay $4.99／Eneba $4.33-4.39，中位共識（2026-11 禮品卡）' },
  "fire wyrm's helm": { usd: 267.29, source: 'eBay 兩筆刊登 $234.59／$299.99 中位（2026-07 禮品卡；含 Robux 組合刊登不採）' },
  'noir periastron psi': { usd: 456.18, source: 'GGWTB 刊登（禮品卡 gear，Rolimons RAP 約 88,265-90,904）' },
};


// 已轉 Classic Limited 的禮品卡飾品（2026-08-13～10-06 四批轉換，RBXInvest
// 查證 RAP/最低轉售掛單；即時計價優先 Rolimons/RBXInvest，本表為備援，R$ 直接計）
export const TOYCODE_PRICES_ROBUX = {
  'solar system aura': { robux: 700, source: 'RBXInvest 最低轉售掛單（RAP 667，2024-03 禮品卡轉 Limited）' },
  'quadri-skull aura': { robux: 1900, source: 'RBXInvest 最低轉售掛單（RAP 1,796，2023-09 禮品卡轉 Limited）' },
  'verdant crown': { robux: 3800, source: 'RBXInvest 最低轉售掛單（RAP 3,822，2026-12-13；Rolimons value 4,500，2023-05 禮品卡轉 Limited）' },
  'molten lava wings': { robux: 2000, source: 'RBXInvest 最低轉售掛單（RAP 2,078，2024-08 禮品卡轉 Limited）' },
  'flaming pink horned helmet': { robux: 6000, source: 'RBXInvest 最低轉售掛單（RAP 5,840，2024-09 禮品卡轉 Limited）' },
  'atomic blue hairdo': { robux: 3250, source: 'RBXInvest 最低轉售掛單（RAP 3,544，2024-07 禮品卡轉 Limited）' },
  'blue inferno skull': { robux: 23000, source: 'RBXInvest 最低轉售掛單（RAP 22,225，2024-10 禮品卡轉 Limited）' },
  'extraterrestrial shades': { robux: 1899, source: 'RBXInvest 最低轉售掛單（RAP 1,698，2024-09 禮品卡轉 Limited）' },
  'striking white owl shoulder pet': { robux: 1999, source: 'RBXInvest 最低轉售掛單（RAP 1,824，2024-06 禮品卡轉 Limited）' },
  'pumpkin warrior helmet': { robux: 869, source: 'RBXInvest 最低轉售掛單（RAP 794，2021-10 禮品卡轉 Limited）' },
  'manly bee hat': { robux: 2399, source: 'RBXInvest 最低轉售掛單（RAP 2,079，2024-03/04 禮品卡轉 Limited）' },
  'ice fire ram skull helm': { robux: 24948, source: 'Rolimons RAP（value 26,000，2024-10 禮品卡轉 Limited）' },
  'dark guardian angel': { robux: 4328, source: 'Rolimons RAP 4,289-4,368 中位（2024-10 禮品卡轉 Limited）' },
  'fuzzy fox earmuffs': { robux: 629, source: 'Rolimons RAP／最低掛單（2021-11 禮品卡轉 Limited）' },
  'autumn leaf blower backpack': { robux: 6820, source: 'Rotility RTV（2022-11 禮品卡轉 Limited）' },
  'wings of shadow': { robux: 555, source: 'Rolimons 最低掛單（RAP 516，2022-10 禮品卡轉 Limited）' },
  'blade of frozen fury': { robux: 5300, source: 'Rolimons 最低掛單（RAP 5,452、value 6,000，2023-12 禮品卡轉 Limited）' },
  'blaring blue electric guitar': { robux: 13900, source: 'Rolimons 最低掛單（RAP 12,594，2024-02 禮品卡轉 Limited）' },
  'holiday alpaca sweater': { robux: 1439, source: 'Rotility RAP（2024-12 禮品卡轉 Limited）' },
  'folded robux viking helmet': { robux: 4800, source: 'Rotility RTV（2024-09 禮品卡轉 Limited）' },
  'extreme snowboarder': { robux: 1800, source: 'Rotility RTV（2021-12 禮品卡轉 Limited）' },
  'pay phone': { robux: 1500, source: 'Rotility 最低掛單（RTV 約 2,090，2022-08 禮品卡轉 Limited）' },
  'ultimate victory headband': { robux: 65142, source: 'Rolimons RAP（value 65,000，2013-09 禮品卡轉 Limited）' },
  'brilliant unicorn horn': { robux: 32000, source: 'Rolimons 近期最低掛單（RAP 28,542、value 30,000；RBXInvest 10 月 26,500，2024-06 禮品卡轉 Limited）' },
};

// 已知禮品卡/toy code/活動限定官方飾品名錄（辨識用；有第三方價者用上表計價，
// 無價者保守推估並標已查來源，絕不用官方價。禮品卡全分類約 2,457 件、
// toy code 分類約 1,425 件，長尾靠描述關鍵字＋無售價/占位價辨識兜底）
// 來源：Roblox Wiki 禮品卡時間軸 2025/2026 全年清單、Prime Gaming 清單、
// Adurite 無庫存品項頁、Amazon 數位卡固定品、活動限定範例（2026-12-14 查核）
export const KNOWN_PROMO_NAMES = [
  // 2026 禮品卡全年（62 件）
  '2026 midnight revelry top hat','2026 golden party balloons','2026 feathered masquerade mask','2026 confetti headband','2026 ticker hat',
  'spartan warhorse helmet','steampunk stallion helmet','bucking bronco battle axe','cavalry shield with twin blades','metal mustang helmet',
  '80s party animal','shoulder mounted camcorder','vintage desk phone',"rock 'n' roll rebel",'80s throwback backpack',
  'loose-leaf noob','dazzling disguise','boggle goggles',"jester's horns","jester's crown",
  'hazardtech helm bot','hazardtech spider rig','hazardtech joyshades','hazardtech laser lens','hazardtech bonnet buddy',
  "goalkeeper's hat trick",'soccer ball chain','soccer wings','soccer flames necklace','wings of the pactbreaker','fractured domino crown',
  "ice wyrm's helm","ice wyrm's wings","fire wyrm's axe","fire wyrm's wings","fire wyrm's helm",
  'eel wrap',"lost diver's helm",'oceanic bucket hat','seagull swarm cap','undersea spiral',
  'medusa snakes','icarus wings','cap of hermes','helm of ares','minotaur head',
  "ravenous witch's hat",'sparkling robux shades','strawberry prince tin badge backpack','irradiated sea monster hood','mutated bone axe','netherworld demon wings',
  'neon vector wings','neon vector hood','neon vector backpack','neon vector hat','neon vector headphones',
  'knot of a thousand christmas lights','top hat of gift cards past','peppermint pop star glasses','prancing led reindeer','snowbazooka 3000',
  // 2025 禮品卡全年（92 件）
  'gold bunny ears mask','2025 golden party balloons','golden antlers mask','vintage cat clock backpack','beast games cap','beast games briefcase','beast games wings','beast games mask','beast games jersey',
  'cyber fang wolf hood','post-apocalyptic mohawk','venomous snake head','red year of the snake hat','fume guard kabuto','golden samurai kabuto','cyber wolf kabuto','demon kabuto','steampunk kabuto',
  'mini orange dragon shoulder pet','fancy top hat and monocle','groovy umbrella hat','royal blue kingly skull','neon pulse shades','south china tiger tail','saola horns','pygmy three-toed sloth back buddy','california condor','bornean orangutan shoulder buddy',
  'mini terra globe','cyber neko headgear','tragically hilarious mask duo','peacekeeper pack','fully flared turkey tail','glow goggles','day at the zoo hat','camo bunny ears ski mask','world view hat','brooding tuff bunny mask',
  'melonhead helm','manic strawberry head','sunburst shield and saber set','tropical blast fruit helmet','calico corn head','hoot mcfruit','aspara-bash war hammer','durian shoulder pads','flavor-blasted fruit knight','durian morning star',
  'hi-res equalizer shades','looping melody staff','jurassic world rebirth aquilops buddy','jurassic world rebirth red backpack','jurassic world rebirth pink backpack','jurassic world rebirth flare backpack','jurassic world rebirth khaki backpack',
  'luminhorn unicorn buddy','fungal foreseer wizard hat','hikakin hello pose','draconian dragonscale hat','three-eyed raven farseer','spear of the burning veil','binding love potion','vgpvceng tempest cauldron',
  'radical riff guitar','party ear fringe','hikakin shoulder rider','cranial headphones','high key top hat','decibel shades',
  'eternal stellar shield','eternal stellar sword','shooting star crossbow','spiked galactic shield','cosmic wonder scythe',
  'aazaks the alien adventurer','sammy the sightseeing sasquatch','cryptid containment pack','iron maw hunting trap','loch ness monster',
  "ol' fashioned gingerbread guitar",'majestic gingerbread crown','amazon fox in transit','festive gingerbread mohawk','jolly gingerbread hood',
  "crown of winter's glory","wings of winter's radiance","sam's club roto bird head",'spongebob pirate pal','mr. krabs pirate pal','pirate gary backpack',"cranky ol' flying dutchman",'flying dutchman beard',
  // Prime Gaming promo（15 件）
  'cyberpunk wolf hat','futuristic mech sled','hovering ufo','mardi gras steampunk mask','virtual nomad bundle','void sheep shoulder pet','doggy backpack','raven hunter hood','knife crown','hungry orca','freaky fly face','clutch missile launcher','evil clown mask','delinquent demon','flaming hot chip head',
  // Adurite 有品項頁但無庫存/無價的 toy code 翅膀等
  'glittering wings',"mermia's wings","posey's wings",'radiant wings','purple butterfly fashion wings','nightshade wings','valkyrie wings','golden cicada wings','queen of hearts wings','icicle wings',
  // Amazon 數位禮品卡固定品
  'pasta dish hat','pasta tongs hat','pasta strainer hat','pasta pot backpack',
  // 已轉 Limited 的禮品卡品（上表 R$ 備援）＋新轉換待查價
  'solar system aura','quadri-skull aura','verdant crown','molten lava wings','flaming pink horned helmet','atomic blue hairdo','blue inferno skull','extraterrestrial shades','striking white owl shoulder pet','pumpkin warrior helmet','manly bee hat','brilliant unicorn horn','dark guardian angel','ice fire ram skull','ice fire ram skull helm',
  // 活動限定範例（無第三方價，推估標示）
  'award-winning smile','imagination core',"metaverse explorer's backpack",'jparty plushie',"bloxy builder's helmet",
  'fuzzy fox earmuffs','autumn leaf blower backpack','wings of shadow','blade of frozen fury','blaring blue electric guitar','holiday alpaca sweater','folded robux viking helmet','extreme snowboarder','pay phone','noir periastron psi','ultimate victory headband',
  'adurite headphones','knights of the splintered sky winged headdress','green envy bandit',
  'blue raspberry slurpee','candy cane katana',"captain mcgee's throwin' axe",'celestial staff','celestial sword','cerulean vengeance','crystal sword','knights of the splintered sky sword and shield','phantom falchion','sand tempest scimitar',"santa's big bag o' toys",'skeleton bone staff','skull gladius','sword of the behemoth','terratronic health core','terratronic power sword','terratronic ray gun','the axe of undoing','wand of the evil eye',
  'golden 2024 fedora','neon party pirate queen','2024 balloon bunch','2024 twinkling top hat','2024 disco ball','epic golden keytar axe','baby noob year 2024','rainbow spongebob','jellyfish surfing patrick','clarineting squidward','official fiona backpack','official donkey backpack','official gingy backpack','molten lava sword','jackpot robux bag','shimmering flamberge sword','extra domino top hat',
  // 免費 promo code 品（現行可領，估價接近 0，見下方覆寫）
  'spider cola','kinetic staff','speedy shades','build it backpack','hustle hat','cardio cans','crystalline companion','ring of flames','artist backpack','head slime','tomes of the magus','ghastly aura',
];
const KNOWN_PROMO_SET = new Set(KNOWN_PROMO_NAMES);
export function isKnownPromo(name) {
  return !!name && KNOWN_PROMO_SET.has(String(name).trim().toLowerCase());
}
// 推估覆寫（R$）：免費可領 promo 品不計價；Lost Diver's Helm 為帽子類推估 150
export const PROMO_ESTIMATE_OVERRIDES = {
  "lost diver's helm": 150,
  'spider cola': 0,'kinetic staff': 0,'speedy shades': 0,'build it backpack': 0,'hustle hat': 0,'cardio cans': 0,'crystalline companion': 0,'ring of flames': 0,'artist backpack': 0,'head slime': 0,'tomes of the magus': 0,'ghastly aura': 0,
};
// 無第三方價品項已查來源（2026-12-14 大量查詢；刊登價市場皆未見可用單品價）
export const PROMO_CHECKED_SOURCES = 'Eldorado.gg／G2G／PlayerAuctions／U7BUY／ZeusX／Adurite／GGWTB／eBay／Rolimons／RBXInvest／Eneba';

// Game Pass 第三方價格：代送/禮物市場（買新通行證送到帳號）多來源查證。
// Blox Fruits 六件有多來源美金價，取中位數；來源：RB Blox、Stashly、
// PetMart、Itemku（2026-12-14 查核，掛單價）。
export const GAMEPASS_THIRDPARTY = {
  'Blox Fruits': {
    'fruit notifier': { usd: 18.90, sources: 'RB Blox $24.03／Stashly $25.82／PetMart $18.90／Itemku $16.97／G2G $12.00，中位數' },
    'dark blade': { usd: 8.40, sources: 'Eldorado.gg 中位 $8.25（131 筆）／G2G $5.99／PlayerAuctions $17.64／RB Blox $10.68／Stashly $11.48／PetMart $8.40／Itemku $7.54，中位數' },
    '2x money': { usd: 3.22, sources: 'Eldorado.gg 中位 $3.29（105 筆）／G2G $2.28／RB Blox $4.01／Stashly $4.30／PetMart $3.15／Itemku $2.83，中位數' },
    '2x mastery': { usd: 3.15, sources: 'G2G $2.28／RB Blox $4.01／Stashly $4.30／PetMart $3.15／Itemku $2.83，中位數' },
    'fast boats': { usd: 2.45, sources: 'G2G $1.77／RB Blox $3.12／Stashly $3.49／PetMart $2.45／Itemku $2.20，中位數' },
    '2x boss drops': { usd: 2.45, sources: 'G2G $1.77／RB Blox $3.12／Stashly $3.49／PetMart $2.45／Itemku $2.20，中位數' },
    '2x drop chance': { usd: 2.45, sources: 'RB Blox $3.12／Stashly $3.49／PetMart $2.45／Itemku $2.20，中位數' },
    '2x boss drop chance': { usd: 2.45, sources: 'RB Blox $3.12／Stashly $3.49／PetMart $2.45／Itemku $2.20，中位數' },
    '+1 fruit storage': { usd: 2.80, sources: 'PetMart $2.60-2.80／BloxTop $2.98／RB Blox $3.56，中位數' },
  },
  'RIVALS': {
    'starter': { usd: 0.44, sources: 'RB Blox 掛單' },
    'rpg': { usd: 1.10, sources: 'RB Blox 掛單' },
    'medkit': { usd: 2.22, sources: 'RB Blox 掛單' },
    'exogun': { usd: 4.29, sources: 'G2G $2.80／RB Blox $5.78，中位數' },
    'classic': { usd: 10.23, sources: 'RB Blox 掛單' },
    'energy': { usd: 8.54, sources: 'Eldorado.gg 中位 $8.54（67 筆）／PlayerAuctions $8.06／RB Blox $11.56，中位數' },
    'standard weapons': { usd: 6.65, sources: 'G2G $4.40／RB Blox $8.89，中位數' },
    'heavy duty': { usd: 12.60, sources: 'G2G $8.30／RB Blox $16.90，中位數' },
  },
  'Blade Ball': {
    'vip': { usd: 1.97, sources: 'RB Blox $2.14／Silv Market $1.80，中位數' },
    'double coins': { usd: 1.75, sources: 'RB Blox $2.14／Silv Market $1.35，中位數' },
    'instant spin': { usd: 1.04, sources: 'RB Blox $1.07／Silv Market $1.00，中位數' },
    'trading sign': { usd: 1.00, sources: 'RB Blox 掛單' },
  },
};
// 通用第三方代送行情：約 US$7-9 / 1,000 R$（Carousell S$7/1k、PetMart
// $7/1k、RB Blox $8.9/1k、Itemku $6.3/1k、Eldorado Robux $4.10/1k 為
// Robux 本身非通行證）。取共識中位 US$7.5/1,000 R$ 作為第三方取代成本，
// 再以帳號轉售折扣計入（通行證綁帳號、不能單獨轉售）。
export const GP_GIFT_USD_PER_1000 = 7.5;
export const GP_ACCOUNT_RESALE_RATE = 0.45; // 帳號轉售實現率（第三方研究：代送取代成本為上限、全球帳號刊登殘值含盜號污染為下限，取乾淨帳號中間值，推估標示）

// v2.0 五大第三方交易平台查證（2026-12-14，皆刊登價非成交價）
// 取得方式：Eldorado.gg 前端公開 JSON（未文件化，低頻快照建庫，不即時打）；
// G2G 分類頁伺服器渲染刊登（robots 允許 /categories，低頻快照）；
// PlayerAuctions 搜尋索引快照（網站 Cloudflare 403、官方 API 需賣家 key）；
// U7BUY 分類 JSON-LD 區間＋部落格價格表＋賣家頁快照（Cloudflare 403）；
// ZeusX 刊登頁 JSON-LD 快照（Cloudflare 擋直接抓取、robots 禁 /api/）。
// 過濾：中位數/IQR 截尾、去重、排除 $0.05 量販與隨機老帳、抽獎型、占位價。
export const MARKETPLACE_SOURCES = [
  { site: 'Eldorado.gg', method: '前端公開 JSON 低頻快照', scale: 'Blox 帳號 4,474 筆／Adopt Me 4,229／MM2 2,696／RIVALS 1,496／toy code 1,424／Robux 210 筆刊登樣本', checkedAt: THIRDPARTY_CHECKED_AT },
  { site: 'PlayerAuctions', method: '搜尋索引快照（即時需賣家 API key）', scale: 'MM2 分類 885 筆＋具名刊登約 30 筆', checkedAt: THIRDPARTY_CHECKED_AT },
  { site: 'G2G', method: '分類頁刊登快照', scale: 'Roblox 道具 95,251 筆／帳號 16,537／禮品卡 225 筆刊登', checkedAt: THIRDPARTY_CHECKED_AT },
  { site: 'U7BUY', method: '分類價格區間＋部落格價格表＋賣家快照', scale: '12 個分類區間＋約 15 筆個別刊登/價格表', checkedAt: THIRDPARTY_CHECKED_AT },
  { site: 'ZeusX', method: '刊登頁 JSON-LD 快照', scale: '帳號 20 筆＋Robux/禮品卡 8 筆具名刊登', checkedAt: THIRDPARTY_CHECKED_AT },
];
// Robux 行情（US$/1,000 R$，刊登價）：Eldorado 中位 5.45（210 筆，4.20-7.05）、
// G2G 禮品卡約 8.45-9.00、ZeusX 代儲約 6.97、U7BUY 宣稱 1,000 R$ 通常低於 $9、
// PlayerAuctions 舊刊登包稅約 9。官方網頁價 9.99 為上限。
export const ROBUX_MARKET_USD_PER_1000 = { eldoradoMedian: 5.45, g2gGiftCard: '8.45-9.00', zeusxTopUp: 6.97, official: 9.99, checkedAt: THIRDPARTY_CHECKED_AT };
// 帳號市場樣本（刊登價，賣家自述未驗證）：G2G 2010/2011 空帳 $11.20、2010 搜尋中位 $9.45；
// Eldorado 2012 老帳樣本中位 $12、2013 中位 $20（含疊滿帳，偏高）；ZeusX 2011 含資產 $67、
// 2009 含資產 $58；Headless 帳號 Eldorado 中位約 $450、Korblox 約 $169（樣本中位）。
export const ACCOUNT_MARKET_SAMPLES = 'G2G 2010/2011 空帳 US$11.20・Eldorado 2012 老帳中位 US$12・ZeusX 2009/2011 含資產帳 US$58-67（2026-12-14 刊登價）';

export function toycodePrice(name) {
  if (!name) return null;
  const key = String(name).trim().toLowerCase();
  const hit = TOYCODE_PRICES_USD[key];
  if (hit) return { marketPrice: Math.round(hit.usd * USD_TO_ROBUX), usd: hit.usd, source: `第三方市場價（${hit.source}，US$${hit.usd}×${USD_TO_ROBUX} R$，${THIRDPARTY_CHECKED_AT} 查核，掛單價）` };
  const rb = TOYCODE_PRICES_ROBUX[key];
  if (rb) return { marketPrice: rb.robux, usd: null, source: `第三方市場價（${rb.source}，${THIRDPARTY_CHECKED_AT} 查核，掛單價）` };
  // 已知禮品卡/toy code/活動品但查無第三方單品價：回保守推估並誠實標示，
  // 絕不用官方價（Lost Diver's Helm 即此類：Eneba 已售罄無價、Rolimons 無市場價）
  if (KNOWN_PROMO_SET.has(key)) {
    const est = PROMO_ESTIMATE_OVERRIDES[key] ?? 100;
    return { marketPrice: est, usd: null, estimate: true, source: est > 0
      ? `無第三方市場價・保守推估 ${est} R$（${THIRDPARTY_CHECKED_AT} 已查 ${PROMO_CHECKED_SOURCES} 未見可用單品刊登；禮品卡／toy code／活動限定，不用官方價）`
      : `免費 promo code 品・不計價（${THIRDPARTY_CHECKED_AT} 查核，現行可免費領取）` };
  }
  return null;
}
export function gamepassThirdParty(game, name, officialPrice) {
  const g = GAMEPASS_THIRDPARTY[game];
  const hit = g && name ? g[String(name).trim().toLowerCase()] : null;
  if (hit) {
    return { usd: hit.usd, robuxEq: Math.round(hit.usd * USD_TO_ROBUX), source: `第三方市場價（${hit.sources}，${THIRDPARTY_CHECKED_AT} 查核，掛單價）`, exact: true };
  }
  if (Number.isFinite(Number(officialPrice)) && Number(officialPrice) > 0) {
    const usd = Number(officialPrice) / 1000 * GP_GIFT_USD_PER_1000;
    return { usd, robuxEq: Math.round(usd * USD_TO_ROBUX), source: `第三方代送行情推估（US$${GP_GIFT_USD_PER_1000}/1,000 R$ 共識，Carousell／PetMart／RB Blox／Itemku，${THIRDPARTY_CHECKED_AT} 查核）`, exact: false };
  }
  return null;
}

// 老帳號（帳齡）價值表（R$，依建立年份）：與前端 public/app.js 的 AGE_TABLE
// 數值完全一致（前端為估價計價來源，本表供 /api/admin-records?action=market
// 的 ageSeries 曲線使用，兩處修改須同步）。校準來源：第三方帳號市場刊登樣本
// （見 ACCOUNT_MARKET_SAMPLES，2026-12-14 查核，刊登價非成交價）。
export const AGE_VALUE_TABLE = {
  2006: 1500, 2007: 1400, 2008: 1300, 2009: 1200, 2010: 1100,
  2011: 950, 2012: 850, 2013: 750, 2014: 650, 2015: 550,
  2016: 470, 2017: 400, 2018: 330, 2019: 270, 2020: 210,
  2021: 160, 2022: 110, 2023: 70, 2024: 40, 2025: 15, 2026: 0,
};
