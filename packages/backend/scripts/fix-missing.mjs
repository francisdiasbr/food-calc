const BASE = 'http://localhost:3001';
const missing = [
  { alt: 'sausage', foodKey: 'salsicha tipo hot dog', quantityKey: '100_g' },
  { alt: 'flour', foodKey: 'wheat flour', quantityKey: '' },
];

for (const m of missing) {
  const r = await fetch(`${BASE}/api/food-image`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ food: m.alt }),
  });
  const { foodImage } = await r.json();
  if (foodImage) {
    await fetch(`${BASE}/api/favorites`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ foodKey: m.foodKey, quantityKey: m.quantityKey, foodImage }),
    });
    console.log('OK:', m.alt, '->', foodImage.substring(0, 80));
  } else {
    console.log('NO IMAGE:', m.alt);
  }
}
