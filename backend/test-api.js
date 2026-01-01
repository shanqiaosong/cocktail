// 测试API端点
import fetch from 'node-fetch';

const testAPI = async () => {
  try {
    console.log('测试获取鸡尾酒数据...');
    const cocktailsResponse = await fetch('http://localhost:3000/getCocktails');
    const cocktails = await cocktailsResponse.json();
    console.log(`获取到 ${cocktails.length} 个鸡尾酒`);

    console.log('\n测试获取原料数据...');
    const ingredientsResponse = await fetch('http://localhost:3000/getIngredients');
    const ingredients = await ingredientsResponse.json();
    console.log(`获取到 ${ingredients.length} 个原料`);

    console.log('\n示例鸡尾酒:', cocktails[0]?.name);
    console.log('示例原料:', ingredients[0]?.name);

  } catch (error) {
    console.error('API测试失败:', error.message);
  }
};

testAPI();