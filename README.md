# Wanted City

**Play: https://tanto81pro.github.io/wanted-city/**

![Wanted City at night](gorsel/gece.webp)

A realistic, multiplayer open-world city game that runs in your browser. No install, no account.

- A hand-shaped city with nine districts, a harbor, a coast, a suspension bridge, an airport island and mountain roads
- Day and night, rain, fog and storms, shared by everyone in the room
- 20 vehicles: cars, a motorcycle, bus, trucks, boat, helicopter, plane and tank, with drifting, damage, nitro and tuning
- A living street: people on benches, joggers, umbrellas in the rain, pigeons and gulls, simit carts, purse snatchers, broken-down cars and armored cash vans
- Winter snow, New Year lights and midnight fireworks in season
- Fishing, photo mode, cabs to your waypoint and 24 trophies
- Traffic that obeys lights, pedestrians who react, and a six-star wanted level with patrols, SWAT, helicopters, roadblocks and a tank
- 10 weapons, bank and store robberies, 11 story missions, taxi, courier, ambulance, patrol, car orders, street and air races, homes, businesses and 50 hidden packages
- Up to 12 players per room: ride in the same car, share a chase, or fight it out
- Turkish and English, keyboard and mouse or touch

## Türkçe

Tarayıcıda oynanan, çok oyunculu, gerçekçi açık dünya şehir oyunu. Oda kur, 4 harfli kodu ya da davet linkini arkadaşına gönder, aynı şehirde birlikte oynayın. Tuşların tamamı oyundaki **Ayarlar ve tuşlar** ekranında.

## Folders

- `js/` game code, `models/` people, vehicles and motion, `tex/` surfaces, `snd/` sounds
- `sunucu/` room server: `oda.mjs` is the shared logic, `worker.js` runs on Cloudflare, `yerel.mjs` runs at home (`npm i ws`, then `node sunucu/yerel.mjs`)

## Credits

- Idea, design and testing: tanto81pro. Code: written with Claude. Based on our Minecraft mod Wanted City.
- People: MakeHuman and Ara 3D (CC0). Motion: mocap.cs.cmu.edu (created with funding from NSF EIA-0196217).
- Engine: [three.js](https://threejs.org) (MIT). Font: Barlow Condensed (OFL).
