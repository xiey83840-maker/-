/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface EndingDetails {
  id: string;
  title: string;
  suffix: string; // "Bad End" | "Normal End" | "True End"
  subtitle: string;
  paragraph: string;
  bgImage: string;
  themeColor: string; // e.g. text-red-500, etc.
}

export const ENDINGS: { [key: string]: EndingDetails } = {
  ending1: {
    id: 'ending1',
    title: '结局一：永恒的禁锢',
    suffix: 'Bad End',
    subtitle: '被历史尘埃封禁的疯狂亡魂',
    paragraph: '你无法承受黑死病历史的绝望幻象，精神在万千鞭笞者自残的狂吼与漫天枯鼠的包围中瞬间彻底崩碎。你疯狂地用身体和石块撞击紧闭的尘封石窗，直至筋疲力尽地瘫倒在寒冰般的地板上。\n\n你紧捂着双目，但脑海中重叠呼号着的尖叫永远无法离去。你的皮肤上开始突起一颗枚诡异、虚幻的黑斑——正如数个世纪前倒卧在此地的濒死领主。你的意识渐渐涣散，直至虚无。\n\n你的肉身风化融入尘泥，成为了这座古老宅地中徘徊着的无数无主荒灵之一。数百年后，若有下一个无知的探路勇客再度咬紧牙关，推开这扇橡门，他终会在发霉的墙角下，看到一具身披二十一世纪怪诞尼龙衣装、姿态扭曲的白骨死灰……',
    bgImage: '/src/assets/images/cover_art_1779479409585.png',
    themeColor: '#ef4444' // red
  },
  ending2: {
    id: 'ending2',
    title: '结局二：迷信的牺牲品',
    suffix: 'Normal End',
    subtitle: '笼罩在彩衣笛影中的无声牺牲',
    paragraph: '你虽有一身求生的警觉，心中却未免依然充溢着旧中世纪人类愚昧与战栗的枷锁。当面对虚无的死神镰刀、肆虐的百万烈鼠或咆哮而来的魔咒风暴时，你做出了盲信超自然驱逐或盲目拼尽蛮力强攻的冲动。不论你是否接触到了开门的黄金钥匙，你的身躯与精神，皆在瞬间被贪婪、惊慌、相互咬食的猩红黑鼠巨浪与无穷黑死怨毒暴风轰然淹没……\n\n在坠入深井死水的最后一瞬，你的极寒耳根之后，仿佛虚无地听到了地窖更深幽处传来哈梅尔彩衣吹笛人那清凄、微弱而带着尖声玩弄嘲弄气息的悠然长木笛声……\n\n你虽怀揣着黄金钥匙，你的躯壳和灵魂却终究永远迷失在欧洲浩渺的灾难黑雾之中，至死不悟……',
    bgImage: '/src/assets/images/cover_art_1779479409585.png',
    themeColor: '#f97316' // orange
  },
  ending3: {
    id: 'ending3',
    title: '结局三：破晓的生还者',
    suffix: 'True End',
    subtitle: '理性与科学真理的永恒黎明',
    paragraph: '面对卷卷撕天裂地的黑死怨魂龙卷、历史盲群无知的怒吼，你巍然伫立、无畏折风，将领主绝笔中所刻印的“理智、卫生、科学、互信”之不灭真理紧紧贴伏在起伏剧烈的心胸，引腔放声，朝着满天神佛和恶狼烈风长吟！\n\n那信中包含着对自然的明智发现，在虚妄的时空里有如千万千瓦神圣刺眼的圣堂炬火。黑死积怨的风雾在这理性之声狂轰下，仿佛烈日寒霜、烈油雪泥，在一道道绝望、战栗的哀呼挣扎声里疯狂退散、蒸发流逝！所有的灵雾在金蔷薇大门前的台阶上，退却成了一地无声尘沙……\n\n古宅的那扇百年封死的最终厚实铁门发出咔嚓地狂烈自鸣，朝外轰然倒退敞开！一阵带着春草气息、极度温润和煦的破晓初阳，洒落在你那战栗、疲惫而满是热泪的面颊之上……\n\n你听到遥远远方的地底里，传来了一声清脆、柔婉的悠扬木笛，这一次没有了诱骗，是重归古里哈梅尔的吹笛之主，在以悠然之声，为你这不屈不挠、崇尚求真理智的现代冒险家鸣奏的释仇送行曲……\n\n你走出了宅第。你不仅携带着那枚代表科学的“黄金钥匙”，更握紧了那张将黑死病中无辜民生之挣扎、呼求科学理性的觉醒手稿。你将把它连同人类在深渊绝壁中磨砺出的无畏之智，昂首带回了你身处的璀璨科学后世！',
    bgImage: '/src/assets/images/cover_art_1779479409585.png',
    themeColor: '#22c55e' // green
  }
};

export function getPsychologicalProfile(r: number, s: number, e: number, c: number): { title: string; desc: string } {
  // Determine dominant pairing:
  const isRational = r >= s;
  const isExploration = e >= c;

  if (isRational && isExploration) {
    return {
      title: '启蒙理性的先行者',
      desc: '你面对突如其来的诡异与黑雾，不溺迷神鬼，在历史黑暗的泥沼中执着寻找文献、事实和科学真相。你拥有打破虚伪神圣权威和打破迷信成见的伟人气魄，是一个高洁不屈的理性探索家。'
    };
  } else if (!isRational && isExploration) {
    return {
      title: '直觉灵性的流浪客',
      desc: '你的心灵如草药的缕缕幽芬般极具直觉和同情。你更倾向于用感性的眼眸去同情黑死病时期悲剧的女巫、受折的孩童甚至流离的吹笛行者。你敏锐、浪漫，但你仍保有一颗在危机长廊中拼死破击砸窗的可贵探索意志。'
    };
  } else if (!isRational && !isExploration) {
    return {
      title: '虔诚传统的回避者',
      desc: '你在风吹草动的阴冷地下深井极度相信规则和对权威（不论是古老巫医的草粉法案还是教堂的圣徽十字架）的虔诚崇奉。相比自我冒险，你更渴望在一层安逸保守的躯廓下获得内心的宁静恩许。你敬重过去，同时也承载着时代保守印记沉重的影子。'
    };
  } else {
    // isRational && !isExploration
    return {
      title: '冷静孤立的观察家',
      desc: '比起盲动的探索，你更看重以稳重的情调隔离危险。你善于研判当下的损益，冷眼端详狂热。你不盲信任何奇迹疗物，是一个崇奉客观、逻辑、深居书房里孤舟独行的智慧研判家。'
    };
  }
}
