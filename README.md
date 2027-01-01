# Wanted City

**Play: https://tanto81pro.github.io/wanted-city/**

![Wanted City at night](gorsel/gece.webp)

A realistic, multiplayer open-world city game that runs in your browser. No install, no account.

- A hand-shaped city with nine districts, a harbor, a coast, a suspension bridge, an airport island and mountain roads
- Day and night, rain, fog and storms, shared by everyone in the room
- 22 vehicles: cars, a bicycle, motorcycle, bus, fire truck, trucks, boat, helicopter, plane and tank, with drifting, damage, nitro, hydraulics and tuning
- Nothing teleports: the cab you call drives over and takes you, a driver brings your car, a pilot lands your helicopter, and police follow you into shops
- Every shop has a door: 24 kinds of store plus cafes, a hospital, police HQ, fire station, hotel and night club, each with its own interior, staff and customers
- Apartment lobbies with an elevator to the roof, and houses you can break into at night
- 25 blocks held by four crews: recruit people, spray 24 walls, fight three-wave turf wars and earn from the blocks you hold
- Emergency services that really turn up: paramedics revive people, fire trucks put out burning cars, and traffic pulls over for sirens
- People get in their parked cars and drive off, wait at bus stops and take cabs. You can ride the bus or a cab too
- Stray dogs and cats, gas stations and fuel, cash machines, speed cameras
- A living street: people on benches, joggers, umbrellas in the rain, pigeons and gulls, simit carts, purse snatchers, broken-down cars and armored cash vans
- Day, night and rain, with optional snow in the settings
- Fishing, photo mode, a cinematic car camera, climbing and crouching, and 31 trophies
- Traffic that obeys lights, pedestrians who react, and a six-star wanted level with patrols, SWAT, helicopters, roadblocks and a tank
- 11 weapons, bank and store robberies, 17 story missions, a driving school with medals, homes, businesses and 50 hidden packages
- Jobs: taxi, courier, ambulance, firefighting, bus route, trucking, patrol, car orders, street and air races
- Up to 12 players per room: ride in the same car, share a chase, or fight it out
- Turkish and English, keyboard and mouse or touch

![A crew on its block](gorsel/ekip.webp)

![Shop interiors](gorsel/ic.webp)

## Türkçe

Tarayıcıda oynanan, çok oyunculu, gerçekçi açık dünya şehir oyunu. Oda kur, 4 harfli kodu ya da davet linkini arkadaşına gönder, aynı şehirde birlikte oynayın. Tuşların tamamı oyundaki **Ayarlar ve tuşlar** ekranında.

## Folders

- `js/` game code, `models/` people, vehicles and motion, `tex/` surfaces, `snd/` sounds
- `sunucu/` room server: `oda.mjs` is the shared logic, `worker.js` runs on Cloudflare, `yerel.mjs` runs at home (`npm i ws`, then `node sunucu/yerel.mjs`)

## Credits

- Idea, design and testing: tanto81pro. Code: written with Claude. Based on our Minecraft mod Wanted City.
- People: MakeHuman and Ara 3D (CC0). Motion: mocap.cs.cmu.edu (created with funding from NSF EIA-0196217). Extra motion: Universal Animation Library 1 and 2 by Quaternius (CC0).
- Engine: [three.js](https://threejs.org) (MIT). Font: Barlow Condensed (OFL).
