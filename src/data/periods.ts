import type { HistoricalPeriod } from '../types/history';

export const PERIODS: HistoricalPeriod[] = [
  {
    id: 'new-democracy',
    order: 1,
    numeral: '第一卷',
    name: '新民主主义革命时期',
    shortName: '新民主主义革命',
    span: '1921 — 1949',
    startYear: 1921,
    endYear: 1949,
    theme: '浴血奋战 · 百折不挠',
    summary:
      '从南湖红船启航到天安门城楼庄严宣告，中国共产党团结带领中国人民历经北伐战争、土地革命战争、抗日战争、解放战争，推翻“三座大山”，实现民族独立和人民解放，建立中华人民共和国。',
    accentColor: '#8C1D18',
    sealText: '开天辟地',
  },
  {
    id: 'socialist-construction',
    order: 2,
    numeral: '第二卷',
    name: '社会主义革命和建设时期',
    shortName: '社会主义建设',
    span: '1949 — 1978',
    startYear: 1949,
    endYear: 1978,
    theme: '自力更生 · 发愤图强',
    summary:
      '新中国成立后，党领导人民完成土地改革与社会主义改造，确立社会主义基本制度，建立起独立的比较完整的工业体系和国民经济体系，取得“两弹一星”与重返联合国等重大成就。',
    accentColor: '#9E472A',
    sealText: '改天换地',
  },
  {
    id: 'reform-opening',
    order: 3,
    numeral: '第三卷',
    name: '改革开放和社会主义现代化建设新时期',
    shortName: '改革开放新时期',
    span: '1978 — 2012',
    startYear: 1978,
    endYear: 2012,
    theme: '解放思想 · 锐意进取',
    summary:
      '党的十一届三中全会开启改革开放历史新时期。党领导人民开创中国特色社会主义道路，建立社会主义市场经济体制，实现港澳回归、加入世贸组织、载人航天圆梦，综合国力实现历史性跃升。',
    accentColor: '#2F5D50',
    sealText: '翻天覆地',
  },
  {
    id: 'new-era',
    order: 4,
    numeral: '第四卷',
    name: '中国特色社会主义新时代',
    shortName: '中国特色社会主义新时代',
    span: '2012 — 至今',
    startYear: 2012,
    endYear: 2026,
    theme: '自信自强 · 守正创新',
    summary:
      '党的十八大以来，中国特色社会主义进入新时代。党团结带领全国各族人民如期打赢脱贫攻坚战、全面建成小康社会、实现第一个百年奋斗目标，迈上以中国式现代化全面推进民族复兴的新征程。',
    accentColor: '#7A2E3A',
    sealText: '复兴征程',
  },
];
