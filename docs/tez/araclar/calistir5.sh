#!/bin/sh
# Bölüm 5 hesaplarını ve grafiklerini üretir (proje kökünden: sh docs/tez/araclar/calistir5.sh)
python docs/tez/araclar/hesap5.py > docs/tez/kanit/10-bolum5-hesaplari.txt && python docs/tez/araclar/sekiller5.py docs/tez/sekiller
