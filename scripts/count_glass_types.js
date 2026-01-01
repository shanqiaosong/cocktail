import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 读取cocktail数据
const dataPath = path.join(__dirname, '../src/data/cocktails_final_structured.json');
const cocktails = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

// 统计glassType
const glassTypeCount = {};
const totalCocktails = cocktails.length;

cocktails.forEach(cocktail => {
  const glassType = cocktail.glassType;
  if (glassType) {
    glassTypeCount[glassType] = (glassTypeCount[glassType] || 0) + 1;
  }
});

// 按数量排序
const sortedGlassTypes = Object.entries(glassTypeCount)
  .sort((a, b) => b[1] - a[1]);

// 输出结果
console.log('=== Glass Type 统计结果 ===\n');
console.log(`总鸡尾酒数量: ${totalCocktails}`);
console.log(`Glass Type 种类: ${sortedGlassTypes.length}\n`);

console.log('各 Glass Type 使用次数:');
sortedGlassTypes.forEach(([glassType, count], index) => {
  const percentage = ((count / totalCocktails) * 100).toFixed(1);
  console.log(`${(index + 1).toString().padStart(2)}. ${glassType.padEnd(25)}: ${count.toString().padStart(3)} (${percentage}%)`);
});

// 保存统计结果到文件
const result = {
  totalCocktails,
  uniqueGlassTypes: sortedGlassTypes.length,
  glassTypeStats: Object.fromEntries(sortedGlassTypes),
  generatedAt: new Date().toISOString()
};

const outputPath = path.join(__dirname, '../src/data/glass_type_stats.json');
fs.writeFileSync(outputPath, JSON.stringify(result, null, 2));
console.log(`\n统计结果已保存到: ${outputPath}`);