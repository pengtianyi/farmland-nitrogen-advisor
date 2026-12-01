(function (root) {
  'use strict';

  const sources = {
    national: {name: '农业面源污染治理与监督指导实施方案（试行）', agency: '生态环境部、农业农村部', url: 'https://www.mee.gov.cn/xxgk2018/xxgk/xxgk05/202103/t20210325_826163.html'},
    nutrient: {name: 'Nutrient Management', agency: '美国农业部自然资源保护局', url: 'https://www.nrcs.usda.gov/getting-assistance/other-topics/nutrient-management'},
    filter: {name: 'Filter Strip (393) Conservation Practice Standard', agency: '美国农业部自然资源保护局', url: 'https://www.nrcs.usda.gov/resources/guides-and-instructions/filter-strip-ac-393-conservation-practice-standard'},
    buffer: {name: '河湖生态缓冲带保护修复技术指南', agency: '生态环境部', url: 'https://www.mee.gov.cn/xxgk2018/xxgk/xxgk06/202112/W020211215541263714758.pdf#page=26'},
    load: {name: 'Nitrogen Load Calculations', agency: '美国地质调查局', url: 'https://pubs.usgs.gov/publication/dr1206/full#nitrogen-load-calculations'}
  };

  const labels = {
    fertilizer: {name: '近期施肥', samples: ['雨前刚追肥','前一天撒了尿素','刚刚施过肥','近期施入氮肥','昨天给地施肥','前两天刚撒完化肥','雨前施肥','最近追施氮肥','雨前计划施氮肥','暴雨前撒了肥料','昨天刚撒肥','强降雨前施肥','肥料昨天撒的']},
    sheet: {name: '坡面漫流', samples: ['坡面漫流入河','坡地雨后形成薄层径流','坡面径流分散漫流','沿地表均匀流向田边','雨水以片流形式下坡','田边出现分散地表径流','坡耕地沿田面漫流','雨后在坡面均匀流动','坡地出现漫流']},
    ditch: {name: '沟渠集中排水', samples: ['径流经田边沟渠入河','田间排水沟汇集径流','沿排水沟排入河道','地表水集中经沟排走','沟渠汇水直排小河','从田间排水渠流入河里','汇流至田边沟渠','排水沟接到河道','多块地排水汇入沟渠','排水汇入田边排水沟','经沟渠排入下游小河','径流经水泥沟流进小河','集中流入排水沟']},
    bypass: {name: '径流绕过缓冲带', samples: ['径流绕过缓冲带','沿车辙绕开植被带','顺缺口绕过草带','径流没有经过缓冲带','排水从旁路绕过缓冲带','水流从缓冲带边上绕行','径流穿过缺口直接入沟','缓冲带被绕开','沿缺口直接入河']}
  };

  const measures = {
    fertilizer: {title: '优化施肥时机与用量', stage: '源头控制', detail: '结合测土、作物需氮和降雨预报，复核施肥量与时机，评估分次施肥。', check: '核实肥料类型、施肥日期、地块用量和降雨记录。', source: 'nutrient'},
    sheet: {title: '评估植被缓冲带', stage: '坡面拦截', detail: '在具备布设空间的田边评估植被缓冲带，优先核对径流能否以分散流进入。', check: '核实下坡位置、坡度、汇流路径、可用宽度和植被维护条件。', source: 'filter'},
    ditch: {title: '评估生态沟渠', stage: '排水路径拦截', detail: '在已经形成集中排水的路径上，评估现有沟渠是否具备生态改造条件。', check: '核实汇水面积、流量、雨季排水能力、用地和沟渠维护条件。', source: 'buffer'},
    bypass: {title: '核查并修复径流绕流路径', stage: '径流路径复核', detail: '查找车辙、缺口或旁路。确认排水安全后，再评估分散汇流、修复连续植被或利用现有沟渠。', check: '雨中或雨后核实水流是否实际经过缓冲带，记录集中流和出水位置。', source: 'filter'}
  };

  const examples = [
    {name: '雨前追肥', text: '坡地雨后出现分散的地表径流。前一天撒了尿素，雨水沿田面漫流。'},
    {name: '沟渠集中排水', text: '几块农田的排水汇入田边排水沟，再经沟渠排入下游小河。'},
    {name: '缓冲带被绕过', text: '坡地雨后沿田面出现漫流，随后径流顺车辙绕过植被缓冲带，集中流入排水沟。'}
  ];

  function grams(value) {
    const chars = Array.from(value.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''));
    const result = new Set();
    for (let index = 0; index < chars.length - 1; index += 1) {
      result.add(chars.slice(index, index + 2).join(''));
      if (index < chars.length - 2) result.add(chars.slice(index, index + 3).join(''));
    }
    return result;
  }

  const prototypes = Object.fromEntries(Object.entries(labels).map(([key, label]) => [
    key, label.samples.map(grams)
  ]));

  function similarity(left, right) {
    let common = 0;
    for (const item of left) if (right.has(item)) common += 1;
    return left.size ? common * 2 / (left.size + right.size) : 0;
  }

  const explicitBypass = /(?:绕过|绕开|绕行).{0,7}(?:缓冲带|植被带|草带)|(?:缓冲带|植被带|草带).{0,5}(?:被绕开|被绕过|边上绕行)|(?:未|没|不)(?:有)?经过.{0,4}(?:缓冲带|植被带|草带)|(?:缺口|旁路|车辙).{0,8}(?:直排|直接入河|直入沟渠)/u;
  const unsupported = /(?:地下暗管|暗管排水|地下排水|地下渗漏|淋溶)/u;
  const uncertain = /(?:不确定|不清楚|还不清楚|尚不清楚|未核实|不知道|无法确认|有待确认|是否|疑似|可能)/u;
  const negations = /(?:没有|未曾|并未|从未|没有再|没再|未再|没|未)(?:进行|安排|计划|提前|再次|最近|近期)?(?:施(?:用|入|加)?(?:氮肥|肥料|化肥|尿素|肥)?|追(?:施|肥)|撒(?:施|了)?(?:氮肥|肥料|化肥|尿素|肥))|(?:没有|没|并未|未|不)(?:直接)?(?:流入|汇入|排入|进入|经由|顺着|流经|经过).{0,5}(?:沟渠|排水沟|排水渠|河道)|(?:没有|并未|未|不)(?:出现|发生|产生)?(?:漫流|片流)|(?:没有|没|并未|未|不)(?:遇到|发生)?(?:绕过|绕开|绕行)(?:.{0,6}?(?:缓冲带|植被带|草带))?/gu;
  const cue = {
    fertilizer: /施肥|施氮|追肥|施入|施过肥|尿素|撒.{0,4}(?:肥|氮)|肥料.{0,8}撒/u,
    sheet: /漫流|片流|薄层|(?:坡面|田面|地表).{0,6}(?:均匀|分散)|(?:均匀|分散).{0,6}(?:径流|坡面|田面|地表)|沿(?:地表|田面).{0,5}(?:流向|流动)/u,
    ditch: /(?:排水沟|沟渠|排水渠|水泥沟|田间沟|田边沟).{0,9}(?:排入|流入|流进|入河|直排|汇集|接到|汇水|排走)|(?:排入|汇入|流入|经|汇流至|集中|沿).{0,10}(?:排水沟|沟渠|排水渠|水泥沟|田边沟|田间沟)/u,
    bypass: /绕过|绕开|绕行|旁路|缺口|(?:未|没|不)(?:有)?经过/u
  };

  function analyze(text) {
    const parts = text.normalize('NFKC').split(/[，,。；;！？!?、\n]+/u).map(item => item.trim()).filter(Boolean);
    const signals = {};
    for (const part of parts) {
      const uncertainty = uncertain.exec(part);
      const confirmed = uncertainty ? part.slice(0, uncertainty.index) : part;
      const cleaned = confirmed.replace(/(?:近[期日]|最近|本周|当前)?(?:并|也)?(?:没有|并未|未)(?:任何)?(?:施肥|追肥|撒肥|施氮肥)(?:过|记录)?/gu, ' ')
        .replace(negations, ' ').replace(/(?:没有|无|未见)(?:可用|现有|明显)?(?:排水沟|沟渠|缓冲带)/gu, ' ')
        .replace(/(?:排水沟|沟渠|排水渠).{0,5}(?:(?:没有|没|无|未见)(?:径流|排水|水流)|只在旁边)/gu, ' ');
      const input = grams(cleaned);
      for (const [key, sampleSets] of Object.entries(prototypes)) {
        const direct = key === 'bypass' && explicitBypass.test(cleaned);
        if (!direct && !cue[key].test(cleaned)) continue;
        const score = direct ? 1 : Math.max(...sampleSets.map(sample => similarity(input, sample)));
        if (score >= (key === 'bypass' ? 0.35 : 0.27) && (!signals[key] || score > signals[key].score)) {
          signals[key] = {key, name: labels[key].name, evidence: part, score};
        }
      }
    }

    const order = ['bypass', 'fertilizer', 'ditch', 'sheet'];
    const picks = order.filter(key => signals[key] && !(key === 'sheet' && signals.bypass));
    const recommendations = picks.map(key => ({key, ...measures[key], reason: signals[key].evidence}));
    const notes = [];
    if (signals.bypass && signals.sheet) notes.push('同时识别到坡面径流和绕流。先核对绕流，暂缓把缓冲带列为独立候选。');
    if (parts.some(part => uncertain.test(part))) notes.push('有待确认的描述。建议补充现场观察后重新分析。');
    if (parts.some(part => unsupported.test(part))) notes.push('描述可能涉及地下排水或淋溶。当前措施库面向地表径流，请现场核实排水路径。');
    if (!recommendations.length && parts.length) notes.push('目前信息不足。请补充近期施肥情况、雨后水从哪里流出，以及是否经过沟渠或缓冲带。');
    return {signals: order.filter(key => signals[key]).map(key => signals[key]), recommendations, notes};
  }

  const api = {analyze, examples, sources};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.NitrogenAdvisor = api;
})(globalThis);
