import json, os, hw
from items import ITEMS
os.makedirs('set', exist_ok=True)
for n, it in enumerate(ITEMS):
    img, pen = hw.page(it['lines'], seed=100 + n, arabic_math=it['ar'], mess=it['mess'])
    hw.save(img, f"set/{it['id']}.jpg")
    it['font'] = [pen.latin, pen.arabic]
json.dump(ITEMS, open('set/items.json', 'w'), ensure_ascii=False, indent=1)
print(len(ITEMS), 'images;', sum(len(i['steps']) for i in ITEMS), 'steps')
