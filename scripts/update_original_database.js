import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 读取原始数据和带有杯子类型的数据
const originalPath = path.join(__dirname, '../src/data/cocktails_final_structured.json');
const withGlassPath = path.join(__dirname, '../src/data/cocktails_final_with_glass.json');

const originalData = JSON.parse(fs.readFileSync(originalPath, 'utf8'));
const withGlassData = JSON.parse(fs.readFileSync(withGlassPath, 'utf8'));

// 创建杯子类型映射
const glassTypeMap = {};
withGlassData.forEach(cocktail => {
  glassTypeMap[cocktail.name] = cocktail.glassType;
});

// 为原始数据添加杯子类型字段
const updatedData = originalData.map(cocktail => {
  const glassType = glassTypeMap[cocktail.name] || 'Unknown';
  return {
    ...cocktail,
    glassType: glassType
  };
});

// 统计最终结果
const finalStats = {};
updatedData.forEach(cocktail => {
  finalStats[cocktail.glassType] = (finalStats[cocktail.glassType] || 0) + 1;
});

console.log('=== 最终杯子类型统计 ===');
Object.entries(finalStats).sort((a, b) => b[1] - a[1]).forEach(([type, count]) => {
  const percentage = ((count / updatedData.length) * 100).toFixed(1);
  console.log(`${type}: ${count} 款 (${percentage}%)`);
});

console.log(`\n总计: ${updatedData.length} 款鸡尾酒`);
console.log(`识别率: ${((Object.keys(finalStats).filter(k => k !== 'Unknown').reduce((sum, k) => sum + finalStats[k], 0) / updatedData.length) * 100).toFixed(1)}%`);

// 备份原始文件
const backupPath = path.join(__dirname, '../src/data/cocktails_final_structured_backup.json');
fs.writeFileSync(backupPath, JSON.stringify(originalData, null, 2));
console.log(`\n已备份原始文件到: ${backupPath}`);

// 更新原始文件
fs.writeFileSync(originalPath, JSON.stringify(updatedData, null, 2));
console.log(`已更新原始文件: ${originalPath}`);

// 创建杯子类型说明文档
const glassDescriptions = {
  'Cocktail Glass': '经典的V形鸡尾酒杯，适合各种过滤后的鸡尾酒',
  'Old Fashioned Glass': '短而宽的威士忌杯，适合加冰饮用的鸡尾酒',
  'Highball Glass': '高身直筒杯，适合长饮和含气饮料',
  'Flute Glass': '细长的香槟杯，适合含气泡的鸡尾酒',
  'Martini Glass': 'V形马天尼杯，经典马天尼专用',
  'Coupe Glass': '浅碟形香槟杯，适合古典鸡尾酒',
  'Shot Glass': '小量烈酒杯，用于短饮',
  'Margarita Glass': '玛格丽特特制杯，阶梯状设计',
  'Mug/Terracotta': '马克杯或陶土杯，适合热饮或特殊鸡尾酒',
  'Mixing Glass': '调酒杯，有时也直接饮用',
  'Copper Mug': '铜马克杯，莫斯科骡子专用',
  'Julep Cup': '朱莉普杯，薄荷朱莉普专用',
  'Hurricane Glass': '飓风杯，热带鸡尾酒常用',
  'Wine Glass': '葡萄酒杯，适合桑格利亚等',
  'Irish Coffee Mug': '爱尔兰咖啡杯，耐热设计',
  'Tiki Mug': '提基杯，热带风情鸡尾酒',
  'Unknown': '未识别的杯子类型'
};

const docPath = path.join(__dirname, '../src/data/glass_types.md');
let docContent = '# 鸡尾酒杯子类型说明\n\n';
docContent += `总计 ${updatedData.length} 款鸡尾酒，识别率 ${((Object.keys(finalStats).filter(k => k !== 'Unknown').reduce((sum, k) => sum + finalStats[k], 0) / updatedData.length) * 100).toFixed(1)}%\n\n`;
docContent += '## 杯子类型统计\n\n';
docContent += '| 杯子类型 | 数量 | 占比 | 说明 |\n';
docContent += '|---------|------|------|------|\n';

Object.entries(finalStats).sort((a, b) => b[1] - a[1]).forEach(([type, count]) => {
  const percentage = ((count / updatedData.length) * 100).toFixed(1);
  const description = glassDescriptions[type] || '暂无说明';
  docContent += `| ${type} | ${count} | ${percentage}% | ${description} |\n`;
});

docContent += '\n## 杯子类型详细说明\n\n';
Object.entries(glassDescriptions).forEach(([type, description]) => {
  const count = finalStats[type] || 0;
  docContent += `### ${type}\n`;
  docContent += `${description} (${count} 款鸡尾酒使用)\n\n`;
});

fs.writeFileSync(docPath, docContent);
console.log(`已创建杯子类型说明文档: ${docPath}`);