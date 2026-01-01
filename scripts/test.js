import data from '../src/data/cocktails_final_structured.json' with { type: 'json' };

console.log(data);

const units = new Set();
const quantities = new Set();

data.forEach(cocktail => {
  cocktail.ingredients.forEach(ingredient => {
    console.log(ingredient.unit);
    units.add(ingredient.unit);
    quantities.add(ingredient.quantity);
  })
});

console.log(units);
console.log(quantities);
