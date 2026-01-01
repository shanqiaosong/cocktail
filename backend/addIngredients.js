import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const mongoURI = 'mongodb://localhost:27017/cocktails';

// 定义数据模型
const Cocktail = mongoose.model(
  'Cocktail',
  new mongoose.Schema({
    name: String,
    category: String,
    imageUrl: String,
    views: Number,
    ingredients: [{
      quantity: mongoose.Schema.Types.Mixed,
      unit: String,
      ingredient: String,
      original: String
    }],
    method: String,
    garnish: String,
    url: String,
    glassType: String
  })
);

// 连接到 MongoDB
async function connectToDB() {
  try {
    await mongoose.connect(mongoURI);
    console.log('Connected to MongoDB successfully');
  } catch (error) {
    console.error('Error connecting to MongoDB:', error);
    process.exit(1);
  }
}

// 读取 JSON 文件并导入数据
async function importCocktails() {
  try {
    // 读取 JSON 文件
    const jsonPath = path.join(__dirname, '../src/data/cocktails_final_structured.json');
    const rawData = fs.readFileSync(jsonPath, 'utf8');
    const cocktailsData = JSON.parse(rawData);
    
    console.log(`Found ${cocktailsData.length} cocktails to import`);
    
    // 清空现有数据
    await Cocktail.deleteMany({});
    console.log('Cleared existing cocktail data');
    
    // 插入新数据
    const result = await Cocktail.insertMany(cocktailsData);
    console.log(`Successfully imported ${result.length} cocktails`);
    
    // 显示一些示例数据
    const sample = await Cocktail.find().limit(3);
    console.log('Sample imported cocktails:');
    sample.forEach(cocktail => {
      console.log(`- ${cocktail.name} (${cocktail.glassType})`);
    });
    
  } catch (error) {
    console.error('Error importing cocktails:', error);
  }
}

// 主函数
async function main() {
  await connectToDB();
  await importCocktails();
  await mongoose.disconnect();
  console.log('Disconnected from MongoDB');
}

// 运行主函数
main().catch(console.error);
