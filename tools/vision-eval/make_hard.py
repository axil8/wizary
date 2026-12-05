"""Second, messier render of the same answers (other fonts, more tilt, blur and noise): set_hard/."""
import os, hw
from items import ITEMS
os.makedirs('set_hard', exist_ok=True)
for n, it in enumerate(ITEMS):
    img, pen = hw.page(it['lines'], seed=600 + n, arabic_math=it['ar'], mess=min(1.0, it['mess'] + 0.45))
    hw.save(img, f"set_hard/{it['id']}.jpg", q=62)
print('ok')
