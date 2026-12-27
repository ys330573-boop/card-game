# HI03H02_L02_S01 «समान अर्थ वाले शब्द» — नई तस्वीरों के prompts (2D vector, Disney-style, 4:3)

**कुल 29 तस्वीरें, 15 स्लाइड।** तीसरी स्क्रीन (T4, पानी का गिलास) इस list में नहीं है। आख़िरी स्क्रीन (CEL) में कोई तस्वीर नहीं है, सिर्फ़ स्विफ्टी है, इसलिए वो भी इसमें नहीं है।

## ये file कैसे इस्तेमाल करें

1. हर तस्वीर का prompt नीचे एक box में पूरा लिखा है, जिसमें style भी शामिल है। box पूरा copy करके image tool में डालिए।
2. तस्वीर को **ठीक उसी नाम से** save कीजिए जो "File" में लिखा है। मैं उसी नाम से पुरानी तस्वीर बदल दूँगा।
3. सारी तस्वीरें एक folder में रखकर मुझे उसका path दे दीजिए। मैं उन्हें lesson में लगा दूँगा, background साफ़ कर दूँगा और सब पेजों पर check कर लूँगा।

## सब तस्वीरों के नियम

| बात | नियम |
|---|---|
| अनुपात | **4:3** (जैसे 1600 × 1200 px) |
| Format | PNG |
| वस्तु वाली तस्वीरें (`obj_…`) | एक ही चीज़, बीच में, frame का लगभग 80% भरे, **पारदर्शी background**। अगर tool पारदर्शी नहीं बनाता तो सादा सफ़ेद background चलेगा, उसे मैं हटा दूँगा |
| दृश्य वाली तस्वीरें (`scn_…`) | पूरा दृश्य, background के साथ; ज़रूरी चीज़ें बीच में और किनारों से थोड़ा अंदर |
| लिखावट | तस्वीर में **कोई अक्षर, शब्द, अंक, watermark या border नहीं** |
| बच्चों के लिए | हर तस्वीर में सिर्फ़ **सही अर्थ** साफ़ दिखे; जो शब्द गलत विकल्प हैं, वो चीज़ें तस्वीर में न दिखें (हर तस्वीर के नीचे "ध्यान रखें" में लिखा है) |

> **Note:** अगर कोई tool "Disney" शब्द पर prompt रोक दे, तो prompts में `Disney-style` की जगह `classic animated-feature-film style` लिख दीजिए। नतीजा वही रहेगा।

## Style (हर prompt में पहले से जुड़ा है)

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
```

## किरदार (हर बार एक जैसे दिखें)

- **सोनू** (G5): 8 साल का भारतीय लड़का; गेहुँआ रंग, छोटे साफ़ काले बाल, बड़ी गोल काली आँखें; लाल-पीली धारी वाली टी-शर्ट और नीले shorts।
- **मीरा** (G2): 8 साल की भारतीय लड़की; दो चोटियाँ और उनमें लाल रिबन, बड़ी गोल आँखें; बैंगनी कुर्ता।
- **माँ** (GM): दयालु भारतीय माँ; नारंगी साड़ी, बालों का जूड़ा, छोटी बिंदी।

---

## स्लाइड 1 — T1 «सूरज और सूर्य»

**File:** `obj_suraj.png` (पारदर्शी)

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: a bright cheerful cartoon sun, a perfectly round golden-yellow disc with a soft orange rim
and short rounded triangular rays evenly all around, a gentle warm glow. The sun has NO face:
no eyes, no mouth, no cheeks — a plain smooth front. Centred, sun about 75% of the frame height,
isolated on a fully transparent background.
```

**ध्यान रखें:** सूरज बिना चेहरे का होना चाहिए, क्योंकि उसकी आँखें और मुस्कान code से बनती हैं (वो शब्दों की तरफ़ देखती हैं)। नई तस्वीर लगाने के बाद आँखों की जगह मैं फिर से मिला दूँगा।

---

## स्लाइड 2 — T2 «घर और मकान»

**File:** `obj_ghar.png` (पारदर्शी)

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: a cosy little cottage seen from the front, cream walls, coral-red sloping roof, one round
wooden door in the middle, two square windows side by side above or beside the door with plenty of
plain wall between them, a small chimney, a few flowers at the base. The house has NO face drawn
on it. Centred, house about 80% of the frame, isolated on a fully transparent background.
```

**ध्यान रखें:** घर के ऊपर भी आँखें code से बनती हैं, इसलिए दोनों खिड़कियों के बीच सादी दीवार की जगह चाहिए। तस्वीर लगाने के बाद आँखों की जगह मैं फिर से मिला दूँगा।

---

## स्लाइड 4 — D1 «आग» (सही: अग्नि; गलत: लकड़ी, कुर्सी)

**File:** `obj_aag.png` (पारदर्शी)

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: a lively friendly fire — tall dancing flames in layered red, orange and yellow with a
bright yellow core and a few floating sparks, rising from a small low stone ring. Centred, flames
about 80% of the frame, isolated on a fully transparent background.
```

**ध्यान रखें:** लकड़ी के लट्ठे न दिखाएँ, क्योंकि «लकड़ी» गलत विकल्प है। आग पत्थरों के घेरे में जले।

---

## स्लाइड 5 — G1 «पेड़» (सही: वृक्ष; गलत: पत्ता, टोपी)

**File:** `obj_ped.png` (पारदर्शी)

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: one big healthy tree — a sturdy brown trunk with a few roots and a full, round, fluffy
green crown, with a small patch of grass at the base. Centred, the whole tree visible, about 85%
of the frame height, isolated on a fully transparent background.
```

**ध्यान रखें:** अलग से कोई बड़ा पत्ता या टोपी न दिखाएँ। पूरा पेड़ दिखे।

---

## स्लाइड 6 — G2 «दोस्त» (सही: मित्र; गलत: खेल, बस)

**File:** `obj_dost.png` (पारदर्शी)

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: two best friends standing side by side with an arm around each other's shoulders, both
smiling warmly at the viewer — an 8-year-old Indian boy (short neat black hair, big round dark eyes,
red-and-yellow striped t-shirt, blue shorts) and an 8-year-old Indian girl (two braids with red
ribbons, big round eyes, purple kurta). Full bodies, centred, isolated on a fully transparent
background.
```

**ध्यान रखें:** गेंद, खिलौना या कोई खेल न दिखाएँ (क्योंकि «खेल» गलत विकल्प है), और बस भी न दिखाएँ। बस दोस्ती दिखे।

---

## स्लाइड 7 — G7 «जंगल» (सही: वन; गलत: हाथी, घड़ी)

**File:** `scn_jangal.png` (दृश्य)

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Scene: a lush green forest — many tall trees of different shapes and greens close together,
ferns and bushes in front, soft sunbeams falling through the leaves, a few small birds in the
branches. Full background, depth from front to back, important trees centred.
```

**ध्यान रखें:** हाथी या कोई घड़ी न हो। कोई बड़ा जानवर भी न हो, ताकि पूरा ध्यान «जंगल» पर रहे।

---

## स्लाइड 8 — G6 «आँख» (सही: नेत्र, नयन; गलत: चश्मा)

**File:** `obj_aankh.png` (पारदर्शी)

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: one big friendly cartoon eye, wide open — white almond shape, warm brown iris with a
shiny highlight, black pupil, long curled upper lashes and a soft eyebrow above. Centred, about
75% of the frame width, isolated on a fully transparent background.
```

**ध्यान रखें:** चश्मा बिल्कुल न दिखे।

---

## स्लाइड 9 — G3 «चाँद, हवा, बादल» (मेघ, चंद्रमा, पवन)

**File:** `obj_chaand.png` (पारदर्शी)

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: a glowing crescent moon, soft pale-yellow with gentle shading and a faint halo, with
two or three tiny twinkles near it. Centred, about 75% of the frame height, isolated on a fully
transparent background.
```

**File:** `obj_hawa.png` (पारदर्शी)

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: the wind — several soft light-blue curling wind swirls blowing from left to right,
carrying a few green leaves and a small flower petal through the air. Centred, isolated on a
fully transparent background.
```

**File:** `obj_baadal.png` (पारदर्शी)

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: one big fluffy rain cloud, soft white-to-light-grey with rounded puffs, with a few small
blue raindrops falling below it. Centred, about 80% of the frame width, isolated on a fully
transparent background.
```

**ध्यान रखें:** तीनों तस्वीरें एक ही style और रंगों में हों, क्योंकि ये एक ही पेज पर साथ दिखती हैं।

---

## स्लाइड 10 — G8 «फूल, किताब, रास्ता» (पुष्प, पुस्तक, मार्ग)

**File:** `obj_phool.png` (पारदर्शी)

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: one bright sunflower in bloom on a green stem with two leaves — golden petals, a rich
brown centre. Centred, about 85% of the frame height, isolated on a fully transparent background.
```

**File:** `obj_kitab.png` (पारदर्शी)

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: an open hardcover storybook seen from slightly above, a blue cover, cream pages with
simple wavy grey lines standing for text (no real letters), a red ribbon bookmark. Centred, about
80% of the frame width, isolated on a fully transparent background.
```

**File:** `scn_rasta.png` (दृश्य)

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Scene: a winding light-brown village path curving from the bottom centre into the distance
between green fields and small bushes, soft hills and a blue sky with a few clouds, no people,
no vehicles. Full background, the path clearly in the middle.
```

**ध्यान रखें:** किताब के पन्नों पर असली अक्षर न हों, सिर्फ़ लहरदार रेखाएँ हों। रास्ते में कोई गाड़ी न हो।

---

## स्लाइड 11 — T3 «बगीचा बहुत सुंदर है।» (खूबसूरत)

**File:** `scn_bagicha.png` (दृश्य)

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Scene: a very beautiful garden on a sunny morning — neat flower beds full of colourful tulips,
roses and marigolds, a small stone path, green trimmed bushes, a few butterflies, a clear blue
sky with a soft sun. Bright, lovely and inviting. Full background, flowers in the centre.
```

---

## स्लाइड 12 — T5 «आसमान में पतंग उड़ रही है।» (सही: आकाश; गलत: तारे, चम्मच)

**File:** `scn_patang_aasman.png` (दृश्य)

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Scene: a wide bright daytime blue sky with a few soft white clouds, one colourful diamond-shaped
Indian kite (patang) with a long tail flying high in the middle, its string going down to a
rooftop or green ground at the bottom edge. The sky fills most of the picture.
```

**ध्यान रखें:** दिन का आसमान हो। तारे बिल्कुल न दिखें, क्योंकि «तारे» गलत विकल्प है।

---

## स्लाइड 13 — G5 «आज सोनू बहुत खुश है।» (सही: प्रसन्न; गलत: तोहफ़ा, पेंसिल)

**File:** `scn_sonu_khush.png` (दृश्य)

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Scene: Sonu, an 8-year-old Indian boy (short neat black hair, big round dark eyes, red-and-yellow
striped t-shirt, blue shorts), jumping for joy with both arms up and a huge happy smile, eyes
squeezed with delight, in a sunny park with soft green grass and trees. He is clearly very happy.
Full background, Sonu large in the centre.
```

**ध्यान रखें:** सोनू के हाथ में या आस-पास कोई तोहफ़ा या पेंसिल न हो, सिर्फ़ खुशी दिखे।

---

## स्लाइड 14 — G4 «बिल्ली को देखकर चूहे को डर लगा।» (सही: भय; गलत: बिल्ली, दूध)

**File:** `scn_chooha_dar.png` (दृश्य)

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Scene: inside a cosy kitchen, a small grey mouse in the front, frightened — big wide eyes, ears
back, paws raised, trembling lines around it — looking at a cat. The cat is in the background,
calmly peeking around a corner, partly visible and not too scary. The mouse's fear is the clear
centre of the picture. Full background.
```

**ध्यान रखें:** वाक्य में बिल्ली है, इसलिए वो दिखे, पर पीछे और छोटी। दूध का कटोरा न दिखे। ध्यान चूहे के डर पर रहे।

---

## स्लाइड 15 — G9 «शेर को बहुत गुस्सा आया।» (सही: क्रोध; गलत: दहाड़, कटोरी)

**File:** `scn_sher_gussa.png` (दृश्य)

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Scene: a cartoon lion standing in golden savanna grass, very angry — deep frown, narrowed eyes,
cheeks puffed, mouth CLOSED in a tight grumpy line, little puffs of steam from his ears, arms
crossed. Funny-angry, not scary, suitable for young children. Full background, lion large in
the centre.
```

**ध्यान रखें:** शेर का मुँह बंद रहे। दहाड़ता हुआ खुला मुँह न दिखाएँ, क्योंकि «दहाड़» गलत विकल्प है। कोई कटोरी भी न हो।

---

## स्लाइड 16 — GM जोड़ी वाला card game (11 तस्वीरें)

यहाँ हर तस्वीर दो कार्डों पर आती है, यानी जोड़ी के दोनों शब्दों पर एक ही तस्वीर।

कार्ड पर तस्वीर रंगीन panel पर रखी जाती है, इसलिए हर तस्वीर पारदर्शी हो।

**File:** `obj_maa.png` — माँ / माता

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: a loving Indian mother in an orange saree with her hair in a bun and a small bindi,
kneeling and hugging her small smiling child warmly. Centred, isolated on a fully transparent
background.
```

**File:** `obj_dharti.png` — धरती / पृथ्वी

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: the planet Earth as a round globe — bright blue oceans, green continents with India
clearly visible facing the viewer, a few soft white clouds, a gentle glow. Centred, about 80%
of the frame height, isolated on a fully transparent background.
```

**File:** `obj_parvat.png` — पहाड़ / पर्वत

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: a tall majestic mountain with a snowy white peak, blue-grey rocky slopes, a smaller hill
beside it and a few green pine trees at the base. Centred, isolated on a fully transparent
background.
```

**File:** `obj_khaana.png` — खाना / भोजन

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: a steaming Indian thali — a round steel plate with rice, two rotis, yellow dal in a small
bowl, a vegetable sabzi and a little salad, soft steam rising. Seen from slightly above, centred,
isolated on a fully transparent background.
```

**File:** `obj_subah.png` — सुबह / सवेरा

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: early morning — a soft golden sun rising halfway over gentle green hills, pink-orange
light, a small rooster standing on a little fence in front, two tiny birds flying. Centred,
rounded vignette shape, edges fading to a fully transparent background.
```

**File:** `obj_samudra.png` — समुद्र / सागर

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: the wide sea — rolling blue-green waves with white foam curls stretching to the horizon,
a small sailboat far away, a sandy shore strip at the bottom. Centred, rounded vignette shape,
edges fading to a fully transparent background.
```

**File:** `obj_bachcha.png` — बच्चा / बालक

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: a cheerful little Indian boy of about 5 years, short black hair, big round eyes, a green
t-shirt and blue shorts, standing and waving happily. Full body, centred, isolated on a fully
transparent background.
```

**File:** `obj_chidiya.png` — चिड़िया / पक्षी

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: a small cute sparrow-like bird with brown and cream feathers, a tiny beak and bright
eyes, perched on a short leafy twig, wings slightly open. Centred, isolated on a fully
transparent background.
```

**File:** `obj_gaanv.png` — गाँव / ग्राम

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: a small Indian village — three or four mud huts with thatched roofs, a big neem tree,
a well, a haystack and green fields around. Centred, rounded vignette shape, edges fading to a
fully transparent background.
```

**File:** `obj_kapda.png` — कपड़ा / वस्त्र

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: a neat stack of folded colourful clothes — a red kurta, a yellow t-shirt, blue trousers
and a green patterned cloth on top. Centred, isolated on a fully transparent background.
```

**File:** `obj_darwaza.png` — दरवाज़ा / द्वार

```
2D vector illustration, Disney-style cartoon look: clean smooth vector shapes, soft gradients,
gentle cel shading, rounded friendly forms, warm cheerful colours, thin soft dark outlines,
simple readable silhouette, children's picture-book quality. Aspect ratio 4:3.
No text, no letters, no numbers, no watermark, no border, no frame.
Subject: a traditional Indian wooden front door, two carved brown panels with a brass handle,
a marigold-and-mango-leaf toran hanging across the top, a small step in front. Front view,
centred, isolated on a fully transparent background.
```

---

## Checklist: बनाकर देने से पहले

| # | स्लाइड | File | प्रकार |
|---|---|---|---|
| 1 | T1 | `obj_suraj.png` | पारदर्शी, बिना चेहरा |
| 2 | T2 | `obj_ghar.png` | पारदर्शी, बिना चेहरा |
| 3 | D1 | `obj_aag.png` | पारदर्शी |
| 4 | G1 | `obj_ped.png` | पारदर्शी |
| 5 | G2 | `obj_dost.png` | पारदर्शी |
| 6 | G7 | `scn_jangal.png` | दृश्य |
| 7 | G6 | `obj_aankh.png` | पारदर्शी |
| 8 | G3 | `obj_chaand.png` | पारदर्शी |
| 9 | G3 | `obj_hawa.png` | पारदर्शी |
| 10 | G3 | `obj_baadal.png` | पारदर्शी |
| 11 | G8 | `obj_phool.png` | पारदर्शी |
| 12 | G8 | `obj_kitab.png` | पारदर्शी |
| 13 | G8 | `scn_rasta.png` | दृश्य |
| 14 | T3 | `scn_bagicha.png` | दृश्य |
| 15 | T5 | `scn_patang_aasman.png` | दृश्य |
| 16 | G5 | `scn_sonu_khush.png` | दृश्य |
| 17 | G4 | `scn_chooha_dar.png` | दृश्य |
| 18 | G9 | `scn_sher_gussa.png` | दृश्य |
| 19 | GM | `obj_maa.png` | पारदर्शी |
| 20 | GM | `obj_dharti.png` | पारदर्शी |
| 21 | GM | `obj_parvat.png` | पारदर्शी |
| 22 | GM | `obj_khaana.png` | पारदर्शी |
| 23 | GM | `obj_subah.png` | पारदर्शी (गोल vignette) |
| 24 | GM | `obj_samudra.png` | पारदर्शी (गोल vignette) |
| 25 | GM | `obj_bachcha.png` | पारदर्शी |
| 26 | GM | `obj_chidiya.png` | पारदर्शी |
| 27 | GM | `obj_gaanv.png` | पारदर्शी (गोल vignette) |
| 28 | GM | `obj_kapda.png` | पारदर्शी |
| 29 | GM | `obj_darwaza.png` | पारदर्शी |
