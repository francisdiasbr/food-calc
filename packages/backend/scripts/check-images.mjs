const res = await fetch('http://localhost:3001/api/favorites');
const data = await res.json();
const missing = data.filter(f => !f.foodImage);
missing.forEach(f => console.log(`${f.food} | foodKey=${f.foodKey} | qtyKey=${f.quantityKey}`));
console.log(`\nMissing: ${missing.length} / ${data.length}`);
