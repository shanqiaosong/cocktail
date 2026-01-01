import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 读取带有杯子类型的数据
const cocktailsPath = path.join(__dirname, '../src/data/cocktails_with_glass_type.json');
const cocktails = JSON.parse(fs.readFileSync(cocktailsPath, 'utf8'));

// 找出未识别杯子类型的鸡尾酒
const unknownCocktails = cocktails.filter(c => c.glassType === 'Unknown');

console.log(`=== 未识别杯子类型的鸡尾酒 (${unknownCocktails.length} 款) ===\n`);

unknownCocktails.forEach((cocktail, index) => {
  console.log(`${index + 1}. ${cocktail.name}`);
  console.log(`   类别: ${cocktail.category}`);
  console.log(`   调制方法: ${cocktail.method}`);
  console.log('---');
});

// 基于鸡尾酒类别和成分的额外判断规则
function enhancedGlassDetermination(cocktail) {
  const method = cocktail.method.toLowerCase();
  const ingredients = cocktail.ingredients.map(i => i.ingredient.toLowerCase());
  const category = cocktail.category.toLowerCase();
  
  // 基于类别的判断
  if (category.includes('tiki') || category.includes('tropical')) {
    return 'Tiki Mug';
  }
  
  // 基于成分的判断
  if (ingredients.some(i => i.includes('champagne')) || ingredients.some(i => i.includes('prosecco'))) {
    return 'Flute Glass';
  }
  
  if (ingredients.some(i => i.includes('cream')) && method.includes('shake')) {
    return 'Cocktail Glass';
  }
  
  // 基于调制方法的更详细判断
  if (method.includes('shake') && method.includes('strain')) {
    if (method.includes('chilled')) {
      return 'Cocktail Glass';
    }
    return 'Cocktail Glass';
  }
  
  if (method.includes('stir') && method.includes('strain')) {
    return 'Cocktail Glass';
  }
  
  if (method.includes('build') || method.includes('pour directly')) {
    if (method.includes('ice')) {
      return 'Highball Glass';
    }
    return 'Old Fashioned Glass';
  }
  
  // 特殊鸡尾酒的杯子判断
  const specialCases = {
    'moscow mule': 'Copper Mug',
    'mint julep': 'Julep Cup',
    'pina colada': 'Hurricane Glass',
    'daiquiri': 'Cocktail Glass',
    'margarita': 'Margarita Glass',
    'mojito': 'Highball Glass',
    'caipirinha': 'Old Fashioned Glass',
    'sangria': 'Wine Glass',
    'irish coffee': 'Irish Coffee Mug',
    'bloody mary': 'Highball Glass'
  };
  
  const name = cocktail.name.toLowerCase();
  for (const [cocktailName, glassType] of Object.entries(specialCases)) {
    if (name.includes(cocktailName)) {
      return glassType;
    }
  }
  
  return 'Unknown';
}

// 重新判断未识别的鸡尾酒
const updatedCocktails = cocktails.map(cocktail => {
  if (cocktail.glassType === 'Unknown') {
    const newGlassType = enhancedGlassDetermination(cocktail);
    if (newGlassType !== 'Unknown') {
      console.log(`重新识别: ${cocktail.name} -> ${newGlassType}`);
      return {
        ...cocktail,
        glassType: newGlassType
      };
    }
  }
  return cocktail;
});

// 新的统计
const glassTypeStats = {};
updatedCocktails.forEach(cocktail => {
  glassTypeStats[cocktail.glassType] = (glassTypeStats[cocktail.glassType] || 0) + 1;
});

console.log('\n=== 更新后的杯子类型统计 ===');
Object.entries(glassTypeStats).sort((a, b) => b[1] - a[1]).forEach(([type, count]) => {
  console.log(`${type}: ${count} 款鸡尾酒`);
});

console.log(`\n总计: ${updatedCocktails.length} 款鸡尾酒`);
console.log(`已识别: ${Object.keys(glassTypeStats).filter(k => k !== 'Unknown').reduce((sum, k) => sum + glassTypeStats[k], 0)} 款`);
console.log(`仍未识别: ${glassTypeStats['Unknown'] || 0} 款`);

// 保存最终版本
const finalPath = path.join(__dirname, '../src/data/cocktails_final_with_glass.json');
fs.writeFileSync(finalPath, JSON.stringify(updatedCocktails, null, 2));

console.log(`\n已保存最终数据到: ${finalPath}`);