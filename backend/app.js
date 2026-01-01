const express = require('express');
const mongoose = require('mongoose'),
  app = express();
const cors = require('cors');

app.use(cors());
app.use(express.json());

const mongoURI = 'mongodb://localhost:27017/cocktails';

// 连接 MongoDB
mongoose
  .connect(mongoURI)
  .catch((err) => console.error('MongoDB 连接失败:', err));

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
      url: String
    })
  ),

  Ingredient = mongoose.model(
    'Ingredient',
    new mongoose.Schema({
      name: String,
      chinese_translation: String,
      alcohol_content: Number,
      type: String
    })
  );

app.post('/addCocktail', async (req, res) => {
  try {
    if (!req.body.name) {
      res.status(400).send('请输入名称');
      return;
    }
    // 用 name 找到鸡尾酒
    const cocktail = await Cocktail.findOne({ name: req.body.name });
    if (cocktail) {
      Object.assign(cocktail, req.body);
      await cocktail.save();
      res.send('更新成功');
      return;
    }
    const newCocktail = new Cocktail(req.body);
    await newCocktail.save();
    res.send('添加成功');
  } catch (err) {
    res.status(500).send(`添加失败: ${  err.message}`);
  }
});

app.put('/updateCocktail/:id', async (req, res) => {
  try {
    const cocktail = await Cocktail.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!cocktail) {
      res.status(404).send('鸡尾酒不存在');
      return;
    }

    res.json(cocktail);
  } catch (err) {
    res.status(500).send(`更新失败: ${  err.message}`);
  }
});

app.get('/getCocktail/:id', async (req, res) => {
  try {
    const cocktail = await Cocktail.findById(req.params.id);

    if (!cocktail) {
      res.status(404).send('鸡尾酒不存在');
      return;
    }

    res.json(cocktail);
  } catch (err) {
    res.status(500).send(`获取失败: ${  err.message}`);
  }
});

app.get('/getCocktails', async (req, res) => {
  try {
    const cocktails = await Cocktail.find();
    res.json(cocktails);
  } catch (err) {
    res.status(500).send(`获取失败: ${  err.message}`);
  }
});

app.post('/deleteCocktail', async (req, res) => {
  try {
    if (!req.body.name) {
      res.status(400).send('请输入名称');
      return;
    }
    const cocktail = await Cocktail.findOne({ name: req.body.name });
    if (!cocktail) {
      res.status(404).send('鸡尾酒不存在');
      return;
    }
    await cocktail.deleteOne();
    res.send('删除成功');
  } catch (err) {
    res.status(500).send(`删除失败: ${  err.message}`);
  }
});

app.get('/getIngredients', async (req, res) => {
  try {
    const ingredients = await Ingredient.find();
    res.json(ingredients);
  } catch (err) {
    res.status(500).send(`获取失败: ${  err.message}`);
  }
});

app.post('/addIngredient', async (req, res) => {
  try {
    if (!req.body.name) {
      res.status(400).send('请输入名称');
      return;
    }
    const ingredient = await Ingredient.findOne({ name: req.body.name });
    if (ingredient) {
      Object.assign(ingredient, req.body);
      await ingredient.save();
      res.send('更新成功');
      return;
    }
    const newIngredient = new Ingredient(req.body);
    await newIngredient.save();
    res.send('添加成功');
  } catch (err) {
    res.status(500).send(`添加失败: ${  err.message}`);
  }
});

// 启动服务
const port = 3000;
app.listen(port, () => {
  console.log(`服务运行在 http://localhost:${port}`);
});
