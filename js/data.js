(function (global) {
  const KS = (global.KalaSetu = global.KalaSetu || {});

  KS.ROLE_DEFS = [
    {
      roleId: 1,
      presetTitle: 'Traditional Silk Artisan',
      roleLabel: '1. Traditional Craft Artisan',
      shortRole: 'Traditional Craft Artisan',
      persona: 'Rameez Khan',
      presetPersona: 'Rameez — Varanasi, UP',
      location: 'Varanasi, Uttar Pradesh',
      state: 'Uttar Pradesh',
      badge: '12 Active Products',
      email: 'rameez@kalasetu.in',
      activeId: 'ART-001',
      accent: 'purple'
    },
    {
      roleId: 2,
      presetTitle: 'Heritage Craft Buyer',
      roleLabel: '2. Heritage Craft Buyer',
      shortRole: 'Heritage Craft Buyer',
      persona: 'Anjali Sharma',
      presetPersona: 'Anjali — New Delhi',
      location: 'New Delhi, NCT',
      state: 'Delhi',
      badge: 'Secure Escrow Accounts',
      email: 'anjali@gmail.com',
      activeId: 'BUY-001',
      accent: 'amber'
    },
    {
      roleId: 3,
      presetTitle: 'Raw Materials Supplier',
      roleLabel: '3. Raw Materials Supplier',
      shortRole: 'Raw Materials Supplier',
      persona: 'Babu Lal Materials',
      presetPersona: 'Babu Lal — Surat, GJ',
      location: 'Surat, Gujarat',
      state: 'Gujarat',
      badge: 'Direct Yarn Pool',
      email: 'babulal@supplier.com',
      activeId: 'SUP-001',
      accent: 'emerald'
    },
    {
      roleId: 4,
      presetTitle: 'Weaver Master Trainer',
      roleLabel: '4. Expert / Master Trainer',
      shortRole: 'Expert / Master Trainer',
      persona: 'Dr. Madhavan Pillai',
      presetPersona: 'Madhavan — Trivandrum, KL',
      location: 'Thiruvananthapuram, Kerala',
      state: 'Kerala',
      badge: 'GI Vetting Lectures',
      email: 'madhavan@trainer.in',
      activeId: 'EXP-001',
      accent: 'purple'
    },
    {
      roleId: 5,
      presetTitle: 'Ombudsman Resolver',
      roleLabel: '5. Ombudsman Resolver',
      shortRole: 'Complaint Resolver / Ombudsman',
      persona: 'Justice S. K. Roy',
      presetPersona: 'Justice Roy — Kolkata, WB',
      location: 'Kolkata, West Bengal',
      state: 'West Bengal',
      badge: 'Smart Dispute Ombudsman',
      email: 'roy.ombudsman@kalasetu.in',
      activeId: 'RES-001',
      accent: 'amber'
    },
    {
      roleId: 6,
      presetTitle: 'Govt GI Tag Verifier',
      roleLabel: '6. Govt GI Tag / Industry Verifier',
      shortRole: 'Govt GI Tag Verifier',
      persona: 'Ranganathan Raju',
      presetPersona: 'Ranganathan — Chennai, TN',
      location: 'Chennai, Tamil Nadu',
      state: 'Tamil Nadu',
      badge: '100% Certificate Audit',
      email: 'ranganathan@gi-india.gov.in',
      activeId: 'VER-001',
      accent: 'emerald'
    },
    {
      roleId: 7,
      presetTitle: 'Platform Super Operator (Admin Workspace)',
      roleLabel: '7. Platform Super Admin',
      shortRole: 'Platform Super Admin',
      persona: 'KalaSetu Admin Portal',
      presetPersona: 'KalaSetu Admin — Hyderabad, TS',
      location: 'Hyderabad, Telangana',
      state: 'Telangana',
      badge: 'Dispatch notifications, audit global trading velocity coordinates, resolve deadlocks',
      email: 'admin@kalasetu.gov.in',
      activeId: 'ADM-001',
      accent: 'purple',
      wide: true
    }
  ];

  KS.REGIONS = {
    'Andhra Pradesh': {
      name: 'Andhra Pradesh',
      hub: 'Anantapur, Krishna & Srikalahasti',
      summary: 'From the temple borders of Dharmavaram silk looms to the 23-stage Tella Poniki woodcraft of Kondapalli and botanical bamboo-pen Kalamkari murals of Srikalahasti, Andhra Pradesh anchors three foundational GI craft registries.',
      documentaryTitle: 'Vedic Heritage Documentary — Andhra Loom & Pigment Guilds',
      documentaryChapters: [
        '00:00 — Anantapur Pit-Loom Interlocking Warp Tradition',
        '07:45 — Krishna Riverbank Tella Poniki Softwood Seasoning',
        '14:30 — Srikalahasti Myrobalan & Alum Mordant Alchemy'
      ],
      craftCategoryFilter: 'ALL'
    },
    'Telangana': {
      name: 'Telangana',
      hub: 'Nalgonda & Adilabad',
      summary: 'Telangana preserves the mathematical precision of Pochampally Double Ikat (tie-dyeing warp and weft threads prior to weaving) alongside the luminous herbal-lacquer gold-leaf Nirmal paintings.',
      documentaryTitle: 'Vedic Heritage Documentary — Deccan Ikat & Nirmal Lacquer',
      documentaryChapters: [
        '00:00 — Bhoodan Pochampally Geometric Tie-Resist Calculations',
        '08:20 — Adilabad Poniki Plank Preparation & Tamarind Seed Paste',
        '16:10 — Herbal Gold Leaf Application in Nirmal Studios'
      ],
      craftCategoryFilter: 'TEXTILES'
    },
    'Uttar Pradesh': {
      name: 'Uttar Pradesh',
      hub: 'Varanasi (Kashi) Silk Clusters',
      summary: 'Varanasi’s jacquard and naksha jala looms transform mulberry Katan silk and real silver-gilt zari into heirloom brocades featuring Shikargah, Jangla, and Asharfi motifs documented since 1762 AD.',
      documentaryTitle: 'Vedic Heritage Documentary — Kashi Naksha Looms & Zari',
      documentaryChapters: [
        '00:00 — Madanpura & Lohta Master Weavers at the Pit Loom',
        '09:15 — Punch-Card & Hand-Tied Naksha Graph Translation',
        '17:05 — Real Kalabattu Silver-Gold Zari Testing'
      ],
      craftCategoryFilter: 'TEXTILES'
    },
    'Rajasthan': {
      name: 'Rajasthan',
      hub: 'Jaipur Turko-Persian Kiln Guilds',
      summary: 'Unique among Indian ceramics, Jaipur Blue Pottery uses zero clay—blending crushed quartz stone, glass frit, Multani mitti, and katira gum to fire luminous cobalt-blue and turquoise vessels.',
      documentaryTitle: 'Vedic Heritage Documentary — Jaipur Quartz Kilns',
      documentaryChapters: [
        '00:00 — Grinding Quartz & Glass Frit Without Clay',
        '07:10 — Cobalt Oxide & Copper Turquoise Brushwork',
        '15:40 — Low-Temperature Wood Kiln Vitrification'
      ],
      craftCategoryFilter: 'POTTERY'
    },
    'Bihar': {
      name: 'Bihar',
      hub: 'Madhubani & Mithila Women Guilds',
      summary: 'Born in the courtyards of Mithila, Madhubani art uses bamboo twigs wrapped in cotton, rice paste, turmeric, indigo, and lampblack to narrate cosmic geometry and Maithil folklore.',
      documentaryTitle: 'Vedic Heritage Documentary — Mithila Bharni & Kachni',
      documentaryChapters: [
        '00:00 — Preparing Handmade Paper with Cow-Dung Wash',
        '06:50 — Fine-Line Kachni Penwork & Bharni Pigments',
        '14:20 — GI Registry Traceability in Jitwarpur'
      ],
      craftCategoryFilter: 'PAINTINGS'
    },
    'Karnataka': {
      name: 'Karnataka',
      hub: 'Channapatna & Ramanagara',
      summary: 'Known as the Toy Town of India, Channapatna artisans lathe-turn seasoned Wrightia tinctoria (ivory wood) and polish toys using natural lac blended with turmeric, kumkum, and indigo.',
      documentaryTitle: 'Vedic Heritage Documentary — Channapatna Lacquer Lathes',
      documentaryChapters: [
        '00:00 — Sustainable Wrightia Tinctoria Harvesting',
        '08:05 — High-Speed Lathe Turning & Lac Friction Gloss',
        '16:00 — Child-Safe EN-71 Organic Pigment Testing'
      ],
      craftCategoryFilter: 'TOYS'
    },
    'Odisha': {
      name: 'Odisha',
      hub: 'Cuttack Tarakasi Guilds',
      summary: 'Cuttack’s 500-year-old silver filigree (Tarakasi) draws 99% pure silver ingots through micro-drawplates into hair-thin threads twisted into temple arches, bridal ornaments, and Krishna motifs.',
      documentaryTitle: 'Vedic Heritage Documentary — Cuttack Silver Tarakasi',
      documentaryChapters: [
        '00:00 — Annealing & Drawing Fine Silver Wire',
        '09:30 — Micro-Soldering with Borax & Charcoal',
        '16:45 — Snow-White Citric Pickling Finish'
      ],
      craftCategoryFilter: 'MISCELLANEOUS'
    }
  };

  KS.MUSEUM_CRAFTS = [
    {
      id: 'mus-dharmavaram',
      title: 'Dharmavaram Sarees',
      state: 'Andhra Pradesh',
      hub: 'Anantapur Hub',
      duration: '14 - 20 days per saree',
      category: 'TEXTILES',
      imageKey: 'dharmavaram',
      giCode: 'GI-AP-214',
      excerpt: 'Heavyweight Kanchipuram-grade mulberry silk sarees celebrated for double-shaded shot-color weaves and three-shuttle temple borders.',
      history: 'Originating in the 19th-century weaving settlements of Dharmavaram in Anantapur district, master weavers perfected the muted dual-tone (Dhoop-Chaon) warp-weft contrast suited to South Indian temple weddings.',
      significance: 'Recognized under the GI Act for its signature broad golden pallu, interlocking korvai borders, and extreme durability across generations.',
      process: [
        'Degumming raw mulberry silk yarn in natural soap-nut solution.',
        'Vat dyeing warp and weft in contrasting mineral & acid-free tones.',
        'Three-shuttle korvai loom setup with two weavers synchronizing border throws.',
        'Hand-tying pure zari temple motifs along the 1.2-meter pallu.'
      ],
      tools: ['Three-Shuttle Pit Loom', 'Korvai Bobbins', 'Hand Dobby Harness', 'Bamboo Reed'],
      materials: ['Mulberry Katan Silk', 'Pure Silver-Gilt Zari', 'Natural Soapnut Extract'],
      quote: '“Two weavers must breathe in the same rhythm for fourteen days so the korvai temple border locks without a single loose thread.”',
      artisanSource: 'Venkateswarlu — Master Korvai Weaver, Dharmavaram'
    },
    {
      id: 'mus-pochampally',
      title: 'Pochampally Sarees',
      state: 'Telangana',
      hub: 'Nalgonda Hub',
      duration: '10 - 15 days per saree',
      category: 'TEXTILES',
      imageKey: 'pochampally',
      giCode: 'GI-TS-004',
      excerpt: 'Precision geometric Double Ikat weaves where both warp and weft yarns are resist-tied and dyed before touching the loom.',
      history: 'Known locally as Chitki, Pochampally Ikat evolved in Telangana’s Nalgonda cluster and became the first traditional Indian handloom textile registered under the Geographical Indications Act in 2005.',
      significance: 'Every diamond, navratna, and patola motif emerges cleanly on both faces of the fabric due to sub-millimeter alignment of pre-dyed threads.',
      process: [
        'Stretching silk/cotton warp threads onto a wooden peg frame (asu).',
        'Calculating motif geometry and tying rubber/cotton resist bands tightly.',
        'Sequential dye dipping from lightest yellow/ivory to deep crimson and indigo.',
        'Precision weaving on throw-shuttle looms, aligning each weft pick to the warp pattern.'
      ],
      tools: ['Asu Winding Frame', 'Throw-Shuttle Pit Loom', 'Graph Design Sheet', 'Dye Vats'],
      materials: ['Mercerized Cotton & Mulberry Silk', 'Resist Twine', 'Botanical & Vat Dyes'],
      quote: '“Before a single shuttle flies, the entire geometry of the saree already lives inside the knotted yarn bundles.”',
      artisanSource: 'Gajula Padma — Double Ikat Master, Bhoodan Pochampally'
    },
    {
      id: 'mus-banarasi',
      title: 'Banarasi Sarees',
      state: 'Uttar Pradesh',
      hub: 'Varanasi Hub',
      duration: '20 - 45 days per piece',
      category: 'TEXTILES',
      imageKey: 'banarasi',
      giCode: 'GI-UP-099',
      excerpt: 'Opulent Katan silk brocades handwoven with kalabattu gold zari in Jangla, Kadwa, and Shikargah heritage motifs.',
      history: 'Rooted in ancient Kashi silk guilds and enriched during the 17th–18th centuries with Mughal floral vines (bel) and Shikargah hunting tapestries.',
      significance: 'Protected across 6 districts of eastern UP, Banarasi brocade represents the pinnacle of Indian kadwa extra-weft weaving where no floats are cut at the back.',
      process: [
        'Designing the naksha graph and punching traditional jacquard pattern cards.',
        'Twisting raw mulberry filature into high-density Katan warp.',
        'Hand-inserting independent gold zari spools (tilli) for each floral motif (Kadwa technique).',
        'Polishing and finishing the selvedge with pure silk tassels.'
      ],
      tools: ['Pit Jacquard Loom', 'Naksha Jala Frame', 'Bamboo Tilli Spools', 'Card Puncher'],
      materials: ['20/22 Denier Katan Silk', 'Real Silver-Gilt Kalabattu Zari', 'Resham Thread'],
      quote: '“A genuine Kadwa Banarasi carries no loose threads behind the motif—each flower is woven with its own dedicated gold spool.”',
      artisanSource: 'Rameez Khan — 4th Gen Naksha Weaver, Madanpura Varanasi'
    },
    {
      id: 'mus-bluepottery',
      title: 'Jaipur Blue Pottery',
      state: 'Rajasthan',
      hub: 'Jaipur Hub',
      duration: '5 - 7 days per batch',
      category: 'POTTERY',
      imageKey: 'bluepottery',
      giCode: 'GI-RJ-144',
      excerpt: 'Luminous cobalt-blue and turquoise glazed ceramics crafted entirely from quartz stone powder without clay.',
      history: 'Arriving via Turko-Persian artisans to the Amber and Jaipur royal courts, Blue Pottery flourished under Maharaja Sawai Ram Singh II in the 19th century.',
      significance: 'Its clay-free quartz body makes every piece translucent-white beneath lead-free cobalt oxide floral motifs and crackle-free glass glaze.',
      process: [
        'Pulverizing quartz stone, powdered glass, Multani mitti, saji, and katira gum into dough.',
        'Pressing dough into plaster molds and trimming seams with ash dusting.',
        'Hand-painting arabesque motifs using cobalt oxide (deep blue) and copper oxide (turquoise).',
        'Dipping in borax-silica glaze and firing once at 800–850°C.'
      ],
      tools: ['Gypsum Molds', 'Squirrel-Hair Brushes', 'Wood-Fired Kiln', 'Turning Wheel'],
      materials: ['Quartz Stone Powder', 'Crushed Glass Frit', 'Cobalt Oxide Pigment', 'Katira Gum'],
      quote: '“There is not a single gram of clay in Jaipur Blue Pottery—only quartz, glass, gum, and fire.”',
      artisanSource: 'Mohan Lal Gehlot — Master Potter, Sanganer Jaipur'
    },
    {
      id: 'mus-kondapalli',
      title: 'Kondapalli Toys',
      state: 'Andhra Pradesh',
      hub: 'Krishna Hub',
      duration: '2 - 3 days per toy',
      category: 'TOYS',
      imageKey: 'kondapalli',
      giCode: 'GI-AP-078',
      excerpt: 'Feather-light carved Tella Poniki wooden figurines painted with vegetable pigments, featuring Dashavatar and Ambari elephants.',
      history: 'Crafted by the Arya Kshatriya (Nakarshalu) community who migrated from Rajasthan to Kondapalli hills over 400 years ago.',
      significance: 'Famous for its intricate 23-stage sculpting, tamarind-seed putty joinery, and non-toxic water/oil colors celebrating rural Telugu life.',
      process: [
        'Stages 1–4: Harvesting & sun-seasoning lightweight Tella Poniki (Givotia rottleriformis) logs for 45 days.',
        'Stages 5–10: Rough chiseling limbs, head, and torso separately with curved gouges.',
        'Stages 11–16: Joining parts with Makku (boiled tamarind seed powder + sawdust paste) and lime-chalk priming.',
        'Stages 17–23: Multi-layer vegetable & enamel detailing, facial expressions, and glossy lacquer seal.'
      ],
      tools: ['Curved Wood Chisels', 'Carving Knife', 'Fine Sanding Stone', 'Detail Brushes'],
      materials: ['Tella Poniki Softwood', 'Tamarind Seed Makku Paste', 'Lime Primer', 'Natural Pigments'],
      quote: '“Tella Poniki wood is so soft and light it carves like butter, yet lasts a century once bound in tamarind makku.”',
      artisanSource: 'Subba Rao — Arya Kshatriya Wood Carver, Kondapalli'
    },
    {
      id: 'mus-kalamkari',
      title: 'Kalamkari Art',
      state: 'Andhra Pradesh',
      hub: 'Chittoor Hub',
      duration: '10 - 25 days per cloth painting',
      category: 'PAINTINGS',
      imageKey: 'kalamkari',
      giCode: 'GI-AP-047',
      excerpt: 'Hand-drawn mythological textile scrolls rendered with a date-palm/bamboo kalam dipped in fermented iron-jaggery and myrobalan dyes.',
      history: 'Flourishing around the temple town of Srikalahasti, Kalamkari scrolls served as visual storytelling backdrops for temple singers.',
      significance: 'Every piece undergoes 17+ organic washing, milk-soaking, and alum-mordant stages—producing zero chemical runoff and rich archival tones.',
      process: [
        'Soaking unbleached gada cotton in buffalo milk and crushed myrobalan (karakkaya) to prevent ink bleeding.',
        'Drawing freehand outlines using fermented jaggery + rusted iron kasim karam ink via bamboo kalam.',
        'Applying alum mordant and boiling in madder root & chay root vats for crimson tones.',
        'Painting yellows from pomegranate rind and blues from natural indigo.'
      ],
      tools: ['Bamboo Kalam Pen', 'Copper Dye Boiling Vat', 'Flowing River Rinse', 'Flat Brushes'],
      materials: ['Unbleached Gada Cotton', 'Myrobalan & Buffalo Milk', 'Alum', 'Madder & Indigo'],
      quote: '“Our pen is just sharpened bamboo wrapped in wool—the river water and buffalo milk do half the painting.”',
      artisanSource: 'Nagaraju — Srikalahasti Kalamkari Master'
    },
    {
      id: 'mus-nirmal',
      title: 'Nirmal Paintings',
      state: 'Telangana',
      hub: 'Adilabad Hub',
      duration: '5 - 9 days per painting',
      category: 'PAINTINGS',
      imageKey: 'nirmal',
      giCode: 'GI-TS-116',
      excerpt: 'Luminous Ajanta-inspired and miniature motifs painted on seasoned Poniki wood panels with herbal gold-leaf sheen.',
      history: 'Dating back to the Kakatiya era and patronized by the Nizam courts, Nirmal Naqqash artisans perfected gold-toned herbal varnishes.',
      significance: 'Known for rich chiaroscuro shading and signature golden finish created without real gold using boiled herbal resins.',
      process: [
        'Seasoning & planing Poniki wood boards to mirror smoothness.',
        'Coating with tamarind-seed and white clay primer (luppam).',
        'Transferring perforated charcoal stencil outlines (kaka) and painting mineral hues.',
        'Applying gold dust/dhoop varnish for the warm archival glow.'
      ],
      tools: ['Charcoal Pounce Stencil', 'Fine Hair Brushes', 'Agate Burnisher', 'Wood Plane'],
      materials: ['Poniki Wood Board', 'Tamarind Seed Paste', 'Chintz Stone White', 'Gold Leaf Varnish'],
      quote: '“The golden glow on a Nirmal panel is born from patient layers of herbal lacquer cured in quiet shade.”',
      artisanSource: 'Syed Mahmood — Naqqash Guild Artisan, Nirmal'
    },
    {
      id: 'mus-bamboo',
      title: 'Bamboo Crafts & Weaving',
      state: 'Assam',
      hub: 'Majuli Hub',
      duration: '3 - 5 days per item',
      category: 'MISCELLANEOUS',
      imageKey: 'bamboo',
      giCode: 'GI-AS-312',
      excerpt: 'Intricately interlaced Assam Japi headgear, winnowing trays, and architectural river-island cane baskets.',
      history: 'Developed along the Brahmaputra river island of Majuli, Assam bamboo weaving combines flood-resilient structural engineering with ceremonial artistry.',
      significance: '100% biodegradable zero-waste craft preserving wetland bamboo biodiversity and traditional rural livelihoods.',
      process: [
        'Selecting 3-year-old Jati and Bhaluka bamboo culms during winter.',
        'Splitting into uniform 1mm ribbons using curved Dao knives.',
        'Smoking strips over hearth embers for termite resistance.',
        'Twill and hexagonal open-weave plaiting into Japi domes and baskets.'
      ],
      tools: ['Assamese Dao Knife', 'Splitting Gauge', 'Wooden Dome Mold', 'Cane Awl'],
      materials: ['Jati Bamboo', 'Tokou Palm Leaves', 'Split Cane Rattan', 'Natural Smoke Seal'],
      quote: '“A well-smoked Majuli bamboo weave bends with the monsoon wind and lasts decades without a single nail.”',
      artisanSource: 'Biren Hazarika — Majuli Cane & Bamboo Cooperative'
    }
  ];

  KS.SEED_DATA = {
    users: [
      { id: 'u-art-1', activeId: 'ART-001', roleId: 1, name: 'Rameez Khan', email: 'rameez@kalasetu.in', password: 'password123', location: 'Varanasi, Uttar Pradesh', state: 'Uttar Pradesh', status: 'Verified', activityCount: 18 },
      { id: 'u-buy-1', activeId: 'BUY-001', roleId: 2, name: 'Anjali Sharma', email: 'anjali@gmail.com', password: 'password123', location: 'New Delhi, NCT', state: 'Delhi', status: 'Verified', activityCount: 11 },
      { id: 'u-sup-1', activeId: 'SUP-001', roleId: 3, name: 'Babu Lal Materials', email: 'babulal@supplier.com', password: 'password123', location: 'Surat, Gujarat', state: 'Gujarat', status: 'Verified', activityCount: 24 },
      { id: 'u-exp-1', activeId: 'EXP-001', roleId: 4, name: 'Dr. Madhavan Pillai', email: 'madhavan@trainer.in', password: 'password123', location: 'Thiruvananthapuram, Kerala', state: 'Kerala', status: 'Verified', activityCount: 15 },
      { id: 'u-res-1', activeId: 'RES-001', roleId: 5, name: 'Justice S. K. Roy', email: 'roy.ombudsman@kalasetu.in', password: 'password123', location: 'Kolkata, West Bengal', state: 'West Bengal', status: 'Verified', activityCount: 9 },
      { id: 'u-ver-1', activeId: 'VER-001', roleId: 6, name: 'Ranganathan Raju', email: 'ranganathan@gi-india.gov.in', password: 'password123', location: 'Chennai, Tamil Nadu', state: 'Tamil Nadu', status: 'Verified', activityCount: 42 },
      { id: 'u-adm-1', activeId: 'ADM-001', roleId: 7, name: 'KalaSetu Admin Portal', email: 'admin@kalasetu.gov.in', password: 'password123', location: 'Hyderabad, Telangana', state: 'Telangana', status: 'Verified', activityCount: 64 }
    ],

    products: [
      {
        id: 'PRD-201',
        craftCode: 'CRAFT-201',
        title: 'Royal Heritage Banarasi Brocade Silk Saree',
        category: 'Textiles',
        state: 'Uttar Pradesh',
        hub: 'Varanasi, UP',
        price: 18500,
        stock: 6,
        mfgTime: '28 days',
        artisanName: 'Rameez Khan',
        artisanId: 'ART-001',
        rating: 4.9,
        giCertified: true,
        status: 'Approved',
        imageKey: 'banarasi',
        description: 'Pure 20/22 denier Katan mulberry silk saree handwoven on a traditional pit jacquard loom using kadwa extra-weft gold zari in Mughal Shikargah & Jangla florals.',
        weaveLog: 'Warp: 100% Degummed Mulberry Katan | Weft: Pure Kalabattu Silver-Gilt Zari | Loom #VNS-44',
        sustainability: 'Zero synthetic polyester blend; natural soapnut degumming & hand-operated pit loom.',
        labMetrics: 'Fiber Purity Ratio: 99.4% | Zari Silver Core: Verified'
      },
      {
        id: 'PRD-202',
        craftCode: 'CRAFT-202',
        title: 'Hand-painted Madhubani Mithila Painting',
        category: 'Paintings',
        state: 'Bihar',
        hub: 'Madhubani, Bihar',
        price: 4800,
        stock: 9,
        mfgTime: '12 days',
        artisanName: 'Gauri Devi',
        artisanId: 'ART-002',
        rating: 4.9,
        giCertified: true,
        status: 'Approved',
        imageKey: 'madhubani',
        description: 'Authentic Mithila Tree of Life composition rendered in Kachni fine-line inkwork and Bharni botanical mineral washes on cow-dung washed handmade paper.',
        weaveLog: 'Surface: Archival Rag Handmade Paper | Pigments: Indigo, Turmeric, Lampblack & Vermilion',
        sustainability: '100% plant and mineral pigments applied with bamboo nib pens.',
        labMetrics: 'Natural Pigment Spectral Match: 98.9%'
      },
      {
        id: 'PRD-203',
        craftCode: 'CRAFT-203',
        title: 'Jaipur Blue Pottery Cobalt Floral Vase',
        category: 'Pottery',
        state: 'Rajasthan',
        hub: 'Jaipur, Rajasthan',
        price: 2400,
        stock: 14,
        mfgTime: '6 days',
        artisanName: 'Mohan Lal Gehlot',
        artisanId: 'ART-003',
        rating: 4.8,
        giCertified: true,
        status: 'Approved',
        imageKey: 'bluepottery',
        description: 'Clay-free quartz stone & glass-frit decorative vase hand-painted with Persian lotus motifs in cobalt oxide under a lead-free borax crystal glaze.',
        weaveLog: 'Body: 84% Quartz & Glass Frit | Firing Temp: 820°C | Glaze: Lead-Free Certified',
        sustainability: 'Zero lead glaze; food & indoor-air safe natural quartz body.',
        labMetrics: 'Quartz Frit Ratio: 84% | Lead-Free Glaze Checked'
      },
      {
        id: 'PRD-204',
        craftCode: 'CRAFT-204',
        title: 'Channapatna Eco-Friendly Lathe-Turned Wooden Toy',
        category: 'Toys',
        state: 'Karnataka',
        hub: 'Channapatna, Karnataka',
        price: 650,
        stock: 32,
        mfgTime: '3 days',
        artisanName: 'Mahadeva Shetty',
        artisanId: 'ART-004',
        rating: 4.9,
        giCertified: true,
        status: 'Approved',
        imageKey: 'channapatna',
        description: 'Hand-lathed stacking ring set crafted from seasoned Wrightia tinctoria ivory wood and burnished with organic lac blended with turmeric and vegetable dyes.',
        weaveLog: 'Timber: Seasoned Ivory Wood | Polish: Organic Lac + Turmeric/Indigo',
        sustainability: 'EN-71 child-safe vegetable dyes and sustainably pruned plantation softwood.',
        labMetrics: 'Toxic Heavy Metal Test: 0.00 ppm (Passed)'
      },
      {
        id: 'PRD-205',
        craftCode: 'CRAFT-205',
        title: 'Cuttack Fine Silver Filigree Krishna Pendant',
        category: 'Miscellaneous',
        state: 'Odisha',
        hub: 'Cuttack, Odisha',
        price: 3200,
        stock: 7,
        mfgTime: '9 days',
        artisanName: 'Niranjan Sahoo',
        artisanId: 'ART-005',
        rating: 5.0,
        giCertified: true,
        status: 'Approved',
        imageKey: 'cuttack',
        description: 'Delicate Tarakasi silver lace pendant sculpted from 99% pure drawn silver threads, micro-soldered into peacock-feather and flute filigree geometry.',
        weaveLog: 'Alloy: 99.0% Fine Silver Wire (38 SWG) | Finish: Traditional Citric Snow-White Pickle',
        sustainability: 'Hallmarked pure recycled silver crafted with charcoal-hearth micro-soldering.',
        labMetrics: 'Silver Purity XRF: 99.1% Ag'
      },
      // Pending Lab Audits in Role 6 Verifier Console
      {
        id: 'PRD-102',
        craftCode: 'CRAFT-102',
        title: 'Jaipur Cobalt Blue Pottery Vase',
        category: 'Pottery',
        state: 'Rajasthan',
        hub: 'Jaipur, Rajasthan',
        price: 2950,
        stock: 10,
        mfgTime: '6 days',
        artisanName: 'Mohan Lal Gehlot',
        artisanId: 'ART-003',
        rating: 4.8,
        giCertified: false,
        status: 'Pending Audit',
        imageKey: 'bluepottery',
        description: 'Batch #JBP-408 hand-molded quartz-frit ceramic vase with dual cobalt-turquoise border scrollwork awaiting final GI seal.',
        weaveLog: 'Quartz Frit Ratio: 84% | Pigment Signature: Cobalt Blue safe | Kiln Lot #88',
        sustainability: 'Lead-free borax glaze verified on raw batch sample.',
        labMetrics: 'Quartz Frit Ratio: 84% • Pigment Signature: Cobalt Blue safe'
      },
      {
        id: 'PRD-101',
        craftCode: 'CRAFT-101',
        title: 'Banarasi Gold Brocade Silk Saree',
        category: 'Textiles',
        state: 'Uttar Pradesh',
        hub: 'Varanasi, Uttar Pradesh',
        price: 21500,
        stock: 4,
        mfgTime: '32 days',
        artisanName: 'Rameez Khan',
        artisanId: 'ART-001',
        rating: 4.9,
        giCertified: false,
        status: 'Pending Audit',
        imageKey: 'banarasi',
        description: 'Heirloom Asharfi-buti Katan silk saree woven by Rameez Khan with authentic silver-gilt zari weft submitted for GI Lab Certification.',
        weaveLog: 'Fiber Purity Ratio: 99.4% | Warp Density: 112 ends/inch | Loom #VNS-44',
        sustainability: 'Certified cruelty-free degummed silk & traceable Surat zari pool.',
        labMetrics: 'Fiber Purity Ratio: 99.4%'
      }
    ],

    orders: [
      {
        id: 'ORD-741022',
        productId: 'PRD-201',
        productTitle: 'Royal Heritage Banarasi Brocade Silk Saree',
        artisanName: 'Rameez Khan',
        buyerName: 'Anjali Sharma',
        qty: 2,
        amount: 37000,
        status: 'Delivered',
        paymentMethod: 'Secure Instant UPI (Fastest Dispatch Link)',
        address: 'B-42, Defence Colony, New Delhi, Delhi - 110024',
        date: '2026-11-28',
        timeline: [
          { step: 'Escrow Locked', time: '28 Nov 2026, 10:15 AM' },
          { step: 'Artisan Dispatched', time: '30 Nov 2026, 04:20 PM' },
          { step: 'Delivered & Escrow Released', time: '04 Dec 2026, 01:45 PM' }
        ]
      },
      {
        id: 'ORD-849201',
        productId: 'PRD-201',
        productTitle: 'Royal Heritage Banarasi Brocade Silk Saree',
        artisanName: 'Rameez Khan',
        buyerName: 'Anjali Sharma',
        qty: 1,
        amount: 18500,
        status: 'Pending',
        paymentMethod: 'Credit Card (Premium Merchant Shielded)',
        address: 'B-42, Defence Colony, New Delhi, Delhi - 110024',
        date: '2026-12-10',
        timeline: [
          { step: 'Escrow Locked', time: '10 Dec 2026, 03:40 PM' }
        ]
      }
    ],

    cart: [],

    materials: [
      {
        id: 'MAT-01',
        name: 'Pure Mulberry Silk Yarn (Grade A)',
        depot: 'Gujarat',
        pricePerUnit: 1650,
        stock: 250,
        unit: 'kg',
        supplierName: 'Babu Lal Materials',
        imageKey: 'rawSilk',
        purityNote: '100% Organic Filature • GI Cluster Approved'
      },
      {
        id: 'MAT-02',
        name: 'Organic Natural Indigo Dye Concentrates',
        depot: 'Gujarat',
        pricePerUnit: 440,
        stock: 500,
        unit: 'kg',
        supplierName: 'Babu Lal Materials',
        imageKey: 'rawIndigo',
        purityNote: 'Botanical Indigofera Tinctoria • Zero Azo Compounds'
      },
      {
        id: 'MAT-03',
        name: 'Premium Ivory Woodblocks (Channapatna-Safe)',
        depot: 'Karnataka',
        pricePerUnit: 140,
        stock: 1200,
        unit: 'kg',
        supplierName: 'Babu Lal Materials',
        imageKey: 'rawWood',
        purityNote: 'Seasoned Wrightia Tinctoria • Moisture < 11%'
      }
    ],

    materialOrders: [
      {
        id: 'MORD-301',
        materialId: 'MAT-01',
        materialName: 'Pure Mulberry Silk Yarn (Grade A)',
        artisanName: 'Rameez Khan',
        artisanLocation: 'Varanasi, Uttar Pradesh',
        qty: 10,
        unit: 'kg',
        totalAmount: 16500,
        status: 'Pending',
        date: '2026-12-10'
      }
    ],

    schemes: [
      {
        id: 'SCH-AHVY',
        name: 'Ambedkar Hastshilp Vikas Yojana (AHVY)',
        state: 'All States',
        description: 'Central cluster mobilization scheme empowering traditional handicraft artisan self-help groups with modern design toolkits, raw material banks, and exhibition access.',
        benefits: '₹50,000 tool grant + ₹1,50,000 credit guarantee',
        eligibility: 'Registered Artisan Pahchan Card holder affiliated with a GI craft cluster or cooperative.',
        officialUrl: 'https://handicrafts.nic.in'
      },
      {
        id: 'SCH-NHDP',
        name: 'NHDP - National Handloom Development Programme',
        state: 'All States',
        description: 'Ministry of Textiles flagship support program upgrading pit looms to jacquard/dobby frameworks and subsidizing hank yarn supply across weaving clusters.',
        benefits: '80% loom subsidy up to ₹1,20,000 + 10% yarn subsidy',
        eligibility: 'Active handloom weaver with verified Weavers ID and cooperative/producer company membership.',
        officialUrl: 'https://handlooms.nic.in'
      },
      {
        id: 'SCH-UP-ODOP',
        name: 'Uttar Pradesh One District One Product (ODOP) Margin Money Scheme',
        state: 'Uttar Pradesh',
        description: 'State capital subsidy accelerating Varanasi silk brocade micro-enterprises, zari quality labs, and direct digital export packaging.',
        benefits: '25% capital subsidy up to ₹6.25 Lakhs',
        eligibility: 'Domicile artisan/micro-unit in Uttar Pradesh operating under ODOP notified craft (e.g., Varanasi Silk).',
        officialUrl: 'https://odopup.in'
      }
    ],

    schemeApplications: {},

    disputes: [
      {
        id: 'DSP-901',
        title: 'Damaged Weaving Yarn Received',
        issueType: 'Raw Material Quality',
        petitioner: 'Rameez Khan (Artisan)',
        respondent: 'Babu Lal Materials',
        status: 'PENDING',
        amountInEscrow: 16500,
        description: 'The organic Indigo dye lot has excessive moisture causing yarn clotting behavior.',
        ruling: '',
        resolutionNote: '',
        date: '2026-12-09'
      }
    ],

    courses: [
      {
        id: 'CRS-101',
        title: 'GI Traceability & Digital Weave Ledger Mastery',
        category: 'GI Verification & Compliance',
        language: 'Hindi / English',
        level: 'Intermediate',
        duration: 14,
        description: 'Comprehensive training on documenting warp-weft ratios, natural dye mordant logs, and sovereign GI registry submissions for global buyers.',
        prerequisites: 'Basic familiarity with handloom or studio craft production.',
        outcomes: [
          'Generate verifiable GI weave & batch traceability logs',
          'Compute fair-wage pricing compliant with national standards',
          'Pass Government Lab Audit verification on first submission'
        ],
        modules: [
          { title: 'Module 1: Geographical Indication Act Essentials', lessons: [{ title: 'Anatomy of a GI Seal', duration: '45m', type: 'Video' }, { title: 'Cluster Origin Documentation', duration: '35m', type: 'PDF' }] },
          { title: 'Module 2: Purity Telemetry & Lab Audits', lessons: [{ title: 'Silk & Zari Testing Protocols', duration: '60m', type: 'Video' }] }
        ],
        requireAssessment: true,
        giTagFocus: 'Banarasi Brocade & Regional Textiles',
        enrolled: 148
      }
    ],

    workshops: [
      {
        id: 'WKS-201',
        title: 'Loom Digitisation & E-Market setup',
        date: '2026-12-18',
        time: '11:00 AM IST',
        status: 'Scheduled',
        link: 'https://meet.kalasetu.in/loom-digitisation-201'
      },
      {
        id: 'WKS-202',
        title: 'GI Verification & Thread Chemistry Standards',
        date: '2026-12-22',
        time: '04:00 PM IST',
        status: 'Scheduled',
        link: 'https://meet.kalasetu.in/gi-chemistry-202'
      }
    ],

    certificates: [
      {
        id: 'KS-CERT-2026-001',
        artisanName: 'Rameez Khan',
        courseTitle: 'GI Traceability & Digital Weave Ledger Mastery',
        issuedBy: 'Dr. Madhavan Pillai',
        date: '2026-11-20',
        grade: 'Distinction (98%)'
      }
    ],

    verifierStats: {
      inspectedHubs: 142,
      sealsIssued: 98,
      breachesFound: 0
    },

    telemetryLoops: [
      {
        hub: 'SURAT COOP SILK YARN HUB',
        metric: 'Purity: 100.0% Organic',
        status: 'In-Spec Bounds',
        batch: 'BATCH-GJ-992',
        moisture: '9.2% RH'
      },
      {
        hub: 'JAIPUR BLUE POTTERY COOP',
        metric: 'Lead-free Glaze: Checked',
        status: 'In-Spec Bounds',
        batch: 'KILN-RJ-408',
        moisture: 'Quartz 84.0%'
      }
    ],

    historicalGiRecords: [
      {
        era: 'A.D. 1762',
        title: 'Banarasi Shikargah floral patterns scroll',
        origin: 'Varanasi Naksha Guild Archive',
        summary: 'Archival indigo-paper pattern scroll codifying hunting-grove vine repeats and 400-thread kadwa zari density benchmarks for sovereign GI comparison.'
      },
      {
        era: 'A.D. 1848',
        title: 'Jaipur Sawai Ram Singh II Quartz Glaze Ledger',
        origin: 'Amber Royal Karkhana Records',
        summary: 'Formula ledger documenting crushed quartz, katira gum, and copper-cobalt mineral ratios excluding heavy lead oxides.'
      },
      {
        era: 'A.D. 1912',
        title: 'Kondapalli Arya Kshatriya 23-Stage Carving Manual',
        origin: 'Krishna District Craft Guild',
        summary: 'Prescribed seasoning timelines for Tella Poniki timber and boiled tamarind-seed makku adhesive compositions.'
      }
    ],

    bulletins: [
      {
        id: 'BLT-101',
        title: 'GI Lab SLA Upgrade Active',
        audience: 'All Roles',
        priority: 'High',
        message: 'Government GI Verifier turnaround time reduced to 24 hours for Banarasi, Jaipur Blue Pottery, and Kondapalli clusters.',
        time: 'Just now',
        read: false
      },
      {
        id: 'BLT-102',
        title: 'UP ODOP Subsidy Window Open',
        audience: 'Traditional Craft Artisan',
        priority: 'Normal',
        message: 'Artisans in Uttar Pradesh can now submit ODOP Margin Money applications directly from the Government Schemes tab.',
        time: '2 hrs ago',
        read: false
      }
    ]
  };
})(window);
