/* Dust & Jade — original deterministic game rules. No network dependencies. */
(function(root){
'use strict';
const bi=(zh,en)=>({zh,en});
const CFG={days:7,start:200,rent:10,license:300,capacity:6,checks:6,upgrades:{needle:50,lamp:60,shelf:70},bases:[40,70,110,160],buyer:.9,preference:.25,market:.15,clearance:.65};
const openings={standard:{cash:CFG.start},appraiser:{cash:152,upgrade:'needle',code:'a'},stockkeeper:{cash:144,upgrade:'shelf',code:'s'}};
const categories=[bi('法器','Relics'),bi('丹药','Elixirs'),bi('残卷','Scrolls')];
const goods=[
 ['归潮玉佩','Tidebound Pendant',0,'一缕水光沿玉脉流转。','A ribbon of water-light flows through the jade.'],
 ['听雨铜铃','Raincall Bell',0,'轻晃时，回声比铃声更长。','Its echo outlasts the chime.'],
 ['藏锋古剑','Veiled Edge',0,'剑锋藏于锈色之下。','A keen edge sleeps beneath the rust.'],
 ['观星罗盘','Star Compass',0,'针尖追逐着看不见的星。','Its needle follows an unseen star.'],
 ['回春丹','Springwake Pill',1,'药香中带着初雨的清气。','Its fragrance carries the freshness of first rain.'],
 ['凝露珠','Dewdrop Pearl',1,'透亮的药珠似含一滴晨露。','A bead of morning dew seems sealed inside.'],
 ['赤阳灵芝','Sunfire Lingzhi',1,'伞盖上有细密的年轮。','Fine growth rings mark its crimson cap.'],
 ['月华瓷瓶','Moondew Flask',1,'瓷瓶内封存着一抹月色。','A trace of moonlight rests inside the flask.'],
 ['青山剑诀','Mountain Sword Verse',2,'半页残字，仍有金石之音。','Even its torn verses ring like steel.'],
 ['百草残谱','Herbal Fragment',2,'页角留着前人采药的笔记。','A herbalist left notes in its margins.'],
 ['流云阵图','Cloudweave Diagram',2,'断续线条仿佛仍在缓缓移动。','Its broken lines seem to drift.'],
 ['无名古契','Nameless Covenant',2,'旧纸中隐约显出一枚朱印。','A cinnabar seal glimmers in the old paper.'],
 ['鸣夏玉蝉','Summer Cicada',0,'薄翼无声，背脊却留着一线沁色。','Its silent wings frame a vein of aged jade.',[1,2],.22,.34],
 ['衔烟铜燕','Bronze Swallow',0,'燕腹藏灰，翅尖已有几处旧痕。','Ash lies within; wear marks the wingtips.',[1,3],.18,.63],
 ['朱狐傩面','Fox Festival Mask',0,'朱漆的光泽漂亮，鼻梁一带却像补过色。','Its red lacquer shines, but the bridge looks repainted.',[0,2],.38,.38],
 ['角纹骰盅','Antler Dice Cup',0,'盅底的磨圈，比骰上的刻点更值得细看。','The wear ring beneath deserves a closer look than the dice.',[0,1],.18,.48],
 ['琥珀蜂膏','Amber Bee Balm',1,'药膏流得慢，瓶底有细小的沉积。','The balm flows slowly over a fine sediment.',[0,2],.34,.28],
 ['照雪莲','Snowlight Lotus',1,'花萼透出寒色，断茎还覆着一层浅霜。','Cold light gleams on the calyx; frost coats the broken stem.',[1,3],.25,.38],
 ['双蛇解厄丸','Twin Serpent Pearl',1,'双蛇座扣住一枚绛珠，珠色艳得有些过头。','Twin serpents hold a vermilion pearl of suspicious brilliance.',[1,3],.40,.32],
 ['龙骨散','Dragonbone Powder',1,'药囊中有细粉，也有几粒没磨透的碎骨。','Fine powder mingles with a few unground fragments.',[0,1],.18,.44],
 ['青简路引','Bamboo Pass',2,'一束简牍按旧式穿绳，角落的刻号却新。','Old-style cords bind the slips; the edge marks look new.',[0,1],.29,.47,'wood'],
 ['栖霞行图','Silk Road Chart',2,'绢上红线绕过渡口，几折处有褐色潮斑。','A red route bypasses the ford; brown damp spots mark its folds.',[1,2],.17,.61],
 ['铁角经板','Ironbound Scripture',2,'铁角牢固，木胎里有一条斜斜的旧缝。','Its iron corners hold; an old diagonal seam crosses the wood.',[1,3],.19,.66,'wood'],
 ['玄漆秘录','Black Lacquer Codex',2,'封绳压得很深，漆面映不出灯影。','The cord has bitten deep; the lacquer reflects no lantern.',[2,3],.36,.29]
].map(([zh,en,cat,copyZh,copyEn,band,risk,wear,material],id)=>({id,name:bi(zh,en),cat,desc:bi(copyZh,copyEn),band,risk,wear,material}));
const people=[
 [bi('云游散修 · 沈砚','Shen Yan · Wanderer'),bi('江湖路远，宝物也该换个主人。','A long road ahead. Perhaps this treasure needs a new keeper.')],
 [bi('灵药师 · 苏苓','Su Ling · Herbalist'),bi('识药与识人，都不能只看表面。','Neither herbs nor people should be judged by appearances.')],
 [bi('旧书客 · 陆知微','Lu Zhiwei · Scholar'),bi('残卷未必残缺，缺的或许是知音。','A fragment may lack only the right reader.')],
 [bi('铸器师 · 赤衡','Chi Heng · Smith'),bi('看得懂伤痕，才知道器物的来历。','Read its scars and you will know its history.')],
 [bi('坊市行商 · 花九','Hua Jiu · Merchant'),bi('生意嘛，眼力与胆量缺一不可。','A good trade takes a sharp eye and a little nerve.')],
 [bi('采山人 · 阿岚','A Lan · Forager'),bi('山里拾来的，您替我掌掌眼。','Found it in the hills. Would you take a look?')]
].map((x,id)=>({id,name:x[0],line:x[1]}));
const texts={
 title:bi('照尘阁','Dust & Jade'),subtitle:bi('拭去尘封，照见真章','Brush away the dust. Find what lies beneath.'),
 start:bi('开门迎客','Open the shop'),resume:bi('继续经营','Continue'),newRun:bi('另开一局','New run'),restart:bi('重新开张','Start again'),
 day:bi('第 {n} 日','Day {n}'),guest:bi('第 {n}/4 位客人','Guest {n}/4'),cash:bi('灵石','Spirit stones'),checks:bi('心神','Focus'),license:bi('牌照目标','License goal'),
 seller:bi('携宝来售','A seller arrives'),buyer:bi('寻宝来客','A buyer arrives'),claim:bi('客人说辞','Their story'),asking:bi('要价','Asking'),offer:bi('出价','Offer'),
 buy:bi('收下此宝','Buy treasure'),sell:bi('成交出售','Sell treasure'),decline:bi('婉拒送客','Pass this guest'),next:bi('迎下一客','Next guest'),
 haggleBuy:bi('试压一成','Ask 10% less'),haggleSell:bi('试加一成','Ask 10% more'),haggled:bi('已还价一次','One counteroffer used'),
 inspect:bi('识纹','Read marks'),dust:bi('拭尘','Brush dust'),spirit:bi('探灵','Sense aura'),appraise:bi('验宝 · 免费','Verify · free'),
 inventory:bi('百宝匣','Inventory'),guide:bi('鉴宝册','Field guide'),market:bi('坊市风声','Market whispers'),ledger:bi('今日账册','Daily ledger'),settings:bi('设置','Settings'),
 owned:bi('已收入百宝匣','Added to your inventory'),cost:bi('购入价','Paid'),value:bi('真值','True value'),unknown:bi('尚未验明','Unverified'),
 selected:bi('当前选中','Selected'),empty:bi('匣中暂无宝物','Your chest is empty'),select:bi('选此宝','Choose'),close:bi('收起','Close'),
 noCash:bi('灵石不足，仍可婉拒或选择其他宝物。','Not enough stones. Pass or select another treasure.'),full:bi('百宝匣已满。今晚可清仓，或升级百宝架。','Inventory full. Clear stock tonight or upgrade your shelf.'),
 noChecks:bi('心神已用尽。已发现线索可重看，也可直接交易或婉拒。','No focus left. Revisit clues, trade, or pass.'),locked:bi('购入灵犀针后解锁探灵。','Unlock aura sensing with the Spirit Needle.'),
 bargainYes:bi('客人点头，应下了你的价格。','They nod and accept your price.'),bargainNo:bi('客人摇头，仍坚持原价。','They decline and stand by the original price.'),
 paid:bi('已付 {n} 灵石','Paid {n} stones'),earned:bi('收得 {n} 灵石','Received {n} stones'),profit:bi('本单盈亏','Trade profit'),
 true:bi('真品','Genuine'),fake:bi('仿品','Imitation'),hidden:bi('藏珍','Hidden treasure'),worn:bi('旧损','Worn'),fine:bi('完好','Sound'),
 priceHint:bi('册载原型价值 {n} 灵石；真伪、成色与藏珍另计。','Catalog baseline: {n} stones; authenticity, wear and hidden features change value.'),
 wipe:bi('在宝物上轻轻拂拭','Brush across the treasure'),wipeButton:bi('点按拭净 · 同样可用','Tap to reveal · accessible alternative'),reveal:bi('尘尽，真章初现','The dust settles. A clue emerges.'),
 noItem:bi('先从百宝匣选择一件宝物。','Choose a treasure from your inventory.'),notWanted:bi('这位客人不收这一类宝物，请换一件或婉拒。','This buyer does not accept this category. Choose another or pass.'),
 wanted:bi('偏爱：{cat}；也收其他合用宝物。','Prefers {cat}; also considers other useful treasures.'),
 night:bi('灯下盘账','Accounts by lamplight'),nightCopy:bi('客散灯未熄，先算今日得失。','The guests have gone. Time to count the day’s fortunes.'),
 income:bi('售出收入','Sales'),purchases:bi('收购支出','Purchases'),rent:bi('经营费用','Operating fee'),best:bi('最佳一单','Best trade'),
 upgrade:bi('修整店铺','Improve the shop'),needle:bi('灵犀针','Spirit Needle'),lamp:bi('聚神灯','Focus Lantern'),shelf:bi('百宝架','Treasure Shelf'),
 needleDesc:bi('解锁探灵，每件消耗 1 点心神','Unlock aura sensing; 1 focus per item'),lampDesc:bi('次日起，每日心神 6 → 9','Daily focus 6 → 9, from tomorrow'),shelfDesc:bi('库存容量 6 → 10','Inventory capacity 6 → 10'),
 acquired:bi('已购置','Owned'),clearance:bi('夜市清仓','Night-market clearance'),clearanceCopy:bi('按真值的 65% 回收，可为明日腾出资金。','Recover 65% of true value to free up funds.'),clear:bi('清仓 {n} 灵石','Clear for {n}'),
 sleep:bi('熄灯 · 迎接明日','Rest · next day'),finish:bi('缴纳牌照费 · 300 灵石','Pay 300 stones · receive license'),
 finalNight:bi('七日已尽。清仓后，向坊市缴纳 300 灵石牌照费。','Seven days have passed. Clear stock, then pay the 300-stone license fee.'),
 success:bi('照尘见玉 · 开业有成','Dust to Jade · a thriving shop'),great:bi('慧眼识珍 · 坊市名家','A discerning eye · master of the market'),failure:bi('暂收招牌 · 来日再开','Shutters down · another day awaits'),
 failLicense:bi('灵石尚不足以购得牌照。带着这次学到的眼力，再来一局。','You could not afford the license. Bring what you learned into a new run.'),failRent:bi('今夜经营费未能付清，当铺暂时歇业。','Tonight’s operating fee could not be paid. The shop must close.'),
 successCopy:bi('牌照落印，照尘阁正式开张。你从旧物中看见了价值。','The seal is set. Dust & Jade is open for business. You found value in forgotten things.'),
 net:bi('净收益','Net gain'),accuracy:bi('鉴宝判断正确率','Appraisal accuracy'),biggest:bi('最大捡漏','Best bargain'),daysDone:bi('经营天数','Days traded'),
 predict:bi('你的判断','Your verdict'),judgeReal:bi('判为真品','Genuine'),judgeFake:bi('判为仿品','Imitation'),judged:bi('已记入判断，验宝后核对','Verdict recorded; verify after purchase'),
 today:bi('今日','Today'),tomorrow:bi('明日预告','Tomorrow'),up:bi('走俏 +15%','In demand +15%'),down:bi('冷清 −15%','Quiet −15%'),neutral:bi('平稳','Steady'),
 autosave:bi('每次操作自动记账','Every action is saved'),saveError:bi('浏览器无法保存。本局仍可继续，请保持页面打开。','Storage unavailable. Keep this page open to continue.'),corrupt:bi('发现无法读取的旧账。可开启新局，其他网站数据不会受影响。','The saved ledger cannot be read. Start a new run; other site data is unaffected.'),
 mute:bi('静音','Mute'),motion:bi('减少动态','Reduce motion'),skip:bi('直接显示拭尘结果','Show dust clues immediately'),
 intro:bi('七日坊市，一双慧眼。收旧物，识真假，为自己的当铺赚下一纸牌照。','Seven market days. One discerning eye. Buy old treasures, spot imitations, and earn your shop’s license.'),
 how:bi('识纹找出处，拭尘辨材质；低价收珍宝，按需卖识货人。','Read marks. Reveal materials. Buy wisely. Find the right buyer.'),
 costLegend:bi('初始 200 · 新局日租 10–16 · 牌照 300','Start 200 · new runs: rent 10–16 · license 300'),confirmNew:bi('另开一局会替换当前经营进度，确定吗？','Start a new run and replace the current progress?'),
 guideText:bi('真品：阵纹闭合、刻痕深入材质，灵气随纹路流动。\n仿品：阵纹有断口、印记浮在表面，灵气停滞或只在表层。\n拭尘能看见磨损与藏珍：磨损令价值 ×0.75，暗藏金线令真品价值 ×1.6。仿品仅值原型 ×0.25。\n每日心神有限：检查先花 1 点，已发现的线索随时免费重看。先判断真伪，再考虑成色。','Genuine: closed circuits, engravings cut into the material, aura follows the markings.\nImitation: broken circuits, surface-printed marks, aura is stagnant or superficial.\nBrushing reveals wear and hidden features: worn ×0.75; hidden gold veins on genuine items ×1.6. Imitations are worth baseline ×0.25.\nFocus is limited. First use costs 1; discovered clues are free to revisit. Judge authenticity before condition.'),
 marksReal:bi('刻痕深入胎体，阵纹首尾闭合。','The engraving cuts deep. The circuit closes on itself.'),marksFake:bi('落款浮于表面，阵纹末端有一处断口。','The seal sits on the surface. The circuit has a broken end.'),
 auraReal:bi('灵气沿阵纹缓缓流动，内外同源。','Aura flows along the markings, from the same source within and without.'),auraFake:bi('灵光停在表面，内里并无呼应。','Light clings to the surface, with no response from within.'),
 dustReal:bi('尘下材质温润，细纹自然延续。','Beneath the dust, the material glows softly; its grain is continuous.'),dustFake:bi('尘下露出涂层边缘，纹理在接缝处中断。','A coating edge emerges; the grain breaks at the seam.'),dustHidden:bi('暗处浮现一道天然金线：此物藏珍。','A natural gold vein appears: a hidden treasure.'),dustWorn:bi('边缘有旧损，价值应扣去四分之一。','Wear on the edge reduces its value by one quarter.'),
 sellClaim:bi('这是旧洞府里带出的真宝，只是蒙了尘。','A true treasure from an old cave. Only a little dusty.'),sellHonest:bi('品相您自己看，价钱还可以商量。','Judge the condition yourself. We can discuss the price.'),
 noTrades:bi('尚无成交','No trades yet'),preferences:bi('客人偏好','Buyer preference'),remaining:bi('牌照缴费后余款','Cash after license'),verdictResult:bi('判断核对','Verdict check'),correct:bi('判断正确','Correct'),incorrect:bi('判断有误','Incorrect'),startHint:bi('无需赶时间 · 随时可查册','No timer · consult the guide anytime')
};
function rng(seed){let a=seed>>>0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function capacity(s){return s.upgrades.shelf?10:CFG.capacity;}
function maxChecks(s){return s.upgrades.lamp?9:CFG.checks;}
function operatingFee(s){return CFG.rent+(s.feePlan===1?Math.floor((s.day-1)/2)*2:0);}
function market(day,cat,seed){
 if(!Number.isInteger(seed)||day===1)return ((day+cat)%3)-1;
 const variation=Math.floor(rng(seed^Math.imul(day,0x85ebca6b))()*6);
 const direction=variation<3?1:2;
 return (variation%3+cat*direction)%3-1;
}
function trueValue(i){return Math.round(CFG.bases[i.base]* (i.fake?.25:1)*(i.worn?.75:1)*(!i.fake&&i.hidden?1.6:1));}
function lotCost(item){return item.cost+(item.restoration||0);}
function guaranteeRefund(amount){return Math.ceil(amount*.45);}
function restorationFee(item,s){
 if(!item?.verified||!item.worn||item.fake||item.restoration)return 0;
 const special=s?.counterDeals&&marketEvent(s)?.id==='repairMeet';
 return Math.max(special?5:7,Math.round(CFG.bases[item.base]*.16*(special?.7:1)));
}
const fixedCases=[1,2,4];
const sources=['sourceRegular','sourceSalvage','sourceCertified'];
function tradeSource(s,day=s.day+1){
 return s.sourcePlan?.day===day?s.sourcePlan.id:sources[0];
}
function setTradeSource(s,id){
 if(!s.marketWeek||s.phase!=='night'||s.day>=CFG.days||!sources.includes(id))return false;
 if(id===sources[0])delete s.sourcePlan;
 else s.sourcePlan={day:s.day+1,id};
 return true;
}
const marketEvents=[
 {id:'harborLots',rate:15},
 {id:'collectorFair',rate:16},
 {id:'repairMeet',rate:25},
 {id:'merchantConvoy',rate:12}
];
const specialEvents=[...marketEvents,{id:'sealAudit',rate:20},{id:'urgentMarket',rate:17}];
function shuffled(list,random){
 const result=[...list];
 for(let end=result.length-1;end>0;end--){
  const chosen=Math.floor(random()*(end+1));
  [result[end],result[chosen]]=[result[chosen],result[end]];
 }
 return result;
}
function assessmentVisit(s,day){
 if(!s.marketWeek||day<3)return false;
 const dates=shuffled([3,4,5,6,7],rng(s.seed^0x3b661106));
 return dates.indexOf(day)<1+(s.seed&1);
}
const buyerProfiles=[
 {id:'buyerFine',rate:12,budget:30},
 {id:'buyerAntique',rate:15,budget:40},
 {id:'buyerBulk',rate:0,budget:70},
 {id:'buyerRegular',rate:0,budget:0}
];
function buyerProfile(guest){
 if(!guest||guest.audit)return null;
 if(guest.convoy)return buyerProfiles[2];
 return buyerProfiles.find(profile=>profile.id===guest.profile)??null;
}
function bundleCustomer(guest){
 return !!(guest?.counterDeals&&!guest.audit&&(guest.convoy||guest.profile==='buyerBulk'));
}
function marketTalk(s,day=s.day){
 const event=s.history.find(entry=>entry?.day===day)?.counterRumor;
 const id=Math.abs(event)-1;
 return Number.isInteger(id)&&goods[id]?{id,favorable:event>0}:null;
}
function profileBonus(item,guest,base){
 const profile=buyerProfile(guest);
 if(!item||!guest)return 0;
 if(guest.referred&&item.verified&&!item.fake)return Math.round(base*.12);
 if(guest.wary)return -Math.round(base*.08);
 if(guest.counterDeals){
  if(bundleCustomer(guest)&&guest.itemsSold)return Math.max(2,Math.round(base*.12));
  if(profile?.id==='buyerFine'&&(!item.verified||item.fake||item.worn))return -Math.round(base*.10);
  if(profile?.id==='buyerAntique'&&item.restoration)return -Math.round(base*.12);
 }
 if(!item.verified||item.fake||!profile?.rate)return 0;
 const eligible=profile.id==='buyerFine'?!item.worn:!!item.scar;
 return eligible?Math.round(base*profile.rate/100):0;
}
function saleRestriction(s,item){
 const guest=visitor(s);
 if(!accepts(s,item))return '';
 if(s.pawn?.uid===item.uid)return 'pawnedStock';
 if(item.held)return 'heldStock';
 if(guest.wary)return !item.verified?'waryUnverified':item.fake?'waryRefused':'';
 if(guest.audit)return !item.verified?'auditUnverified':item.fake?'auditRefused':'';
 return '';
}
function budgetHint(guest){
 if(!guest||guest.kind!=='buyer')return '';
 const disclosed=!guest.counterDeals||guest.questioned||!guest.profile||guest.profile==='buyerBulk'||guest.convoy;
 if(disclosed)return '';
 return guest.budget<100?'budgetTight':guest.budget<230?'budgetMeasured':'budgetDeep';
}
function marketEvent(s,day=s.day){
 if(!s.marketWeek||day<2||day>6)return null;
 const dates=shuffled([2,3,4,5,6],rng(s.seed^0x8d12f73)).slice(0,marketEvents.length).sort();
 const index=dates.indexOf(day);
 if(index===-1)return null;
 const event=shuffled(s.counterDeals?specialEvents:marketEvents,rng(s.seed^0x6f4ba1cf))[index];
 return {...event,category:Math.floor(rng(s.seed^Math.imul(day,0x1248df))()*categories.length)};
}
function rotatingLot(s,day,index){
 const priorSlot=(day-1)*2+index-fixedCases.filter(date=>date<=day).length;
 // The new opening uses the next free slot so the rest of the week keeps its seeded order.
 const slot=priorSlot<0?CFG.days*2-fixedCases.length:priorSlot;
 const newLot=(slot&1)===(s.seed&1);
 const candidates=goods.filter(g=>newLot?g.id>=12:g.id<12&&![0,2,3].includes(g.id));
 return shuffled(candidates,rng(s.seed^(newLot?0x4cb46125:0x39bc2e17)))[Math.floor(slot/2)].id;
}
function lotFamily(id){return id===12?0:id;}
function shopLotOrder(seed,recentOpenings,openingId){
 const catalog=shuffled(goods,rng(seed^0x2ad5b903));
 const recent=new Set(recentOpenings.slice(0,3).map(lotFamily));
 const order=[],used=new Set();
 for(let slot=0;slot<CFG.days*2;slot++){
  const remaining=catalog.filter(spec=>!used.has(lotFamily(spec.id)));
  const previous=goods[order.at(-1)];
  const choice=(slot===0?goods[openingId]:null)??remaining.find(spec=>previous?spec.cat!==previous.cat:!recent.has(lotFamily(spec.id)))??remaining[0];
  used.add(lotFamily(choice.id));
  order.push(choice.id);
 }
 return order;
}
function makeItem(s,day,index){
 const variableMarket=Number.isInteger(s.marketSeed);
 const r=rng(s.seed+day*1009+index*7919);
 const oldId=Math.floor(r()*12);
 const opening=day===1&&index===0;
 const fixed=index===0&&fixedCases.includes(day)&&!(opening&&s.counterDeals);
 const rotating=s.marketWeek&&!fixed;
 const planned=s.lotOrder?.[(day-1)*2+index];
 const id=planned??(rotating&&!(opening&&oldId===0)?rotatingLot(s,day,index):oldId);
 const spec=goods[id];
 const event=rotating?marketEvent(s,day):null;
 const source=rotating&&index===1?tradeSource(s,day):sources[0];
 const certified=source==='sourceCertified';
 const salvage=source==='sourceSalvage';
 const harbor=!certified&&event?.id==='harborLots';
 const rank=r();
 const rolledBase=rotating&&spec.band?spec.band[0]+Math.floor(rank*(spec.band[1]-spec.band[0]+1)):Math.floor(rank*4);
 const base=opening&&rotating?Math.min(rolledBase,2):rolledBase;
 const counterfeit=spec.risk??.27;
 const wear=spec.wear??.4;
 const fake=r()<(certified?0:salvage?Math.max(.43,counterfeit+.13):harbor?Math.max(.36,counterfeit+.10):counterfeit);
 const worn=r()<(salvage?Math.max(.57,wear):harbor?Math.max(.50,wear):wear);
 const hidden=rotating?r()<.3&&!fake:!fake&&r()<.3;
 const copied=rotating?r()<.55&&fake:fake&&r()<.55;
 const scar=rotating?r()<.6&&!fake&&worn:!fake&&worn&&r()<.6;
 let item={uid:`${day}-${index}`,id,base,fake,worn,hidden,copied,scar,clues:[],verdict:null,verified:false,judgementCounted:false};
 if(opening&&fixed)Object.assign(item,{id:0,base:0,fake:false,worn:false,hidden:true,copied:false,scar:false,caseStory:'casePendant'});
 if(day===2&&index===0)Object.assign(item,{id:planned??2,base:3,fake:true,worn:false,hidden:false,copied:true,scar:false,caseStory:planned===undefined||planned===2?'caseBlade':'caseCopied'});
 if(variableMarket&&day===4&&index===0)Object.assign(item,{id:planned??3,base:2,fake:false,worn:true,hidden:false,copied:false,scar:true,caseStory:planned===undefined||planned===3?'caseCompass':'caseMended'});
 const priceRoll=r();
 const imitationThreshold=rotating?.58:.42;
 const plausibleImitation=variableMarket&&(day>=3||opening&&rotating)&&item.fake&&priceRoll<imitationThreshold;
 const plausibleAsk=rotating?.46+priceRoll*.63:.52+priceRoll*.72;
 const askingRatio=plausibleImitation?plausibleAsk:.95+priceRoll*.35;
 const price=item.fake?CFG.bases[item.base]*askingRatio:trueValue(item)*(.45+priceRoll*.35);
 const urgent=!!(s.counterDeals&&!certified&&event?.id==='urgentMarket'&&index===1);
 const sourceRate=certified?1.22:salvage?.80:1;
 const stallDiscount=urgent||harbor&&(!salvage||s.counterDeals);
 const adjustment=sourceRate*(stallDiscount?1-event.rate/100:1);
 item.ask=Math.round(price*adjustment);
 if(urgent)item.urgent=true;
 if(source!==sources[0])item.source=source;
 if(opening&&fixed)item.ask=38;
 const flexibility=r();item.floor=Math.round(item.ask*(flexibility<.2?.78:flexibility<.7?.88:.96));return item;
}
function visitor(s){if(s.phase!=='trade')return null;return s.visitors[s.step];}
function featuredLot(s,day){
 const stock=s.display.map(uid=>s.inventory.find(item=>item.uid===uid)).filter(Boolean);
 return stock.length?stock[(day-1)%stock.length]:null;
}
function baselineOffer(s,item,day,preference){
 const category=goods[item.id].cat;
 const rate=CFG.buyer+(category===preference?CFG.preference:0)+market(day,category,s.marketSeed)*CFG.market;
 return Math.round(trueValue(item)*rate);
}
const commissions=[
 {id:'commissionGenuine',rate:18},
 {id:'commissionRepair',rate:28},
 {id:'commissionGold',rate:32}
];
function scheduledCommission(s,day){
 if(day<3||day>CFG.days||day%2===0||!Number.isInteger(s.marketSeed))return null;
 return commissions[(s.seed%3+(day-3)/2)%commissions.length];
}
function commissionForecast(s){
 return s.phase==='end'?null:scheduledCommission(s,s.day+1);
}
function commissionView(s){
 if(s.phase==='night')return commissionForecast(s);
 const id=visitor(s)?.commission;
 return id?commissions.find(order=>order.id===id)??null:null;
}
function orderBonus(item,preference,order,base){
 if(!order||!item?.verified||item.fake||goods[item.id].cat!==preference)return 0;
 if((order.id==='commissionRepair'&&!item.scar)||(order.id==='commissionGold'&&!item.hidden))return 0;
 return Math.round(base*order.rate/100);
}
function commissionBonus(s,item){
 const buyer=visitor(s);
 if(!accepts(s,item))return 0;
 if(buyer.quote?.uid===item.uid)return buyer.quote.commission||0;
 const order=commissionView(s);
 return order?orderBonus(item,buyer.pref,order,baselineOffer(s,item,s.day,buyer.pref)):0;
}
function previewDisplay(s){
 if(s.phase!=='night'||s.day>=CFG.days)return null;
 const item=featuredLot(s,s.day+1);
 if(!item)return null;
 const category=goods[item.id].cat;
 const order=scheduledCommission(s,s.day+1);
 const base=item.verified?baselineOffer(s,item,s.day+1,category):null;
 const extra=orderBonus(item,category,order,base);
 const premium=base===null?0:eventBonus(item,marketEvent(s,s.day+1),base);
 const buyer=plannedGuests(s,s.day+1)[3];
 const patron=base===null?0:profileBonus(item,buyer,base);
 const refused=buyer.audit&&item.verified&&item.fake;
 return {item,category,offer:base===null||refused?null:base+extra+premium+patron,extra,budget:buyer.budget,purse:budgetHint(buyer),
  ...(refused?{refused}:{}),
  ...(premium?{premium}:{}),...(patron?{patron}:{})};
}
function reviewCases(s){
 if(s.phase!=='night')return [];
 return s.visitors.filter(guest=>guest.kind==='seller'&&
  (guest.item.clues.length||guest.item.verdict||Number.isFinite(guest.item.cost))).map(({item})=>{
  const stock=s.inventory.find(lot=>lot.uid===item.uid);
  const outcome=stock?'retained':Number.isFinite(item.cost)?'resold':item.assessed?'assessed':'passed';
  const known=!stock||stock.verified;
  return {
   id:item.id,
   decision:outcome,
   cost:item.cost??null,
   value:known?trueValue(item):null,
   verdict:item.verdict,
   correct:known&&item.verdict?(item.verdict==='fake')===item.fake:null,
   fake:known?item.fake:null
  };
 });
}
function plannedGuests(s,day){
 const r=rng(s.seed+day*65537);
 const person=()=>Math.floor(r()*people.length);
 const tolerance=()=>5+Math.floor(r()*16);
 const seller=index=>({kind:'seller',person:person(),item:makeItem(s,day,index),haggled:false,tolerance:tolerance()});
 const guests=[
  seller(0),
  {kind:'buyer',person:person(),pref:0,all:false,haggled:false,budget:500,tolerance:10+Math.floor(r()*11)},
  seller(1),
  {kind:'buyer',person:person(),pref:Math.floor(r()*3),all:r()<.2,haggled:false,budget:180+Math.floor(r()*221),tolerance:tolerance()}
 ];
 if(s.counterDeals){
  for(const guest of guests)guest.counterDeals=true;
  const talk=marketTalk(s,day-1);
  if(talk)guests[1][talk.favorable?'referred':'wary']=true;
  for(const guest of guests.filter(guest=>guest.kind==='seller')){
   const draw=rng(s.seed^Math.imul(day,0x9e3779b1)^Math.imul(guest.person+1,0x85ebca6b)^Number(guest.item.uid.at(-1)))();
   guest.stance=guest.item.urgent||guest.item.caseStory==='casePendant'?'sellerUrgent':
    ['caseBlade','caseCopied'].includes(guest.item.caseStory)?'sellerBoast':
    ['caseCompass','caseMended'].includes(guest.item.caseStory)?'sellerCareful':
    sellerStyles[Math.floor(draw*sellerStyles.length)];
  }
  if(day<3)guests.at(-1).profile=day===2?'buyerFine':'buyerRegular';
 }
 if(s.marketWeek&&day>=3){
  const offset=(day-3)%buyerProfiles.length;
  const profile=shuffled(buyerProfiles,rng(s.seed^Math.floor((day-3)/buyerProfiles.length)^0x34e74ad3))[offset];
  const final=guests.at(-1);
  final.profile=profile.id;
  final.budget+=profile.budget;
  if(profile.id==='buyerBulk')final.all=true;
 }
 if(assessmentVisit(s,day)){
  guests[2].assessmentFee=8+guests[2].item.base*3;
 }
 const event=marketEvent(s,day);
 if(event?.id==='repairMeet'||event?.id==='merchantConvoy'){
  const buyer=guests.at(-1);
  buyer.all=true;
  buyer.budget+=event.id==='merchantConvoy'?80:45;
  if(event.id==='merchantConvoy'){
   buyer.pref=event.category;
   if(s.counterDeals)buyer.convoy=true;
  }
 }
 if(event?.id==='sealAudit'){
  const buyer=guests.at(-1);
  buyer.audit=true;
  buyer.all=true;
  buyer.pref=event.category;
  buyer.budget+=45;
 }
 return guests;
}
function finishBuyerSchedule(s,day,buyer){
 const featured=featuredLot(s,day);
 if(featured){
  buyer.pref=goods[featured.id].cat;
  if(!s.counterDeals||!(buyer.convoy||buyer.audit||buyer.profile==='buyerBulk'))buyer.all=false;
  buyer.attracted=true;
 }
 const order=scheduledCommission(s,day);
 if(order)buyer.commission=order.id;
 return buyer;
}
function buyerForecast(s){
 if(!s.marketWeek||s.day>=CFG.days||s.phase==='end')return null;
 const day=s.day+1;
 const guest=finishBuyerSchedule(s,day,plannedGuests(s,day).at(-1));
 return {category:guest.pref,budget:guest.budget,purse:budgetHint(guest),all:guest.all,attracted:!!guest.attracted,profile:buyerProfile(guest),audit:!!guest.audit,convoy:!!guest.convoy};
}
function commissionStock(s){
 const order=commissionForecast(s);
 const forecast=order&&buyerForecast(s);
 if(!forecast)return [];
 const category=forecast.category,day=s.day+1;
 const candidates=[];
 for(const item of s.inventory){
  if(item.uid===s.consignment||item.uid===s.pawn?.uid||goods[item.id].cat!==category)continue;
  if(!item.verified){
   if(observedQuality(item).authenticity!=='fake')candidates.push({item,bonus:null});
   continue;
  }
  const bonus=orderBonus(item,category,order,baselineOffer(s,item,day,category));
  if(bonus)candidates.push({item,bonus});
 }
 return candidates;
}
function generateDay(s){
 s.visitors=plannedGuests(s,s.day);
 s.visitors[1].pref=goods[s.visitors[0].item.id].cat;
 finishBuyerSchedule(s,s.day,s.visitors[3]);
 if(s.marketWeek&&s.day>=3&&rng(s.seed^Math.imul(s.day,0x6a5d39))()<.5){
  [s.visitors[1],s.visitors[2]]=[s.visitors[2],s.visitors[1]];
 }
 s.step=0;s.phase='trade';s.checks=maxChecks(s);s.daily={income:0,purchases:0,best:0};s.selected=s.inventory[0]?.uid??null;s.receipt=null;}
function replayCode(s){
 const code=openings[s.opening]?.code;
 return s.lotOrder?'z1-'+s.seed.toString(36)+'-'+s.lotOrder[0].toString(36)+(code?'-'+code:''):'';
}
function replaySeed(code){
 const match=/^z1-([0-9a-z]{1,7})-([0-9a-z])(?:-([as]))?$/i.exec(code.trim());
 if(!match)return null;
 const seed=parseInt(match[1],36),openingId=parseInt(match[2],36);
 const opening=Object.keys(openings).find(key=>openings[key].code&&openings[key].code===match[3]?.toLowerCase());
 return seed<=0xffffffff&&goods[openingId]?{seed,openingId,...(opening?{opening}:{})}:null;
}
function create(seed,{marketWeek=true,counterDeals=false,recentOpenings=[],openingId,opening='standard'}={}){
 const s={version:2,...(marketWeek?{marketWeek:true}:{}),...(marketWeek&&counterDeals?{counterDeals:true}:{}),feePlan:1,reputation:0,display:[],seed:seed>>>0,marketSeed:seed>>>0,day:1,phase:'trade',step:0,cash:CFG.start,inventory:[],selected:null,upgrades:{needle:false,lamp:false,shelf:false},checks:6,visitors:[],receipt:null,totals:{income:0,purchases:0,fees:0,upgrades:0,best:0,judged:0,correct:0},history:[]};
 if(s.counterDeals){
  s.lotOrder=shopLotOrder(s.seed,recentOpenings,openingId);
  const start=Object.hasOwn(openings,opening)?openings[opening]:openings.standard;
  if(start.upgrade){s.opening=opening;s.cash=start.cash;s.upgrades[start.upgrade]=true;}
 }
 generateDay(s);
 return s;
}
function currentItem(s){let v=visitor(s);return v?.kind==='seller'?v.item:s.inventory.find(i=>i.uid===s.selected)??null;}
function accepts(s,i){let v=visitor(s);return !!(v?.kind==='buyer'&&!v.left&&i&&(v.all||goods[i.id].cat===v.pref));}
function eventBonus(item,event,base){
 if(!event||!item||event.id==='harborLots'||event.id==='urgentMarket')return 0;
 if(event.id==='repairMeet')return item.verified&&!item.fake&&item.restoration?Math.round(base*event.rate/100):0;
 if(goods[item.id].cat!==event.category)return 0;
 if(['collectorFair','sealAudit'].includes(event.id)&&(!item.verified||item.fake))return 0;
 return Math.round(base*event.rate/100);
}
function marketPremium(s,item){
 const buyer=visitor(s);
 if(!accepts(s,item))return 0;
 if(buyer.quote?.uid===item.uid)return buyer.quote.premium||0;
 return eventBonus(item,marketEvent(s),baselineOffer(s,item,s.day,buyer.pref));
}
function patronPremium(s,item){
 const buyer=visitor(s);
 if(!accepts(s,item))return 0;
 if(buyer.quote?.uid===item.uid)return buyer.quote.patron||0;
 return profileBonus(item,buyer,baselineOffer(s,item,s.day,buyer.pref));
}
function offer(s,i){
 const v=visitor(s);
 if(!accepts(s,i))return 0;
 if(v.quote?.uid===i.uid)return v.quote.amount;
 const base=baselineOffer(s,i,s.day,v.pref);
 return base+orderBonus(i,v.pref,commissionView(s),base)+eventBonus(i,marketEvent(s),base)+profileBonus(i,v,base);
}
function inspectStatus(s,tool){
 const guest=visitor(s),i=currentItem(s);
 if(!guest||guest.left||s.receipt||!i||!['marks','dust','aura'].includes(tool))return {ok:false,key:'noItem'};
 if(i.clues.includes(tool))return {ok:true,revisit:true};
 if(tool==='aura'&&!s.upgrades.needle)return {ok:false,key:'locked'};
 if(s.checks<1)return {ok:false,key:'noChecks'};
 return {ok:true};
}
function inspect(s,tool){
 const status=inspectStatus(s,tool);
 if(status.ok&&!status.revisit){s.checks--;currentItem(s).clues.push(tool);}
 return status;
}
function judge(s,fake){
 const guest=visitor(s),i=currentItem(s);
 if(!guest||guest.left||!i||s.receipt||i.verified||!['real','fake'].includes(fake))return false;
 i.verdict=fake;
 return true;
}
function verify(s,i){if(!i||!s.inventory.includes(i))return false;i.verified=true;if(!i.judgementCounted&&i.verdict){i.judgementCounted=true;s.totals.judged++;if((i.verdict==='fake')===i.fake)s.totals.correct++;}return true;}
function assessmentStatus(s){
 const guest=visitor(s);
 if(guest?.kind!=='seller'||!guest.assessmentFee||guest.left||guest.exposed||s.receipt)return {ok:false,key:'noItem'};
 const item=guest.item;
 const ready=item.clues.includes('aura')||item.clues.includes('marks')&&item.clues.includes('dust');
 if(!ready)return {ok:false,key:'assessmentClues'};
 if(!['real','fake'].includes(item.verdict))return {ok:false,key:'assessmentVerdict'};
 return {ok:true,fee:guest.assessmentFee};
}
function assess(s){
 const status=assessmentStatus(s);
 if(!status.ok)return status;
 const guest=visitor(s);
 const item=guest.item;
 const correct=(item.verdict==='fake')===item.fake;
 const amount=correct?status.fee:0;
 item.assessed=true;
 item.judgementCounted=true;
 guest.badAdvice=!correct;
 guest.traded=correct;
 s.totals.judged++;
 if(correct){
  s.totals.correct++;
  s.totals.appraisalIncome=(s.totals.appraisalIncome||0)+amount;
  s.cash+=amount;
  s.daily.income+=amount;
  s.totals.income+=amount;
 }
 s.reputation=Math.max(0,Math.min(100,s.reputation+(correct?1:-1)));
 s.receipt={kind:'assessment',uid:item.uid,amount,correct};
 return {ok:true,receipt:s.receipt};
}
function proposal(s,percent){
 const v=visitor(s),i=currentItem(s);
 return v.kind==='seller'?Math.round(i.ask*(1-percent/100)):Math.round(offer(s,i)*(1+percent/100));
}
function guestTrust(s,guest){
 return s.contacts?.[guest.person]??0;
}
function sellerFloor(s,guest,item,includeWear=true){
 const adjustment=Math.round(item.ask*guestTrust(s,guest)*.025);
 const documentedWear=includeWear&&s.marketWeek&&item.clues.includes('dust')&&item.worn
  ?Math.round(item.ask*.05):0;
 return Math.max(0,Math.min(item.ask,item.floor-adjustment-documentedWear));
}
function bargainingRoom(s,guest,item){
 if(guest.kind==='seller')return item.ask>0?Math.round((1-sellerFloor(s,guest,item)/item.ask)*100):0;
 return Math.max(0,guest.tolerance+Math.floor(s.reputation/10)+guestTrust(s,guest)*2);
}
const sellerStyles=['sellerUrgent','sellerBoast','sellerCareful','sellerBroker'];
function askGuest(s){
 const guest=visitor(s);
 if(!s.counterDeals||!guest||guest.questioned||guest.left||s.receipt)return false;
 guest.questioned=true;
 return true;
}
function quoteTerms(s,withPledge=false){
 const guest=visitor(s),item=currentItem(s);
 if(!s.counterDeals||!guest||!item||s.receipt||guest.left)return null;
 const buying=guest.kind==='seller';
 const deal=guest.deal;
 const current=buying?item.ask:offer(s,item);
 if(!buying&&(!accepts(s,item)||saleRestriction(s,item)))return null;
 if(guest.haggled||deal&&deal.uid!==item.uid)return null;
 const reference=deal?.anchor??current;
 const rounds=2-(deal?.rounds||0);
 if(!buying&&current>guest.budget){
  if(budgetHint(guest)||guest.budget<1)return null;
  const max=guest.budget;
  return {current,reference,min:Math.max(1,Math.ceil(max*.68)),max,buying,discount:true,rounds};
 }
 const margin=Math.max(1,Math.round(reference*.32));
 const keys=evidence(item).map(clue=>clue.key);
 const proof=buying?keys.includes('dustWorn'):item.verified&&!item.fake;
 const pledge=!buying&&!proof&&!guest.audit;
 const signedCeiling=pledge&&withPledge?Math.round(CFG.bases[item.base]*.75):0;
 const ceiling=Math.max(reference+margin,signedCeiling);
 const min=buying?Math.max(1,reference-margin):current+1;
 // Buyers who have not shown their purse can be tested above their actual budget.
 const max=buying?current-1:budgetHint(guest)?ceiling:Math.min(ceiling,guest.budget);
 if(min>max)return null;
 return {current,reference,min,max,buying,proof,pledge,rounds};
}
function lockQuote(s,guest,item,amount,pledged){
 if(guest.kind==='seller'){item.ask=amount;return;}
 const commission=commissionBonus(s,item),premium=marketPremium(s,item),patron=patronPremium(s,item);
 guest.quote={uid:item.uid,amount,...(commission?{commission}:{}),...(premium?{premium}:{}),...(patron?{patron}:{}),...(pledged?{pledged:true}:{})};
}
function submitQuote(s,amount,withProof=false,withPledge=false){
 const terms=quoteTerms(s,withPledge);
 if(!terms||!Number.isInteger(amount)||amount<terms.min||amount>terms.max)return {ok:false,key:'quoteInvalid'};
 const guest=visitor(s),item=currentItem(s);
 const {reference,current,buying}=terms;
 if(buying&&amount>s.cash)return {ok:false,key:'noCash'};
 const style=guest.stance;
 const proof=terms.proof&&withProof;
 const pledged=terms.pledge&&withPledge;
 const rounds=3-terms.rounds;
 guest.deal={uid:item.uid,anchor:reference,rounds};
 if(terms.discount){
  lockQuote(s,guest,item,amount);
  guest.quote.discount=current-amount;
  guest.haggled=true;
  guest.negotiation='discounted';
  return {ok:true,accepted:true,counter:null,left:false,key:'discounted',rounds:0};
 }
 if(pledged&&item.fake&&buyerProfile(guest)?.rate){
  guest.left=true;guest.haggled=true;guest.negotiation='pledgeCaught';
  s.reputation=Math.max(0,s.reputation-6);
  return {ok:true,accepted:false,counter:null,left:true,key:'pledgeCaught',rounds:0};
 }
 let limit;
 if(buying){
  const temperament=style==='sellerUrgent'?-.06:style==='sellerBoast'?.025:style==='sellerCareful'?.04:0;
  limit=sellerFloor(s,guest,item,false)+Math.round(reference*(temperament-(proof?.08:0)));
  limit=Math.max(1,Math.min(current,limit));
 }else{
  const mood=guest.profile==='buyerFine'&&!proof?-.04:guest.profile==='buyerAntique'&&item.scar?.03:0;
  const headroom=bargainingRoom(s,guest,item)/100+mood+(proof?.05:pledged?.08:0);
  const signedValue=pledged?Math.round(CFG.bases[item.base]*(.50+guest.tolerance/100)):0;
  limit=Math.min(guest.budget,Math.max(current,signedValue,Math.round(reference*(1+headroom))));
 }
 const gap=buying?limit-amount:amount-limit;
 const accepted=gap<=0;
 const walkRange=Math.max(3,Math.round(reference*(style==='sellerCareful'?.075:style==='sellerUrgent'?.17:.115)));
 const broke=!buying&&amount>guest.budget;
 guest.left=!accepted&&gap>=walkRange&&(!broke||rounds>=2);
 const counter=accepted||guest.left?null:Math.round((current+limit)/2);
 const hasCounter=counter!==null&&(buying?counter<current:counter>current);
 if(accepted||hasCounter)lockQuote(s,guest,item,accepted?amount:counter,accepted&&pledged);
 guest.haggled=accepted||guest.left||rounds>=2;
 if(guest.left)s.reputation=Math.max(0,s.reputation-3);
 guest.negotiation=accepted?'accepted':guest.left?'walked':broke?'budgetReply':hasCounter?'countered':'declined';
 if(accepted&&proof)guest.citedProof=true;
 return {ok:true,accepted,counter:hasCounter?counter:null,left:guest.left,key:guest.negotiation,rounds:2-rounds};
}
function haggle(s,percent=10){
 const guest=visitor(s),item=currentItem(s);
 if(!guest||s.receipt||guest.haggled||guest.left||!item||![5,10,20].includes(percent))return {ok:false};
 if(s.counterDeals)return submitQuote(s,proposal(s,percent));
 const purchasing=guest.kind==='seller';
 if(!purchasing&&!accepts(s,item))return {ok:false,key:'notWanted'};
 const original=purchasing?item.ask:offer(s,item);
 const floor=purchasing?sellerFloor(s,guest,item):0;
 const limit=bargainingRoom(s,guest,item);
 const requested=proposal(s,percent);
 const accepted=purchasing?requested>=floor:percent<=limit&&requested<=guest.budget;
 guest.haggled=true;
 guest.left=!accepted&&percent-limit>=8;
 const finalPrice=purchasing?floor:Math.min(guest.budget,Math.round(original*(1+limit/100)));
 const hasCounter=!accepted&&!guest.left&&(purchasing?finalPrice<original:finalPrice>original);
 if(accepted||hasCounter){
  lockQuote(s,guest,item,accepted?requested:finalPrice);
 }else{
  s.reputation=Math.max(0,s.reputation-(guest.left?3:1));
 }
 guest.negotiation=accepted?'accepted':hasCounter?'countered':guest.left?'walked':'declined';
 return {ok:true,accepted,counter:hasCounter?finalPrice:null,left:guest.left};
}
function canExpose(s){
 const v=visitor(s),i=currentItem(s);
 return !!(v?.kind==='seller'&&!v.left&&!s.receipt&&!v.exposed&&!v.challengeRejected&&i&&observedQuality(i).authenticity==='fake');
}
function expose(s){let v=visitor(s),i=currentItem(s);if(!canExpose(s))return {ok:false};v.exposed=true;v.haggled=true;v.negotiation='exposed';i.ask=Math.round(trueValue(i)*.8);i.floor=i.ask;s.reputation=Math.min(100,s.reputation+1);return {ok:true};}
function challengeReasons(s){
 const guest=visitor(s);
 if(!s.counterDeals||guest?.kind!=='seller'||guest.left||guest.exposed||guest.challengeRejected||guest.assessmentFee||s.receipt)return [];
 const clues=guest.item.clues;
 const reasons=[];
 if(clues.includes('dust')){
  reasons.push('coating');
  if(clues.includes('marks'))reasons.push('seal');
 }
 if(clues.includes('aura'))reasons.push('aura');
 return reasons;
}
function challenge(s,reason){
 if(!challengeReasons(s).includes(reason))return {ok:false};
 const guest=visitor(s);
 const keys=new Set(evidence(guest.item).map(clue=>clue.key));
 const supported=reason==='coating'?keys.has('dustFake'):
  reason==='seal'?keys.has('marksBroken')&&keys.has('dustReal'):keys.has('auraFake');
 if(supported&&expose(s).ok){
  s.daily.counterRumor=guest.item.id+1;
  return {ok:true,accepted:true};
 }
 guest.challengeRejected=true;
 s.daily.counterRumor=-(guest.item.id+1);
 guest.negotiation='challengeRejected';
 s.reputation=Math.max(0,s.reputation-3);
 return {ok:true,accepted:false};
}
function evidence(i){let result=[];if(i.clues.includes('marks'))result.push({tool:'inspect',key:(!i.fake&&!i.scar||i.fake&&i.copied)?'marksClosed':'marksBroken'});if(i.clues.includes('dust')){result.push({tool:'dust',key:i.fake&&i.copied?'dustFake':i.scar?'dustRepaired':'dustReal'});result.push({tool:'dust',key:i.worn?'dustWorn':'dustSound'});if(i.hidden&&!i.fake)result.push({tool:'dust',key:'dustHidden'});}if(i.clues.includes('aura'))result.push({tool:'spirit',key:i.fake?'auraFake':'auraReal'});return result;}
function observedQuality(item,clues=new Set(evidence(item).map(clue=>clue.key))){
 if(item.verified)return {authenticity:item.fake?'fake':'true',condition:item.worn?'worn':'sound'};
 const material=clues.has('dustReal');
 const fake=clues.has('dustFake')||clues.has('auraFake')||material&&clues.has('marksBroken');
 const real=clues.has('dustRepaired')||clues.has('dustHidden')||clues.has('auraReal')||material&&clues.has('marksClosed');
 return {authenticity:fake?'fake':real?'true':null,condition:clues.has('dustWorn')?'worn':clues.has('dustSound')?'sound':null};
}
function estimate(item){
 if(item.verified){const value=trueValue(item);return {min:value,max:value};}
 const clues=new Set(evidence(item).map(clue=>clue.key));
 const {authenticity,condition}=observedQuality(item,clues);
 const minVein=clues.has('dustHidden')?1.6:1;
 const maxVein=authenticity==='fake'||condition&&!clues.has('dustHidden')?1:1.6;
 const base=CFG.bases[item.base];
 return {
  min:Math.round(base*(authenticity==='true'?1:.25)*(condition==='sound'?1:.75)*minVein),
  max:Math.round(base*(authenticity==='fake'?.25:1)*(condition==='worn'?.75:1)*maxVein)
 };
}
function tradeInOptions(s){
 const guest=visitor(s);
 if(!s.counterDeals||guest?.kind!=='seller'||guest.stance!=='sellerBroker'||guest.left||s.receipt)return [];
 const {ask,id}=guest.item;
 const category=goods[id].cat;
 return s.inventory.flatMap(item=>{
  if(!item.verified||item.fake||item.held||s.consignment===item.uid||s.pawn?.uid===item.uid||s.display.includes(item.uid)||goods[item.id].cat!==category)return [];
  const credit=Math.round(trueValue(item)*.72);
  return credit>0&&credit<ask?[{item,credit,pay:ask-credit}]:[];
 });
}
function trade(s,tradeInUid){
 const guest=visitor(s),item=currentItem(s);
 if(!guest||s.receipt||guest.left||!item)return {ok:false,key:'noItem'};
 const exchange=tradeInUid?tradeInOptions(s).find(option=>option.item.uid===tradeInUid):null;
 if(tradeInUid&&!exchange)return {ok:false,key:'tradeInUnavailable'};
 if(guest.kind==='seller'){
  const paid=exchange?.pay??item.ask;
  if(s.cash<paid)return {ok:false,key:'noCash'};
  if(!exchange&&s.inventory.length>=capacity(s))return {ok:false,key:'full'};
  if(exchange){
   s.inventory=s.inventory.filter(lot=>lot.uid!==exchange.item.uid);
   s.daily.tradeIn=(s.daily.tradeIn||0)+exchange.credit;
  }
  item.cost=item.ask;
  s.cash-=paid;
  s.daily.purchases+=item.cost;
  s.totals.purchases+=item.cost;
  s.inventory.push(item);
  s.selected=item.uid;
  s.receipt={kind:'buy',uid:item.uid,amount:paid};
  if(exchange)s.receipt.tradeIn={id:exchange.item.id,credit:exchange.credit};
 }else{
  if(!accepts(s,item))return {ok:false,key:'notWanted'};
  const restriction=saleRestriction(s,item);
  if(restriction)return {ok:false,key:restriction};
  const amount=offer(s,item),profit=amount-lotCost(item),commission=commissionBonus(s,item);
  if(amount>guest.budget)return {ok:false,key:'budgetLow'};
  const premium=marketPremium(s,item);
  const patron=patronPremium(s,item);
  s.cash+=amount;
  s.daily.income+=amount;
  s.totals.income+=amount;
  s.daily.best=Math.max(s.daily.best,profit);
  s.totals.best=Math.max(s.totals.best,profit);
  if(s.counterDeals&&item.verified&&item.hidden&&!item.fake&&profit>(s.daily.treasureProfit??0)){
   s.daily.treasureId=item.id;
   s.daily.treasureProfit=profit;
  }
  s.inventory=s.inventory.filter(lot=>lot.uid!==item.uid);
  s.selected=s.inventory[0]?.uid??null;
  s.receipt={kind:'sell',uid:item.uid,amount,profit,item:{...item}};
  if(commission)s.receipt.commission=commission;
  if(premium)s.receipt.premium=premium;
  if(patron){s.receipt.patron=patron;if(patron>0&&bundleCustomer(guest)&&guest.itemsSold)s.receipt.bundle=true;}
  if(guest.quote?.uid===item.uid&&guest.quote.discount)s.receipt.discount=guest.quote.discount;
  if(guest.quote?.uid===item.uid&&guest.quote.pledged){
   s.receipt.pledged=true;
   const check=rng(s.seed^Math.imul(s.day,0x17489293)^Math.imul(guest.person+1,131)^item.id)();
   if(item.fake&&check<.68){
    s.daily.refundDue=(s.daily.refundDue||0)+guaranteeRefund(amount);
    guest.guaranteeDisputed=true;
   }
  }
  const incentives=commission+premium+patron;
  if(s.marketWeek&&incentives)s.totals.incentives=(s.totals.incentives||0)+incentives;
 }
 return {ok:true,receipt:s.receipt};}
function next(s){
 if(s.phase!=='trade')return false;
 const guest=visitor(s);
 const trustChange=guest.left||guest.exposed||guest.challengeRejected||guest.badAdvice||guest.guaranteeDisputed?-1:guest.traded?1:0;
 if(trustChange){
  s.contacts??=Array(people.length).fill(0);
  s.contacts[guest.person]=Math.max(-3,Math.min(3,guestTrust(s,guest)+trustChange));
 }
 s.receipt=null;
 s.step++;
 if(s.step>=4){
  s.phase='night';
  s.daily.rent=operatingFee(s);
  s.cash-=s.daily.rent;
  s.totals.fees+=s.daily.rent;
  if(s.daily.refundDue){
   s.daily.refunds=s.daily.refundDue;
   delete s.daily.refundDue;
   s.cash-=s.daily.refunds;
   s.totals.refunds=(s.totals.refunds||0)+s.daily.refunds;
   s.reputation=Math.max(0,s.reputation-5);
  }
  s.history.push({...s.daily,day:s.day});
 }else{
  const stock=s.counterDeals?matchingStock(s):[];
  s.selected=(availableStock(s)[0]??stock.find(item=>!item.held&&s.pawn?.uid!==item.uid)??s.inventory.find(item=>!item.held&&s.pawn?.uid!==item.uid))?.uid??null;
 }
 return true;
}
function dayNet(record){
 return record.income+(record.tradeIn||0)+(record.pawnAdvance||0)-record.purchases-(record.pawnRepayment||0)-
  (record.rent??CFG.rent)-(record.upgrades||0)-(record.restorations||0)-(record.refunds||0);
}
function restoreStock(s,uid){
 if(s.phase!=='night'||s.consignment===uid||s.pawn?.uid===uid)return false;
 const index=s.inventory.findIndex(item=>item.uid===uid);
 const item=s.inventory[index],fee=restorationFee(item,s);
 if(!fee||s.cash<fee)return false;
 s.cash-=fee;
 s.daily.restorations=(s.daily.restorations||0)+fee;
 s.totals.restorations=(s.totals.restorations||0)+fee;
 s.inventory[index]={...item,worn:false,restoration:fee};
 return true;
}
function upgrade(s,key){
 if(s.phase!=='night'||s.day===CFG.days||!Object.hasOwn(CFG.upgrades,key)||s.upgrades[key])return false;
 const cost=CFG.upgrades[key];
 if(s.cash<cost)return false;
 s.cash-=cost;
 s.daily.upgrades=(s.daily.upgrades||0)+cost;
 s.totals.upgrades+=cost;
 s.upgrades[key]=true;
 return true;
}
function clearanceOffer(item){return Math.round(trueValue(item)*CFG.clearance);}
function clear(s,uid){
 if(s.phase!=='night'||s.consignment===uid||s.pawn?.uid===uid)return false;
 const item=s.inventory.find(lot=>lot.uid===uid);
 if(!item||item.held)return false;
 const amount=clearanceOffer(item),profit=amount-lotCost(item);
 s.cash+=amount;
 s.daily.income+=amount;
 s.daily.best=Math.max(s.daily.best,profit);
 s.totals.income+=amount;
 s.totals.best=Math.max(s.totals.best,profit);
 s.inventory=s.inventory.filter(lot=>lot.uid!==uid);
 if(s.selected===uid)s.selected=s.inventory[0]?.uid??null;
 s.display=s.display.filter(slot=>slot!==uid);
 return true;
}
function consignmentOffer(s,item){
 if(!s.counterDeals||s.phase!=='night'||s.day>=CFG.days||!item?.verified||item.fake||item.held||
  s.pawn?.uid===item.uid||s.display.includes(item.uid))return null;
 const demand=market(s.day+1,goods[item.id].cat,s.marketSeed);
 return {amount:Math.round(trueValue(item)*(.93+demand*.12)),chance:55+demand*20};
}
function consign(s,uid){
 const item=s.inventory.find(i=>i.uid===uid);
 if(!consignmentOffer(s,item))return false;
 if(s.consignment===uid){delete s.consignment;return true;}
 if(s.consignment||s.cash<0)return false;
 s.consignment=uid;
 return true;
}
function settleConsignment(s){
 delete s.lastConsignment;
 const item=s.inventory.find(i=>i.uid===s.consignment);
 delete s.consignment;
 const terms=consignmentOffer(s,item);
 if(!terms||s.cash<0)return;
 const draw=rng(s.seed^Math.imul(s.day,0x7caf5329)^Math.imul(item.id+1,0x4649f9cb))();
 const amount=draw*100<terms.chance?terms.amount:0;
 s.lastConsignment={id:item.id,amount};
 if(!amount)return;
 const profit=amount-lotCost(item);
 s.cash+=amount;
 s.daily.income+=amount;
 s.daily.best=Math.max(s.daily.best,profit);
 s.totals.income+=amount;
 s.totals.best=Math.max(s.totals.best,profit);
 s.inventory=s.inventory.filter(i=>i.uid!==item.uid);
 if(s.selected===item.uid)s.selected=s.inventory[0]?.uid??null;
}
function collateralTerms(item){
 if(!item?.verified||item.fake||item.held)return null;
 const amount=Math.floor(trueValue(item)*.5);
 return {amount,repayment:amount+Math.max(2,Math.ceil(amount*.1))};
}
function pawnOffer(s,item){
 if(!s.counterDeals||s.phase!=='night'||s.day>=CFG.days||s.pawn||!item||
  s.consignment===item.uid||s.display.includes(item.uid))return null;
 return collateralTerms(item);
}
function pawnStock(s,uid){
 const item=s.inventory.find(lot=>lot.uid===uid),terms=pawnOffer(s,item);
 if(!terms)return false;
 s.pawn={uid,...terms,due:s.day+1};
 s.cash+=terms.amount;
 s.daily.pawnAdvance=(s.daily.pawnAdvance||0)+terms.amount;
 return true;
}
function redeemPawn(s){
 const pawn=s.pawn;
 if(s.phase!=='night'||!pawn||s.day!==pawn.due||s.cash<pawn.repayment)return false;
 s.cash-=pawn.repayment;
 s.daily.pawnRepayment=pawn.repayment;
 s.daily.pawnFee=pawn.repayment-pawn.amount;
 delete s.pawn;
 return true;
}
function end(s,reason){s.phase='end';s.ending=reason;}
function sleep(s){
 if(s.phase!=='night')return false;
 settleConsignment(s);
 if(s.pawn&&(s.day>=s.pawn.due||s.cash<0)){
  const uid=s.pawn.uid;
  s.inventory=s.inventory.filter(item=>item.uid!==uid);
  if(s.selected===uid)s.selected=s.inventory[0]?.uid??null;
  s.daily.pawnForfeited=1;
  delete s.pawn;
 }
 const entry={...s.daily,day:s.day};
 if(s.history.at(-1)?.day===s.day)s.history[s.history.length-1]=entry;
 else s.history.push(entry);
 if(s.cash<0){end(s,'rent');return true;}
 if(s.day<CFG.days){
  s.day++;
  if(s.sourcePlan&&s.sourcePlan.day!==s.day)delete s.sourcePlan;
  generateDay(s);
  return true;
 }
 if(s.cash<CFG.license){end(s,'license');return true;}
 s.cash-=CFG.license;
 s.totals.fees+=CFG.license;
 end(s,s.cash>=200?'great':'success');
 return true;
}
function validItem(item){
 return !!item&&typeof item.uid==='string'&&Number.isInteger(item.id)&&!!goods[item.id]&&
  Number.isInteger(item.base)&&!!CFG.bases[item.base]&&Array.isArray(item.clues)&&
  (item.restoration===undefined||Number.isInteger(item.restoration)&&item.restoration>0)&&
  (item.held===undefined||item.held===true);
}
function valid(s){
 if(!s||s.version!==2||!Number.isInteger(s.seed)||!Number.isFinite(s.cash))return false;
 if(s.opening!==undefined&&(!s.counterDeals||!Object.hasOwn(openings,s.opening)||!openings[s.opening].upgrade))return false;
 if(s.marketWeek!==undefined&&s.marketWeek!==true)return false;
 if(s.counterDeals!==undefined&&(!s.marketWeek||s.counterDeals!==true))return false;
 if(s.lotOrder!==undefined&&(!s.counterDeals||!Array.isArray(s.lotOrder)||s.lotOrder.length!==CFG.days*2||
  !s.lotOrder.every(id=>Number.isInteger(id)&&goods[id])||new Set(s.lotOrder.map(lotFamily)).size!==s.lotOrder.length))return false;
 if(s.sourcePlan!==undefined&&(!s.marketWeek||!s.sourcePlan||
  ![s.day,s.day+1].includes(s.sourcePlan.day)||s.sourcePlan.day>CFG.days||!sources.slice(1).includes(s.sourcePlan.id)))return false;
 if(!Number.isInteger(s.day)||s.day<1||s.day>CFG.days||!['trade','night','end'].includes(s.phase))return false;
 if(!Number.isInteger(s.step)||s.step<0||s.step>4||s.phase==='trade'&&s.step===4)return false;
 if(!Number.isInteger(s.checks)||s.checks<0||s.checks>9)return false;
 if(!Number.isFinite(s.reputation)||s.reputation<0||s.reputation>100)return false;
 if(s.contacts!==undefined&&(!Array.isArray(s.contacts)||s.contacts.length!==people.length||
  !s.contacts.every(trust=>Number.isInteger(trust)&&Math.abs(trust)<=3)))return false;
 if(!Array.isArray(s.inventory)||s.inventory.length>10||!s.inventory.every(item=>validItem(item)&&Number.isFinite(item.cost)&&item.cost>=0))return false;
 const stock=new Set(s.inventory.map(item=>item.uid));
 if(stock.size!==s.inventory.length||!Array.isArray(s.display)||s.display.length>2||
  new Set(s.display).size!==s.display.length||!s.display.every(uid=>stock.has(uid)))return false;
 if(s.consignment!==undefined&&!consignmentOffer(s,s.inventory.find(i=>i.uid===s.consignment)))return false;
 if(s.pawn!==undefined){
  const pawn=s.pawn,terms=pawn&&collateralTerms(s.inventory.find(item=>item.uid===pawn.uid));
  if(!s.counterDeals||s.phase==='end'||!terms||s.display.includes(pawn.uid)||s.consignment===pawn.uid||
   pawn.amount!==terms.amount||pawn.repayment!==terms.repayment||![s.day,s.day+1].includes(pawn.due)||pawn.due<2||pawn.due>CFG.days||
   s.phase==='trade'&&pawn.due!==s.day)return false;
 }
 if(s.lastConsignment!==undefined&&(!s.lastConsignment||!Number.isInteger(s.lastConsignment.id)||!goods[s.lastConsignment.id]||
  !Number.isInteger(s.lastConsignment.amount)||s.lastConsignment.amount<0))return false;
 if(!s.upgrades||!Object.keys(CFG.upgrades).every(key=>typeof s.upgrades[key]==='boolean'))return false;
 if(!s.totals||!Object.values(s.totals).every(Number.isFinite)||
  !s.daily||!Object.values(s.daily).every(Number.isFinite)||!Array.isArray(s.history))return false;
 if(!Array.isArray(s.visitors)||s.visitors.length!==4||!s.visitors.every(guest=>
  guest&&Number.isInteger(guest.person)&&people[guest.person]&&
  (guest.stance===undefined||sellerStyles.includes(guest.stance))&&
  (guest.challengeRejected===undefined||guest.kind==='seller'&&guest.challengeRejected===true)&&
  (guest.itemsSold===undefined||Number.isInteger(guest.itemsSold)&&guest.itemsSold>=0)&&
  (guest.deal===undefined||guest.deal&&typeof guest.deal.uid==='string'&&Number.isInteger(guest.deal.anchor)&&
   guest.deal.anchor>0&&[1,2].includes(guest.deal.rounds))&&
  (guest.kind==='buyer'||guest.kind==='seller'&&validItem(guest.item)&&Number.isFinite(guest.item.ask)&&
   (guest.assessmentFee===undefined||[8,11,14,17].includes(guest.assessmentFee)))))return false;
 const receipt=s.receipt;
 if(!receipt)return true;
 if(s.phase!=='trade'||!Number.isFinite(receipt.amount)||receipt.amount<0)return false;
 if(receipt.kind==='assessment'){
  const seller=visitor(s);
  return seller?.kind==='seller'&&!!seller.assessmentFee&&seller.item.uid===receipt.uid&&
   seller.item.assessed===true&&typeof receipt.correct==='boolean'&&
   receipt.amount===(receipt.correct?seller.assessmentFee:0);
 }
 if(receipt.tradeIn!==undefined){
  const exchange=receipt.tradeIn,item=s.inventory.find(lot=>lot.uid===receipt.uid);
  if(receipt.kind!=='buy'||!item||!exchange||!Number.isInteger(exchange.id)||!goods[exchange.id]||
   !Number.isInteger(exchange.credit)||exchange.credit<=0||receipt.amount<=0||item.cost!==receipt.amount+exchange.credit)return false;
 }
 return receipt.kind==='buy'?stock.has(receipt.uid):receipt.kind==='sell'&&validItem(receipt.item)&&Number.isFinite(receipt.profit);
}
Object.assign(texts,{
 display:bi('陈列柜','Display case'),displayCopy:bi('陈列的宝物会吸引后续偏爱此类的客人。最多两件，可随时取回。','Displayed treasures attract future buyers of that category. Two slots; retrieve anytime.'),putDisplay:bi('摆入陈列柜','Put on display'),takeDisplay:bi('取回百宝匣','Retrieve'),rep:bi('坊市声望','Reputation'),budget:bi('剩余预算','Budget remaining'),budgetLow:bi('客人预算不足，换件便宜的宝物或结束接待。','Their budget is too low. Choose a cheaper treasure or dismiss them.'),continueTrade:bi('继续与此客交易','Keep trading'),dismiss:bi('结束接待','Dismiss guest'),stock:bi('库房','Stockroom'),counter:bi('谈判柜台','Trading counter'),rentGoal:bi('七日期满 · 牌照费 300','Seven-day deadline · license 300'),displayEmpty:bi('陈列一件宝物，吸引识货人','Display a treasure to attract collectors'),repHelp:bi('成交积累声望，声望越高，买家越愿接受加价。','Trade builds reputation; trusted shops get better counteroffers accepted.')
});
function shopTrade(s,tradeInUid){let v=visitor(s);if(v?.left)return {ok:false,key:'guestLeft'};let r=trade(s,tradeInUid);if(r.ok){v.traded=true;s.reputation=Math.min(100,s.reputation+2);if(v.kind==='buyer'){v.budget-=r.receipt.amount;if(v.counterDeals)v.itemsSold=(v.itemsSold||0)+1;}s.display=s.display.filter(uid=>s.inventory.some(i=>i.uid===uid));}return r;}
function displayItem(s,uid){if(!['trade','night'].includes(s.phase)||s.consignment===uid||s.pawn?.uid===uid||!s.inventory.some(i=>i.uid===uid))return false;s.display=s.display||[];if(s.display.includes(uid)){s.display=s.display.filter(x=>x!==uid);return true;}if(s.display.length>=2)return false;s.display.push(uid);return true;}
function holdStock(s,uid){
 if(!s.counterDeals||!['trade','night'].includes(s.phase)||s.consignment===uid||s.pawn?.uid===uid)return false;
 const item=s.inventory.find(lot=>lot.uid===uid);
 if(!item)return false;
 if(item.held)delete item.held;
 else item.held=true;
 return true;
}
function matchingStock(s){
 const guest=visitor(s);
 return s.inventory.filter(item=>accepts(s,item)&&!(item.verified&&item.fake&&(guest.audit||guest.wary)));
}
function availableStock(s){
 const guest=visitor(s);
 return matchingStock(s).filter(item=>!saleRestriction(s,item)&&offer(s,item)<=guest.budget);
}
function counterStock(s){
 return s.counterDeals?matchingStock(s):availableStock(s);
}
function nextTradeLot(s){
 if(s.receipt?.kind!=='sell')return null;
 const guest=visitor(s);
 if(!guest||guest.budget<1)return null;
 return availableStock(s)[0]??(s.counterDeals?matchingStock(s).find(item=>!item.held&&s.pawn?.uid!==item.uid):undefined)??null;
}
function continueTrade(s){
 const item=nextTradeLot(s);
 if(!item)return false;
 const guest=visitor(s);
 if(s.counterDeals&&(guest.deal?.uid===s.receipt.uid||guest.quote?.uid===s.receipt.uid)){
  delete guest.deal;
  delete guest.quote;
  delete guest.negotiation;
  delete guest.citedProof;
  guest.haggled=false;
 }
 s.receipt=null;s.selected=item.uid;return true;
}
function restore(s){
 if(!valid(s))return null;
 const v=visitor(s),i=currentItem(s);
 // Older saves recorded the premium on the buyer. Keep an unsold quote on the selected lot.
 if(v?.kind==='buyer'&&v.markup&&!v.quote&&!s.receipt&&accepts(s,i))v.quote={uid:i.uid,amount:proposal(s,v.markup)};
 if(v?.kind==='buyer')delete v.markup;
 return s;
}
Object.assign(texts,{
 localDraft:bi('青玉坊市','Jade Market'),
 wanted:bi('只收：{cat}。我有固定预算，宁缺毋滥。','Buying {cat} only. A fixed budget; I can wait for the right piece.'),
 wantedAll:bi('主要寻{cat}，其他品类只按普通价收。','I prefer {cat}; other categories get my standard rate.'),
 marksClosed:bi('阵纹首尾闭合；须对照材质，精仿也能复制完整落款。','The circuit closes. Check the material too: skilled forgers copy complete seals.'),
 marksBroken:bi('右侧纹线缺了一截，断口两端没有接上。拭尘看底料，才能分清仿刻和旧损。','The right side of the seal has a gap between its ends. Brush the surface to distinguish a false engraving from old damage.'),
 dustRepaired:bi('断口深入天然胎体，接缝内有旧修补：这是受损真品，不是表面涂层。','The break cuts into natural material. Old repairs inside the seam indicate a damaged original.'),
 dustSound:bi('成色扣价 0%。','Condition deduction: 0%.'),
 guideText:bi('先看原型价值，再辨真伪、成色和藏珍。真品 ×1，仿品 ×0.25；旧损再 ×0.75；真品天然金线再 ×1.6。\n完整阵纹不等于真品：精仿会复制落款。断纹也不等于假货：旧损真品会断纹。拭尘看材质：涂层是假货；天然胎体中的旧修补是真品。没有修补的自然材质要结合阵纹：闭合为真，断纹为仿。灵犀针可直接判断内外灵气是否同源，适合节省检查额度。\n买家只买自己需求的品类；行商例外，但非偏好物品没有溢价。售价 = 真值 ×（90%＋偏好25%＋行情 ±15%）。每位买家有总预算，多件交易共用。\n还价仅一次，可选 5%、10%、20%。客人态度提示承受范围；硬砍可能直接离开并损失声望。发现涂层可凭证据拆穿卖家，以仿品价重新谈。\n陈列在夜间决定次日最后一位买家的品类。今天换陈列不会改写已经排队的客人。可根据明日行情留货；清仓只回收65%。','Start with the catalog baseline. Genuine ×1; imitation ×0.25; worn ×0.75; natural gold veins on genuine pieces ×1.6.\nClosed circuits can be copied. Broken circuits may be old damage. Brush away dust: coating reveals imitations; internal repairs reveal damaged originals. Natural material with no repairs needs a mark check: closed means original, broken means imitation. The Spirit Needle reads authenticity directly, saving inspection focus.\nBuyers accept only their category, except general traders. Sale = true value × (90% + preferred category 25% + market ±15%). Multiple sales share one budget.\nCounter once: 5%, 10% or 20%. Their attitude hints at tolerance. Pushing too far can end the visit and cost reputation. Exposed coating lets you confront a seller and reprice an imitation.\nYour overnight display attracts tomorrow’s final buyer. Changing it cannot rewrite today’s queue. Hold stock for favorable markets; clearance pays only 65%.'),
 bargain:bi('商议价格','Negotiate'),bargainHelp:bi('只可还价一次。温和让利更稳，强硬开价可能送走客人。','One counteroffer. Modest requests are safer; aggressive ones can end the visit.'),
 gentle:bi('试探 5%','Modest 5%'),firm:bi('争取 10%','Firm 10%'),bold:bi('强硬 20%','Bold 20%'),
 guestLeft:bi('客人不悦离去，本次接待已结束。','The guest walked away. This visit is over.'),
 patienceLow:bi('态度：寸步不让，强硬还价易离场。','Attitude: inflexible. A strong demand may end the visit.'),
 patienceMid:bi('态度：可以小让，莫要得寸进尺。','Attitude: some room, but do not push too far.'),
 patienceHigh:bi('态度：急于成交，价格尚有余地。','Attitude: eager to trade; room to negotiate.'),
 expose:bi('出示证据 · 拆穿说辞','Confront with evidence'),exposed:bi('证据确凿，卖家改按仿品低价出售。','Confronted with evidence, the seller offers an imitation price.'),
 attracted:bi('因昨夜陈列慕名而来','Attracted by your overnight display'),
 displayCopy:bi('最多陈列两件。夜间陈列会吸引次日最后一位买家，今日排队客人需求不变。','Display up to two items overnight to attract tomorrow’s final buyer. Today’s queue keeps its existing needs.'),
 displayEmpty:bi('夜间留展，吸引次日识货人','Leave on display to attract tomorrow’s buyer'),
 repHelp:bi('成交提高声望；冒进还价会损失声望，客人也可能离开。','Trades build trust. Aggressive failed offers cost trust and may lose the customer.'),
 wipeButton:bi('一键拭净','Brush clean'),
 wipeProgress:bi('拂拭宝物 · {n}%','Brush the treasure · {n}%'),
 wipePrompt:bi('拖动拂拭浮尘，露出藏在下面的材质。','Drag to clear the dust and uncover the material underneath.'),
 wipeDone:bi('回柜台','Return to counter'),
 buyerUnavailable:bi('柜台上这件货不合客人所求。','The guest is looking for a different kind of item.'),
 leftCounter:bi('客人已经离开，可以接待下一位。','The guest has gone. You can move on to the next visitor.'),
 currentLot:bi('报价仅对柜台这件宝物有效。','This quote is for the piece on the counter.'),
 overBudget:bi('超过预算','Over budget'),
 estimate:bi('当前估值','Estimated value'),
 estimateUncertain:bi('根据已看见的证据，区间会逐步收窄。','Further evidence can narrow this range.'),
 estimateCertain:bi('已按目前证据估价。','Valued from the evidence on the counter.'),
 counterAccepted:bi('行，就照你说的价。','All right. We have a price.'),
 counterDeclined:bi('这个价我不答应。原价还作数。','I cannot agree to that. My original price still stands.'),
 counterExposed:bi('既然看出了涂层，就按仿品的价谈吧。','You saw through the coating. Let’s price it as an imitation.'),
 tutorial:bi('新手教程','Tutorial'),
 tutorialProgress:bi('第 {n} 步 · 共 5 步','Step {n} of 5'),
 tutorialSkip:bi('跳过教程','Skip tutorial'),
 tutorialStart:bi('开始实操','Start practice'),
 tutorialReturn:bi('返回原存档','Return to saved shop'),
 tutorialSaveNote:bi('这次用临时柜台练习。结束或刷新后，可以继续原来的生意。','Practice at a temporary counter. Finish or refresh to resume your saved shop.'),
 tutorialQuote:bi('先点「小试一口」，再「推过价签」。','Choose Feel them out, then push the tag.'),
 tutorialTakeLens:bi('拿起纹镜','Pick up the lens'),
 tutorialTakeCloth:bi('接着拿拭布','Pick up the cloth'),
 tutorialAfterMarks:bi('落款已记下。精仿也能刻出完整落款，接着查底料。','Seal recorded. Skilled copies can have complete seals. Check the material next.'),
 tutorialAfterDust:bi('对照估值和要价，再报出你愿意付的价格。','Compare the appraisal with the asking price before making an offer.'),
 tutorialBuyTitle:bi('收货入匣','Buy the treasure'),
 tutorialBuy:bi('确认价格后点「收下」，宝物会进入百宝匣。','Check the price, then buy the treasure to put it in your chest.'),
 tutorialNextTitle:bi('摇铃迎客','Ring for the buyer'),
 tutorialNext:bi('下一位客人正好收这类宝物。摇铃请他进来。','The next guest buys this type of treasure. Ring the bell to call them.'),
 tutorialStock:bi('按买家的需求，从「百宝匣」取货上柜。','Read the buyer’s request, then place a matching item from the chest on the counter.'),
 tutorialSellTitle:bi('确认出售','Confirm the sale'),
 tutorialSell:bi('核对买家出价和预计利润，再点「成交」。','Check the offer and expected profit, then complete the sale.'),
 tutorialRetry:bi('重试这笔生意','Retry this deal'),
 tutorialRetryTitle:bi('卖家离开了','The seller left'),
 tutorialRetryHint:bi('出价压得太低。重试后先选「小试一口」。','The offer was too low. Retry with a small counteroffer.'),
 tutorialRecap:bi('首单完成','First sale complete'),
 tutorialCost:bi('进价','Cost'),
 tutorialSale:bi('售价','Sale price'),
 tutorialProfit:bi('利润','Profit'),
 startShop:bi('开始经营','Start trading'),
 openingDay:bi('第 {n} 日','Day {n}'),
 shopClosed:bi('尚未开门','Shop closed'),
 openingLesson:bi('接手照尘阁','The keys to Dust & Jade'),
 openingStory:bi('师父出远门，把铺子交给了你。坊市给你七天，攒够 {n} 灵石，就能续下照尘阁的牌照。','Your master has left the shop in your hands. You have seven days to gather {n} spirit stones and renew its license.'),
 openingFirstGuest:bi('门外的客人带了件宝物来卖。先看看它是真是假，再谈价。','A seller is waiting outside. Inspect the treasure before you name a price.'),
 openingTools:bi('看看柜上的道具','Counter tools'),
 openingLens:bi('查找宝物的落款','Find the maker’s seal'),
 openingCloth:bi('擦去浮尘，查看底料','Clear dust and check the material'),
 openingSealName:bi('价签与印章','Price slip and stamp'),
 openingSeal:bi('报出价格，盖章成交','Make an offer and stamp the deal'),
 openingArrives:bi('开门迎客','Opening the shop'),
 openingSkip:bi('跳过开场','Skip opening'),
 counterFirstMarks:bi('先查落款，看看卖家的说法靠不靠谱。','Read the maker’s seal to check the seller’s story.'),
 counterFirstDust:bi('用拭布查底料。浮尘下的涂层可能是仿制线索。','Use the cloth to inspect the material. A coating may reveal a copy.'),
 counterFirstPrice:bi('对照估值与要价，点价签报一个更低的价。','Compare the appraisal and asking price, then make a lower offer.'),
 displayNight:bi('留到明日陈列','Display tomorrow'),
 displayKept:bi('已陈列 · 取回','On display · retrieve'),
 nightForecast:bi('明日行情 {market}','Tomorrow {market}'),
 forecastDisplay:bi('盘账时最多留展两件，影响次日最后一位买家。','Display up to two pieces here to steer tomorrow’s final buyer.'),
 licensePaid:bi('牌照已缴','License paid'),
 dailyNet:bi('今日净收支','Today’s net'),
 finalShort:bi('距牌照费还差 {n} 灵石。可以先清仓，再结算。','You are {n} stones short. Clear more stock before settling.'),
 finalShortEmpty:bi('距牌照费还差 {n} 灵石。本局可以结算。','You are {n} stones short. Settle this run to see the result.'),
 finishShort:bi('歇业结算','Close without renewing'),
 rentShort:bi('经营费还差 {n} 灵石。先清仓补足，再迎接明日。','You are {n} stones short on operating fees. Clear stock before opening tomorrow.'),
 rentShortEmpty:bi('经营费还差 {n} 灵石，库存已经清空。','You are {n} stones short on operating fees and have no stock left.'),
 quoteAboveEstimate:bi('要价高于当前估值上限','Asking price exceeds the current ceiling'),
 quoteBelowEstimate:bi('要价低于当前估值下限','Asking price is below the current floor'),
 quoteByEvidence:bi('当前要价 {n} 灵石','Current ask: {n} stones'),
 displayPlan:bi('明日末客将来寻{category}','Tomorrow’s final visitor is seeking {category}'),
 displayOffer:bi('{name} 预计出价 {n} 灵石，按明日行情计。','Expected offer for {name}: {n} stones, at tomorrow’s rate.'),
 displayVerify:bi('{name} 尚未验宝，出价待定。','{name} is unverified. Offer to be determined.'),
 quoteSavings:bi('比原价少付 {n}','Save {n} from the ask'),
 quoteProfit:bi('预计盈亏 {n}','Expected profit {n}'),
 quotedPrice:bi('原价 {n} 灵石','Original price: {n} stones'),
 counterOffered:bi('客人改了报价。这是最后一口价，仍可决定是否成交。','The guest has offered a final price. You can still choose whether to trade.'),
 counterSpeech:bi('再让一步。就按柜台上的新价谈。','I can make one concession. The price on the counter is my final offer.'),
 caseReview:bi('今日鉴宝复盘','Appraisal review'),
 retained:bi('仍在库中','In stock'),
 resold:bi('已出手','Sold'),
 passed:bi('已婉拒','Passed'),
 caseCostValue:bi('购入价 {cost} · 真值 {value}','Paid {cost} · value {value}'),
 caseValue:bi('真值 {value} 灵石','Value: {value} stones'),
 casePending:bi('购入价 {cost} · 待验宝','Paid {cost} · awaiting verification'),
 guideEvidence:bi('怎样判断真伪和成色','How to read authenticity and condition'),
 guideBuyers:bi('怎样看顾客预算和行情','How budgets and market prices work'),
 guidePrices:bi('怎样还价与出示证据','How to negotiate and confront'),
 guideStock:bi('怎样陈列和清仓','How to display and clear stock'),
 guideValuation:bi('怎样估值','How to value a piece'),
 buyFor:bi('收下此宝 · {n} ◇','Buy · {n} ◇'),
 sellFor:bi('成交出售 · {n} ◇','Sell · {n} ◇'),
 purchaseShort:bi('按现价还差 {n} 灵石','Current ask is {n} stones above your balance'),
 purchaseFull:bi('百宝匣已满，夜间可清仓','The chest is full. Clear stock at night.'),
 casePendant:bi('这枚玉佩在老宅里搁了许多年。您要是识货，便替它找个新主。','This pendant spent years in the family house. If you know its worth, give it a new home.'),
 caseBlade:bi('前主拿剑上的落款作保。您尽管先查，再谈出价。','Its previous owner vouched for the seal on the blade. Check it first, then we can talk price.'),
 caseCompass:bi('罗盘从前摔过一次。旧口就在轴边，您可以当面查。','The compass was dropped once. See the old break by the spindle? You can check it here.'),
 caseCopied:bi('前主拿这件货的落款作保。您尽管查，验好了再出价。','The previous owner vouched for this maker’s mark. Have a look before you name your price.'),
 caseMended:bi('这件早年落下过一道旧伤，后来找匠人补过。成色您尽管查。','It took a knock years ago and a craftsperson mended it. Inspect the condition for yourself.'),
 runLedger:bi('每日经营盈亏','Daily operating results'),
 upgradeCost:bi('店铺升级支出','Shop upgrades'),
 commissionGenuine:bi('验明真品','verified genuine pieces'),
 commissionRepair:bi('验明带旧修的真品','verified originals with old repairs'),
 commissionGold:bi('验明带金线的藏珍','verified treasures with a natural gold vein'),
 commissionNotice:bi('明日末客的委托','Tomorrow’s final customer'),
 marketOrders:bi('行情与委托','Market & orders'),
 commissionRequest:bi('加价 {rate}% 收{items}，限客人偏好的品类。夜间留展可引导品类。','Offers {rate}% more for {items} in their preferred category. Overnight display steers that preference.'),
 commissionStockTitle:bi('库房 · {ready} 件符合，{pending} 件待验','Stock · {ready} match, {pending} to verify'),
 commissionStockEmpty:bi('库房暂无符合要求或待验的同类货物。','No stock currently fits this order or awaits verification.'),
 commissionStockPending:bi('待验 · 验明后确认','Verify to check eligibility'),
 commissionStockBonus:bi('委托加价 +{n} ◇','Commission bonus +{n} ◇'),
 commissionFindLot:bi('查看货签','Show in stockroom'),
 commissionBid:bi('委托加价 {rate}% 收{category}中的{items}。','Commission: +{rate}% for {items} among {category}.'),
 commissionExtra:bi('已含委托加价 +{n}','Commission premium +{n} included'),
 displayOverBudget:bi('{name} 预计报价 {n} 灵石，超过客人的 {budget} 灵石预算。','Expected quote for {name}: {n} stones, above the buyer’s {budget}-stone budget.'),
 counterInspect:bi('近看宝物','Inspect treasure'),
 patronTrust:bi('熟客，比较愿意让价','Regular customer, more open to negotiation'),
 patronWary:bi('对你有戒心，还价余地更小','Wary of you, with less room to negotiate'),
 patronRules:bi('顺利成交会让这位客人下次更愿意商量。拆穿仿品或把客人气走会让对方提高戒心。','A completed deal makes that guest more open next time. Exposing an imitation or driving them away makes them wary.'),
 restoreLot:bi('修整 {n} ◇','Restore · {n} ◇'),
 restoreHint:bi('修整后真值 {before} → {after}','Value after restoration: {before} → {after}'),
 restoredLot:bi('已修整 · 本钱 {n} ◇','Restored · total cost {n} ◇'),
 restorationCost:bi('宝物修整支出','Treasure restoration'),
 restoredConfirm:bi('已修整，保留原有的落款和旧修痕迹。','Restored. Its original marks and old seams remain.'),
 rentDue:bi('日租 {n}','Rent {n}'),
 rentDueShort:bi('日租差 {n}','Rent short {n}'),
 harborLots:bi('渡口旧货','Harbor salvage'),
 harborLotsRule:bi('散货要价低约 {rate}%，磨损与仿货也更多。先辨材质，再决定要不要收。','Uncatalogued lots ask roughly {rate}% less, but wear and copies are more common. Check materials first.'),
 collectorFair:bi('坊市雅集','Collectors’ fair'),
 collectorFairRule:bi('已验明的{cat}真品，出售多得 {rate}%。','Verified genuine {cat} earn {rate}% more when sold.'),
 repairMeet:bi('炉匠集','Restorers’ meet'),
 repairMeetRule:bi('修整过的宝物多卖 {rate}%。未留展时，末客兼收其他品类。','Restored treasures sell for {rate}% more. Without an overnight display, the final guest buys across categories.'),
 merchantConvoy:bi('行商到访','Merchant convoy'),
 merchantConvoyRule:bi('{cat}多卖 {rate}%。末客多带 80 灵石，未留展时兼收其他品类。','{cat} sell for {rate}% more. The last merchant brings 80 more stones and buys across categories without an overnight display.'),
 marketNotice:bi('坊帖','Market notice'),marketPreview:bi('明日坊帖','Tomorrow’s market notice'),
 marketPremium:bi('坊市加价 +{n}','Market premium +{n}'),
 marketNone:bi('今日照常营业','Regular trade today'),
 documentedWear:bi('已见旧损 · 还价更有余地','Wear documented · more room to bargain'),
 collectorTip:bi('可先验明仓内宝物，再摆给买家。','Verify a piece in storage before showing it to a buyer.'),
 assessed:bi('代客鉴定','Appraised for a guest'),
 assessmentOffer:bi('也可代为鉴定后原物奉还，判对收 {n} 灵石。','You may appraise and return it instead. A correct verdict pays {n} stones.'),
 assessmentAction:bi('递交鉴定','Submit verdict'),
 assessmentClues:bi('先完成识纹和拭尘，或直接探灵。','Read the marks and brush the dust, or use aura sensing.'),
 assessmentVerdict:bi('先判断为真品或仿品。','Record whether it is genuine or an imitation first.'),
 assessmentCorrect:bi('判断正确，已收鉴定费 {n} 灵石。','Correct verdict. Received {n} stones.'),
 assessmentWrong:bi('判断有误，宝物已归还。没有收到鉴定费。','Incorrect verdict. The treasure was returned and no fee was paid.'),
 assessmentReturned:bi('宝物已归还，此次没有进货。','The treasure was returned without a purchase.'),
 incomingSources:bi('给明日进货留口信','Tomorrow’s sourcing note'),
 incomingSourcesHint:bi('只影响明天的一位卖家。可在打烊前改口信，没成交就无需付钱。','Changes one seller tomorrow. Switch before closing. You pay only if you buy.'),
 sourceRegular:bi('坊市照常','Regular stalls'),
 sourceRegularCopy:bi('维持原来的价与成色风险。','Keep the usual prices and condition risks.'),
 sourceCertified:bi('熟铺保真','Trusted dealer'),
 sourceCertifiedCopy:bi('真伪有人作保，起价提高。成色仍需细看。','Guaranteed genuine at a higher ask. Condition still needs inspection.'),
 sourceSalvage:bi('渡口散货','Salvage lot'),
 sourceSalvageCopy:bi('要价更低，旧损和假货更多。','Lower asks, more wear and a higher chance of imitation.'),
 sourceCertifiedLine:bi('熟铺作保 · 真品 · 起价较高','Trusted dealer · genuine · higher ask'),
 sourceSalvageLine:bi('渡口散货 · 要价较低 · 注意真伪与旧损','Salvage lot · lower ask · check authenticity and wear'),
 buyerFine:bi('成色讲究','Condition collector'),
 buyerFineRule:bi('验明真品且无旧损，加价 {rate}%。','Pays {rate}% more for verified genuine pieces in sound condition.'),
 buyerAntique:bi('喜好旧修','Repair collector'),
 buyerAntiqueRule:bi('验明真品且有旧修痕迹，加价 {rate}%。','Pays {rate}% more for verified genuine pieces with an old repair.'),
 buyerBulk:bi('多件收货','Bulk buyer'),
 buyerBulkRule:bi('多带 70 灵石，愿意连收几件。','Brings 70 extra stones and can buy several pieces.'),
 buyerRegular:bi('普通收货','Regular buyer'),
 patronPremium:bi('客人加价 +{n}','Buyer preference +{n}'),
 verifyBeforeQuote:bi('先验明再还价，可计入鉴定溢价。','Verify first to include any appraisal premium.'),
 quoteLocked:bi('这件货的价已议定。','This piece’s price has been agreed.'),
 buyerForecast:bi('明日末客','Tomorrow’s last customer'),
 buyerForecastSpecific:bi('收{cat}，预算 {n} ◇。','Wants {cat}; budget {n} ◇.'),
 buyerForecastFlexible:bi('偏爱{cat}，兼收其他品类，预算 {n} ◇。','Prefers {cat}, buys other categories, budget {n} ◇.'),
 buyerForecastDisplay:bi('此偏好由留展宝物引来。','This preference comes from the overnight display.'),
 guestNotes:bi('客情与来源','Guest and provenance'),
 quoteRiskHigh:bi('要价高于估值上限 {n} ◇','Ask exceeds the estimate by {n} ◇'),
 quoteRiskLow:bi('要价低于估值下限 {n} ◇','Ask is {n} ◇ below the low estimate'),
 rentAfterPurchase:bi('买入后现款低于今晚租金。','After this purchase, cash will be below tonight’s rent.'),
 appraisalIncome:bi('代鉴收入','Appraisal fees'),
 incentiveIncome:bi('委托及溢价','Orders and premiums'),
 licenseAward:bi('坊市准营','Shop licensed'),
 closeWeek:bi('坊市暂歇','Shop closed'),
 quoteNoRoom:bi('预算无加价余地','No room in the budget'),
 quoteUnchanged:bi('取整后价格不变','Same price after rounding'),
 dustRealJade:bi('玉纹顺着切面延伸，边口与内层色泽连贯。','The jade grain extends to the cut edge, with the color carrying into the core.'),
 dustFakeJade:bi('边口的染层翘起，下面露出一层灰白底料，玉纹在这里断开。','At the raised dye layer, the jade grain stops at a chalky backing.'),
 dustRepairedJade:bi('裂纹深入玉胎，里面留有同质玉料填补的痕迹。','A fracture runs into the body and shows traces of a repair with matching jade.'),
 dustWornJade:bi('玉边有几处崩口，露出失去光泽的断面。成色扣去四分之一。','The chipped jade edge exposes dull faces. Subtract a quarter for wear.'),
 dustHiddenJade:bi('金脉穿入玉胎，在两个切面上仍连得上。','The gold vein runs through the body and joins across both cut faces.'),
 dustRealBronze:bi('底色顺着刻槽沉下去，露出的金属与表层相连。','The patina settles into the grooves, with the exposed metal continuous beneath it.'),
 dustFakeBronze:bi('表面的镀层在边缘翘起，底下露出深色的铸胎。','The plating lifts at the rim, exposing a dark cast body underneath.'),
 dustRepairedBronze:bi('裂缝伸进金属胎体，缝上留着几处磨平的旧补口。','The crack runs into the metal, crossed by old repair joins worn smooth.'),
 dustWornBronze:bi('铸边被磕凹，几段包浆已经磨浅。成色扣去四分之一。','The cast rim is dented and its patina worn away in places. Subtract a quarter for wear.'),
 dustHiddenBronze:bi('金丝嵌在刻槽里，沿拐角沉下去，深浅随槽变化。','Gold wire sits in the groove and follows its depth around the corner.'),
 dustRealCeramic:bi('釉色顺着器壁过渡，胎釉相接处没有另贴的一层。','The glaze fades naturally into the vessel wall, with no separate skin at the join.'),
 dustFakeCeramic:bi('仿釉在边口卷起，下面露出深色粗胎，纹样也随釉层截断。','The false glaze curls up at the edge, exposing a coarse dark body and cutting off the motif.'),
 dustRepairedCeramic:bi('旧裂从釉面深入胎体，裂口内有磨平的补缝。','The old fracture runs through the glaze into the body, with a repair worn smooth inside it.'),
 dustWornCeramic:bi('釉边有几处磕口，素胎露了出来。成色扣去四分之一。','Chips at the glazed edge expose the unglazed body. Subtract a quarter for wear.'),
 dustHiddenCeramic:bi('金纹在釉下沿旧釉路分岔，薄处能看见胎色。','The gold forks beneath the glaze, with the body visible where the glaze thins.'),
 dustRealSilk:bi('织纹顺着折线延续，墨色渗进纤维。','The weave continues through the fold and the dye runs into the fibers.'),
 dustFakeSilk:bi('边沿的贴层翘起，印纹停在外层，下面的织纹走向不同。','The applied layer lifts at the edge, where its printed design meets a different weave beneath.'),
 dustRepairedSilk:bi('旧裂穿过织纹，补线穿回原有纤维。','The old tear crosses the weave, with mending threads worked into the original fibers.'),
 dustWornSilk:bi('折边磨出了毛口，纤维有些松散。成色扣去四分之一。','The folded edge has frayed and loosened. Subtract a quarter for wear.'),
 dustHiddenSilk:bi('细金丝一上一下穿过织纹，过了折边还能接上。','Fine gold thread passes over and under the weave and continues across the fold.'),
 dustRealLacquer:bi('漆纹沿着胎面的曲线延续，没有浮起的贴片。','The lacquer follows the shape of the body with no lifting veneer.'),
 dustFakeLacquer:bi('彩漆像薄片一样卷起，露出的底色与外层图案对不上。','The colored lacquer curls up like a thin sheet, exposing backing that does not match the surface pattern.'),
 dustRepairedLacquer:bi('旧裂切进胎面，修补处与原胎齐平，边上有被磨圆的旧痕。','The old crack cuts into the body. The mend is flush, with rounded wear along its edges.'),
 dustWornLacquer:bi('器边掉了几处漆，磨口已发暗。成色扣去四分之一。','Lacquer has worn away at the darkened rim. Subtract a quarter for wear.'),
 dustHiddenLacquer:bi('金线嵌在漆层之间，转角仍和镶槽贴合。','The gold sits between layers of lacquer and stays flush around the corner.'),
 dustRealHorn:bi('角纹由深至浅，顺着切口一直延到内壁。','The horn grain fades from dark to light, carrying from the cut into the wall.'),
 dustFakeHorn:bi('压出的仿角纹随外皮翘起，内里露出没有同样纹路的底料。','Pressed horn markings lift with the outer skin, exposing backing without the same grain.'),
 dustRepairedHorn:bi('裂纹切进角质层里，旧补料的纹路和原胎相接。','The split cuts into the horn, where the grain of an old repair meets the original body.'),
 dustWornHorn:bi('盅口磨空一小片，角质边缘已有崩缺。成色扣去四分之一。','Wear has hollowed part of the rim and chipped the horn. Subtract a quarter for wear.'),
 dustHiddenHorn:bi('细金纹沿着角质层向内分岔，内壁也能看到同一条纹路。','A fine gold trace forks along the horn grain and continues onto the inner wall.'),
 dustRealElixir:bi('拂去外层浮尘后，药材的纹理连续，颜色在断面自然过渡。','After brushing, the material’s grain is continuous and its color changes naturally at the edge.'),
 dustFakeElixir:bi('浮色只染住外层，边缘露出分离的包衣。','Pigment covers only the surface; the edge reveals a separate layer.'),
 dustRepairedElixir:bi('旧封有内补的痕迹，衔接处与原材同质，是真材修补。','An old inner repair uses the same material as the original; it is genuine but mended.'),
 dustWornElixir:bi('边角受潮失色，按旧损扣去四分之一。','Moisture discolored the edge. Subtract a quarter for wear.'),
 dustHiddenElixir:bi('药芯透出一条琥珀色的金纹，外层的药色从上方盖过去。','An amber trace shines through the core, with the outer color still crossing over it.'),
 dustRealScroll:bi('纸绢的纤维顺着折痕延伸，墨色深浅与纤维走向一致。','Fibers follow the fold. The ink darkens and fades along the grain.'),
 dustFakeScroll:bi('墨纹浮在覆膜上，拭去灰尘后露出边沿的贴合缝。','The ink sits on a laminate; brushing exposes its join along the edge.'),
 dustRepairedScroll:bi('夹页里有一道旧补缝，补料在原纤维中扎得很深。','An old mending seam lies within the original fibers.'),
 dustWornScroll:bi('边缘潮斑已入纤维，按旧损扣去四分之一。','Damp has penetrated the fibers at the edge; subtract a quarter for wear.'),
 dustHiddenScroll:bi('两股金丝在纸绢纤维间交错，折痕处仍连成一线。','Two gold strands cross through the fibers and remain joined at the fold.'),
 dustRealWood:bi('木纹从正面延到刻槽，旧色沉在木质里。','The grain runs from the face into the grooves; the patina is in the wood.'),
 dustFakeWood:bi('覆片边缘翘起，露出的底料和表面的木纹接不上。','A lifted veneer edge exposes a backing whose grain differs from the surface.'),
 dustRepairedWood:bi('裂口里嵌着同质旧木，榫口磨痕和原胎相接。','Old wood of the same kind fills the split; wear on the joint matches the original body.'),
 dustWornWood:bi('简板边缘已有崩缺，按旧损扣去四分之一。','The wooden edge is chipped; subtract a quarter for wear.'),
 dustHiddenWood:bi('金线切进木槽，周围的木纹延续到嵌线边缘。','The gold is set into a cut channel. The grain carries up to the inlaid edge.')
});
Object.assign(texts,{
 discountTag:bi('递折价签','Offer a discount'),
 discountExplain:bi('按对方剩余预算出价。递签只确认价格，仍由你决定是否成交。','Price the lot within their remaining budget. Handing over the tag sets the price; you still decide whether to sell.'),
 discountAsk:bi('要按预算让价，先探问客人手里还剩多少。','Ask what the buyer has left before offering a discount.'),
 discountReply:bi('这个数我拿得出。就按新价签谈。','I can afford that. Let’s use the new tag.'),
 discountReceipt:bi('折价让利 {n} ◇','Discount {n} ◇'),
 quoteMargin:bi('预计毛利 {n} ◇','Expected gross profit {n} ◇'),
 quoteBalance:bi('买入后手头 {n} ◇','Cash after purchase {n} ◇'),
 discountDismiss:bi('暂不让价','Keep the lot for now'),
 discountReference:bi('参考收购价','Reference offer'),
 trayOverBudget:bi('需让价','Over budget'),
 trayAudit:bi('待验','Verify'),
 trayPriceHeld:bi('已议','Agreed'),
 continueCount:bi('继续交易 · 余 {n} ◇','Keep trading · {n} ◇ left'),
 counterReplyRound:bi('我让一点。你还想递价，就看看我柜上这张。','I’ll move a little. Look at my new tag if you want to bid again.'),
 counterReplyFinal:bi('能让的就这些。要成交就按这个价。','That is as far as I can move. Take this price or we part here.'),
 buyerHintSpecific:bi('听说只收{cat}。{purse}，具体得当面问。','They seek {cat}. {purse}; find out the exact budget at the counter.'),
 buyerHintFlexible:bi('听说偏爱{cat}，兼收其他品类。{purse}。','They prefer {cat} but take other categories too. {purse}.'),
 displayBudgetHint:bi('{name} 预计报价 {n} 灵石，可能超出客人的预算。','Expected quote for {name}: {n} stones, possibly above their budget.'),
 sellerUrgent:bi('急于回款','Needs cash'),
 sellerBoast:bi('把好话说满','Talks up the lot'),
 sellerCareful:bi('认死价','Stands on price'),
 sellerBroker:bi('惯做生意','Used to bargaining'),
 sellerUrgentClaim:bi('我夜里要赶路，今日就得换成现钱。','I leave tonight. I need ready money today.'),
 sellerBoastClaim:bi('这件没有动过手脚。单凭这个老落款，我就敢开这个价。','Untouched. I stand by the old seal, and by this price.'),
 sellerCarefulClaim:bi('这件东西我留了好多年。一般的还价，我就不考虑了。','I have held this for years. A low offer won’t tempt me.'),
 sellerBrokerClaim:bi('在别家也问过价。你先说你看见了什么，我再让价。','Other shops have quoted me. Show me what you saw before asking me to move.'),
 sellerUrgentAsked:bi('添几个钱也是钱，可我不能带着货走。你若能现结，我少收一点。','I’d like more, but I can’t carry it with me. I’ll take less for cash now.'),
 sellerBoastAsked:bi('传手的人我说不准，票据也不在身上。落款倒好好的，你自己看。','I can’t trace every owner, and I have no receipt. Look at the seal for yourself.'),
 sellerCarefulAsked:bi('我知道它有年头。若要砍价，请把磨损指出来。','I know its age. If you want a discount, show me the damage.'),
 sellerBrokerAsked:bi('我留了点议价余地。要谈更低，鉴宝签比空口管用。','I left some room. An appraisal slip carries more weight than talk.'),
 sourceCertifiedAsked:bi('这是熟铺签保的货，本柜有留底。可以再看成色，不必赌真伪。','The source shop backs the piece. Check its condition; authenticity is covered.'),
 sourceSalvageAsked:bi('这批散货没随原主一起来，坊帖上只有收货日期。','The original owner didn’t come with this lot. The notice records only the date.'),
 askOrigin:bi('追问来历','Ask its origin'),
 askBudget:bi('探问预算','Sound out their purse'),
 askedBudget:bi('好吧，这一趟我还能拿出 {n} 灵石。再贵就免谈。','All right. I have {n} stones left for this visit. No more.'),
 budgetTight:bi('钱袋见底','Purse running low'),
 budgetMeasured:bi('花钱有度','Measured purse'),
 budgetDeep:bi('钱袋鼓实','Well-stocked purse'),
 counterBudget:bi('我手里没这么多。别替我数钱。','I don’t have that much. Leave my purse to me.'),
 counterWalked:bi('这价没法谈。告辞。','That price ends the discussion. Good day.'),
 counterStyleHelp:bi('有两次递价机会。出价太偏，客人可能收回价签走人。','You can push up to two bids. Push too far and the guest may take their tag and leave.'),
 quoteRules:bi('递价规则','How bids work'),
 abilityRound:bi('还能递价 {n} 次','Bids left: {n}'),
 currentGuestPrice:bi('对方价','Their price'),
 myDraftPrice:bi('我的价','My price'),
 proofMark:bi('夹上鉴宝签','Attach proof'),
 proofWear:bi('用已经查实的旧损争取压价。','Use documented wear to argue for a lower price.'),
 proofSale:bi('用真品鉴宝签支撑加价。','Use the genuine appraisal to support a higher price.'),
 submitPrice:bi('推过价签','Push the tag'),
 acceptGuest:bi('留用对方价','Keep their price'),
 quoteInvalid:bi('这个价签已经用不了。请看柜台上的新报价。','That tag is stale. Check the new price on the counter.'),
 draftCareful:bi('小试一口','Feel them out'),
 draftFirm:bi('多争一点','Ask for more'),
 draftBold:bi('搏一手','Take a chance'),
 draftAtRisk:bi('价差偏大，可能谈崩','A large gap may end the deal'),
 buyerFineCounterRule:bi('无旧损的验明真品加价 {rate}%。未验明、有旧损或是仿品时，按低一成收。','Verified genuine pieces in sound condition earn {rate}% extra. Unverified, worn, or false pieces lose 10%.'),
 buyerAntiqueCounterRule:bi('验明的旧修真品加价 {rate}%。翻新会抹掉旧味，已翻新件少付一成二。','Verified old repairs earn {rate}% extra. Refinishing loses the old character and cuts 12%.'),
 buyerBulkCounterRule:bi('各类都收。同一客先成交一件，后续每件多付一成二，仍共用预算。','Buys any category. After the first purchase, each further piece earns 12% extra within the same budget.'),
 patronDiscount:bi('客人压价 {n}','Buyer deduction {n}'),
 bundlePremium:bi('连购加价 +{n}','Multi-buy premium +{n}'),
 harborLotsCounterRule:bi('渡口货要价少 {rate}%，仿品和受潮件更多。追问只能查收货记录，进货前值得多查一道。','Dock lots cost {rate}% less with more false or worn goods. With limited provenance, an extra check can pay off.'),
 collectorFairCounterRule:bi('雅集溢价只看验过的{cat}真品，加 {rate}%。留好货，先验明再递价。','Verified genuine {cat} earn {rate}% extra. Hold the right stock, then verify before quoting.'),
 repairMeetCounterRule:bi('末客兼收各类，翻新件多付 {rate}%。今晚炉匠的修整费七折。','The last visitor buys across categories and pays {rate}% extra for restored goods. Tonight’s restoration is 30% off.'),
 merchantConvoyCounterRule:bi('末客兼收各类且多带 80 灵石。{cat}有 {rate}% 行情溢价，同一客成交第二件起再多付一成二。','The final buyer takes any category with 80 extra stones. {cat} earn {rate}% more, and additional purchases get another 12%.'),
 sealAudit:bi('行会覆验','Guild verification'),
 sealAuditCounterRule:bi('末客只接验明真品，各品类都可递验。{cat}真品多付 {rate}%。仿品恕不签约。','The final buyer takes verified originals in any category. Genuine {cat} earn {rate}% extra. Copies are turned away.'),
 auditUnverified:bi('行会须先验明，才能签收。','The guild needs a verified appraisal before signing.'),
 auditRefused:bi('覆验认出仿品，行会不会收。','Guild verification identified an imitation and refused the lot.'),
 urgentMarket:bi('赶驿急售','Last coach'),
 urgentMarketCounterRule:bi('今日第二位卖家赶驿，现结货少 {rate}%，还能还价。熟铺保真货照常。','The second seller has a coach to catch. Their cash lot is {rate}% cheaper with room to haggle; certified orders stay unchanged.'),
 urgentLine:bi('赶驿急售，换现比留货要紧。','The seller has a coach to catch and values cash over stock.'),
 restorationFair:bi('炉匠今日在摊，今晚修整费七折。','Restorers are in town. Tonight’s work costs 30% less.'),
 proofSellerReply:bi('旧损确实在这儿。按你的价，我认了。','That wear is plain to see. I’ll take your price.'),
 proofBuyerReply:bi('有真品鉴宝签为凭，我就添这些。','That appraisal settles it. I’ll pay the extra.'),
 pledgeBuyerReply:bi('行，保签也一并给我，我留着作凭。','All right. Hand over the guarantee as well, for my records.'),
 pledge:bi('压上本店保签','Pledge the shop’s name'),
 pledgeRisk:bi('可按保签重新开价。行家会覆验，仿品可能丢单。散客也可能在闭店时追赔成交价的 45%。','A guarantee can support a higher asking price. Experts inspect. Imitations can lose the sale or cost 45% back at closing.'),
 pledgeExposure:bi('若被追赔，退 {refund} ◇，本单盈亏 {profit} ◇','If a refund is due: pay {refund} ◇ back, leaving {profit} ◇ profit/loss'),
 pledgeCaught:bi('连覆过的底色都没查，敢拿坊名作保？这价不谈了。','You pledged your name without checking the finish? This trade is over.'),
 pledgeReceipt:bi('本店保签已随货递出。','The shop’s guarantee went with the lot.'),
 refundLoss:bi('保签追赔','Guarantee refunds'),
 dragQuote:bi('向左推 · 递出这张价签','Slide left to hand over the tag'),
 lensSearch:bi('移动纹镜找落款，稳住镜面便可记入鉴宝签。','Move the lens to the seal and hold it steady to record it.'),
 lensFocus:bi('对准落款','Focus the seal'),
 lensNear:bi('近焦 · {n} 倍','Close focus · {n}×'),
 lensReturn:bi('回到落款','Back to the seal'),
 toolSetDown:bi('收起 · {key} / Esc','Set down · {key} / Esc'),
 lensHold:bi('稳住纹镜','Hold the lens steady'),
 referenceOpen:bi('摊开旧谱对照','Open the reference folio'),
 referenceSample:bi('旧谱 · 同款标准样','Folio · standard sample'),
 referenceObserved:bi('柜上 · 当前宝物','Counter · current lot'),
 referenceMarks:bi('沿边纹看接缝，再看内纹位置。拭尘可进一步核对底料。','Compare the joins in the border and the position of the inner mark. Brush the piece to check its material.'),
 referenceMaterial:bi('看同一处边口。旧修入胎，仿层翘边。','Compare the same edge. Repairs sit in the body. A false layer lifts.'),
 qualityAuthenticity:bi('真伪','Authenticity'),qualityCondition:bi('成色','Condition'),
 qualityUnknown:bi('待复核','Pending'),qualitySound:bi('完好','Sound'),qualityWorn:bi('有旧损','Worn'),
 qualityCopyDeal:bi('手上有仿制证据，可据此与卖家重谈仿件价。','The evidence supports challenging the seller for an imitation price.'),
 qualityWornDeal:bi('旧损可以夹进价签。买入并验明后，闭店时可以修整。','Attach the wear evidence to your price tag. Buy and verify the piece to restore it after closing.'),
 qualityRepairDeal:bi('旧修可以夹进价签。也可保留旧修痕，等收旧修真品的行家。','Attach the old repair to your offer, or preserve it for a buyer who collects mended originals.'),
 challengeOpen:bi('质询货情','Challenge the claim'),
 challengeChoose:bi('选一条证据递给卖家。指错扣 3 点声望，本次来访的质询机会用尽。','Put one finding to the seller. A wrong claim costs 3 reputation and uses your chance to challenge this visit.'),
 challengeRecord:bi('翻看已查到的线索','Review recorded clues'),
 challengeCoating:bi('外层翘起，露出异质底料','Raised coating over a different backing'),
 challengeSeal:bi('断纹错位，胎体却找不到相应断口','Broken mark on an intact body'),
 challengeAura:bi('内外灵气不同源','Aura differs between surface and core'),
 challengeRejected:bi('卖家驳回质询，声望 −3。','The seller rejects your claim. Reputation −3.'),
 challengeSellerReply:bi('这条证据撑不起你的说法。照原价谈吧。','That finding doesn’t support your claim. Let’s talk at the original price.'),
 guideCounterDeals:bi('先问来历或预算，再决定要不要递价。第一次试探后可以留用对方价，也可以再推一次价签。旧损或真品证据可以夹在价签上争取让步。','Ask about provenance or budget before pushing your tag. Keep their price after a probe or try once more. Attach proof of wear or authenticity to support a stronger bid.')
});
Object.assign(texts,{
 dealBuy:bi('收下','Buy'),dealSell:bi('成交','Sell'),dealPass:bi('送客','Pass'),
 openingPlans:bi('选择经营起点','Choose an opening'),
 openingStandard:bi('寻常开张','Standard'),openingAppraiser:bi('鉴宝开张','Appraiser'),openingStockkeeper:bi('宽仓开张','Stockkeeper'),
 openingStandardTerms:bi('{cash} 灵石 · 6 格库房','{cash} stones · 6 stock slots'),
 openingAppraiserTerms:bi('{cash} 灵石 · 开局可用灵犀针','{cash} stones · Spirit Needle unlocked'),
 openingStockkeeperTerms:bi('{cash} 灵石 · 10 格库房','{cash} stones · 10 stock slots'),
 openingRecord:bi('开局路线 · {name}','Opening · {name}'),
 replaySame:bi('同局再开','Replay this market'),
 pawnPawn:bi('抵押借 {n} ◇','Borrow {n} ◇'),
 pawnRedeem:bi('赎回 {n} ◇','Redeem for {n} ◇'),
 pawnRemains:bi('第 {day} 日闭店前须赎回 {n} ◇，逾期失去此物','Redeem for {n} ◇ before closing on day {day} or forfeit the lot'),
 pawnRisk:bi('今夜须赎回 {n} ◇。熄灯后未赎回的抵押品将被收走。','Redeem for {n} ◇ tonight. Unredeemed collateral is forfeited when you close.'),
 pawnFind:bi('查看抵押品','Show pledged item'),
 pawnShort:bi('赎回还差 {n} ◇','Short {n} ◇ for redemption'),
 pawnForfeitClose:bi('熄灯并放弃抵押品','Close and forfeit collateral'),
 pawnedTag:bi('已抵押','Pawned'),
 pawnedStock:bi('此件在抵押中，赎回才能交易。','Redeem this pledged lot before trading.'),
 pawnDueToday:bi('今夜赎回需 {n} ◇','Redemption due tonight: {n} ◇'),
 pawnLostYesterday:bi('未赎回的抵押品已被收走。','Unredeemed collateral was forfeited.'),
 pawnAdvance:bi('抵押借款','Cash advanced'),
 pawnRepayment:bi('赎回支出','Redemption paid'),
 pawnFee:bi('抵押利息','Interest paid'),
 pawnForfeited:bi('失去抵押品','Lots forfeited'),
 tradeIn:bi('旧货折抵','Trade in'),
 tradeInUnavailable:bi('这件货目前不能折抵。','This item is not eligible for trade-in.'),
 tradeInRule:bi('按真值的 72% 折抵同类真品。留货和陈列照常保留。','Get 72% of value as credit for a verified original in the same category. Held and displayed lots are kept.'),
 tradeInPrice:bi('折抵 {credit} ◇ · 实付 {pay} ◇','Credit {credit} ◇ · Pay {pay} ◇'),
 tradeInBalance:bi('交易后余 {n} ◇','Cash after trade {n} ◇'),
 tradeInConfirm:bi('折抵收货','Buy with trade-in'),
 tradeInReceipt:bi('{name} 折抵 {n} ◇','{name} traded in for {n} ◇'),
 tradeInLedger:bi('旧货折抵','Trade-in credit'),
 tradeInAffordable:bi('可用旧货折抵这笔货款。','A trade-in can cover part of this purchase.'),
 holdStock:bi('留货','Set aside'), releaseStock:bi('解留货签','Remove hold'),
 heldStock:bi('此件已留货。解签后才能成交。','This piece is set aside. Remove the hold to trade.'),
 heldTag:bi('已留货','Held'),
 heldNight:bi('留货中 · 解签后可清仓或托售','On hold · remove it to clear or consign'),
 heldTray:bi('合适的货已留在托盘。要卖时，打开货签解签。','Matching pieces are held in the tray. Select one and remove its hold to sell.'),
 heldDisplay:bi('展品已留货，成交前须解签。','The display piece is held. Remove the hold before selling.'),
 heldRent:bi('今晚还差 {n} 灵石。可解签清仓补足。','Short {n} spirit stones tonight. Remove a hold and clear stock to cover rent.'),
 heldLicense:bi('牌照费还差 {n} 灵石。可解签清仓补足。','The license is {n} spirit stones short. Remove a hold and clear stock to make up the difference.'),
 beforeSale:bi('本单盈亏 {n} ◇','Profit/loss on this sale: {n} ◇'),
 tomorrowSaleProfit:bi('按这口价卖出，预计盈亏 {n} ◇','At this offer, expected profit/loss: {n} ◇'),
 guideHold:bi('好货可以贴留货签，照常陈列，等到合适的买家再解签。解签后也能清仓、托售。','Set aside a piece while you wait for the right buyer. You can display it, then remove the hold to sell, clear, or consign.'),
 bidWithWear:bi('凭旧损压价','Bid with wear evidence'),
 draftCashShort:bi('手头还差 {n} ◇，先把报价往下调。','Short by {n} ◇. Lower your offer to afford it.'),
 draftRentShort:bi('成交后，今晚租金还差 {n} ◇。','After buying, tonight’s rent would be short by {n} ◇.'),
 counterNoStock:bi('匣里没有这位客人要收的品类。','Your stock does not include a category this buyer wants.'),
 counterOtherStock:bi('桌上这件不合需求；可从左侧换一件。','This piece does not match. Choose another from the stock tray.'),
 counterRefusedStock:bi('匣里有合适品类，但客人拒收已辨明的仿件。','You have the right category, but this buyer refuses confirmed imitations.'),
 counterPriceHeld:bi('另一件货留着议价，可从左侧换回。','An offer is held on another lot. Select it in the stock tray to resume.'),
 clearanceMargin:bi('清仓盈亏 {net} ◇','Clearance profit/loss {net} ◇'),
 consignmentComparison:bi('托售成交比清仓多收 {n} ◇','If sold, consignment pays {n} ◇ more'),
 consignmentRentBlocked:bi('先补足今晚租金，再考虑托售。','Cover tonight’s rent before consigning stock.'),
 repairClearanceEven:bi('修整再清仓，扣工钱后与直接清仓相同','After the fee, restoring and clearing pays the same'),
 repairClearanceLess:bi('修整再清仓，扣工钱后少收 {n} ◇','After the fee, restoring and clearing pays {n} ◇ less'),
 repairClearanceMore:bi('修整再清仓，扣工钱后多收 {n} ◇','After the fee, restoring and clearing pays {n} ◇ more'),
 cashFromStock:bi('去库房筹款','Raise cash from stock'),
 cashRecovered:bi('卖这一件就能补足缺口','This sale covers the shortfall'),
 receiptDisplay:bi('陈列到明日','Display for tomorrow'),receiptUnlist:bi('撤回陈列','Remove from display'),
 receiptDisplayed:bi('已陈列 · 会影响明日来客','On display for tomorrow’s visitors'),
 inspectionCost:bi('首次使用消耗 1 点心神','First use costs 1 focus'),
 consignmentTitle:bi('坊市托售','Market consignment'),
 consignmentHint:bi('每晚托售一件验明的真品。明早按行情结算，落空则退回库存。','Consign one verified original each night. The market settles at dawn and returns an unsold lot.'),
 consignmentQuote:bi('托售 {n} ◇ · {chance}%','Consign {n} ◇ · {chance}%'),
 consignmentCancel:bi('撤回托售','Cancel consignment'),
 consignmentQueued:bi('已托售 · 明早 {n} ◇ · 成交机会 {chance}%','Consigned · {n} ◇ at dawn · {chance}% chance'),
 consignmentSold:bi('坊市来信 · {name} 已售出，收入 {n} ◇','Market note · {name} sold for {n} ◇'),
 consignmentReturned:bi('坊市来信 · {name} 未成交，已退回库存','Market note · {name} was returned to stock'),
 placeOnDesk:bi('摆上桌','Put on desk'),displayShort:bi('陈列','Display'),takeDisplayShort:bi('撤展','Remove'),
 stockFilter:bi('筛选库存','Filter stock'),
 stockAll:bi('全部','All'),stockWanted:bi('本客需求','Wanted'),stockHeld:bi('留货','Held'),
 stockNoHeld:bi('暂时没有留货。','Nothing set aside.'),
 stockNoWanted:bi('没有合这位客人需求的品类。','This buyer wants a different category.'),
 stockRefused:bi('拒收','Refused'),stockReady:bi('可成交','Ready to sell'),
 assessmentStamp:bi('已验','READ'),receivedStamp:bi('入库','IN'),soldStamp:bi('售出','SOLD'),
 trayOnDesk:bi('台上','On desk'),
 openingGoal:bi('七天攒够 300 灵石，拿下照尘阁的牌照。','Earn 300 spirit stones in seven days to secure your shop license.'),
 futureReferred:bi('坊市传闻 · 明日第一位买家愿为验明真品多付 12%。','Word in the market · Tomorrow’s first buyer offers 12% extra for verified originals.'),
 futureWary:bi('坊市传闻 · 明日第一位买家只收验明真品，出价低 8%。','Word in the market · Tomorrow’s first buyer buys verified originals only, at an 8% discount.'),
 referredGreeting:bi('听说你识破了{name}上的把戏。{cat}里验明的真品，我愿多付一成二。','I heard you saw through that {name}. For verified originals in {cat}, I’ll pay 12% extra.'),
 waryGreeting:bi('昨日{name}的事我听说了。{cat}我只收验明的真品，出价低八个点。','I heard what happened with that {name}. For {cat}, I only take verified originals, at 8% below my usual price.'),
 waryUnverified:bi('这位买家只收验明的真品。','This buyer only takes verified originals.'),
 waryRefused:bi('这件是仿品，客人不收。','The buyer will not take this imitation.'),
 replayTitle:bi('凭报码开档','Play a market code'),
 replayStart:bi('按报码开门','Open this market'),
 replayLabel:bi('坊市报码','Market code'),
 replayInvalid:bi('报码有误，请核对字母和数字。','Invalid code. Check the letters and digits.'),
 replayHint:bi('相同报码有同一批货和初始行情，来客会随你的经营改变。','The same code starts with the same wares and opening market. Your choices affect later visits.'),
 replayCopied:bi('已复制坊市报码','Market code copied'),
 replaySelect:bi('已选中报码，可以手动复制。','Code selected. Copy it manually.'),
 copyReplay:bi('复制报码','Copy code'),
 weekMoment:bi('一周记事','A story from the week'),
 momentTreasure:bi('第 {day} 日，验出的{name}终于遇到识货人。这笔赚了 {n} 灵石。','Day {day}: the hidden treasure in {name} found a buyer. Profit: {n} spirit stones.'),
 momentReferred:bi('第 {day} 日，你凭证据识破了{name}的仿造。第二天的第一位买家愿给验明的真品加价。','Day {day}: your evidence exposed an imitation {name}. The next day’s first buyer offered more for verified originals.'),
 momentWary:bi('第 {day} 日，你对{name}的质询被驳回。第二天的第一位买家只肯低价收验明的真品。','Day {day}: your challenge to {name} was rejected. The next day’s first buyer wanted verified originals at a discount.'),
 guideWord:bi('质询结果会传到坊市。每天以最后一次质询为准，影响次日第一位买家的收货条件。','Word of your challenges travels. The last challenge each day affects what tomorrow’s first buyer will take.')
});
const api={CFG,openings,bi,categories,goods,people,texts,rng,market,trueValue,lotCost,guaranteeRefund,restorationFee,capacity,maxChecks,operatingFee,create,replayCode,replaySeed,marketTalk,visitor,currentItem,accepts,offer,proposal,guestTrust,bargainingRoom,quoteTerms,submitQuote,askGuest,budgetHint,saleRestriction,bundleCustomer,inspectStatus,inspect,judge,verify,assessmentStatus,assess,clearanceOffer,consignmentOffer,consign,pawnOffer,pawnStock,redeemPawn,haggle,tradeInOptions,trade:shopTrade,next,upgrade,restoreStock,dayNet,clear,holdStock,sleep,valid,restore,evidence,observedQuality,estimate,canExpose,expose,challengeReasons,challenge,displayItem,previewDisplay,commissionForecast,commissionView,commissionBonus,commissionStock,marketEvent,marketPremium,buyerProfile,buyerForecast,patronPremium,sources,tradeSource,setTradeSource,reviewCases,availableStock,counterStock,nextTradeLot,continueTrade};
root.DustJade=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);

