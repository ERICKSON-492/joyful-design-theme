-- Restore the 41 storefront products that were present in the legacy product source
-- but are missing from Supabase. These belong to the storefront products table,
-- not to the separate Books Catalogue table.

insert into public.products (id, name, description, price, sale_price, price_min, price_max, image_url, image_urls, category, subcategory, stock, is_active, is_preorder, preorder_label, low_stock_threshold, sale_starts_at, sale_ends_at, created_at, updated_at)
values
  ('782e63b2-b7eb-4bc0-bc69-786c4b05a9cf', 'Maasai Beaded Collar Necklace, Handmade in Kenya | Ushanga Chronicles', 'Handmade Maasai beaded collar necklace from Kenya, with colourful beadwork on a leather base and a soft inner lining. Flowing bead fringes. A bold statement piece.

This Maasai-inspired beaded collar necklace is handmade in Kenya by skilled artisans. Multicoloured beads are hand-stitched in layered geometric patterns onto a durable leather base. A soft inner lining adds comfort, keeps the shape and prevents irritation on the skin.

The bold round collar sits around the neckline and spreads across the upper chest. Flowing bead fringes hang from the lower edge and add movement. It is comfortable to wear for long periods.

It pairs well with plain dresses, off-shoulder outfits, strapless gowns, jumpsuits and kaftans. Wear it to weddings, cultural celebrations, festivals, fashion events, photoshoots, graduations and stage performances. It suits women, brides, performers and stylists.

Care: Store flat or hang carefully to keep its shape. Keep away from water, perfume and harsh chemicals. Clean with a soft dry cloth and avoid pulling the fringes.', 2500, null, null, null, '/media/product-images/1775644142598.webp', array['/media/product-images/1775644142598.webp']::text[], 'Wear It', 'Necklaces', 4, true, false, null, 5, null, null, '2026-04-08T10:27:55.930Z', '2026-10-02T21:17:33.855Z'),
  ('118914c6-0774-448c-929e-ee4fe711f34c', 'Handmade beaded leather cuff bracelet | Ushanga Chronicles', 'Handmade beaded leather cuff bracelet from Kenya, with black and white beadwork forming the map of Africa. Adjustable button closure with two sizing options. Unisex.
The Safari Beaded Cuff is made on durable black leather and lined for a smooth, comfortable fit against the skin. Its black and white beadwork forms the map of Africa, a design that stands for identity, culture and connection.

The cuff fastens with secure buttons and has two sizing options, so you can loosen or tighten it to suit your wrist. Wear it alone as a statement piece or layer it with other bracelets.

It suits men and women, and works well for everyday wear, festivals, travel, cultural events and gifting. Each cuff is handcrafted, so small differences make every piece unique.

Care: Wipe with a soft, dry cloth after wear. Keep away from water, perfume, oils and harsh chemicals. Store in a cool, dry place.
', 2000, null, null, null, '/media/product-images/1781725363918-fu4h6.webp', array['/media/product-images/1781725363918-fu4h6.webp', '/media/product-images/1781725244250-8u5d3.webp']::text[], 'Wear It', 'Bracelets', 1, true, false, null, 5, null, null, '2026-04-21T08:36:33.660Z', '2026-10-11T21:30:35.724Z'),
  ('5c5c9c45-a33a-4f19-a9a7-31daf8235f68', 'Atila Beaded Leather Maasai Sandals | Handmade African Sandals | Ushanga Chronicles', 'The Atila African Sandals are handmade Maasai-style leather sandals from Kenya, decorated with fine black and white beads in a striking pattern. Soft yet sturdy leather and a comfortable footbed make them durable enough for daily wear. A stylish pair for casual outings and special occasions.

The bold black and white beadwork pairs easily with many outfits, from everyday casual wear to cultural and special occasion looks. The leather moulds to the shape of your feet over time for a comfortable fit, and the footbed gives support for all-day wear.

Sizes and colours: the page doesn’t list sizes. Tell me which sizes you make and I’ll add them here, since size is the one number that should stay.

Care: wipe clean with a soft, dry or slightly damp cloth. Keep away from soaking water and harsh chemicals, and let them air dry away from direct sun or heat. Store in a cool, dry place.

Each pair is handcrafted, so slight differences in bead pattern and leather texture are natural and make every pair unique. Please choose your size carefully for the best fit.', 1500, null, null, null, '/media/product-images/1781765923242-ro0o0.webp', array['/media/product-images/1781765923242-ro0o0.webp']::text[], 'Wear It', 'Footwear', 8, true, false, null, 5, null, null, '2026-04-21T08:36:33.660Z', '2026-10-11T21:33:30.730Z'),
  ('6132e71a-26ae-487c-930a-5f70315dc07a', 'Tai Multicolor Long Fringe Beaded Necklace | Ushanga Chronicles', 'Handmade multicolor long fringe seed bead necklace with flowing fringes. Bold, vibrant, for festivals, beach and evenings. Made in Kenya.
The Tai necklace is a handmade multicolor long fringe necklace made from seed beads. Delicate, flowing fringes cascade down for a vibrant, eye-catching effect, and the carefully chosen mix of colors goes with almost any outfit. A statement piece for anyone who loves bold, handmade jewelry.

Wear it with jeans and a t-shirt for a pop of color, to music festivals, art shows and cultural events, over a simple dress for an evening out, or over swimwear on a beach day. A good gift for fashion lovers and for anyone who appreciates handmade crafts and traditional techniques.

Each necklace is handmade, so bead placement, color distribution and fringe length vary slightly, which makes every piece unique. Colors may look slightly different on your screen because of lighting and camera settings.
', 2000, null, null, null, '/media/product-images/1781768714547-7yzuc.webp', array['/media/product-images/1781768714547-7yzuc.webp']::text[], 'Wear It', 'Necklaces', 10, true, false, null, 5, null, null, '2026-04-21T08:36:33.660Z', '2026-10-01T01:09:00.566Z'),
  ('a6c5d9a3-ce8b-47a4-96a2-b9191c8ef322', 'Zuri Cowrie Shell Ear Cuffs | Minimalist Brass Wire | Ushanga Chronicles', 'Handmade minimalist ear cuffs of soft brass wire and natural cowrie shells. Adjustable for adult ears. Made in Kenya.
The Zuri ear cuffs are handmade, simple and elegant, made from soft brass wire and genuine cowrie shells. The wire is soft, so you can shape the cuffs to fit your ear comfortably and securely, and they suit different ear shapes and sizes (adult ears). The minimalist design suits everyday wear and adds a touch of African elegance to any outfit. Sold as a pair, and a good gift for lovers of cowrie shell jewelry.

Care: store in a cool, dry place and clean with a soft cloth to prevent tarnishing. Brass can irritate people with metal sensitivities, so take care if that is you. Please make sure the cuffs fit well before wearing them for a long time.

Each pair is handmade, and every cowrie shell is unique, so the color and shape of the shells vary slightly.
', 599, null, null, null, '/media/product-images/1781725066411-ri74e.webp', array['/media/product-images/1781725066411-ri74e.webp']::text[], 'Wear It', null, 10, true, false, null, 5, null, null, '2026-04-21T08:36:33.660Z', '2026-10-01T00:56:11.240Z'),
  ('bf0f3812-ddf6-4c3f-8502-fb3d00262832', 'Akeyo Large Woven Sisal Earrings, Handmade in Kenya | Ushanga Chronicles', 'Large handwoven sisal earrings from Kenya in vibrant dyed colours. Lightweight, eco-friendly and handmade by skilled artisans. A bold statement for casual and formal outfits.
The Akeyo earrings are large statement earrings, handwoven by skilled Kenyan artisans from natural sisal fibres. The sisal is dyed in vibrant colours that weave into eye-catching patterns. They are lightweight yet durable, so they are comfortable to wear all day.

Sisal is a sustainable material, which makes these an eco-friendly choice. The bold design suits both casual and formal outfits. Buying a pair also supports traditional craftsmanship and the artisans who make it.

Care: Store in a cool, dry place and keep away from moisture, which can affect the dye.

Each pair is handwoven and dyed by hand, so slight differences in colour and pattern are natural and make every pair unique.', 500, null, null, null, '/media/product-images/1781725123065-rohk5.webp', array['/media/product-images/1781725123065-rohk5.webp']::text[], 'Wear It', 'Earrings', 10, true, false, null, 5, null, null, '2026-04-21T08:36:33.660Z', '2026-10-02T21:38:12.451Z'),
  ('03fcce4f-bba6-4098-a32b-64b4ab235103', 'Imara Colorful Beaded Sling Bag | Painted Wooden Bead Crossbody Bag | Ushanga Chronicles', 'Handmade sling bag from large painted wooden beads in a vibrant, random pattern. Lightweight crossbody or shoulder bag. Made in Kenya.
The Imara beaded sling bag is a handmade statement bag made from large wooden beads, each painted in vibrant colors and arranged in a lively, random pattern for a bold, free-form design. Playful and striking, it adds color and personality to any look. Wear it as a crossbody or shoulder bag. It is lightweight and carries your everyday essentials.

A colorful, one-of-a-kind accessory and a great gift for lovers of handmade African accessories.

Care: keep away from water and moisture, and don''t soak or machine wash. Wipe gently with a soft dry or slightly damp cloth, and let it air dry naturally, away from direct heat and strong sunlight. Store in a clean, dry place, ideally in a dust bag, and don''t put heavy objects on top.

Each bag is handmade from natural wooden beads, so colors, bead size, paint finish and pattern vary, and the pattern on your bag will differ from the photo. One side may look brighter than the other. The painted finish can show wear with regular use.
', 1499, null, null, null, '/media/product-images/1781768558105-t0zsd.webp', array['/media/product-images/1781768558105-t0zsd.webp']::text[], 'Wear It', 'Bags', 10, true, false, null, 5, null, null, '2026-04-21T08:36:33.660Z', '2026-10-01T02:15:40.443Z'),
  ('83de63ab-11ba-49a1-80be-dd1e78ef1034', 'Tawi Long Beaded Necklace | Handmade African Fringe Necklace | Ushanga Chronicles', 'The Tawi Long Necklace is a handmade African beaded necklace from Kenya, with long colourful bead fringes attached to hammered brass. A simple, elegant pattern and a comfortably woven neck section make it a distinctive statement piece. It dresses up casual outfits and suits formal occasions too.

The beaded fringes hang from hammered brass, which adds texture, movement and a bold contrast between colourful beads and warm metal. The neck section is intricately woven, so the necklace sits comfortably while looking elegant. Its simple pattern makes it easy to style with both everyday and special occasion outfits.

Colours and size: the page doesn’t list colours or length. Tell me what you offer and I’ll add them here.

Care: keep away from water, perfume, lotions and other chemicals. Wipe gently with a soft, dry cloth, and store flat or hung in a cool, dry place. Handle with care to keep the beadwork and fringes in good shape.

Each necklace is handcrafted by skilled artisans, so slight differences in bead colour, pattern and fringe length are natural and make every piece unique.', 2500, null, null, null, '/media/product-images/1781768966386-dcj94.webp', array['/media/product-images/1781768966386-dcj94.webp']::text[], 'Wear It', 'Necklaces', 10, true, false, null, 5, null, null, '2026-04-21T08:36:33.660Z', '2026-10-11T21:16:39.441Z'),
  ('241a4241-42f1-496a-bfad-a02cb1a067db', 'Jasiri Beaded Band Fedora Hat | Ushanga Chronicles', 'The Jasiri Fedora Hat is a classic wide-brim fedora with a pinched crown and a band of fine, handcrafted seed beads. The beaded band adds color and personality, and the wide brim gives sun protection. A stylish handmade African fedora for casual days, outdoor events, and parties.

The seed beads on the band contrast with the base of the hat, turning a classic fedora into a statement accessory. It pairs easily with anything from jeans and a t-shirt to a chic dress, so it works for everyday outings, outdoor events, and dressed-up occasions.

Size: [add the hat size here]
Colours: [add the bead colours here]

Care: keep the hat dry and away from direct heat, perfume, and long sun exposure. Spot clean gently with a soft dry cloth and store it flat or on a hat stand to keep its shape.', 2499, null, null, null, '/media/product-images/1781769166883-3c9z1.webp', array['/media/product-images/1781769166883-3c9z1.webp']::text[], 'Wear It', 'Hats', 10, true, false, null, 5, null, null, '2026-04-21T08:36:33.660Z', '2026-10-04T20:45:28.431Z'),
  ('66641019-0456-4376-ac2d-bd5055fb6f93', 'Enkarewa Maasai Beaded Collar Necklace | Ushanga Chronicles', 'Handmade large Maasai beaded collar necklace with bold beads and intricate wirework, made by Maasai artisans. Made in Kenya.
The Enkarewa necklace is a large handmade Maasai beaded collar necklace, a bold statement piece that celebrates Maasai heritage. Skilled Maasai artisans make it with large, vibrant beads and intricate wirework, so it catches the eye and lifts any outfit. It suits casual outings and formal events alike, and makes a meaningful gift for lovers of African jewelry and Maasai culture.

Buying handmade also supports the artisans and their communities.

Care: store in a cool, dry place and clean gently with a soft cloth, to protect the beads and wire.

Each necklace is handmade, so bead colors and design vary slightly, which makes every piece unique.
', 4499, null, null, null, '/media/product-images/1781648116437-x8cbs.webp', array['/media/product-images/1781648116437-x8cbs.webp', '/media/product-images/1781648133444-rc6xx.webp']::text[], 'Wear It', 'Necklaces', 1, true, false, null, 5, null, null, '2026-04-21T08:36:33.660Z', '2026-10-01T00:48:14.122Z'),
  ('0d18f1f3-2cc8-4bc3-a20b-98652d98d102', 'Lelo Blue & White Beaded Choker Necklace with Fringe | Ushanga Chronicles', 'Handmade blue and white beaded choker necklace with a long center drop and soft fringes. Muted, minimalist, unisex. Made in Kenya.
The Lelo beaded choker necklace is a handmade minimalist statement piece for men and women, in a soft, muted blue and white. Fine beads are woven by hand with durable fishing line into a choker that sits neatly at the neck, with a longer center drop that falls along the chest, finished with soft beaded fringes and subtle metallic accents. Lightweight and easy to wear. It has a leather backing and a press-on button closure at the back for a comfortable, adjustable fit.

Its calm colors suit dresses, off-shoulder tops, shirts, turtlenecks and evening wear, from brunch dates and parties to cultural events, festivals, vacations and everyday style. A lovely gift for lovers of understated handmade jewelry.

Care: keep away from water, perfume, lotions, oils and harsh chemicals. Wipe gently with a soft dry cloth. Store flat or hang carefully in a cool, dry place, away from direct sunlight, so the fringes don''t tangle.

Each necklace is handmade, so bead arrangement and finish vary slightly, which makes every piece unique.

The search words are in it: blue and white necklace, beaded choker necklace, handmade choker, minimalist necklace, fringe necklace, unisex necklace, African beaded jewelry and Kenya.
', 2600, null, 2300, 2600, '/media/product-images/1778714121696-ldx5q.webp', array['/media/product-images/1778714121696-ldx5q.webp']::text[], 'Wear It', 'Necklaces', 2, true, false, null, 5, null, null, '2026-05-13T23:14:14.659Z', '2026-10-01T00:53:09.273Z'),
  ('b34c7c07-1948-4b75-924c-2c5d893e66c5', 'Amani Blue & Gold Beaded Choker Necklace | Ushanga Chronicles', 'Handmade blue and gold beaded mesh choker necklace with cascading fringes and an adjustable closure. Made by artisans in Nairobi, Kenya.

The Amani beaded choker necklace is a handmade statement piece in rich blue beads with gold accents. The top is a fine beaded mesh choker that sits neatly around the neck. Below it, cascading fringes of blue and gold beads fall in mixed lengths and layers and shimmer as you move. Lightweight and comfortable, with an adjustable closure for a secure fit.

It goes well with off-shoulder outfits, dresses, swimwear, bodysuits, evening wear, resort fashion and monochrome looks. A great choice for festivals, concerts, vacations, cultural celebrations, photoshoots and special occasions, and a lovely gift for lovers of handmade jewelry.

Care: keep away from water, perfume, lotions, oils and harsh chemicals. Wipe gently with a soft dry cloth. Store flat or hang carefully in a cool, dry place so the fringes don''t tangle or bend.

Each necklace is handmade, so the bead arrangement and fringe layout vary slightly, which makes every piece unique.', 9000, null, null, 9000, '/media/product-images/1778747132732-ayz3w.webp', array['/media/product-images/1778747132732-ayz3w.webp']::text[], 'Wear It', 'Necklaces', 1, true, false, null, 5, null, null, '2026-05-13T23:40:50.234Z', '2026-09-30T23:39:13.336Z'),
  ('9f1e914c-4856-4d97-901e-d6ce37d1d499', 'Nuru Beaded Vintage Cup Decor | Handmade African Home Accent | Ushanga Chronicles', 'Nuru is a vintage metallic cup transformed by intricate hand-beading, with seed beads woven around the handle and body over an aged metal finish. This handmade African decor piece adds a rustic, antique touch to bookshelves, vanities, display cabinets and creative studio corners. Use it to hold dried flowers, artificial stems, brushes or pens. Handcrafted by artisans in Nairobi, Kenya, for collectors and vintage lovers.
Nuru is for display and light decorative use only, not for drinks, food or cooking. The piece is aged and the beadwork is delicate, so avoid soaking it, heat and harsh cleaning products. Wipe gently with a soft dry cloth and keep it in a cool, dry place. Please don''t drop it, overfill it or place heavy objects inside.

A unique handcrafted décor piece for collectors, vintage aesthetic fans and beadwork enthusiasts who love timeless African-inspired design.
', 2800, null, null, null, 'https://hdzprvaypoylqpmuldfx.supabase.co/storage/v1/object/public/product-images/1779447956930-lqiiw.jpeg', array['https://hdzprvaypoylqpmuldfx.supabase.co/storage/v1/object/public/product-images/1779447956930-lqiiw.jpeg']::text[], 'Live With It', 'Seasonal Decorations', 50, true, true, null, 5, null, null, '2026-05-22T11:06:15.684Z', '2026-10-01T22:05:30.684Z'),
  ('6c90bd00-7d87-4962-ad21-6a265b0e3720', 'The Crown Beaded Fedora Hat | Hand-Beaded African Fashion Hat | Ushanga Chronicles', 'The Crown Beaded Fedora Hat is a classic structured fedora decorated with colourful fine seed beads, applied by hand along the brim. A bold yet elegant statement hat that blends timeless fashion with African artisan beadwork. Perfect for casual outfits, vacations, festivals and brunch looks.
The fedora itself is commercially sourced, and the beadwork is what makes it special. Every bead is placed by hand along the brim, adding colour, depth and movement while keeping the refined fedora shape. The clean silhouette is easy to style for everyday statement dressing and creative fashion looks, as well as the occasions above.

Size and colours: the page doesn’t list the hat size or bead colours. Tell me what you offer and I’ll add them here, since size is the one number that should stay.

Care: avoid excessive bending, crushing, moisture and direct heat. Spot clean gently with a soft, dry cloth, and keep away from perfumes, oils and prolonged sunlight. Store flat, on a hat stand or in a dust bag to keep its shape and protect the beadwork.

The beads are applied by hand, so slight differences in bead arrangement and colour placement are natural and make every hat one of a kind.
', 2800, null, null, null, 'https://hdzprvaypoylqpmuldfx.supabase.co/storage/v1/object/public/product-images/1779450516706-uah4i.jpeg', array['https://hdzprvaypoylqpmuldfx.supabase.co/storage/v1/object/public/product-images/1779450516706-uah4i.jpeg']::text[], 'Wear It', 'Hats', 10, true, true, '1 week', 5, null, null, '2026-05-22T11:49:21.663Z', '2026-10-11T21:39:35.147Z'),
  ('5811861e-27b6-4ff5-84da-e06d7b5dcd80', 'Fafiki Beaded Fedora Hat | Hand-Beaded African Fashion Hat | Ushanga Chronicles', 'The Fafiki Beaded Fedora Hat is a structured fedora decorated with colourful fine seed beads, hand-applied along the brim. A bold yet elegant statement hat that blends classic style with African artisan beadwork. Easy to wear with casual outfits, vacation looks, festival wear and brunch outfits.
The fedora itself is commercially sourced, and the handwork is in the beading. Every bead is placed by hand along the brim, adding colour, depth and movement while keeping the clean, refined fedora shape. It works for everyday statement dressing and creative fashion styling, as well as the occasions above.

Size and colours: the page doesn’t list the hat size or bead colours. Tell me what you offer and I’ll add them here, since size is the one number that should stay.

Care: avoid excessive bending, crushing, moisture and direct heat. Spot clean gently with a soft, dry cloth, and keep away from perfumes, oils and prolonged sunlight. Store flat, on a hat stand or in a dust bag to keep its shape and protect the beadwork.

The beads are applied by hand, so slight differences in bead arrangement and colour placement are natural and make every hat one of a kind.
', 3800, null, null, null, 'https://hdzprvaypoylqpmuldfx.supabase.co/storage/v1/object/public/product-images/1779450647485-bccop.jpeg', array['https://hdzprvaypoylqpmuldfx.supabase.co/storage/v1/object/public/product-images/1779450647485-bccop.jpeg']::text[], 'Wear It', 'Hats', 5, true, true, null, 5, null, null, '2026-05-22T11:50:53.986Z', '2026-10-11T22:00:25.991Z'),
  ('912fbeab-3f2d-4bfa-a150-0f97926eff28', 'Tunu Beaded Fedora Hat, Hand-Beaded in Kenya | Ushanga Chronicles', 'Structured fedora hat hand-beaded in Kenya with colourful seed beads on the brim and band. A bold, one-of-a-kind statement hat for vacations, festivals and photoshoots.
The Tunu fedora keeps the classic structured shape, now with colourful seed beads applied by hand along the brim and around the band. The layered beadwork adds depth and personality from every angle and turns a classic hat into a wearable piece of art.

The fedora itself is commercially sourced. Every bead is added by hand in Kenya, so each hat is different in pattern and colour placement.

Wear it with casual outfits, vacation looks, brunch outfits, festival wear, photoshoots and Afro-inspired fashion.

Care: Avoid bending, crushing, moisture and direct heat. Spot clean gently with a soft dry cloth. Keep away from oils, perfume and long sun exposure. Store flat, on a hat stand or in a dust bag.

Each hat is hand-beaded, so slight differences in bead arrangement and colour are natural and make every piece one of a kind.', 3500, null, null, null, 'https://hdzprvaypoylqpmuldfx.supabase.co/storage/v1/object/public/product-images/1779451692386-4hcw9.jpeg', array['https://hdzprvaypoylqpmuldfx.supabase.co/storage/v1/object/public/product-images/1779451692386-4hcw9.jpeg']::text[], 'Wear It', 'Hats', 10, true, true, null, 5, null, null, '2026-05-22T12:09:49.719Z', '2026-10-02T21:23:05.458Z'),
  ('52757aa1-d511-461a-9733-3f00a2ad1035', 'Ratego Hand-Beaded Fedora Hat Kenya | Ushanga Chronicles', 'Turn heads with the Ratego beaded fedora hat, layered with colorful seed beads hand-applied on both the brim and the band in Nairobi, Kenya. The fedora itself is commercially sourced, and every bead is placed by hand, so each hat is one of a kind.
Beadwork on the brim and around the band gives the Ratego a richer, more layered finish than a single beaded edge, while the clean fedora shape stays intact. The colorful fine beadwork adds depth and personality from every angle, turning a classic fedora into a wearable piece of art.

It suits casual outfits, vacation looks, brunch, festival wear, photoshoots, and contemporary Afro-inspired fashion.

Because the beads are applied by hand, small differences in bead arrangement and color placement are natural, so no two hats are identical.

Care: Spot clean gently with a soft dry cloth. Avoid crushing or bending the hat, moisture, direct heat, oils, perfumes, and long exposure to sunlight. Store it flat, on a hat stand, or in a dust bag to keep its shape and protect the beadwork.', 3500, null, null, null, 'https://hdzprvaypoylqpmuldfx.supabase.co/storage/v1/object/public/product-images/1779451860224-5hkpw.jpeg', array['https://hdzprvaypoylqpmuldfx.supabase.co/storage/v1/object/public/product-images/1779451860224-5hkpw.jpeg']::text[], 'Wear It', 'Hats', 10, true, true, null, 5, null, null, '2026-05-22T12:11:23.354Z', '2026-10-02T10:46:19.935Z'),
  ('fe90a09b-3778-4769-a796-654c3bf4aed8', 'Jabali Hand-Beaded Fedora Hat | Ushanga Chronicles', 'The Jabali Beaded Fedora Hat is a classic structured fedora, made special by colorful seed beads applied by hand along the brim and around the band. The fedora is sourced, and every bead is added by hand in Nairobi, Kenya, so no two hats are exactly alike. A handcrafted African beaded hat for anyone who wants a statement accessory.

Fine, multicolored seed beads follow the brim and band, giving the hat depth and movement from every angle while keeping the clean fedora shape. Because the beads are placed by hand, small differences in bead arrangement and color placement are part of its character.



Style it with casual outfits, vacation looks, brunch, festival wear, photoshoots, or contemporary Afro-inspired fashion.

Care: keep away from moisture, direct heat, oils, perfume, and long sun exposure. Spot clean gently with a soft dry cloth. Avoid bending or crushing the hat, and store it flat, on a hat stand, or in a dust bag to protect the beadwork and shape.', 3500, null, null, null, 'https://hdzprvaypoylqpmuldfx.supabase.co/storage/v1/object/public/product-images/1779451934260-axdwt.jpeg', array['https://hdzprvaypoylqpmuldfx.supabase.co/storage/v1/object/public/product-images/1779451934260-axdwt.jpeg']::text[], 'Wear It', 'Hats', 10, true, true, null, 5, null, null, '2026-05-22T12:12:47.900Z', '2026-10-04T20:17:46.274Z'),
  ('6097aa18-6ac3-432f-8cc5-4657b1052566', 'Mvua Beaded Fedora Band | Handmade African Hat Band | Ushanga Chronicles', 'The Mvua Fedora Band is a handmade beaded hat band, crafted in Kenya with colourful fine seed beads applied one by one by hand. It fits many fedora styles and gives a plain hat a bold, personal look. Ideal for vacations, festivals, brunch looks and everyday statement wear. Hat not included.

The detailed beadwork adds colour, texture and character while staying lightweight, so the band is easy to style and to move from one hat to another. It also works well for photoshoots and creative looks. The photo shows the band on a full fedora for presentation only, so this listing is for the beaded band alone.

Size and colours: the page doesn’t list the band length or the bead colours and pattern. Tell me what Mvua looks like and I’ll add it here, since size is the one number that should stay.

Care: avoid excessive pulling, folding, moisture, perfumes, oils and direct heat. Spot clean gently with a soft, dry cloth. Store flat or in a soft dust bag when not in use.

The beads are applied by hand, so slight differences in bead arrangement and colour placement are natural and make every band one of a kind.', 1500, null, null, null, 'https://hdzprvaypoylqpmuldfx.supabase.co/storage/v1/object/public/product-images/1779452527132-2piib.jpeg', array['https://hdzprvaypoylqpmuldfx.supabase.co/storage/v1/object/public/product-images/1779452527132-2piib.jpeg']::text[], 'Wear It', 'Hats', 20, true, true, null, 5, null, null, '2026-05-22T12:22:21.211Z', '2026-10-11T21:56:58.304Z'),
  ('e82d848e-6025-4161-afab-debda70b3d73', 'Lengo Beaded Fedora Band | Handmade African Hat Band | Ushanga Chronicles', 'The Lengo Fedora Band is a handmade African beaded hat band, decorated with colourful fine seed beads applied one by one by hand. It wraps around many fedora styles and turns a plain hat into a bold fashion piece. Perfect for vacations, festivals, brunch looks and everyday statement wear. Hat not included.

The detailed beadwork adds depth and character while staying lightweight, so you can restyle your favourite hats whenever you like. It suits creative styling and photoshoots as well. The photo shows the band on a full fedora for presentation only, so this listing is for the beaded band alone.

Size and colours: the page doesn’t list the band length or bead colours. Tell me what you offer and I’ll add them here, since size is the one number that should stay.

Care: avoid excessive pulling, folding, moisture, perfumes, oils and direct heat. Spot clean gently with a soft, dry cloth. Store flat or in a soft dust bag when not in use.

The beads are applied by hand, so slight differences in bead arrangement and colour placement are natural and make every band one of a kind.', 1500, null, null, null, 'https://hdzprvaypoylqpmuldfx.supabase.co/storage/v1/object/public/product-images/1779452728318-kujv6.jpeg', array['https://hdzprvaypoylqpmuldfx.supabase.co/storage/v1/object/public/product-images/1779452728318-kujv6.jpeg']::text[], 'Wear It', 'Hats', 10, true, true, null, 5, null, null, '2026-05-22T12:25:36.048Z', '2026-10-11T21:54:48.979Z'),
  ('fd654c3b-eebe-4ef0-984c-b9ad7ed8dda0', 'Akeyo Beaded Sandals | Handmade African Leather and Cork Sandals | Ushanga Chronicles', 'Handmade African beaded sandals for women, made in Kenya. The Akeyo Beaded Sandals have a lightweight cork sole and genuine leather straps, decorated with intricate beadwork added by hand, bead by bead, by skilled artisans. Comfortable, stylish and made to last.

Each pair of Akeyo sandals starts with a quality cork sole, chosen for being light, flexible and comfortable for everyday wear. Our artisans then hand-bead the genuine leather straps, so every pair is one of a kind. Small differences in bead placement, pattern or finish are part of authentic handmade craftsmanship and make your sandals truly yours.

Designed for women who love cultural heritage with a modern look, these beaded leather sandals are ideal for casual outings, holidays, brunch dates or dressing up everyday outfits. They are comfortable for extended wear and made with attention to detail and durability.

To care for your sandals, wipe them gently with a soft dry or slightly damp cloth and keep them away from water, soaking and harsh detergents. Store them in a cool, dry place away from direct sunlight, and avoid rough surfaces that can snag the beadwork or leather. Colours may look slightly different depending on your screen or lighting, and natural wear over time is expected, especially on the cork sole and leather.', 2600, null, null, 2500, '/media/product-images/1781783743951-0clod.webp', array['/media/product-images/1781783743951-0clod.webp']::text[], 'Wear It', 'Footwear', 20, true, true, '5 days ', 5, null, null, '2026-06-18T11:56:36.910Z', '2026-10-12T07:25:15.354Z'),
  ('80ac0d4a-93d5-49c3-9a10-585d0c2fbf3d', 'Lucia Beaded Sandals | Handmade African Leather and Cork Sandals | Ushanga Chronicles', 'Handmade African beaded sandals for women, made in Kenya. The Lucia Beaded Sandals have a lightweight cork sole and genuine leather straps, decorated with intricate beadwork added by hand, bead by bead, by skilled artisans. Comfortable, stylish and made to last.

Each pair of Lucia sandals starts with a quality cork sole, chosen for being light, flexible and comfortable for everyday wear. Our artisans then hand-bead the genuine leather straps, so every pair is one of a kind. Small differences in bead placement, pattern or finish are part of authentic handmade craftsmanship and make your sandals truly yours.

Designed for women who love cultural heritage with a modern look, these beaded leather sandals are ideal for casual outings, holidays, brunch dates or dressing up everyday outfits. They are comfortable for extended wear and made with attention to detail and durability.

To care for your sandals, wipe them gently with a soft dry or slightly damp cloth and keep them away from water, soaking and harsh detergents. Store them in a cool, dry place away from direct sunlight, and avoid rough surfaces that can snag the beadwork or leather. Colours may look slightly different depending on your screen or lighting, and natural wear over time is expected, especially on the cork sole and leather.', 2600, null, null, 2500, '/media/product-images/1781783964863-bjnae.webp', array['/media/product-images/1781783964863-bjnae.webp']::text[], 'Wear It', 'Footwear', 5, true, true, '5 days', 5, null, null, '2026-06-18T11:59:49.327Z', '2026-10-12T07:22:45.512Z'),
  ('c01741a7-3dd4-4e6f-a5e6-2d0b2249b44a', 'Kalahari Beaded Leather Watch Bracelet | Handmade African Cuff Watch | Ushanga Chronicles', 'The Kalahari Watch Bracelet is a handmade beaded leather cuff with a replaceable watch face, made in Kenya with fine glass seed beads on genuine leather. A soft leather lining keeps it comfortable for extended daily wear. A stylish African beaded watch that comes with a brand-new watch face you can change whenever you want a different look.

Intricate hand beadwork on a durable leather cuff makes this both a practical watch and a statement bracelet. You can swap the watch face for another compatible one to match your outfit or mood.

Size and colours: the page doesn’t list the cuff size or the bead colours and pattern. Tell me what Kalahari looks like and I’ll add it here, since size is the one number that should stay.

Care: keep away from water, perfumes, lotions, oils and other chemicals. Remove before swimming, showering, exercising or sleeping. Wipe gently with a soft, dry cloth, and don’t bend or fold the cuff. Handle the watch face carefully when changing it. Store in a cool, dry place away from direct sunlight, in a soft pouch or jewellery box.

Each bracelet is handmade, so slight differences in bead placement and pattern are natural and make every piece unique. Colours may look slightly different on different screens.', 2600, null, null, null, '/media/product-images/1783546932593-22dzm.webp', array['/media/product-images/1783546932593-22dzm.webp', '/media/product-images/1783546972564-nsesc.webp']::text[], 'Wear It', 'Bracelets', 2, true, false, null, 5, null, null, '2026-07-08T21:43:10.248Z', '2026-10-11T22:05:32.054Z'),
  ('7cdab594-36e5-4ec1-b173-47784e390883', 'Enzo Beaded Leather Cuff Watch Bracelet | Ushanga Chronicles', 'Handmade beaded leather cuff watch bracelet in white,grey,red,white,gold and brown with an interchangeable watch face included. Made in Kenya.

The Enzo watch bracelet is a handmade beaded cuff with a built-in watch. Skilled artisans hand-bead fine glass seed beads in grey,white,gold,red and brown on a genuine leather base, with a soft leather lining that feels comfortable on the wrist all day. The cuff is durable and holds its shape.

It comes with one brand-new watch face, and you can swap it for another compatible watch face whenever you want a fresh look. A stylish and practical gift for anyone who loves handmade accessories.

Care: keep away from water, perfume, lotions, oils and chemicals. Remove before swimming, showering, exercising or sleeping. Wipe with a soft dry cloth and don''t bend or fold the cuff. Handle the watch face carefully when removing or replacing it. Store in a cool, dry place, away from direct sunlight, in a soft pouch or jewelry box.

Each bracelet is handmade, so bead placement and pattern vary slightly. Colors may look slightly different on different screens.', 2600, null, null, null, '/media/product-images/1783547278613-pt82e.webp', array['/media/product-images/1783547278613-pt82e.webp']::text[], 'Wear It', 'Bracelets', 2, true, false, null, 5, null, null, '2026-07-08T21:48:13.143Z', '2026-10-01T00:23:10.989Z'),
  ('8256329c-c974-4c9b-b5db-75a85ac358e1', ' Saima Beaded Leather Cuff Watch Bracelet | Ushanga Chronicles', 'Handmade beaded leather cuff with an interchangeable watch face included. Soft leather lining, glass seed beads. Made in Kenya.

The Saima watch bracelet is a handmade beaded cuff with a built-in watch. Skilled artisans hand-bead fine glass seed beads into an intricate pattern on a genuine leather base, with a soft leather lining that feels comfortable on the wrist all day. The cuff is durable and holds its shape.

It comes with one brand-new watch face, and you can swap it for another compatible watch face whenever you want a fresh look. A stylish and practical gift for anyone who loves handmade accessories.

Care: keep away from water, perfume, lotions, oils and chemicals. Remove before swimming, showering, exercising or sleeping. Wipe with a soft dry cloth and don''t bend or fold the cuff. Handle the watch face carefully when removing or replacing it. Store in a cool, dry place, away from direct sunlight, in a soft pouch or jewelry box.

Each bracelet is handmade, so bead placement and pattern vary slightly. Colors may look slightly different on different screens.', 2600, null, null, null, '/media/product-images/1783547694637-koa8b.webp', array['/media/product-images/1783547694637-koa8b.webp']::text[], 'Wear It', 'Bracelets', 2, true, false, null, 5, null, null, '2026-07-08T21:55:33.142Z', '2026-10-01T00:07:53.525Z'),
  ('d8f2d616-a2dd-4050-acfd-1195e50b238e', 'Daima Stretchy Beaded Bracelet | Handmade Glass Bead Bracelet | Ushanga Chronicles', 'Handmade stretchy glass bead bracelet in [colors] on durable elastic cord. Lightweight, for everyday wear. Made in Kenya.
The Daima beaded bracelet is a handmade stretchy bracelet made from fine, high-quality glass beads in [describe the colors and pattern] on a durable elastic cord for a comfortable, flexible fit. Lightweight and versatile, it suits everyday wear and goes with both casual and elegant outfits. Wear it alone or stack it with other bracelets. A lovely, affordable gift.

Care: put it on after applying skincare or perfume, and take it off before showering, swimming or washing dishes. Keep it away from water, lotions, hairspray, detergents and harsh chemicals, because water can weaken the elastic over time. Store flat or loosely in a pouch or box, in a cool, dry place away from sunlight, heat and humidity, with nothing heavy on top.

Each bracelet is handmade, so bead arrangement, color and size vary slightly. Like all elastic jewelry, the cord stretches a little with regular wear, which is normal.
', 400, null, null, null, '/media/product-images/1783631210306-m9oe5.webp', array['/media/product-images/1783631210306-m9oe5.webp']::text[], 'Wear It', 'Bracelets', 99, true, false, null, 5, null, null, '2026-07-09T21:06:57.065Z', '2026-10-01T01:20:19.767Z'),
  ('b6e8d679-a488-43ae-b486-68fa4ec8b3a3', 'The Kenyan Classic Bracelet | Handmade Kenyan Flag Beaded Bracelet | Ushanga Chronicles', 'Wear Kenya every day with The Kenyan Classic Bracelet, a slim handmade beaded bracelet in the colours of the Kenyan flag, crafted in Nairobi from premium Czech seed beads. A minimalist, lightweight piece that looks refined on its own and stacks easily with other bracelets or a watch.
This is the smallest bracelet in our collection, made for anyone who loves minimalist jewellery with meaning. It is handwoven on a durable, non-stretch cord and finished as a continuous loop for a clean, seamless look. Choose the classic striped design, the design with a Kenyan shield centrepiece, or another Kenyan flag-inspired pattern.

Fit and sizing: It is made to sit close to the wrist for a secure, comfortable fit. Because it is a non-stretch loop, it can feel snug when new. A little water or soap on your hand helps it slide on during the first few wears.

Care: Suitable for everyday wear. Avoid long soaking and contact with perfume, lotion, detergent and chlorine. If it gets wet, let it air dry fully, and wipe gently with a soft dry cloth. Store it in a cool, dry place, away from direct sunlight and sharp or heavy jewellery.

Who it''s for: A thoughtful gift or souvenir for anyone who wants to show Kenyan pride, and a good everyday bracelet for those who prefer simple, lightweight jewellery.

Each bracelet is handcrafted, so small variations in bead placement are natural, and every piece is unique.', 250, null, null, null, '/media/product-images/1783668310046-vtrw5.webp', array['/media/product-images/1783668310046-vtrw5.webp']::text[], 'Wear It', 'Bracelets', 100, true, false, null, 5, null, null, '2026-07-10T07:24:56.448Z', '2026-10-07T09:25:04.490Z'),
  ('cfecb6c7-4c2e-4416-b397-9e493bd9a82a', 'Kenyan Flag Beaded Bracelet | Kenyan Heritage Bracelet | Ushanga Chronicles', 'Handmade Kenyan flag beaded bracelet in Czech seed beads, with or without the Kenyan shield. Non-stretch, lightweight. Made in Kenya.
The Kenyan Heritage bracelet is a handmade beaded bracelet in the colors of the Kenyan flag. It is woven from premium Czech seed beads with a signature side-line pattern. Slightly larger than the Kenyan Classic, it gives a bolder look while staying lightweight and comfortable for everyday wear. Choose it with or without the Kenyan shield centerpiece.

It is woven on durable non-stretch cord and finished as a continuous loop, so it fits close to the wrist. It can feel tight when new, so a little water or soap on your hand helps it slide on. Wear it alone or stack it with other bracelets or a watch. A meaningful gift for Kenyans, the diaspora and anyone who loves Kenya.

Care: avoid soaking and contact with perfume, lotions, detergents and chlorine. Let it air dry if wet and wipe with a soft dry cloth. Store in a cool, dry place, away from sunlight and from sharp or heavy jewelry.

Each bracelet is handmade, so bead placement and pattern vary slightly while the colors and design stay the same.
', 450, null, null, null, '/media/product-images/kenyan-flag-beaded-bracelet.webp', array['/media/product-images/kenyan-flag-beaded-bracelet.webp']::text[], 'Wear It', 'Bracelets', 20, true, false, null, 5, null, null, '2026-07-10T07:29:16.403Z', '2026-09-30T23:52:07.404Z'),
  ('4a12c563-a593-4a19-b09c-fe041f321aae', 'Kenyan Unity Bracelet, Loom Beaded Kenyan Flag Colours | Ushanga Chronicles', 'Handwoven loom beaded bracelet from Kenya in the colours of the Kenyan flag, made with Czech seed beads. Adjustable sliding knot. Available with or without the Kenyan shield.
The Kenyan Unity Bracelet is handwoven in Kenya using traditional loom beadwork and premium Czech seed beads. The beads are carefully aligned in the colours of the Kenyan flag, giving a smooth, structured finish. It is a bold statement piece, worn as a symbol of national pride or as a standout accessory.

The adjustable sliding knot lets you set the fit for comfort. Wear it alone or stack it with other bracelets. It is available with or without the Kenyan shield. It is similar in width to the Kenyan Pride Bracelet.

Care: Not meant for continuous everyday wear. Remove before showering, swimming or washing dishes. Keep away from perfume, lotion, detergent and chlorine. If it gets wet, air dry fully. Clean with a soft dry cloth. Store flat in a cool, dry place, away from direct sun and heavy objects.

Each bracelet is handmade, so slight differences in bead placement and pattern are natural and make every piece unique.', 1500, null, null, null, '/media/product-images/1783669013991-lm0jq.webp', array['/media/product-images/1783669013991-lm0jq.webp']::text[], 'Wear It', 'Bracelets', 20, true, false, null, 5, null, null, '2026-07-10T07:37:04.094Z', '2026-10-02T21:20:47.368Z'),
  ('dab36020-1ee2-4c5a-b246-940d7dd6a956', 'Maasai Beaded Choker Necklace | Traditional Handmade | Ushanga Chronicles', 'Handmade beaded Maasai choker necklace in traditional Maasai colors, made by Maasai women. Wear alone or layered. Made in Kenya.

The Maasai choker necklace is a handmade beaded choker made by Maasai women using traditional beadwork techniques. It sits neatly around the neck and can be worn alone as a statement piece or layered with other necklaces for a bold, modern look. It suits casual outfits, evening wear and African-inspired attire, and works well for cultural celebrations, festivals, weddings, photoshoots and gifts.

It is made in traditional Maasai colors, and each color has a meaning: red for courage and unity, white for peace and health, blue for sky and water, green for land and prosperity, orange for hospitality, yellow for sunshine and abundance, and black for the people and their resilience. The overall design stays true to Maasai beadwork, but the exact pattern varies from piece to piece.

Care: remove before showering, swimming, washing, strenuous activity or sleeping. Keep away from perfume, lotions, hairspray and chemicals. Handle gently so the wire doesn''t bend and the beadwork doesn''t snag, and wipe with a soft dry cloth after wearing. Store flat or hang carefully in a cool, dry place, in a soft pouch or jewelry box.

Each necklace is handmade, so bead placement, colors, pattern and size vary slightly, which makes every piece one of a kind.', 1450, null, null, null, '/media/product-images/1783698776459-0t1dt.webp', array['/media/product-images/1783698776459-0t1dt.webp']::text[], 'Wear It', 'Necklaces', 10, true, false, null, 5, null, null, '2026-07-10T15:53:08.370Z', '2026-10-01T00:45:03.668Z'),
  ('a2f1d58b-2cd7-4153-87b3-ced1e4412d87', 'Attila Beaded Necklace | Maasai-Inspired Handmade Necklace | Ushanga Chronicles', 'Handmade Maasai-inspired beaded necklace in multicolor or a single dominant color. Lightweight, comfortable. Made in Kenya.
The Attila beaded necklace is a handmade minimalist necklace in vibrant glass seed beads, wrapped around a flexible rubber tube for a smooth, lightweight shape that is comfortable all day. It suits everyday outfits and statement looks, and pairs well with matching earrings and bracelets.

Choose from two styles: the multicolor design, with Maasai-inspired colors in a geometric pattern, or a version with one dominant base color and the same signature pattern. Dominant colors: black, blue, dark blue, sky blue, red, yellow, mustard yellow, orange and white. Wear it with modern fashion or traditional African-inspired outfits, for casual days or special occasions. A lovely gift for lovers of African beaded jewelry.

Care: remove before showering, swimming or washing, and keep away from perfume, lotions, hairspray and chemicals. Wipe with a soft dry cloth and avoid bending or crushing it. Store flat or hang in a cool, dry place, in a soft pouch or jewelry box, with nothing heavy on top.

Each necklace is handmade, so bead placement, color arrangement and pattern vary slightly, which makes every piece unique.
', 1350, 999, null, null, '/media/product-images/1783699768624-qxwms.webp', array['/media/product-images/1783699768624-qxwms.webp']::text[], 'Wear It', 'Necklaces', 20, true, false, null, 5, '2026-10-09T20:58:00.000Z', '2026-10-18T20:58:00.000Z', '2026-07-10T16:09:39.564Z', '2026-10-13T11:34:17.782Z'),
  ('49f4022e-3b5d-442d-9b2b-64b928b23c53', 'Attila Classic Beaded Necklace | Handmade Minimalist Necklace | Ushanga Chronicles', 'Handmade minimalist beaded necklace in a single dominant color with a simple pattern. Lightweight, 9 colors. Made in Kenya.

The Attila Classic beaded necklace is a handmade minimalist necklace in vibrant glass seed beads, wrapped around a flexible rubber tube for a smooth, lightweight shape that is comfortable all day. It has a simpler, more understated bead pattern than the original Attila necklace, with the same quality craftsmanship. Each necklace has one dominant base color with subtle beadwork.

Available colors: black, blue, dark blue, sky blue, red, yellow, mustard yellow, orange and white. It is easy to pair with casual or formal outfits, with modern fashion or traditional African-inspired attire, alone or with matching accessories. A lovely gift for lovers of handmade beaded jewelry.

Care: remove before showering, swimming or washing, and keep away from perfume, lotions, hairspray and chemicals. Wipe with a soft dry cloth and avoid bending or crushing it. Store flat or hang in a cool, dry place, in a soft pouch or jewelry box, with nothing heavy on top.

Each necklace is handmade, so bead placement, color arrangement and size vary slightly, which makes every piece unique.', 1150, null, null, null, '/media/product-images/1783700042956-pktb3.webp', array['/media/product-images/1783700042956-pktb3.webp']::text[], 'Wear It', 'Necklaces', 20, true, false, null, 5, null, null, '2026-07-10T16:14:11.838Z', '2026-10-01T00:41:01.843Z'),
  ('0ef80826-65b3-44bb-8471-b90935fc221f', 'Atila African Beaded Headpiece & Necklace | Ushanga Chronicles', 'A handmade convertible beaded headpiece and necklace in one, crafted from fine glass seed beads wrapped around a flexible rubber tube. Wear it as a bold statement necklace or as a beaded headpiece for weddings, cultural celebrations, festivals and photoshoots. Lightweight and comfortable, and made by skilled artisans in Nairobi, Kenya, this African beaded accessory comes in balanced multicolour or dominant colour designs and layers beautifully with smaller necklaces.
Slightly larger than the Atila Beaded Necklace – Classic, this piece has a clean, minimalist bead pattern in two colour styles. Balanced Multicolour has vibrant colours in a harmonious pattern. Dominant Colour has one main colour in Black, Blue, Dark Blue, Sky Blue, Red, Yellow, Mustard Yellow, Orange or White. It adds colour, texture and character to both contemporary and traditional African-inspired outfits.

Keep it away from water, perfumes, lotions and hairsprays, and wipe gently with a soft dry cloth after each use. Store it flat or hang it in a cool, dry place, and avoid bending or crushing it. Each piece is handmade, so slight differences in bead placement, colour and size are natural and not defects.

A unique handcrafted accessory for lovers of African beadwork and anyone who wants one piece that works two ways.
', 1550, null, null, null, '/media/product-images/atila-headpiece-necklace.webp', array['/media/product-images/atila-headpiece-necklace.webp']::text[], 'Wear It', 'Hats', 5, true, false, null, 5, null, null, '2026-07-10T16:17:50.526Z', '2026-10-01T21:54:44.826Z'),
  ('05e9830d-3c02-405c-ada3-576afcfd660a', 'Attila Layered Beaded Necklace | Handmade African Jewellery | Ushanga Chronicles', 'The Attila Layered Beaded Necklace is a handmade African beaded necklace crafted in Kenya from fine glass seed beads wrapped around flexible rubber tubes. Its layered design gives a fuller, bolder look while staying lightweight and comfortable. A colourful statement necklace for everyday wear, weddings, festivals and cultural celebrations.

Each layer keeps the clean, minimalist Attila pattern, so the necklace looks striking on its own or paired with matching Attila accessories. It suits both modern outfits and African-inspired fashion.

Colours: choose the multicoloured design, with balanced colours across every layer, or a dominant base colour with the same signature pattern. Dominant colours are black, blue, dark blue, sky blue, red, yellow, mustard yellow, orange and white.

Care: keep away from water, perfume, lotions and hairspray. Remove before showering or swimming. Wipe gently with a soft, dry cloth, and avoid bending or crushing. Store flat or hung in a cool, dry place, in a soft pouch or jewellery box.

Each necklace is handcrafted by skilled artisans, so slight differences in bead placement, colour arrangement and size are natural and make every piece unique.', 2450, null, null, null, '/media/product-images/1783700673262-4dddn.webp', array['/media/product-images/1783700673262-4dddn.webp']::text[], 'Wear It', 'Necklaces', 10, true, true, 'Made to Order in 3 days', 5, null, null, '2026-07-10T16:25:12.812Z', '2026-10-11T21:13:55.019Z'),
  ('d8b027d4-2209-4a77-ae47-c419b2dc4ee6', 'Akito Colorful Striped Beaded Leather Belt | Ushanga Chronicles', 'Handmade colorful striped beaded leather belt with an upcycled brass buckle. Unisex, 3.8 cm wide. Made by artisans in Nairobi, Kenya.

The Akito beaded belt is a handmade unisex leather belt with a vibrant striped pattern that celebrates African artistry. Skilled artisans weave fine glass seed beads onto premium genuine leather, lined with soft leather for a comfortable fit. The buckle is handcrafted from upcycled brass, and the leather edges are waxed and burnished for lasting strength. Width: 1.5 inches (3.8 cm).

A bold, colorful accessory that goes with jeans, chinos, linen trousers, shorts, skirts, dresses and jumpsuits. It suits everyday wear, travel, cultural events, festival outfits and casual or smart-casual looks, and makes a good gift.

Care: store flat or hang loosely in a cool, dry place. Wipe with a soft dry cloth. Keep away from moisture, direct sunlight and harsh chemicals, let it air dry if it gets wet, and don''t fold it sharply.

Each belt is handmade, so bead placement, colors, leather grain and brass finish vary slightly, which makes every piece unique.

', 2500, null, null, null, '/media/product-images/1786063463609-2uqh0.webp', array['/media/product-images/1786063463609-2uqh0.webp']::text[], 'Wear It', 'Belts', 1, true, false, null, 5, null, null, '2026-08-04T18:22:11.491Z', '2026-09-30T23:55:40.915Z'),
  ('8f5e80e9-49a5-4958-ad14-5faa534892f9', 'Freeform Colorful Beaded Leather Belt | One-of-a-Kind | Ushanga Chronicles', 'Handmade one-of-a-kind colorful beaded leather belt with a free-flowing bead design and upcycled brass buckle. Unisex. Made in Kenya.
The Freeform beaded belt is a handmade unisex leather belt with no fixed pattern. Skilled artisans place fine glass seed beads one by one in a free-flowing mix of colors, so every belt is a one-of-a-kind piece of wearable art. It is made on premium genuine leather, lined with soft leather for comfort, with a handcrafted buckle made from upcycled brass and waxed, burnished edges for lasting strength. Width: 1.5 inches (3.8 cm).

The rich mix of colors goes with both neutral and colorful outfits: jeans, chinos, linen trousers, shorts, skirts, dresses and jumpsuits. It suits everyday wear, art exhibitions, cultural events, festivals and travel, and is a good gift for artists, creatives and collectors of artisan pieces.

Care: store flat or hang loosely in a cool, dry place. Wipe with a soft dry cloth. Keep away from moisture, direct sunlight and harsh chemicals, let it air dry if it gets wet, and don''t fold it sharply.

Because the colors are arranged freely, every belt is different, and the one you receive may not match the photo exactly. Leather texture and brass finish also vary slightly.
', 2500, null, null, null, '/media/product-images/1785868934232-kj8jv.webp', array['/media/product-images/1785868934232-kj8jv.webp']::text[], 'Wear It', 'Belts', 7, true, false, null, 5, null, null, '2026-08-04T18:44:20.009Z', '2026-10-01T02:01:04.469Z'),
  ('bbfed77c-017a-47d1-a71d-a7495d4490d7', 'Mkenya Kenyan Flag Beaded Leather Belt | Ushanga Chronicles', 'Handmade Kenyan flag beaded leather belt in black, red, green and white with the shield motif. Unisex, 3.8 cm wide. Made in Nairobi, Kenya.

The Mkenya beaded belt is a handmade unisex leather belt inspired by the Kenyan flag. Skilled artisans weave fine glass seed beads in black, red, green and white, with the Kenyan shield motif, onto premium genuine leather. It is lined with soft leather for comfort, has a handcrafted buckle made from upcycled brass, and the edges are waxed and burnished for lasting strength. Width: 1.5 inches (3.8 cm).

A proud Kenyan accessory for jeans, chinos, linen trousers, shorts, skirts, dresses and jumpsuits. It is ideal for Independence Day and other national celebrations, cultural festivals, sporting events, travel and everyday wear. It also makes a meaningful gift for Kenyans and the Kenyan diaspora, and for anyone who loves African craftsmanship.

Care: store flat or hang loosely in a cool, dry place. Wipe with a soft dry cloth. Keep away from moisture, direct sunlight and harsh chemicals, let it air dry if it gets wet, and don''t fold it sharply.

Each belt is handmade, so bead placement, leather grain and brass finish vary slightly, which makes every piece unique.', 2600, null, null, null, '/media/product-images/1786063419451-5u9s8.webp', array['/media/product-images/1786063419451-5u9s8.webp']::text[], 'Wear It', 'Belts', 7, true, false, null, 5, null, null, '2026-08-04T18:57:12.768Z', '2026-09-30T23:44:34.672Z'),
  ('08d73c7b-00dc-430e-9ffd-de0b4eab06b5', 'Kivuli Grey, White & Black Beaded Leather Belt | Ushanga Chronicles', 'Handmade grey, white and black geometric beaded leather belt with an upcycled brass buckle. Unisex, 3.8 cm wide. Made in Nairobi, Kenya.
The Kivuli beaded belt is a handmade unisex leather belt in a refined palette of grey, white and black. Skilled artisans weave fine glass seed beads into a timeless geometric pattern on premium genuine leather, lined with soft leather for comfort. It has a handcrafted buckle made from upcycled brass and waxed, burnished edges for lasting strength. Width: 1.5 inches (3.8 cm).

The neutral colors go with almost any outfit: jeans, chinos, tailored trousers, linen trousers, shorts, skirts, dresses and jumpsuits. It suits work, travel, dinners, weekend outings and cultural events, and makes a good gift for professionals and creatives.

Care: store flat or hang loosely in a cool, dry place. Wipe with a soft dry cloth. Keep away from moisture, direct sunlight and harsh chemicals, let it air dry if it gets wet, and don''t fold it sharply.

Each belt is handmade, so bead placement, pattern alignment, leather grain and brass finish vary slightly, which makes every piece unique.

The search words are in it: grey beaded belt, black and white belt, geometric beaded belt, beaded leather belt, handmade belt, genuine leather belt, unisex belt, minimalist belt and Kenya.
', 2700, null, null, null, '/media/product-images/1786088030422-jtt49.webp', array['/media/product-images/1786088030422-jtt49.webp']::text[], 'Wear It', 'Belts', 5, true, false, null, 5, null, null, '2026-08-04T19:04:45.398Z', '2026-09-30T23:50:30.596Z'),
  ('c3b209f5-3b85-4c0f-aa28-1f01fb35aea6', 'Olakira Maasai-Inspired Beaded Leather Belt | Ushanga Chronicles', 'Handmade Maasai-inspired colorful beaded leather belt with an upcycled brass buckle. Unisex, 3.8 cm wide. Made in Nairobi, Kenya.
The Olakira beaded belt is a handmade unisex leather belt inspired by the color traditions of the Maasai. Skilled artisans weave fine glass seed beads in red, white, green, mustard yellow, dark blue, sky blue and coffee brown into an intricate pattern on premium genuine leather, lined with soft leather for comfort. It has a handcrafted buckle made from upcycled brass and waxed, burnished edges for lasting strength. Width: 1.5 inches (3.8 cm).

A bold, colorful accessory that goes with jeans, chinos, linen trousers, shorts, skirts, dresses and jumpsuits. It suits cultural celebrations, music festivals, art exhibitions, travel and everyday wear, and makes a good gift for lovers of African craftsmanship.

Care: store flat or hang loosely in a cool, dry place. Wipe with a soft dry cloth. Keep away from moisture, direct sunlight and harsh chemicals, let it air dry if it gets wet, and don''t fold it sharply.

Each belt is handmade, so bead placement, leather grain and brass finish vary slightly, which makes every piece unique.
', 2500, null, null, null, 'https://qokwavhqqqzjbmyshhfo.supabase.co/storage/v1/object/public/product-images/1786087156486-3hc2p.jpg', array['https://qokwavhqqqzjbmyshhfo.supabase.co/storage/v1/object/public/product-images/1786087156486-3hc2p.jpg']::text[], 'Wear It', 'Belts', 6, true, false, null, 5, null, null, '2026-08-04T19:12:05.179Z', '2026-09-30T23:55:16.302Z'),
  ('3a5d9366-4d06-4a20-8af9-8a262a00c04a', 'Mizani Black & White Beaded Leather Belt | Ushanga Chronicles', 'Handmade black and white beaded leather belt with a V-shaped pattern and upcycled brass buckle. Unisex, 3.8 cm wide. Made in Nairobi, Kenya.

The Mizani beaded belt is a handmade unisex leather belt with a black and white V-shaped pattern. Skilled artisans weave fine glass seed beads onto premium genuine leather, lined with soft leather for comfort. It has a handcrafted buckle made from upcycled brass and waxed, burnished edges for lasting strength. Width: 1.5 inches (3.8 cm).

The simple monochrome design goes with jeans, chinos, tailored trousers, shorts, skirts, dresses and jumpsuits. It suits everyday wear, work, travel and smart-casual outfits, and makes a good gift.

Care: store flat or hang loosely in a cool, dry place. Wipe with a soft dry cloth. Keep away from moisture, direct sunlight and harsh chemicals, let it air dry if it gets wet, and don''t fold it sharply.

Each belt is handmade, so bead placement, leather grain and brass finish vary slightly, which makes every piece unique.', 2500, null, null, null, 'https://qokwavhqqqzjbmyshhfo.supabase.co/storage/v1/object/public/product-images/1786090261479-ie7o7.jpg', array['https://qokwavhqqqzjbmyshhfo.supabase.co/storage/v1/object/public/product-images/1786090261479-ie7o7.jpg']::text[], 'Wear It', 'Belts', 20, true, false, null, 5, null, null, '2026-08-04T19:23:04.947Z', '2026-09-30T23:32:03.426Z'),
  ('a5bf03cd-4f42-44d2-becf-f7dc1692e706', 'Akelo Beaded Sling Bag | Handmade Wooden Bead Crossbody Bag | Ushanga Chronicles', 'Handmade sling bag from large painted wooden beads in colorful geometric rows. Lightweight crossbody or shoulder bag. Made in Kenya.
The Akelo beaded sling bag is a handmade statement bag made from large wooden beads, each painted by hand in a mix of colors and arranged in horizontal rows to form a bold geometric pattern. Wear it as a crossbody or shoulder bag. It is lightweight and carries your everyday essentials.

A colorful, unique accessory that stands out and is easy to style, and a great gift for lovers of handmade African accessories.

Care: keep away from water and moisture and don''t soak or machine wash. Wipe gently with a soft dry or slightly damp cloth, and let it air dry naturally, away from direct heat and strong sunlight. Store in a clean, dry place, ideally in a dust bag, and don''t put heavy objects on top.

Each bag is handmade from natural wooden beads, so colors, bead size, paint finish and pattern placement vary slightly, and one side may look brighter than the other. The painted finish can show wear with regular use.
', 1499, null, null, null, '/media/product-images/1789162387184-y41ir.webp', array['/media/product-images/1789162387184-y41ir.webp']::text[], 'Wear It', 'Bags', 10, true, false, null, 5, null, null, '2026-09-11T21:33:27.276Z', '2026-10-01T00:03:25.155Z')
on conflict (id) do nothing;
