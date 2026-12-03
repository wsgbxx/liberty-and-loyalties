'use strict';

const storyChapters={
  washington:[
    ['1776','crossing','渡河','Crossing the Delaware','圣诞夜，大陆军冒着寒风和冰凌渡过特拉华河。华盛顿的目标是黎明前抵达特伦顿，趁守军来不及集结时进攻。','On Christmas night, the Continental Army crossed an icy Delaware. Washington aimed to reach Trenton before its garrison could assemble.','https://www.mountvernon.org/george-washington/the-revolutionary-war/washingtons-revolutionary-war-battles/the-trenton-princeton-campaign/10-facts-about-washingtons-crossing-of-the-delaware-river'],
    ['1776','trenton','特伦顿的清晨','Morning at Trenton','三路渡河计划只有华盛顿率领的一路成功。部队仍在次日清晨发动进攻，俘获大批黑森士兵，也让接连败退的大陆军重新看到机会。','Only Washington’s column completed the planned crossing. Its morning attack captured hundreds of Hessian troops and restored confidence after a string of defeats.','https://www.mountvernon.org/george-washington/the-revolutionary-war/washingtons-revolutionary-war-battles/the-trenton-princeton-campaign']
  ],
  franklin:[
    ['1752','electricity','湿线与钥匙','A wet string and a key','富兰克林在给彼得·科林森的信中描述了风筝实验。雨水打湿的线可以传导电荷，人能从钥匙上看到火花。后世画作将这次实验画成一场风暴中的戏剧。','Franklin described the kite experiment in a letter to Peter Collinson. A rain-soaked string could conduct charge to the key. Later artists turned the account into a drama in a storm.','https://founders.archives.gov/documents/Franklin/01-04-02-0135'],
    ['1778','treaty','在巴黎争取盟友','An ally in Paris','数十年后，富兰克林以美国代表的身份住在法国。他与另外两位美国外交官签下法美同盟条约，独立战争由此正式多了一个欧洲盟友。','Decades later, Franklin was an American envoy in France. He and two fellow diplomats signed the Treaty of Alliance, bringing a European ally formally into the war.','https://guides.loc.gov/treaty-of-alliance-with-france']
  ],
  jefferson:[
    ['1776','declaration','交给国会的草稿','A draft for Congress','大陆会议任命五人起草《独立宣言》。杰斐逊写出初稿，同僚和国会先后作了修改。特朗布尔的画记录的是提交草案的场景。','Congress appointed five delegates to draft the Declaration. Jefferson produced the first draft, and his colleagues and Congress revised it. Trumbull painted the presentation of that draft.','https://www.archives.gov/founding-docs/declaration/how-did-it-happen'],
    ['1800','jefferson','独立之后的两面','Two sides of independence','宣言中的平等语言影响了后来的改革者。杰斐逊一生奴役了数百人，这一事实也让后来者不断追问，当时的自由承诺究竟能惠及谁。','The Declaration’s language of equality inspired later reformers. Jefferson enslaved hundreds of people during his life, a fact that raises the question of whom its promises reached at the time.','https://www.monticello.org/slavery/']
  ],
  hamilton:[
    ['1777–1795','hamilton','从军营走向财政部','From camp to Treasury','汉密尔顿在华盛顿身边起草军令，后来在约克镇指挥夺取一道英军堡垒。新政府成立后，他出任首任财政部长，提出由联邦承担各州战争债务。','Hamilton drafted military orders for Washington and later led an assault on a British redoubt at Yorktown. As the first secretary of the Treasury, he proposed that the federal government assume state war debts.','https://home.treasury.gov/about/history/prior-secretaries/alexander-hamilton-1789-1795'],
    ['1804','duel','威霍肯的黎明','Dawn at Weehawken','多年政治冲突后，副总统阿伦·伯尔要求汉密尔顿收回冒犯，两人通过书信交涉未果。决斗发生在哈德逊河对岸，汉密尔顿中枪，第二天去世。','After years of political rivalry, Vice President Aaron Burr sought a retraction. Their exchange of letters failed to settle the dispute. Hamilton was shot across the Hudson and died the next day.','https://www.nps.gov/articles/000/hamilton-burr-duel.htm']
  ],
  paine:[
    ['1776','sense','小册子出了印刷铺','The pamphlet leaves the press','《常识》在费城匿名刊行。潘恩用普通读者熟悉的比喻质问世袭君主制，并把独立写成眼前可以作出的政治选择。','Common Sense appeared anonymously in Philadelphia. Paine used familiar comparisons to question hereditary monarchy and presented independence as a decision readers could make in their own time.','https://www.loc.gov/item/06043097/'],
    ['1776','paine','退兵时写给士兵的话','Words during a retreat','大陆军撤过新泽西时，潘恩动笔写《美国危机》。这一次，他的读者包括担忧队友在服役期满后退伍、战事难以为继的士兵。','As the Continental Army retreated through New Jersey, Paine began The American Crisis. His readers included soldiers facing expiring enlistments and the possibility of defeat.','https://www.loc.gov/item/rc01003224/']
  ],
  henry:[
    ['1775','speech','里士满的一场表决','A vote in Richmond','弗吉尼亚代表在圣约翰教堂争论是否组织武装。帕特里克·亨利发言支持备战，代表们随后通过决议。','Virginia delegates debated whether to organize armed resistance at St. John’s Church. Patrick Henry spoke for military preparations, and the convention approved the resolution.','https://www.historicstjohnschurch.org/patrick-henry'],
    ['1817','henry','后来写下的名句','The words remembered later','流传最广的“给我自由，否则给我死亡”版本出自威廉·沃特在 1817 年出版的传记。他借助亲历者回忆重建演说，距离集会已经四十多年。','The familiar wording of “Give me liberty, or give me death!” comes from William Wirt’s 1817 biography. He reconstructed the speech from recollections more than forty years after the convention.','https://en.wikisource.org/wiki/Sketches_of_the_Life_and_Character_of_Patrick_Henry']
  ],
  revere:[
    ['约 1768 / c. 1768','revere','银匠的工作台','The silversmith’s bench','科普利画下里维尔时，他还因银器手艺为波士顿人所知。画里手边的茶壶和工具属于这个港口城市的生意日常。','When Copley painted Revere, Boston knew him for his silverwork. The teapot and tools in the portrait belong to the daily commerce of a port city.','https://collections.mfa.org/objects/32401'],
    ['1775','ride','一个夜晚，几条路线','One night, several riders','里维尔和威廉·道斯从不同路线前往列克星敦传递警讯。里维尔后来被英军巡逻队扣下，塞缪尔·普雷斯科特继续把消息送到康科德。','Revere and William Dawes took different routes to Lexington to raise the alarm. A British patrol stopped Revere, and Samuel Prescott carried the warning on to Concord.','https://www.nps.gov/mima/learn/historyculture/paul-revere.htm']
  ],
  lafayette:[
    ['1777','lafayette','十九岁的跨洋志愿者','A volunteer at nineteen','拉法耶特自筹船只来到北美。大陆会议任命他为少将。他在布兰迪万受伤，休养后回到军队，逐渐取得华盛顿的信任。','Lafayette arranged his own passage to North America. Congress commissioned him a major general. Wounded at Brandywine, he recovered and returned to serve alongside Washington.','https://www.battlefields.org/learn/biographies/marquis-de-lafayette'],
    ['1781','yorktown','约克镇的海陆合围','The ring closes at Yorktown','拉法耶特的部队留在弗吉尼亚牵制康沃利斯。随后，法国舰队封住切萨皮克湾，与赶到的法美陆军一起切断英军退路。','Lafayette’s troops stayed in Virginia to contain Cornwallis. The French fleet then closed Chesapeake Bay while arriving American and French forces surrounded the British by land.','https://www.nps.gov/york/learn/historyculture/siege-of-yorktown.htm']
  ],
  george:[
    ['1775','petition','送往伦敦的请愿书','A petition sent to London','枪声响起后，大陆会议仍派人将《橄榄枝请愿书》送往伦敦，请求国王调解。乔治三世宣布殖民地处于公开叛乱，请愿未能开启谈判。','Even after fighting began, Congress sent the Olive Branch Petition to London seeking the king’s intervention. George III declared the colonies in open rebellion, and the appeal opened no negotiations.','https://visit.archives.gov/whats-on/explore-exhibits/olive-branch-petition'],
    ['1783','george','王座失去十三个殖民地','The Crown loses thirteen colonies','战争从北美扩展成法国、西班牙和英国之间的全球冲突。巴黎和约承认美国独立，英王仍统治包括加拿大在内的其他北美领地。','The war widened into a global conflict involving France, Spain and Britain. The Treaty of Paris recognized American independence. The Crown retained other North American possessions, including Canada.','https://www.archives.gov/milestone-documents/treaty-of-paris']
  ],
  arnold:[
    ['1777','saratoga','萨拉托加留下的伤','A wound at Saratoga','阿诺德参加了萨拉托加战役，在一次冲锋中腿部重伤。英军随后投降，殖民地军队的战果成为法国决定公开结盟的重要背景。','Arnold fought at Saratoga and was badly wounded in the leg during an assault. The British surrendered soon afterward, and the victory helped persuade France to ally openly with the Americans.','https://www.nps.gov/sara/learn/historyculture/the-battles-of-saratoga.htm'],
    ['1780','arnold','西点要塞的秘密交易','The West Point bargain','阿诺德接管西点要塞后，秘密向英方提出交出据点。英国军官约翰·安德烈被捕，身上带有相关文件，计划暴露。阿诺德逃到了英军一方。','After taking command at West Point, Arnold secretly offered the post to the British. Major John André was captured carrying documents that exposed the plan, and Arnold escaped to British lines.','https://www.americanrevolutioninstitute.org/wp-content/uploads/2023/09/Timeline-of-Benedict-Arnolds-LIfe.pdf']
  ],
  louis:[
    ['1778','louis','凡尔赛的决定','The decision at Versailles','法国在七年战争后失去了大片北美领地。路易十六的政府选择与美国结盟，既给美国提供军事支持，也借此削弱英国的力量。','France had lost much of its North American empire after the Seven Years’ War. Louis XVI’s government chose an American alliance to provide military support and weaken Britain.','https://guides.loc.gov/treaty-of-alliance-with-france'],
    ['1778–1781','yorktown','从纸面到海上','From treaty to fleet','结盟之后，法国派出远征军和舰队。1781 年，德格拉斯舰队封住切萨皮克湾，法国和美国的陆军最终在约克镇迫使英军投降。','France followed the treaty with an expeditionary army and fleet. In 1781 de Grasse closed Chesapeake Bay, while French and American forces compelled the British surrender at Yorktown.','https://www.nps.gov/york/learn/historyculture/siege-of-yorktown.htm']
  ]
};

function archiveHtml(id){
  const character=C[id];
  const nav=`<header class="story-nav">
    ${character?`<button class="btn" data-story="">← ${tr('All stories','全部人物')}</button>`:`<h2>${tr('Stories of the Revolution','独立战争人物志')}</h2>`}
    <div class="dialog-actions">${dialogLanguageButton()}<button class="btn" data-close>${tr('Close ×','关闭 ×')}</button></div>
  </header>`;
  if(!character){
    return nav+`<div class="story-index">${CHARS.map(c=>`<button class="story-tile" data-story="${c.id}">
      ${portraitArtwork(c)}<span><small>${esc(tr(c.faction,chineseFactions[c.faction]))}</small><strong>${esc(characterName(c))}</strong></span>
    </button>`).join('')}</div>`;
  }
  const chapters=storyChapters[id];
  const next=CHARS[(CHARS.indexOf(character)+1)%CHARS.length];
  const figures=chapters.map(([year,art,zhTitle,enTitle,zhText,enText,source])=>`
    <section class="story-chapter">
      <figure><img src="art/stories/${art}.webp" alt="${esc(tr(enTitle,zhTitle))}"></figure>
      <div class="story-chapter-copy"><time>${esc(year.split(' / ')[isChinese()?0:year.includes(' / ')?1:0])}</time>
      <h3>${esc(tr(enTitle,zhTitle))}</h3><p>${esc(tr(enText,zhText))}</p>
      <a href="${source}" target="_blank" rel="noopener noreferrer">${tr('Read the historical source ↗','阅读史料 ↗')}</a></div>
    </section>`).join('');
  return nav+`<article class="story-article"><header class="story-title"><h2>${esc(characterName(character))}</h2>
    <span>${esc(tr(character.faction,chineseFactions[character.faction]))}</span></header>
    ${figures}
    <footer><button class="btn" data-story="${next.id}">${esc(characterName(next))} →</button></footer></article>`;
}
