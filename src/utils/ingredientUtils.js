/**
 * 配料相关的工具函数
 */

/**
 * 根据配料名称获取中文翻译
 * @param {string} ingredientName - 配料名称
 * @param {Array} ingredients - 配料列表
 * @returns {string} 中文翻译或原名称
 */
export const getIngredientChinese = (ingredientName, ingredients) => {
  if (!ingredients || !Array.isArray(ingredients)) {
    return ingredientName;
  }
  const ingredient = ingredients.find(i => i.name === ingredientName);
  return ingredient ? ingredient.chinese_translation : ingredientName;
};

/**
 * 根据配料名称获取配料类型
 * @param {string} ingredientName - 配料名称
 * @param {Array} ingredients - 配料列表
 * @returns {string} 配料类型
 */
export const getIngredientType = (ingredientName, ingredients) => {
  if (!ingredients || !Array.isArray(ingredients)) {
    return '';
  }
  const ingredient = ingredients.find(i => i.name === ingredientName);
  return ingredient ? ingredient.type : '';
};

/**
 * 根据配料类型获取对应的颜色
 * @param {string} type - 配料类型
 * @returns {string} 颜色值
 */
export const getTypeColor = (type) => {
  const colors = {
    '基酒': '#632a37',
    '利口酒': '#3a6865',
    '果汁': '#6c3911',
    '糖浆': '#454545',
    '苦精': '#372e68',
    '其他': '#243565'
  };
  return colors[type] || '#243565';
};

/**
 * 生成带中文翻译的配料选项
 * @param {Array} ingredients - 配料列表
 * @returns {Array} 带标签和值的选项数组
 */
export const createIngredientOptionsWithChinese = (ingredients) => {
  if (!ingredients || !Array.isArray(ingredients)) {
    return [];
  }
  return ingredients.map(ingredient => ({
    label: `${ingredient.chinese_translation} (${ingredient.name})`,
    value: ingredient.name
  }));
};

/**
 * 生成配料选项（仅英文名）
 * @param {Array} ingredients - 配料列表
 * @returns {Array} 带标签和值的选项数组
 */
export const createIngredientOptions = (ingredients) => {
  if (!ingredients || !Array.isArray(ingredients)) {
    return [];
  }
  const ingredientNames = ingredients.map(i => i.name);
  return ingredientNames.map(name => ({ label: name, value: name }));
};

/**
 * 计算鸡尾酒的酒精度数
 * @param {Array} cocktailIngredients - 鸡尾酒配料列表
 * @param {Array} allIngredients - 所有配料信息列表
 * @returns {number} 酒精度数 (ABV %)
 */
export const calculateAlcoholContent = (cocktailIngredients, allIngredients, mixMethod) => {
  if (!cocktailIngredients || !Array.isArray(cocktailIngredients) ||
      !allIngredients || !Array.isArray(allIngredients)) {
    return 0;
  }

  let totalAlcoholVolume = 0; // 纯酒精体积 (ml)
  let totalVolume = 0; // 总液体体积 (ml)

  cocktailIngredients.forEach(ing => {
    const ingredientInfo = allIngredients.find(i => i.name === ing.ingredient);
    if (!ingredientInfo) return;

    // 计算配料体积
    let volume = ing.quantity || 0;

    if (volume === 'few') {
      volume = 3;
    }

    // 如果单位不是ml，进行转换（这里简化处理，假设大部分都是ml）
    if (ing.unit === 'top') {
      volume = 30;
    } else if (ing.unit === 'bar spoon') {
      volume = 5 * volume;
    } else if (ing.unit === 'drop') {
      volume = 0.2 * volume;
    } else if (ing.unit === 'tsp') {
      volume = 5 * volume;
    } else if (ing.unit === 'dash') {
      volume = 1 * volume;
    } else if (ing.unit === 'splash') {
      volume = 5 * volume;
    } else if (ing.unit !== 'ml') {
      return;
    }

    totalVolume += volume;

    // 如果配料含有酒精，计算纯酒精体积
    if (ingredientInfo.alcohol_content && ingredientInfo.alcohol_content > 0) {
      totalAlcoholVolume += volume * (ingredientInfo.alcohol_content / 100);
    }
  });

  // 计算酒精度数 (ABV)
  if (totalVolume === 0) return 0;

  const mixMethodFactor = ({
    shake: 0.7,
    stir: 0.85,
    build: 1,
  })[mixMethod]
  return Math.round((totalAlcoholVolume / totalVolume) * 100 * 10 * mixMethodFactor) / 10; // 保留一位小数
};

export const getMixMethod = (method) => {
  method = method.toLowerCase()
  if (method.includes('shake')) {
    return 'shake'
  }
  if (method.includes('stir') || method.includes('mix') || method.includes('blend')) {
    return 'stir'
  }
  if (method.includes('build')) {
    return 'build'
  }
}
