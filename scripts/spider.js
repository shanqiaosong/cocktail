import axios from 'axios';
import https from 'https';
import fs from 'fs';
import * as cheerio from 'cheerio';

// 检查代理是否可用
const proxyConfig = {
    host: '127.0.0.1',
    port: 7890,
  },

  // 创建自定义的 httpsAgent 来处理代理
  httpsAgent = new https.Agent({
    proxy: proxyConfig,
    rejectUnauthorized: false, // 忽略 SSL 证书验证
  }),

  // 读取URL列表
  urls = JSON.parse(
    fs.readFileSync('/Users/shanqiaosong/dev/cocktail/url.json', 'utf8')
  ),

  // 创建输出文件流
  outputStream = fs.createWriteStream(
    '/Users/shanqiaosong/dev/cocktail/cocktail.jsonl'
  );

// 爬取单个页面的函数
async function scrapeCocktail(url) {
  try {
    console.log(`正在爬取: ${url}`);

    const response = await axios.get(url, {
        httpsAgent,
        timeout: 30000,
        headers: {
          'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        },
      }),

      $ = cheerio.load(response.data),

      // 提取名称和分类
      breadcrumbText = $('.elementor-widget-container')
        .find('span[property="name"]')
        .last()
        .text(),
      categoryText = $('.elementor-widget-container')
        .find('a.taxonomy.cocktail-category span[property="name"]')
        .text(),

      // 提取图片
      imageUrl = $('img[fetchpriority="high"]').first().attr('src') || '',

      // 提取观看数
      viewsText = $('.elementor-shortcode').find('.fa-eye').parent().text(),
      views = viewsText.match(/\d+/)
        ? parseInt(viewsText.match(/\d+/)[0])
        : 0;

    // 提取基础信息 - 修复版本
    let ingredients = [],
      method = '',
      garnish = '';

    // 遍历所有包含标题的widget容器
    $('.elementor-widget-wrap.elementor-element-populated').each(
      (i, element) => {
        const $container = $(element),

          // 提取Ingredients
          ingredientsHeading = $container.find(
            'h4.elementor-heading-title:contains("Ingredients")'
          );
        if (ingredientsHeading.length > 0) {
          const ingredientsWidget = ingredientsHeading
              .closest('.elementor-widget-heading')
              .nextAll('.elementor-widget-shortcode')
              .first(),
            ingredientsList = ingredientsWidget.find('ul li');
          if (ingredientsList.length > 0) {
            ingredients = ingredientsList
              .map((j, li) => $(li).text().trim())
              .get();
          }
        }

        // 提取Method
        const methodHeading = $container.find(
          'h4.elementor-heading-title:contains("Method")'
        );
        if (methodHeading.length > 0) {
          const methodWidget = methodHeading
              .closest('.elementor-widget-heading')
              .nextAll('.elementor-widget-shortcode')
              .first(),
            methodContent = methodWidget.find('p');
          if (methodContent.length > 0) {
            method = methodContent
              .map((j, p) => $(p).text().trim())
              .get()
              .join(' ');
          }
        }

        // 提取Garnish
        const garnishHeading = $container.find(
          'h4.elementor-heading-title:contains("Garnish")'
        );
        if (garnishHeading.length > 0) {
          const garnishWidget = garnishHeading
              .closest('.elementor-widget-heading')
              .nextAll('.elementor-widget-shortcode')
              .first(),
            garnishContent = garnishWidget.find('p');
          if (garnishContent.length > 0) {
            garnish = garnishContent
              .map((j, p) => $(p).text().trim())
              .get()
              .join(' ');
          }
        }
      }
    );

    const cocktailData = {
      name: breadcrumbText,
      category: categoryText,
      imageUrl,
      views,
      ingredients,
      method,
      garnish,
      url,
    };

    console.log(`成功爬取: ${cocktailData.name}`);
    console.log(`  - 配料: ${ingredients.length} 项`);
    console.log(`  - 制作方法: ${method ? '已提取' : '未找到'}`);
    console.log(`  - 装饰: ${garnish ? '已提取' : '未找到'}`);

    return cocktailData;
  } catch (error) {
    console.error(`爬取失败 ${url}:`, error.message);
    return null;
  }
}

// 并行爬取函数
async function scrapeAllCocktails() {
  const batchSize = 5, // 每批处理5个URL
    results = [];

  for (let i = 0; i < urls.length; i += batchSize) {
    const batch = urls.slice(i, i + batchSize);
    console.log(
      `正在处理第 ${Math.floor(i / batchSize) + 1} 批，共 ${batch.length} 个URL`
    );

    const batchPromises = batch.map((url) => scrapeCocktail(url)),
      batchResults = await Promise.all(batchPromises);

    // 将结果写入文件
    batchResults.forEach((result) => {
      if (result) {
        outputStream.write(`${JSON.stringify(result)  }\n`);
        results.push(result);
      }
    });

    // 添加延迟避免过于频繁的请求
    if (i + batchSize < urls.length) {
      console.log('等待2秒后继续下一批...');
      await new Promise((resolve) => setTimeout(resolve, 2000));
    }
  }

  outputStream.end();
  console.log(`爬取完成！共成功爬取 ${results.length} 个鸡尾酒信息`);
  return results;
}

// 执行爬取
scrapeAllCocktails().catch(console.error);
