const BASE = 'http://localhost:3001';

const res = await fetch(`${BASE}/api/favorites`);
const data = await res.json();
const items = data.filter(f => !f.foodImage);

console.log(`Items without image: ${items.length}`);

for (const fav of items) {
  try {
    const imgRes = await fetch(`${BASE}/api/food-image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ food: fav.food }),
    });
    const { foodImage } = await imgRes.json();

    if (foodImage) {
      await fetch(`${BASE}/api/favorites`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ foodKey: fav.foodKey, quantityKey: fav.quantityKey, foodImage }),
      });
      console.log(`OK: ${fav.food}`);
    } else {
      console.log(`NO IMAGE: ${fav.food}`);
    }
  } catch (err) {
    console.log(`ERROR: ${fav.food} - ${err.message}`);
  }
}

console.log('Done!');
