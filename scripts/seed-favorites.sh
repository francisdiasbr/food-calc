#!/bin/bash
# Seed 6 test favorites via API
# Requires backend running on localhost:3001
# Sleeps 6s between items to respect Edamam free tier rate limit

BASE="http://localhost:3001"
FOODS=("banana" "watermelon" "pineapple" "rice" "wheat flour" "almond flour")

for food in "${FOODS[@]}"; do
  echo "→ Fetching: $food"
  RESULT=$(curl -s -X POST "$BASE/api/calories" \
    -H "Content-Type: application/json" \
    -d "{\"food\": \"$food\"}")

  if [ $? -ne 0 ] || [ -z "$RESULT" ]; then
    echo "  ✗ Failed to fetch $food"
    sleep 6
    continue
  fi

  echo "  Saving as favorite..."
  FOOD_VAL=$(echo "$RESULT" | python3 -c "import sys,json; d=json.load(sys.stdin); print(json.dumps({'food':d['food'],'quantity':d['quantity'],'source':d.get('source',''),'foodKey':d.get('foodKey',''),'quantityKey':d.get('quantityKey',''),'nutrients':d['nutrients']}))")

  curl -s -X POST "$BASE/api/favorites" \
    -H "Content-Type: application/json" \
    -d "$FOOD_VAL" > /dev/null

  echo "  ✓ Done: $food"

  # Rate limit delay (skip after last item)
  if [ "$food" != "almond flour" ]; then
    echo "  Waiting 6s (rate limit)..."
    sleep 6
  fi
done

echo ""
echo "Seed complete!"
