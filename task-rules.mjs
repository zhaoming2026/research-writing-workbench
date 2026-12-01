export function selectTasks(data, ids) {
  const tasks = ids.map(id => data.tasks.find(task => task.id === String(id).padStart(2, '0')));
  if (tasks.some(task => !task) || new Set(tasks).size !== tasks.length) {
    throw Error('功能选择包含未知或重复编号。');
  }
  for (const { task_ids: [a, b], reason } of data.conflicts) {
    if (tasks.some(t => t.id === a) && tasks.some(t => t.id === b)) {
      throw Error('功能 ' + a + ' 与 ' + b + ' 的目标冲突（' + reason + '），请分别处理。');
    }
  }
  return tasks;
}

export function orderTasks(tasks) {
  const ids = tasks.map(t => t.id);
  const order = ids.includes('01') || ids.includes('03')
    ? ['04', '08', '11', '01', '03', '07', '10', '05', '06', '09']
    : ids.includes('02') ? ['07', '10', '05', '06', '02', '08', '11', '09']
      : ['04', '07', '08', '05', '06', '10', '11', '09'];
  const rank = task => order.includes(task.id) ? order.indexOf(task.id) : 100 + Number(task.id);
  return [...tasks].sort((a, b) => rank(a) - rank(b));
}

function section(text, names) {
  const heading = /^\s*(?:#{1,6}\s*)?(?:\d+(?:\.\d+)*[.)、]?\s*)?(Abstract|摘要|关键词|Keywords|Introduction|引言|Methods?|Methodology|Materials and Methods|方法|材料与方法|实验方法|计算方法|Results?|结果|Discussion|讨论|Conclusions?|结论|References|参考文献)(?=\s|[:：]|$)\s*[:：]?\s*(.*)$/i;
  const lines = [];
  let active = false;
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(heading);
    if (!match) {
      if (active) lines.push(line);
      continue;
    }
    if (active) break;
    if (names.includes(match[1].toLowerCase())) {
      active = true;
      lines.push(match[2]);
    }
  }
  return lines.join('\n').trim();
}

export function bindTemplate(template, profile, text, material = text) {
  const values = {
    field: profile.field,
    research_direction: profile.research_direction,
    venue_scope: profile.target_venue || profile.field + '领域的学术期刊或会议规范',
    glossary_examples: '本研究的专有名词、关键方法与通用缩写',
    input_text: text,
    abstract: section(material, ['abstract', '摘要']) || '未定位到单独摘要。检查本次完整材料，缺少时说明，不编造。',
    methodology: section(material, ['method', 'methods', 'methodology', 'materials and methods', '方法', '材料与方法', '实验方法', '计算方法']) || text,
  };
  return '研究领域：' + values.field + '\n具体研究方向：' + values.research_direction + '\n\n'
    + template.replace(/\{\{(\w+)\}\}/g, (full, name) => values[name] ?? full);
}
