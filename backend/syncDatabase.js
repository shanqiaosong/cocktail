const fs = require('node:fs/promises');
const path = require('node:path');

const mongoose = require('mongoose');

const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cocktails';
const dataPath = path.join(__dirname, 'data');

async function readCollection(fileName) {
  const contents = await fs.readFile(path.join(dataPath, fileName), 'utf8');
  const documents = JSON.parse(contents);

  if (!Array.isArray(documents) || documents.some((document) => !document.name)) {
    throw new Error(`${fileName} must contain an array of documents with names`);
  }

  if (new Set(documents.map(({ name }) => name)).size !== documents.length) {
    throw new Error(`${fileName} contains duplicate names`);
  }

  return documents;
}

async function syncCollection(collectionName, documents) {
  const collection = mongoose.connection.collection(collectionName);
  const names = documents.map(({ name }) => name);

  await collection.bulkWrite(
    documents.map((document) => ({
      replaceOne: {
        filter: { name: document.name },
        replacement: document,
        upsert: true
      }
    }))
  );
  await collection.deleteMany({ name: { $nin: names } });
  await collection.createIndex({ name: 1 }, { unique: true });

  return collection.countDocuments();
}

async function main() {
  const [cocktails, ingredients] = await Promise.all([
    readCollection('cocktails.json'),
    readCollection('ingredients.json')
  ]);

  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 10000 });
  const [cocktailCount, ingredientCount] = await Promise.all([
    syncCollection('cocktails', cocktails),
    syncCollection('ingredients', ingredients)
  ]);

  console.log(`Database synchronized: ${cocktailCount} cocktails, ${ingredientCount} ingredients`);
}

main()
  .then(() => mongoose.disconnect())
  .catch(async (error) => {
    console.error('Database synchronization failed:', error);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  });
