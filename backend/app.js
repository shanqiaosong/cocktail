const path = require('node:path');

const express = require('express');
const mongoose = require('mongoose');

const app = express();
const port = Number(process.env.PORT || 3000);
const appBasePath = `/${String(process.env.APP_BASE_PATH || 'cocktail')
  .replace(/^\/+|\/+$/g, '')}`;
const apiBasePath = `${appBasePath}/api`;
const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cocktails';

app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

const Cocktail = mongoose.model(
  'Cocktail',
  new mongoose.Schema({
    name: { type: String, required: true, unique: true, index: true },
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

const Ingredient = mongoose.model(
  'Ingredient',
  new mongoose.Schema({
    name: { type: String, required: true, unique: true, index: true },
    chinese_translation: String,
    alcohol_content: Number,
    type: String
  })
);

const api = express.Router();

api.get('/health', async (_req, res) => {
  const [cocktails, ingredients] = await Promise.all([
    Cocktail.countDocuments(),
    Ingredient.countDocuments()
  ]);

  res.json({
    status: 'ok',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    cocktails,
    ingredients
  });
});

api.post('/addCocktail', async (req, res) => {
  try {
    if (!req.body.name) {
      res.status(400).send('请输入名称');
      return;
    }

    const cocktail = await Cocktail.findOneAndUpdate(
      { name: req.body.name },
      req.body,
      { new: true, runValidators: true, upsert: true }
    );
    res.json(cocktail);
  } catch (error) {
    res.status(500).send(`保存失败: ${error.message}`);
  }
});

api.put('/updateCocktail/:id', async (req, res) => {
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
  } catch (error) {
    res.status(500).send(`更新失败: ${error.message}`);
  }
});

api.get('/getCocktail/:id', async (req, res) => {
  try {
    const cocktail = await Cocktail.findById(req.params.id);

    if (!cocktail) {
      res.status(404).send('鸡尾酒不存在');
      return;
    }

    res.json(cocktail);
  } catch (error) {
    res.status(500).send(`获取失败: ${error.message}`);
  }
});

api.get('/getCocktails', async (_req, res) => {
  try {
    res.json(await Cocktail.find().sort({ name: 1 }));
  } catch (error) {
    res.status(500).send(`获取失败: ${error.message}`);
  }
});

api.post('/deleteCocktail', async (req, res) => {
  try {
    if (!req.body.name) {
      res.status(400).send('请输入名称');
      return;
    }

    const result = await Cocktail.deleteOne({ name: req.body.name });
    if (!result.deletedCount) {
      res.status(404).send('鸡尾酒不存在');
      return;
    }

    res.send('删除成功');
  } catch (error) {
    res.status(500).send(`删除失败: ${error.message}`);
  }
});

api.get('/getIngredients', async (_req, res) => {
  try {
    res.json(await Ingredient.find().sort({ name: 1 }));
  } catch (error) {
    res.status(500).send(`获取失败: ${error.message}`);
  }
});

api.post('/addIngredient', async (req, res) => {
  try {
    if (!req.body.name) {
      res.status(400).send('请输入名称');
      return;
    }

    const ingredient = await Ingredient.findOneAndUpdate(
      { name: req.body.name },
      req.body,
      { new: true, runValidators: true, upsert: true }
    );
    res.json(ingredient);
  } catch (error) {
    res.status(500).send(`保存失败: ${error.message}`);
  }
});

app.use(apiBasePath, api);

if (process.env.NODE_ENV !== 'production') {
  app.use(api);
}

const distPath = path.resolve(__dirname, '..', 'dist');
app.use(appBasePath, express.static(distPath));
app.use((req, res, next) => {
  if (
    req.method === 'GET' &&
    !req.path.startsWith(`${apiBasePath}/`) &&
    (req.path === appBasePath || req.path.startsWith(`${appBasePath}/`))
  ) {
    res.sendFile(path.join(distPath, 'index.html'));
    return;
  }
  next();
});

let server;

async function start() {
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });
  server = app.listen(port, '127.0.0.1', () => {
    console.log(`Cocktail service listening on http://127.0.0.1:${port}${appBasePath}/`);
  });
}

async function shutdown(signal) {
  console.log(`Received ${signal}; shutting down`);
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await mongoose.disconnect();
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start().catch((error) => {
  console.error('Cocktail service failed to start:', error);
  process.exit(1);
});
