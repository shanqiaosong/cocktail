import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 读取鸡尾酒数据
const cocktailsPath = path.join(__dirname, '../src/data/cocktails_final_structured.json');
const cocktails = JSON.parse(fs.readFileSync(cocktailsPath, 'utf8'));

// 杯子类型判断规则
const glassTypeRules = [
  {
    type: 'Cocktail Glass',
    keywords: ['cocktail glass', 'chilled cocktail glass', 'large cocktail glass', 'slim cocktail glass'],
    description: '经典的V形鸡尾酒杯'
  },
  {
    type: 'Old Fashioned Glass',
    keywords: ['old fashioned glass', 'double old fashioned glass', 'rocks glass'],
    description: '短而宽的威士忌杯'
  },
  {
    type: 'Highball Glass',
    keywords: ['highball glass', 'collins glass'],
    description: '高身直筒杯'
  },
  {
    type: 'Flute Glass',
    keywords: ['flute glass', 'champagne flute'],
    description: '细长的香槟杯'
  },
  {
    type: 'Martini Glass',
    keywords: ['martini glass', 'martini cocktail glass'],
    description: 'V形马天尼杯'
  },
  {
    type: 'Coupe Glass',
    keywords: ['coupe glass', 'champagne coupe'],
    description: '浅碟形香槟杯'
  },
  {
    type: 'Shot Glass',
    keywords: ['shot glass'],
    description: '小量烈酒杯'
  },
  {
    type: 'Margarita Glass',
    keywords: ['margarita glass'],
    description: '玛格丽特特制杯'
  },
  {
    type: 'Mug/Terracotta',
    keywords: ['mug', 'terracotta', 'clay'],
    description: '马克杯或陶土杯'
  },
  {
    type: 'Mixing Glass',
    keywords: ['mixing glass'],
    description: '调酒杯（通常用于调制，但有时也直接饮用）'
  }
];

// 判断杯子类型的函数
function determineGlassType(method) {
  if (!method) return 'Unknown';
  
  const methodLower = method.toLowerCase();
  
  // 按优先级检查杯子类型
  for (const rule of glassTypeRules) {
    for (const keyword of rule.keywords) {
      if (methodLower.includes(keyword.toLowerCase())) {
        return rule.type;
      }
    }
  }
  
  // 特殊情况判断
  if (methodLower.includes('strain into chilled') && !methodLower.includes('glass')) {
    return 'Cocktail Glass'; // 默认认为过滤到冰镇的是鸡尾酒杯
  }
  
  if (methodLower.includes('build in') || methodLower.includes('build all')) {
    // 如果是直接在杯中调制，需要看是否提到冰块
    if (methodLower.includes('ice')) {
      return 'Highball Glass'; // 默认认为加冰的直接调制是高身杯
    }
  }
  
  if (methodLower.includes('champagne') || methodLower.includes('prosecco')) {
    return 'Flute Glass';
  }
  
  if (methodLower.includes('serve on the rocks') || methodLower.includes('rocks')) {
    return 'Old Fashioned Glass';
  }
  
  return 'Unknown';
}

// 为每个鸡尾酒添加杯子类型
const updatedCocktails = cocktails.map(cocktail => {
  const glassType = determineGlassType(cocktail.method);
  
  console.log(`鸡尾酒: ${cocktail.name}`);
  console.log(`调制方法: ${cocktail.method.substring(0, 100)}...`);
  console.log(`判断杯子类型: ${glassType}`);
  console.log('---');
  
  return {
    ...cocktail,
    glassType: glassType,
    glassDescription: glassTypeRules.find(rule => rule.type === glassType)?.description || ''
  };
});

// 统计杯子类型分布
const glassTypeStats = {};
updatedCocktails.forEach(cocktail => {
  glassTypeStats[cocktail.glassType] = (glassTypeStats[cocktail.glassType] || 0) + 1;
});

console.log('\n=== 杯子类型统计 ===');
Object.entries(glassTypeStats).forEach(([type, count]) => {
  console.log(`${type}: ${count} 款鸡尾酒`);
});

console.log(`\n总计: ${updatedCocktails.length} 款鸡尾酒`);
console.log(`已识别杯子类型: ${Object.keys(glassTypeStats).filter(k => k !== 'Unknown').length} 种`);
console.log(`未识别: ${glassTypeStats['Unknown'] || 0} 款`);

// 保存更新后的数据
const outputPath = path.join(__dirname, '../src/data/cocktails_with_glass_type.json');
fs.writeFileSync(outputPath, JSON.stringify(updatedCocktails, null, 2));

console.log(`\n已保存更新后的数据到: ${outputPath}`);

// 可选：直接覆盖原文件
// fs.writeFileSync(cocktailsPath, JSON.stringify(updatedCocktails, null, 2));
// console.log('已直接覆盖原文件');