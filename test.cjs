const assert = require('node:assert/strict');
const { analyze, examples, sources } = require(process.argv[2] || './engine.js');

const scenarios = [
  ['雨前追肥案例', examples[0].text, ['fertilizer','sheet']],
  ['集中排水案例', examples[1].text, ['ditch']],
  ['绕流案例', examples[2].text, ['bypass','ditch']],
  ['单独漫流', '雨水以片流形式下坡。', ['sheet']],
  ['雨前追肥与汇流', '雨前刚追肥，坡地径流经田边沟渠入河。', ['fertilizer','ditch']],
  ['肯定的绕流表达', '坡地雨后出现分散的地表径流。径流没有经过缓冲带。', ['bypass']],
  ['否定施肥', '近期未施肥，径流经田边沟渠入河。', ['ditch']],
  ['否定绕流', '没有绕过缓冲带，沿地表均匀流向田边。', ['sheet']],
  ['联合否定条件', '农田雨前没有施肥，排水沟也没有径流。', []],
  ['沟在旁边', '排水沟只在旁边，雨水没流进去。', []],
  ['信息不足', '坡地雨后排水。', [], '信息不足'],
  ['绕流尚未确认', '不确定是否绕过缓冲带。', [], '待确认'],
  ['地下暗管', '降雨过后从地下暗管排水。', [], '地下排水'],
  ['沟渠口语', '径流经水泥沟流进小河。', ['ditch']],
  ['施肥口语', '肥料昨天撒的，刚下大雨。', ['fertilizer']],
  ['无关描述', '花盆今天换了新土。', [], '信息不足']
];

let failures = 0;
for (const [name, input, wanted, note] of scenarios) {
  try {
    const output = analyze(input);
    assert.deepEqual(output.recommendations.map(item => item.key), wanted);
    if (note) assert.ok(output.notes.some(value => value.includes(note)));
    for (const item of output.recommendations) {
      assert.ok(item.reason && item.check && sources[item.source].url.startsWith('https://'));
    }
    console.log(`PASS ${name}`);
  } catch (error) {
    failures += 1;
    console.error(`FAIL ${name}: ${error.message}`);
  }
}
console.log(`${scenarios.length - failures}/${scenarios.length} cases passed.`);
if (failures) process.exitCode = 1;
