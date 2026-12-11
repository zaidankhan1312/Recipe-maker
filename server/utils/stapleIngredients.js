// Predefined list of staple ingredients that will be ignored in matching
export const STAPLE_INGREDIENTS = [
  'salt',
  'pepper',
  'black pepper',
  'white pepper',
  'water',
  'oil',
  'cooking oil',
  'vegetable oil',
  'olive oil',
  'garlic',
  'onion',
  'red onion',
  'sugar',
  'butter',
  'egg',
  'eggs',
  'soy sauce',
  'vinegar',
];

export const isStapleIngredient = (ingredientName) => {
  return STAPLE_INGREDIENTS.includes(ingredientName.toLowerCase());
};