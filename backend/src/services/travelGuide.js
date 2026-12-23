// FlyMate travel intelligence — curated destination guides (stays, areas, layover advice).
// Suggestions are deterministic planning estimates; always confirm prices, visas and availability.

const INTEREST_KEYWORDS = {
  culture: /historic|culture|museum|temple|palace|heritage|art|landmark|old town|square|wall/i,
  food: /food|market|cuisine|culinary|snack|dining|street|bazaar|tea/i,
  nature: /nature|park|beach|mountain|garden|lake|river|island|day trip|promenade|desert|zoo/i,
  shopping: /shopping|market|mall|bazaar|souvenir|boutique|district/i,
  nightlife: /nightlife|bar|entertainment|show|night|rooftop|light/i,
  family: /family|zoo|aquarium|theme|park|beach|museum|science|kid/i,
};

const CITY_PROFILES = {
  beijing: {
    country: 'China', tagline: 'Imperial landmarks, hutong lanes and a bold modern skyline', bestTime: 'April–May & September–October',
    transfer: 'Airport Express to Dongcheng (~25 min); taxi 45–60 min', currency: 'CNY', nightlyBase: 85,
    areas: ['Dongcheng', 'Xicheng', 'Chaoyang', 'Haidian'],
    hotelNames: ['Forbidden View Grand Hotel', 'Hutong Courtyard Boutique', 'Beijing Skyline Business Hotel'],
    landmarks: [
      ['Forbidden City & Tiananmen Square', 'Historic landmark', 'Dongcheng', 8, 3.5, 'Morning', 'Imperial palace complex — book timed entry in advance'],
      ['Great Wall at Mutianyu', 'Nature & day trip', 'Huairou', 45, 5.5, 'Early morning', 'Restored watchtowers with sweeping mountain views'],
      ['Temple of Heaven Park', 'Culture & park', 'Dongcheng', 5, 2.0, 'Morning', 'Iconic round hall set inside a lively local park'],
      ['Hutong food lanes', 'Food & neighbourhood', 'Xicheng', 22, 2.5, 'Evening', 'Snack streets, teahouses and courtyard alleys around Houhai'],
      ['798 Art District', 'Art & nightlife', 'Chaoyang', 0, 2.5, 'Afternoon', 'Contemporary galleries and cafés in a former factory district'],
    ],
    foods: ['Peking duck', 'Jianbing', 'Hand-pulled dumplings'],
  },
  dhaka: {
    country: 'Bangladesh', tagline: 'Riverside heritage, bustling bazaars and warm Bangladeshi hospitality', bestTime: 'November–February',
    transfer: 'Airport Road to Gulshan (~20–40 min depending on traffic); pre-booked taxi recommended', currency: 'BDT', nightlyBase: 55,
    areas: ['Gulshan', 'Banani', 'Dhanmondi', 'Old Dhaka'],
    hotelNames: ['Gulshan Lake Grand', 'Banani Garden Boutique', 'Dhaka Skyline Business Hotel'],
    landmarks: [
      ['Lalbagh Fort & Old Dhaka walk', 'Historic landmark', 'Old Dhaka', 3, 2.5, 'Morning', 'Mughal-era fort, riverfront lanes and colourful rickshaws'],
      ['Ahsan Manzil Museum', 'Culture & museum', 'Old Dhaka', 2, 1.5, 'Morning', 'Pink riverside palace beside the Buriganga'],
      ['Dhanmondi Lake & Rabindra Sarobar', 'Nature & park', 'Dhanmondi', 0, 1.5, 'Late afternoon', 'Leafy lakeside walk and local snack stalls'],
      ['Bashundhara City & New Market', 'Shopping & market', 'Panthapath', 0, 2.5, 'Afternoon', 'Souvenirs, textiles and local fashion under one roof'],
      ['Gulshan lakefront cafés', 'Food & nightlife', 'Gulshan', 12, 2.0, 'Evening', 'Rooftop dining and lakeside cafés close to most hotels'],
    ],
    foods: ['Kacchi biryani', 'Fuchka', 'Bhorta platter'],
  },
  nanjing: {
    country: 'China', tagline: 'Ming heritage, lakeside temples and leafy university avenues', bestTime: 'March–May & September–November',
    transfer: 'Airport Metro Line S1 to Nanjing South (~35 min); taxi ~45 min', currency: 'CNY', nightlyBase: 65,
    areas: ['Xinjiekou', 'Qinhuai', 'Zhonghua', 'Xuanwu'],
    hotelNames: ['Nanjing Central Grand', 'Qinhuai Riverside Boutique', 'Purple Mountain Business Hotel'],
    landmarks: [
      ['Sun Yat-sen Mausoleum', 'Historic landmark', 'Xuanwu', 0, 3.0, 'Morning', 'Monumental stairway through Purple Mountain forest'],
      ['Confucius Temple & Qinhuai River', 'Culture & nightlife', 'Qinhuai', 0, 2.5, 'Evening', 'Lantern-lit riverside rebooted as Nanjing’s liveliest evening quarter'],
      ['Nanjing Museum', 'Culture & museum', 'Zhonghua', 0, 2.5, 'Afternoon', 'Treasures of six dynasties; free entry with timed booking'],
      ['Ming Xiaoling Mausoleum', 'Historic landmark', 'Xuanwu', 10, 2.0, 'Morning', 'Tree-lined sacred way and stone guardian beasts'],
      ['Xinjiekou & Laomendong', 'Shopping & food', 'Xinjiekou', 15, 2.0, 'Evening', 'Department stores beside traditional snack lanes'],
    ],
    foods: ['Salted duck', 'Xiaolong soup dumplings', 'Duck blood vermicelli soup'],
  },
  shanghai: {
    country: 'China', tagline: 'Art-deco riverside glamour and futuristic skyscrapers', bestTime: 'March–May & October–November',
    transfer: 'Maglev to Longyang Road (~8 min) + Metro Line 2 (~20 min); taxi ~50 min', currency: 'CNY', nightlyBase: 95,
    areas: ['People’s Square', 'The Bund', 'Lujiazui', 'Former French Concession'],
    hotelNames: ['Bund Riverside Grand', 'French Concession Boutique Stay', 'Pudong Skyline Business Hotel'],
    landmarks: [
      ['The Bund & Huangpu River', 'Historic landmark', 'The Bund', 0, 2.0, 'Evening', 'Art-deco skyline facing the futuristic Pudong towers'],
      ['Shanghai Tower observation deck', 'Modern landmark', 'Lujiazui', 25, 1.5, 'Late afternoon', 'Highest view across the city — book a sunset slot'],
      ['Yu Garden & City God Temple', 'Culture & heritage', 'Old Town', 6, 2.0, 'Morning', 'Classical rockeries and snack stalls in the old quarter'],
      ['Former French Concession walk', 'Culture & food', 'Xuhui', 15, 2.5, 'Afternoon', 'Plane-tree streets, boutiques and café terraces'],
      ['Shanghai Museum', 'Culture & museum', 'People’s Square', 0, 2.0, 'Afternoon', 'Bronze, ceramics and calligraphy in a striking rotunda'],
    ],
    foods: ['Xiaolongbao', 'Shengjian buns', 'Scallion oil noodles'],
  },
  guangzhou: {
    country: 'China', tagline: 'Cantonese flavours, riverside promenades and historic quarters', bestTime: 'October–December',
    transfer: 'Airport Metro Line 3 (~35 min to Tiyu Xilu); taxi ~45 min', currency: 'CNY', nightlyBase: 75,
    areas: ['Tianhe', 'Yuexiu', 'Liwan', 'Haizhu'],
    hotelNames: ['Canton Tower Riverfront Hotel', 'Liwan Heritage Boutique', 'Tianhe Skyline Grand'],
    landmarks: [
      ['Canton Tower & Pearl River cruise', 'Modern landmark', 'Haizhu', 20, 2.0, 'Evening', 'Sky-high views plus a neon-lit riverboat ride'],
      ['Chen Clan Ancestral Hall', 'Culture & heritage', 'Liwan', 2, 1.5, 'Morning', 'Cantonese artwork and ornate traditional architecture'],
      ['Shamian Island', 'Nature & heritage', 'Liwan', 0, 1.5, 'Late afternoon', 'Breezy colonial-era lanes along the river'],
      ['Yuexiu Park & Five Rams Statue', 'Nature & park', 'Yuexiu', 0, 2.0, 'Morning', 'City park with the famous Five Rams sculpture'],
      ['Shangxiajiu food street', 'Food & shopping', 'Liwan', 12, 2.0, 'Evening', 'Arcade streets famous for dim sum and street snacks'],
    ],
    foods: ['Dim sum', 'Roast goose', 'Wonton noodles'],
  },
  kunming: {
    country: 'China', tagline: 'Spring-like weather, stone forests and flower markets', bestTime: 'March–October',
    transfer: 'Airport Metro Line 6 to city (~30 min); taxi ~40 min', currency: 'CNY', nightlyBase: 55,
    areas: ['Green Lake', 'Nanping', 'Dianchi', 'Chenggong'],
    hotelNames: ['Green Lake Garden Hotel', 'Nanping Street Boutique', 'Dianchi Lakeview Grand'],
    landmarks: [
      ['Stone Forest (Shilin)', 'Nature & day trip', 'Shilin', 35, 5.0, 'Early morning', 'UNESCO limestone karst landscape — allow a full day'],
      ['Green Lake Park', 'Nature & park', 'Green Lake', 0, 1.5, 'Morning', 'Willow-fringed lake with dancing locals and tea houses'],
      ['Yunnan Provincial Museum', 'Culture & museum', 'Guandu', 0, 2.0, 'Afternoon', 'Dian kingdom bronzes and ethnic minority traditions'],
      ['Flower & Bird Market', 'Shopping & food', 'Nanping', 10, 1.5, 'Afternoon', 'Blossoms, local snacks and handmade souvenirs'],
      ['Dianchi Lake shore', 'Nature & park', 'Dianchi', 0, 2.0, 'Late afternoon', 'Lakeside breeze with views towards Western Hills'],
    ],
    foods: ['Crossing-the-bridge noodles', 'Yunnan wild mushroom hotpot', 'Flower cakes'],
  },
  chengdu: {
    country: 'China', tagline: 'Teahouses, spicy hotpot and giant pandas', bestTime: 'March–June & September–November',
    transfer: 'Airport Metro Line 10 + Line 3 (~40 min); taxi ~40 min', currency: 'CNY', nightlyBase: 65,
    areas: ['Chunxi Road', 'Wuhou', 'Jinjiang', 'Chengdu Hi-Tech'],
    hotelNames: ['Chunxi Road Grand Hotel', 'Jinjiang Tea House Boutique', 'Sichuan Skyline Business Inn'],
    landmarks: [
      ['Chengdu Panda Base', 'Family & nature', 'Chenghua', 8, 3.0, 'Early morning', 'Closest view of giant pandas — arrive at opening'],
      ['Kuanzhai Alleys', 'Food & heritage', 'Qingyang', 15, 2.0, 'Evening', 'Restored lanes filled with teahouses and snacks'],
      ['Wuhou Shrine & Jinli Street', 'Historic landmark', 'Wuhou', 7, 2.0, 'Morning', 'Three Kingdoms history beside a lively old-style street'],
      ['People’s Park teahouse', 'Culture & park', 'Qingyang', 5, 1.5, 'Afternoon', 'Bamboo courtyards and classic Sichuan tea culture'],
      ['Sichuan Opera evening', 'Nightlife & culture', 'Chunxi', 20, 1.5, 'Evening', 'Face-changing performance with tea and snacks'],
    ],
    foods: ['Sichuan hotpot', 'Mapo tofu', 'Dan dan noodles'],
  },
  "xi'an": {
    country: 'China', tagline: 'Terracotta warriors, ancient city walls and Silk Road flavours', bestTime: 'April–May & September–October',
    transfer: 'Airport Metro Intercity Line to North Station (~30 min) + Metro Line 2; taxi ~50 min', currency: 'CNY', nightlyBase: 58,
    areas: ['Bell Tower', 'Muslim Quarter', 'Dayan Pagoda', 'Lintong'],
    hotelNames: ['Bell Tower Grand Hotel', 'Muslim Quarter Courtyard Stay', 'Xi’an City Wall Business Hotel'],
    landmarks: [
      ['Terracotta Army', 'Historic landmark', 'Lintong', 18, 4.0, 'Early morning', 'UNESCO excavation site — go with a guide for context'],
      ['Xi’an City Wall cycling', 'Historic landmark', 'Bell Tower', 8, 2.0, 'Late afternoon', 'Complete 14 km Ming wall; rent a bike for sunset views'],
      ['Muslim Quarter food walk', 'Food & market', 'Muslim Quarter', 18, 2.0, 'Evening', 'Bustling bazaar for roujiamo and hand-pulled noodles'],
      ['Shaanxi History Museum', 'Culture & museum', 'Dayan Pagoda', 0, 2.0, 'Morning', 'Tang treasures; free entry with timed reservation'],
      ['Big Wild Goose Pagoda & fountain show', 'Culture & park', 'Dayan Pagoda', 6, 2.0, 'Evening', 'Tang-era pagoda and a colourful musical fountain'],
    ],
    foods: ['Roujiamo', 'Biangbiang noodles', 'Lamb skewers'],
  },
  wuhan: {
    country: 'China', tagline: 'Yangtze riverside city of lakes, universities and street breakfasts', bestTime: 'March–April & October–November',
    transfer: 'Airport Metro Line 2 (~45 min to Jianghan Road); taxi ~45 min', currency: 'CNY', nightlyBase: 55,
    areas: ['Jianghan', 'Wuchang', 'Hankou', 'East Lake'],
    hotelNames: ['Jianghan Riverside Grand', 'Wuchang Lakeside Boutique', 'Hankou Business Hotel'],
    landmarks: [
      ['Yellow Crane Tower', 'Historic landmark', 'Wuchang', 12, 2.0, 'Afternoon', 'Iconic riverside tower with sweeping Yangtze views'],
      ['East Lake & Greenway', 'Nature & park', 'Wuchang', 0, 2.5, 'Morning', 'Rent a bike along one of China’s largest urban lakes'],
      ['Hubei Provincial Museum', 'Culture & museum', 'Wuchang', 0, 2.0, 'Afternoon', 'Ancient chime bells and Chu kingdom artefacts'],
      ['Hankou Bund & Jianghan Road', 'Historic landmark', 'Jianghan', 0, 2.0, 'Evening', 'Colonial-era riverfront buildings and lively pedestrian streets'],
      ['Hubu Alley breakfast', 'Food & market', 'Wuchang', 10, 1.5, 'Morning', 'Classic Wuhan hot dry noodles and dough sticks'],
    ],
    foods: ['Hot dry noodles', 'Doupi', 'Wuchang fish'],
  },
  seoul: {
    country: 'South Korea', tagline: 'Palaces, K-culture and late-night food markets', bestTime: 'April–June & September–October',
    transfer: 'AREX train to Seoul Station (~45 min); airport limousine bus ~60 min', currency: 'KRW', nightlyBase: 95,
    areas: ['Myeongdong', 'Hongdae', 'Gangnam', 'Jongno'],
    hotelNames: ['Myeongdong Central Hotel', 'Hongdae Street Boutique', 'Gangnam Skyline Grand'],
    landmarks: [
      ['Gyeongbokgung Palace', 'Historic landmark', 'Jongno', 3, 2.5, 'Morning', 'Wear a hanbok for free entry and watch the changing of the guard'],
      ['Bukchon Hanok Village', 'Culture & heritage', 'Jongno', 0, 2.0, 'Morning', 'Traditional tiled houses on a hillside lane'],
      ['Myeongdong market & shopping', 'Food & shopping', 'Myeongdong', 15, 2.0, 'Evening', 'Street-food stalls and K-beauty stores'],
      ['N Seoul Tower & Namsan Park', 'Nature & views', 'Namsan', 18, 2.5, 'Late afternoon', 'Cable car up for skyline and sunset views'],
      ['Hongdae cafés & music streets', 'Nightlife & culture', 'Hongdae', 20, 2.5, 'Evening', 'Young creative district with buskers, cafés and clubs'],
    ],
    foods: ['Korean BBQ', 'Bibimbap', 'Tteokbokki'],
  },
  tokyo: {
    country: 'Japan', tagline: 'Neon districts, quiet shrines and precise culinary craft', bestTime: 'March–May & October–November',
    transfer: 'Narita Express / Keisei Skyliner (~40–60 min); Haneda monorail ~25 min', currency: 'JPY', nightlyBase: 110,
    areas: ['Shinjuku', 'Shibuya', 'Asakusa', 'Ginza'],
    hotelNames: ['Shinjuku Central Hotel', 'Shibuya Crossing Boutique', 'Tokyo Bay Skyline Grand'],
    landmarks: [
      ['Senso-ji Temple & Nakamise Street', 'Historic landmark', 'Asakusa', 0, 2.0, 'Morning', 'Tokyo’s oldest temple with lantern-lined snack shops'],
      ['Shibuya Crossing & Miyashita Park', 'Modern landmark', 'Shibuya', 0, 2.0, 'Evening', 'World-famous scramble crossing and rooftop park'],
      ['Tokyo Skytree observation deck', 'Modern landmark', 'Sumida', 22, 1.5, 'Late afternoon', 'Panoramic city views; clear-day Fuji sightings'],
      ['Meiji Shrine & Harajuku', 'Culture & park', 'Shibuya', 0, 2.5, 'Morning', 'Forest shrine walk followed by Takeshita street pop culture'],
      ['Tsukiji Outer Market', 'Food & market', 'Chuo', 20, 2.0, 'Morning', 'Fresh sushi, tamagoyaki and kitchen souvenirs'],
    ],
    foods: ['Sushi', 'Ramen', 'Okonomiyaki'],
  },
  bangkok: {
    country: 'Thailand', tagline: 'Gilded temples, canal life and legendary street food', bestTime: 'November–February',
    transfer: 'Airport Rail Link to Phaya Thai (~30 min); taxi ~40–60 min', currency: 'THB', nightlyBase: 60,
    areas: ['Sukhumvit', 'Riverside', 'Silom', 'Old City'],
    hotelNames: ['Sukhumvit Central Grand', 'Riverside Boutique Retreat', 'Siam Skyline Hotel'],
    landmarks: [
      ['Grand Palace & Wat Phra Kaew', 'Historic landmark', 'Old City', 15, 2.5, 'Morning', 'Ornate royal complex — dress modestly and arrive early'],
      ['Wat Arun & Chao Phraya ferry', 'Culture & heritage', 'Riverside', 3, 1.5, 'Late afternoon', 'Riverside temple best at sunset across the river'],
      ['Chatuchak Weekend Market', 'Shopping & market', 'Chatuchak', 10, 3.0, 'Morning', 'Thousands of stalls for crafts, clothes and snacks'],
      ['Chinatown (Yaowarat) food lanes', 'Food & nightlife', 'Yaowarat', 15, 2.5, 'Evening', 'Neon street-food crawl through Bangkok’s Chinatown'],
      ['Jim Thompson House', 'Culture & museum', 'Siam', 7, 1.5, 'Afternoon', 'Teak house museum with silk heritage and garden café'],
    ],
    foods: ['Pad thai', 'Tom yum goong', 'Mango sticky rice'],
  },
  singapore: {
    country: 'Singapore', tagline: 'Garden city with hawker feasts and futuristic waterfronts', bestTime: 'February–April',
    transfer: 'MRT East-West Line (~35 min to City Hall); taxi ~25 min', currency: 'SGD', nightlyBase: 120,
    areas: ['Bugis', 'Orchard', 'Marina Bay', 'Chinatown'],
    hotelNames: ['Marina Bay View Grand', 'Bugis Heritage Boutique', 'Orchard Skyline Hotel'],
    landmarks: [
      ['Gardens by the Bay', 'Family & nature', 'Marina Bay', 22, 2.5, 'Late afternoon', 'Supertree grove, Flower Dome and evening light show'],
      ['Marina Bay waterfront', 'Modern landmark', 'Marina Bay', 0, 1.5, 'Evening', 'Merlion, helix bridge and skyline light show'],
      ['Chinatown & Buddha Tooth Relic Temple', 'Culture & food', 'Chinatown', 0, 2.0, 'Morning', 'Heritage shophouses and hawker centres'],
      ['Singapore Botanic Gardens', 'Nature & park', 'Tanglin', 0, 2.0, 'Morning', 'UNESCO tropical garden with lakes and orchids'],
      ['Little India & Kampong Glam', 'Culture & shopping', 'Rochor', 12, 2.5, 'Afternoon', 'Colourful shophouse streets, murals and spice shops'],
    ],
    foods: ['Hainanese chicken rice', 'Chilli crab', 'Laksa'],
  },
  'hong kong': {
    country: 'China (SAR)', tagline: 'Harbour skyline, hill trails and dim sum traditions', bestTime: 'October–December',
    transfer: 'Airport Express (~24 min to Kowloon / Central); taxi ~40 min', currency: 'HKD', nightlyBase: 125,
    areas: ['Tsim Sha Tsui', 'Central', 'Causeway Bay', 'Mong Kok'],
    hotelNames: ['Victoria Harbour Grand', 'Central Steps Boutique', 'Kowloon Skyline Hotel'],
    landmarks: [
      ['Victoria Peak', 'Nature & views', 'The Peak', 14, 2.2, 'Late afternoon', 'Peak Tram up for harbour views before sunset'],
      ['Star Ferry & Tsim Sha Tsui waterfront', 'Historic landmark', 'Tsim Sha Tsui', 1, 1.5, 'Evening', 'Classic harbour crossing to the Avenue of Stars'],
      ['Temple Street Night Market', 'Food & market', 'Yau Ma Tei', 12, 2.0, 'Evening', 'Street-food stalls, claypot rice and market treasure hunting'],
      ['Hong Kong Park & Victoria Peak Tram', 'Nature & park', 'Central', 0, 1.5, 'Morning', 'Aviary, gardens and old colonial heritage'],
      ['Man Mo Temple & Hollywood Road', 'Culture & heritage', 'Sheung Wan', 0, 1.5, 'Morning', 'Incense-filled temple and antique streets'],
    ],
    foods: ['Dim sum', 'Wonton noodles', 'Milk tea & egg tarts'],
  },
  'kuala lumpur': {
    country: 'Malaysia', tagline: 'Twin towers, multi-ethnic street food and tropical parks', bestTime: 'May–July & December–February',
    transfer: 'KLIA Ekspres to KL Sentral (~35 min); taxi ~50 min', currency: 'MYR', nightlyBase: 65,
    areas: ['KLCC', 'Bukit Bintang', 'Chinatown', 'Brickfields'],
    hotelNames: ['KLCC Twin View Hotel', 'Bukit Bintang Boutique Stay', 'Kuala Lumpur Central Grand'],
    landmarks: [
      ['Petronas Twin Towers & Skybridge', 'Modern landmark', 'KLCC', 20, 2.0, 'Evening', '65th-floor skybridge views and fountain light show below'],
      ['Batu Caves', 'Culture & heritage', 'Gombak', 0, 2.5, 'Early morning', 'Rainbow steps to a limestone cave shrine — dress modestly'],
      ['Bukit Bintang & Jalan Alor', 'Food & shopping', 'Bukit Bintang', 15, 2.5, 'Evening', 'Malls by day, famous street-food street by night'],
      ['KL Bird Park', 'Family & nature', 'Lake Gardens', 12, 2.0, 'Morning', 'Walk-in free-flight aviary inside Perdana Botanical Garden'],
      ['Merdeka Square & Chinatown', 'Historic landmark', 'City Centre', 10, 2.0, 'Afternoon', 'Colonial buildings, riverfront and Petaling Street market'],
    ],
    foods: ['Nasi lemak', 'Char kway teow', 'Satay'],
  },
  dubai: {
    country: 'UAE', tagline: 'Record-breaking towers, desert horizons and gold souks', bestTime: 'November–March',
    transfer: 'Dubai Metro Red Line (~40 min to Downtown); taxi ~25 min', currency: 'AED', nightlyBase: 110,
    areas: ['Downtown', 'Dubai Marina', 'Deira', 'Al Barsha'],
    hotelNames: ['Downtown Burj View Hotel', 'Marina Waterfront Boutique', 'Dubai Creek Grand'],
    landmarks: [
      ['Burj Khalifa At The Top', 'Modern landmark', 'Downtown', 45, 2.0, 'Late afternoon', '124th-floor sunset views over the fountain show'],
      ['Desert safari & dune sunset', 'Nature & day trip', 'Dubai Desert', 55, 5.0, 'Afternoon', 'Dune drive, camel ride and camp dinner'],
      ['Dubai Creek & gold souk', 'Culture & shopping', 'Deira', 5, 2.0, 'Morning', 'Abra boat ride and historic trading lanes'],
      ['Dubai Mall & musical fountain', 'Family & shopping', 'Downtown', 0, 2.5, 'Evening', 'Aquarium, ice rink and the iconic fountain show'],
      ['Al Fahidi Historical District', 'Culture & heritage', 'Bur Dubai', 3, 1.5, 'Morning', 'Wind-tower lanes and small heritage museums'],
    ],
    foods: ['Shawarma', 'Emirati machboos', 'Luqaimat'],
  },
  london: {
    country: 'United Kingdom', tagline: 'Royal parks, riverside museums and diverse neighbourhoods', bestTime: 'May–September',
    transfer: 'Heathrow Express (~15 min to Paddington); Tube ~50 min; Gatwick/Stansted rail ~30–50 min', currency: 'GBP', nightlyBase: 135,
    areas: ['Westminster', 'Camden', 'Kensington', 'South Bank'],
    hotelNames: ['Westminster Royal Grand', 'Camden Town Boutique', 'Thames Southbank Hotel'],
    landmarks: [
      ['Big Ben, Westminster & Parliament', 'Historic landmark', 'Westminster', 0, 2.0, 'Morning', 'Iconic riverside landmarks around Parliament Square'],
      ['British Museum', 'Culture & museum', 'Bloomsbury', 0, 2.5, 'Afternoon', 'Rosetta Stone and world collections — free timed entry'],
      ['Tower of London & Tower Bridge', 'Historic landmark', 'Tower Hill', 25, 2.5, 'Morning', 'Crown Jewels and 1,000 years of riverside history'],
      ['Borough Market & South Bank walk', 'Food & market', 'Southwark', 15, 2.0, 'Afternoon', 'Grazing stalls, street food and a riverside stroll'],
      ['Notting Hill & Hyde Park', 'Nature & shopping', 'Kensington', 0, 2.5, 'Morning', 'Pastel houses, Portobello Road and park lawns'],
    ],
    foods: ['Fish and chips', 'Sunday roast', 'Afternoon tea'],
  },
  'new york': {
    country: 'United States', tagline: 'Skyscraper canyons, world-class museums and 24-hour neighbourhoods', bestTime: 'April–June & September–November',
    transfer: 'AirTrain + subway to Midtown (~55 min); taxi ~45 min', currency: 'USD', nightlyBase: 160,
    areas: ['Midtown', 'Lower Manhattan', 'Williamsburg', 'Upper West Side'],
    hotelNames: ['Midtown Skyline Hotel', 'Brooklyn Loft Boutique', 'Central Park Grand'],
    landmarks: [
      ['Statue of Liberty & Battery Park', 'Historic landmark', 'Lower Manhattan', 25, 3.0, 'Morning', 'Ferry to Liberty Island — book the first crossing'],
      ['Central Park', 'Nature & park', 'Manhattan', 0, 2.5, 'Morning', 'Bethesda Terrace, rowboats and leafy loops'],
      ['Metropolitan Museum of Art', 'Culture & museum', 'Upper East Side', 25, 3.0, 'Afternoon', 'Five thousand years of art along Museum Mile'],
      ['High Line & Chelsea Market', 'Food & walk', 'Chelsea', 15, 2.0, 'Afternoon', 'Elevated park line ending at a food hall'],
      ['Times Square & Broadway', 'Nightlife & entertainment', 'Midtown', 55, 2.5, 'Evening', 'Neon squares and a Broadway show — book tickets ahead'],
    ],
    foods: ['Bagels & lox', 'Pizza slice', 'Pastrami sandwich'],
  },
  sydney: {
    country: 'Australia', tagline: 'Harbour beaches, coastal walks and relaxed outdoor dining', bestTime: 'September–November & March–April',
    transfer: 'Airport Link train to Central (~15 min); taxi ~25 min', currency: 'AUD', nightlyBase: 130,
    areas: ['CBD', 'Surry Hills', 'Manly', 'Darling Harbour'],
    hotelNames: ['Harbour Bridge View Grand', 'Surry Hills Boutique Stay', 'Darling Harbour Central Hotel'],
    landmarks: [
      ['Sydney Opera House & Circular Quay', 'Historic landmark', 'CBD', 0, 2.0, 'Morning', 'Harbour icons — join a guided Opera House tour'],
      ['Bondi to Coogee coastal walk', 'Nature & beach', 'Bondi', 0, 3.0, 'Morning', 'Cliff-top ocean pools and beach views'],
      ['Taronga Zoo', 'Family & nature', 'Mosman', 32, 3.5, 'Morning', 'Ferry across the harbour to koalas and skyline lookouts'],
      ['The Rocks & Weekend Market', 'Culture & market', 'The Rocks', 15, 2.0, 'Afternoon', 'Historic laneways, craft stalls and harbour pubs'],
      ['Darling Harbour & SEA LIFE', 'Family & nightlife', 'Darling Harbour', 22, 2.0, 'Evening', 'Waterfront promenade, aquarium and fireworks on Saturdays'],
    ],
    foods: ['Meat pie', 'Barramundi', 'Flat white & brunch'],
  },
  delhi: {
    country: 'India', tagline: 'Mughal monuments, spice markets and layered Old Delhi lanes', bestTime: 'October–March',
    transfer: 'Airport Express to New Delhi (~20 min); taxi ~35–50 min', currency: 'INR', nightlyBase: 60,
    areas: ['Connaught Place', 'Old Delhi', 'Hauz Khas', 'Aerocity'],
    hotelNames: ['Connaught Place Grand', 'Hauz Khas Village Boutique', 'New Delhi Aerocity Hotel'],
    landmarks: [
      ['Red Fort & Jama Masjid', 'Historic landmark', 'Old Delhi', 8, 3.0, 'Morning', 'Mughal ramparts, courtyard mosque and rickshaw lanes'],
      ['Humayun’s Tomb', 'Historic landmark', 'Nizamuddin', 7, 2.0, 'Morning', 'Garden tomb that inspired the Taj Mahal'],
      ['Qutub Minar complex', 'Historic landmark', 'Mehrauli', 7, 2.0, 'Afternoon', 'UNESCO minaret and ancient sandstone ruins'],
      ['Chandni Chowk food walk', 'Food & market', 'Old Delhi', 12, 2.5, 'Evening', 'Paranthe Wali Gali, jalebi and spice bazaars'],
      ['India Gate & Kartavya Path', 'Nature & landmark', 'Central Delhi', 0, 1.5, 'Evening', 'Broad ceremonial avenue and evening street food'],
    ],
    foods: ['Butter chicken', 'Chole bhature', 'Chaat'],
  },
  doha: {
    country: 'Qatar', tagline: 'Dhow harbours, Islamic art and gleaming desert architecture', bestTime: 'November–March',
    transfer: 'Doha Metro Red Line (~20 min to Msheireb); taxi ~20–30 min', currency: 'QAR', nightlyBase: 105,
    areas: ['West Bay', 'Msheireb', 'Souq Waqif', 'The Pearl'],
    hotelNames: ['West Bay Corniche Grand', 'Msheireb Heritage Boutique', 'Doha Skyline Hotel'],
    landmarks: [
      ['Souq Waqif', 'Culture & market', 'Souq Waqif', 15, 2.5, 'Evening', 'Restored market for spices, textiles and terrace dining'],
      ['Museum of Islamic Art', 'Culture & museum', 'Corniche', 0, 2.0, 'Afternoon', 'I.M. Pei-designed landmark with a waterside park'],
      ['Katara Cultural Village & beach', 'Culture & beach', 'Katara', 0, 2.5, 'Afternoon', 'Art galleries, amphitheatre and calm beachfront'],
      ['Dhow cruise on the Corniche', 'Nightlife & views', 'Corniche', 20, 1.5, 'Evening', 'Traditional wooden boat ride with skyline lights'],
      ['National Museum of Qatar', 'Culture & museum', 'Corniche', 14, 2.0, 'Morning', 'Desert-rose building telling Qatar’s story'],
    ],
    foods: ['Machboos', 'Shawarma', 'Luqaimat'],
  },
  istanbul: {
    country: 'Türkiye', tagline: 'Imperial mosques, bazaar alleys and ferry rides between two continents', bestTime: 'April–June & September–October',
    transfer: 'Airport Metro M11/M1A (~50–70 min); Havabus shuttle ~60 min', currency: 'TRY', nightlyBase: 75,
    areas: ['Sultanahmet', 'Beyoğlu', 'Kadıköy', 'Nişantaşı'],
    hotelNames: ['Sultanahmet Old City Grand', 'Beyoğlu Rooftop Boutique', 'Bosphorus View Hotel'],
    landmarks: [
      ['Hagia Sophia & Blue Mosque', 'Historic landmark', 'Sultanahmet', 30, 2.5, 'Morning', 'Byzantine and Ottoman masterpieces facing each other'],
      ['Topkapı Palace', 'Historic landmark', 'Sultanahmet', 40, 3.0, 'Morning', 'Imperial courtyards and harem — book timed entry'],
      ['Grand Bazaar & Spice Bazaar', 'Shopping & market', 'Beyazıt', 12, 2.5, 'Afternoon', 'Lamps, ceramics and Turkish delight in historic arcades'],
      ['Bosphorus ferry to Kadıköy', 'Nature & views', 'Eminönü', 2, 2.0, 'Late afternoon', 'Public ferry ride with waterfront views and street food'],
      ['Galata Tower & İstiklal Street', 'Nightlife & views', 'Beyoğlu', 12, 2.0, 'Evening', 'Sunset panorama then cafés and live-music streets'],
    ],
    foods: ['Turkish breakfast', 'Kebabs', 'Baklava & Turkish tea'],
  },
  paris: {
    country: 'France', tagline: 'Boulevard cafés, world-class art and romantic riverside walks', bestTime: 'April–June & September–October',
    transfer: 'CDG RER B to Châtelet (~35 min); OrlyBus/Orlyval ~30–45 min', currency: 'EUR', nightlyBase: 140,
    areas: ['Marais', 'Latin Quarter', 'Montmartre', 'Champs-Élysées'],
    hotelNames: ['Le Marais Grand Hôtel', 'Montmartre Boutique Stay', 'Seine Riverside Hotel'],
    landmarks: [
      ['Eiffel Tower & Champ de Mars', 'Historic landmark', '7th arrondissement', 22, 2.5, 'Late afternoon', 'Book a summit slot and stay for the evening sparkle'],
      ['Louvre Museum', 'Culture & museum', '1st arrondissement', 22, 3.5, 'Morning', 'Denon-wing highlights need a timed ticket and plan'],
      ['Montmartre & Sacré-Cœur', 'Culture & views', '18th arrondissement', 0, 2.5, 'Morning', 'Hilltop basilica, artists’ square and café lanes'],
      ['Seine walk & Notre-Dame Île de la Cité', 'Nature & walk', '4th arrondissement', 0, 2.0, 'Evening', 'Bridges, book stalls and riverside views'],
      ['Le Marais cafés & boutiques', 'Food & shopping', 'Marais', 20, 2.0, 'Afternoon', 'Falafel, patisseries and independent boutiques'],
    ],
    foods: ['Croissants & café', 'Steak frites', 'Macarons'],
  },
  frankfurt: {
    country: 'Germany', tagline: 'Riverside museums, half-timbered lanes and cider taverns', bestTime: 'May–September',
    transfer: 'S-Bahn S8/S9 to Hauptwache (~15 min); taxi ~20 min', currency: 'EUR', nightlyBase: 120,
    areas: ['Museumsufer', 'Altstadt', 'Sachsenhausen', 'Bahnhofsviertel'],
    hotelNames: ['Main Riverside Grand', 'Sachsenhausen Boutique', 'Frankfurt Messe Business Hotel'],
    landmarks: [
      ['Römerberg & Old Town', 'Historic landmark', 'Altstadt', 0, 1.5, 'Morning', 'Timber-framed square and reconstructed old lanes'],
      ['Städel Museum', 'Culture & museum', 'Museumsufer', 16, 2.0, 'Afternoon', 'Old masters and modern art beside the Main river'],
      ['Main Tower observation deck', 'Modern landmark', 'Bankenviertel', 9, 1.0, 'Late afternoon', 'Open-air rooftop view over the skyline'],
      ['Sachsenhausen cider taverns', 'Food & nightlife', 'Sachsenhausen', 22, 2.0, 'Evening', 'Apple wine taverns and traditional Apfelwein culture'],
      ['Palmengarten', 'Nature & park', 'Westend', 8, 2.0, 'Morning', 'Botanical glasshouses and subtropical gardens'],
    ],
    foods: ['Frankfurter green sauce', 'Apfelwein', 'Pretzels & schnitzel'],
  },
};

const CITY_ALIASES = {
  "xi'an": "xi'an", xian: "xi'an", 'new delhi': 'delhi', delhi: 'delhi', 'hong kong': 'hong kong',
  istanbul: 'istanbul', 'kuala lumpur': 'kuala lumpur', 'new york': 'new york',
};

function profileFor(city, country) {
  const key = CITY_ALIASES[String(city || '').toLowerCase()] || String(city || '').toLowerCase();
  if (CITY_PROFILES[key]) return { key, ...CITY_PROFILES[key] };
  const clean = String(city || country || 'Destination').trim();
  const fallbackBase = 75;
  return {
    key: key || 'city',
    country: country || '',
    tagline: `Local neighbourhoods, markets and landmarks of ${clean}`,
    bestTime: 'Check the local season before travelling',
    transfer: 'Taxi, ride-share or express train from the airport to the city centre',
    currency: 'USD', nightlyBase: fallbackBase,
    areas: ['City Centre', 'Old Town', 'Riverside', 'Airport Zone'],
    hotelNames: [`${clean} Central Grand`, `${clean} Old Town Boutique`, `${clean} Skyline Business Hotel`],
    landmarks: [
      [`${clean} Old Town Quarter`, 'Historic landmark', 'Old Town', 0, 2.0, 'Morning', 'Walkable heritage lanes and photo spots'],
      [`${clean} Central Market`, 'Food & market', 'City Centre', 10, 1.5, 'Afternoon', 'Local produce, street snacks and souvenirs'],
      [`${clean} City Museum & Gardens`, 'Culture & museum', 'City Centre', 6, 2.0, 'Afternoon', 'Local history and a relaxed garden stop'],
      [`${clean} Riverside Promenade`, 'Nature & park', 'Riverside', 0, 1.5, 'Late afternoon', 'Waterfront walk popular for sunset'],
      [`${clean} Local Food Street`, 'Food & nightlife', 'City Centre', 14, 2.0, 'Evening', 'Casual dining and regional specialities'],
    ],
    foods: [`${clean} street snacks`, 'Local rice or noodle speciality', 'Regional dessert'],
  };
}

function slug(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
}

function buildHotels(profile, airportCode, city, country) {
  const base = Math.round(profile.nightlyBase);
  const a = profile.areas;
  const names = profile.hotelNames || [`${city} Central Grand`, `${a[1]} Boutique Stay`, `${city} Skyline Business Hotel`];
  return [
    {
      id: `hotel-${slug(city)}-central`, name: names[0], tier: 'Mid-range', area: a[0], city, country,
      nightlyUSD: base, rating: 4.6, reviews: 1280, distance: `Central ${a[0]} · walk to metro`,
      perks: ['Breakfast included', 'Free Wi-Fi', '24-hour desk'], bestFor: 'First-time city explorers', icon: '🏨',
    },
    {
      id: `hotel-${slug(city)}-boutique`, name: names[1], tier: 'Budget boutique', area: a[1], city, country,
      nightlyUSD: Math.max(25, Math.round(base * 0.64)), rating: 4.3, reviews: 860, distance: `Lively ${a[1]} · near cafés & markets`,
      perks: ['Free Wi-Fi', 'Self check-in', 'Laundry corner'], bestFor: 'Value-minded travellers', icon: '🛏️',
    },
    {
      id: `hotel-${slug(city)}-business`, name: names[2], tier: 'Comfort / business', area: a[2], city, country,
      nightlyUSD: Math.round(base * 1.65), rating: 4.8, reviews: 2140, distance: `${a[2]} business district · easy airport links`,
      perks: ['Breakfast & gym', 'Late checkout', 'Airport transfer help'], bestFor: 'More space and premium comfort', icon: '🏙️',
    },
    {
      id: `hotel-${slug(airportCode)}-gateway`, name: `${airportCode} Airport Gateway Inn`, tier: 'Transit-friendly', area: `${airportCode} Airport Zone`, city, country,
      nightlyUSD: Math.max(22, Math.round(base * 0.52)), rating: 4.2, reviews: 640, distance: `5–10 min from ${airportCode} terminal`,
      perks: ['Free airport shuttle', '24-hour check-in', 'Early breakfast'], bestFor: 'Early flights, late arrivals & short layovers', icon: '🛬',
    },
  ];
}

function buildAreas(profile, city, country) {
  return profile.landmarks.map(([name, type, area, entryUSD, durationHours, bestTime, why], idx) => ({
    id: `area-${slug(city)}-${idx + 1}`, name, type, area, city, country, entryUSD, durationHours, bestTime, why, icon: iconForType(type),
  }));
}

function iconForType(type = '') {
  const t = type.toLowerCase();
  if (/food|market|shopping/.test(t)) return '🍜';
  if (/nature|park|beach|day trip/.test(t)) return '🌿';
  if (/nightlife|art|show/.test(t)) return '🎭';
  if (/museum|culture/.test(t)) return '🏛️';
  if (/family/.test(t)) return '🎡';
  if (/modern/.test(t)) return '🌆';
  return '🏯';
}

export function resolveAirport(db, query) {
  if (!query) return null;
  const text = String(query).trim();
  if (!text) return null;
  if (/^[a-z]{3}$/i.test(text)) {
    const row = db.prepare('SELECT id, iata_code, name, city, country, timezone FROM airports WHERE iata_code = ?').get(text.toUpperCase());
    if (row) return row;
  }
  const lowered = text.toLowerCase();
  const cityOnly = lowered.replace(/,.*$/, '').trim();
  const rows = db.prepare('SELECT id, iata_code, name, city, country, timezone FROM airports').all();
  return rows.find((r) => r.city.toLowerCase() === lowered || r.city.toLowerCase() === cityOnly || r.iata_code.toLowerCase() === lowered)
    || rows.find((r) => r.city.toLowerCase().startsWith(cityOnly) || r.name.toLowerCase().includes(lowered))
    || null;
}

export function buildGuideForAirport(db, airport) {
  const profile = profileFor(airport.city, airport.country);
  const hotels = buildHotels(profile, airport.iata_code, airport.city, airport.country);
  const areas = buildAreas(profile, airport.city, airport.country);
  return {
    airportCode: airport.iata_code, airportName: airport.name, city: airport.city, country: airport.country || profile.country,
    tagline: profile.tagline, bestTime: profile.bestTime, currency: profile.currency, transfer: profile.transfer,
    foods: profile.foods, hotels, areas,
    note: 'Planning suggestions with indicative prices — confirm rates, visas and opening times before booking.',
  };
}

export function getDestinationGuide(db, query) {
  const airport = resolveAirport(db, query);
  if (!airport) return null;
  return { airport, guide: buildGuideForAirport(db, airport) };
}

export function buildTransitGuide(db, transitAirport, layoverMinutes) {
  if (!transitAirport) return null;
  const profile = profileFor(transitAirport.city, transitAirport.country);
  const full = buildGuideForAirport(db, transitAirport);
  const minutes = Number(layoverMinutes) || 120;
  const layers = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const layoverLabel = `${layers}h${mins ? ` ${mins}m` : ''}`;
  const base = Math.round(profile.nightlyBase);
  const transitHotels = [
    { id: `transit-${slug(transitAirport.iata_code)}-airport`, name: `${transitAirport.iata_code} Airport Transit Hotel`, tier: 'Airport hotel', area: `${transitAirport.iata_code} Terminal zone`, city: transitAirport.city, country: transitAirport.country, nightlyUSD: Math.max(20, Math.round(base * 0.55)), dayUseUSD: Math.max(15, Math.round(base * 0.32)), rating: 4.4, distance: 'Inside / beside terminal — 5 min walk', perks: ['Day-use rooms', 'Shower & rest', '24h check-in'], bestFor: 'Short layovers and overnight connections', icon: '🛏️' },
    { id: `transit-${slug(transitAirport.iata_code)}-capsule`, name: `${transitAirport.city} Capsule & Lounge`, tier: 'Capsule / lounge', area: `${transitAirport.iata_code} Airport Zone`, city: transitAirport.city, country: transitAirport.country, nightlyUSD: Math.max(15, Math.round(base * 0.35)), dayUseUSD: Math.max(12, Math.round(base * 0.22)), rating: 4.1, distance: 'Airside / transit area (no immigration needed)', perks: ['Hourly pods', 'Shower', 'Quiet zone'], bestFor: 'Short rest without leaving the airport', icon: '💤' },
    { id: `transit-${slug(transitAirport.iata_code)}-gateway`, name: `${transitAirport.iata_code} Gateway Inn`, tier: 'Transit-friendly', area: `${transitAirport.iata_code} Airport Zone`, city: transitAirport.city, country: transitAirport.country, nightlyUSD: Math.max(24, Math.round(base * 0.62)), dayUseUSD: Math.max(18, Math.round(base * 0.4)), rating: 4.3, distance: '5–10 min shuttle from terminal', perks: ['Free airport shuttle', 'Luggage storage', '24h check-in'], bestFor: 'Longer layovers and overnight connections', icon: '🛬' },
  ];
  // short, practical nearby areas (best for short layovers)
  const shortAreas = [...full.areas]
    .sort((a, b) => a.durationHours - b.durationHours)
    .slice(0, 3)
    .map((a) => ({ ...a, why: `${a.why} · ${a.area}`, transitNote: a.durationHours <= 2 ? 'Possible only on long layovers with visa/entry access' : 'Only if layover is 8 hours or more' }));
  const canLeaveAirport = minutes >= 360;
  const tips = [
    `Layover: ${layoverLabel} at ${transitAirport.city} (${transitAirport.iata_code}).`,
    minutes < 180
      ? 'Stay airside: use a lounge or capsule rest, grab a meal and keep at least 60–90 minutes for security/boarding.'
      : canLeaveAirport
        ? 'Long layover: a day-use airport hotel or short highlights visit may be possible. Confirm visa/transit rules, baggage transfer and allow 2 hours to re-clear security.'
        : 'You may have time for a meal or short rest near the gate; leaving the airport is only realistic if your airline confirms enough buffer and visa rules allow entry.',
    'Suggestions around the transit point are optional — your booking continues to the final destination.',
  ];
  return {
    airportCode: transitAirport.iata_code, airportName: transitAirport.name, city: transitAirport.city, country: transitAirport.country,
    layoverMinutes: minutes, layoverLabel, canLeaveAirport, transfer: full.transfer,
    hotels: transitHotels, areas: shortAreas, tips,
    note: `Layover guidance for ${transitAirport.iata_code} (${transitAirport.city}) — confirm terminal transfer, visas and hotel availability with your airline.`,
  };
}

export { INTEREST_KEYWORDS };
