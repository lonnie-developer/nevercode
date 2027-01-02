// Everything here is made up: the items, the sellers, the prices. t = seconds until an auction ends.
const H=3600,DAY=86400,I=[
{id:'orange',n:'Mid-century slipper chair in orange velvet, walnut legs',p:186,d:45,b:11,t:DAY+21*H+140,c:'Used, very good',k:'Used',co:'orange',im:'c1',s:'hollis_furniture',q:'chair'},
{id:'teal',n:'Teal velvet slipper chair, tufted seat, 1960s style',p:240,d:0,c:'Used, excellent',k:'Used',co:'green',im:'teal',s:'northside_finds',q:'chair'},
{id:'navy',n:'Curved velvet sofa in navy, steel legs, seats four',p:890,d:120,o:1,c:'Used, very good',k:'Used',co:'blue',im:'navy',s:'second_story_mke',q:'sofa'},
{id:'dam',n:'Slipper chair reupholstered in purple and gold damask',p:155,d:38,b:6,t:5*H+1260,c:'Refinished',k:'Refinished',co:'purple',im:'dam',s:'marguerite.v',q:'chair'},
{id:'champ',n:'Taupe velvet curved sofa, made to order, two years old',p:1150,d:0,c:'Used, excellent',k:'Used',co:'taupe',im:'champ',s:'atelier_ninth',q:'sofa'},
{id:'leather',n:'Carved hardwood sofa with leather arms and velvet cushions',p:620,d:160,b:19,t:2*DAY+3*H,c:'Used, good',k:'Used',co:'brown',im:'leather',s:'oakandember',q:'sofa'},
{id:'teal2',n:'Peacock velvet accent chair, new old stock, never sat in',p:310,d:40,c:'New',k:'New',co:'green',im:'teal2',s:'warehouse_31',q:'chair'},
{id:'pink',n:'Pale pink velvet curved sofa, photographed in daylight',p:780,d:95,b:8,t:47*60+12,c:'Used, very good',k:'Used',co:'pink',im:'pink',s:'lou_and_daughters',q:'sofa'},
{id:'pouf',n:'Pleated floor cushion in burgundy silk velvet, 24 inch',p:68,d:12,c:'New',k:'New',co:'red',im:'pouf',s:'silk_row',q:'pouf'},
{id:'orange2',n:'Orange velvet lounge chair, one of a pair, second listed',p:205,d:45,o:1,c:'Used, very good',k:'Used',co:'orange',im:'orange2',s:'quill.and.co',q:'chair'},
{id:'gray',n:'Gray velvet curved sofa with tapered steel legs',p:940,d:0,c:'New',k:'New',co:'gray',im:'gray',s:'warehouse_31',q:'sofa'},
{id:'teal3',n:'Teal slipper chair, seat rewebbed in 2025, back panel ebonized',p:132,d:42,b:4,t:3*DAY+8*H,c:'Refinished',k:'Refinished',co:'green',im:'teal3',s:'hollis_furniture',q:'chair'},
{id:'black',n:'Black velvet curved sofa, smoke-free home, pickup or freight',p:560,d:140,b:13,t:9*H+300,c:'Used, good',k:'Used',co:'black',im:'black',s:'eastlake_estate',q:'sofa'},
{id:'dam2',n:'Damask slipper chair, purple and gold, small mend on the seat',p:98,d:38,c:'Used, good',k:'Used',co:'purple',im:'dam2',s:'quill.and.co',q:'chair'},
{id:'navy2',n:'Navy velvet sofa, curved, from a hotel lobby clear-out',p:670,d:150,o:1,c:'Used, good',k:'Used',co:'blue',im:'navy2',s:'eastlake_estate',q:'sofa'},
{id:'camera',n:'Folding plate camera, about 1920, bellows light-tight',p:212,d:14,b:14,t:42*60+17,im:'hero',s:'aperture_row'},
{id:'watch',n:'Gold-tone field chronograph, resin strap, serviced 2026',p:148,d:6,b:9,t:2*H+660,im:'watch',s:'second_hand_watch_co'},
{id:'chess',n:'Marble chess set with gilt queens, complete, 1970s',p:96,d:18,b:7,t:5*H+2400,im:'chess',s:'lou_and_daughters'},
{id:'toy',n:'Die-cast 1950s sedan in metallic green, flame decals',p:34,d:5,b:12,t:1*H+190,im:'toy',s:'shelf_queens'},
{id:'boom',n:'Portable CD and radio player, tested, antenna straight',p:28,d:11,b:3,t:3*H+80,im:'boom',s:'northside_finds'},
{id:'barn',n:'Copper barn light with wall mount, rewired',p:72,d:9,b:5,t:4*H+900,im:'barn',s:'oakandember'},
{id:'cup',n:'Porcelain teacup and saucer, gray floral, gilt rim',p:19,d:7,b:6,t:6*H+45,im:'cup',s:'marguerite.v'},
{id:'shades',n:'Mirrored aviators with case, lenses unscratched',p:41,d:0,b:8,t:2*H+3000,im:'shades',s:'quill.and.co'},
{id:'shoeb',n:'Knit running shoes in blue, size 10, worn twice',p:54,d:8,o:1,im:'shoeb',s:'second_lap'},
{id:'shoeg',n:'Black and coral running shoes, size 10, new in box',p:72,d:0,im:'shoeg',s:'second_lap'},
{id:'shoep',n:'Dusty pink running shoes, size 10, clean soles',p:38,d:8,b:4,t:8*H+600,im:'shoep',s:'northside_finds'},
{id:'cam2',n:'Folding plate camera, shutter clicks at every speed',p:165,d:14,o:1,im:'cam2',s:'aperture_row'},
{id:'cam3',n:'Folding camera on its original wooden tripod',p:290,d:32,b:10,t:DAY+4*H,im:'cam3',s:'oakandember'},
{id:'lamp',n:'Glass table lamp with a dark linen shade',p:58,d:16,im:'lamp',s:'atelier_ninth'},
{id:'amber',n:'Polished amber with a mosquito inside, 2 inch',p:88,d:6,b:15,t:7*H+900,im:'amber',s:'shelf_queens'},
{id:'corset',n:'Burgundy brocade corset, steel boned, size small',p:64,d:9,o:1,im:'corset',s:'marguerite.v'},
{id:'car',n:'Graphite two-seat show car, one built, runs and drives',p:48500,d:0,b:22,t:4*DAY+2*H,im:'car',s:'eastlake_estate'}];
// words a category link looks for
const TAG={camera:'cameras folding',cam2:'cameras',cam3:'cameras',watch:'watches',chess:'collectibles toys',toy:'toys collectibles',boom:'electronics',barn:'lighting',lamp:'lighting',cup:'collectibles',shades:'fashion',corset:'fashion',shoeb:'sneakers fashion',shoeg:'sneakers fashion',shoep:'sneakers fashion',amber:'collectibles',car:'motors'};for(const x of I)x.g=TAG[x.id]||'furniture';
const by=id=>I.find(x=>x.id===id),usd=n=>'$'+Math.round(n).toLocaleString('en-US'),T0=Date.now();
const SOLD={chair:[98,118,125,132,140,146,151,158,164,165,172,178,182,186,190,195,199,205,210,214,222,228,236,241,250,262,275,288,310,342,395],camera:[62,75,88,94,110,118,125,131,140,148,152,160,166,175,181,188,196,204,212,220,235,248,262,290,335,410],shoes:[24,30,34,38,40,42,45,48,49,52,55,55,58,60,63,66,70,74,78,85,92,110,128]};
