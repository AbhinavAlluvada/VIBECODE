export type PlatformScore = {
  source: 'MyAnimeList' | 'AniList' | 'IMDb';
  short: string;
  score: number;
  scale: number;
  detail: string;
  note: string;
  url: string;
};

export type EditorialRatings = {
  story: number;
  animation: number;
  characters: number;
  music: number;
};

export type TriviaFact = {
  id: string;
  category: string;
  title: string;
  body: string;
  spoiler?: boolean;
};

export type AnimeProfile = {
  format: string;
  source: string;
  studio: string;
  director: string;
  music: string;
  seasons: string;
  episodes: string;
  run: string;
  status: string;
  genres: string[];
  synopsis: string;
  reception: string;
};

export type SourceLink = {
  label: string;
  url: string;
};

export type CharacterIdle = {
  breath: number;
  sway: number;
  hair: number;
  tilt: number;
  speed: number;
  phase: number;
  note: string;
};

export type Character = {
  id: string;
  order: number;
  name: string;
  firstName: string;
  lastName: string;
  nickname: string;
  jpName: string;
  anime: string;
  animeFull: string;
  year: number;
  kanji: string;
  kanjiMeaning: string;
  tagline: string;
  intro: string;
  synopsis: string;
  personality: string;
  role: string;
  traits: string[];
  abilities: { name: string; description: string }[];
  voice: { jp: string; en: string };
  essence: string;
  attributes: { label: string; value: number }[];
  facts: { label: string; value: string }[];
  animeProfile: AnimeProfile;
  ratings: {
    platforms: PlatformScore[];
    editorial: EditorialRatings;
    verdict: string;
    strengths: string[];
    weaknesses: string[];
  };
  trivia: TriviaFact[];
  idle: CharacterIdle;
  sources: SourceLink[];
  palette: {
    accent: string;
    accent2: string;
    accent3: string;
    deep: string;
    mid: string;
  };
  symbols: string[];
  image: string;
};

const ACCESSED = 'Scores accessed December 2026';

const mal = (id: number): SourceLink => ({
  label: 'MyAnimeList',
  url: `https://myanimelist.net/anime/${id}`,
});
const anilist = (id: number): SourceLink => ({
  label: 'AniList',
  url: `https://anilist.co/anime/${id}`,
});
const imdb = (id: string): SourceLink => ({
  label: 'IMDb',
  url: `https://www.imdb.com/title/${id}/`,
});
const wiki = (path: string): SourceLink => ({
  label: 'Wikipedia',
  url: `https://en.wikipedia.org/wiki/${path}`,
});

export const characters: Character[] = [
  {
    id: 'marin',
    order: 1,
    name: 'Marin Kitagawa',
    firstName: 'Marin',
    lastName: 'Kitagawa',
    nickname: 'Kitagawa-san (as Gojo calls her)',
    jpName: '喜多川 海夢',
    anime: 'My Dress-Up Darling',
    animeFull: 'My Dress-Up Darling',
    year: 2022,
    kanji: '夢',
    kanjiMeaning: 'Dream',
    tagline: 'Love what you love — out loud.',
    intro:
      'A sunlit force of nature who turns every obsession into a costume, a promise or a reason to cheer. Marin makes loving what you love look like the most natural thing in the world.',
    synopsis:
      'A dazzling gyaru with a heart full of anime and a head full of dream costumes, Marin asks quiet doll-maker Wakana Gojo to craft the outfits her favorite characters deserve. What starts as a secret cosplay project blossoms into a tender story about craft, confidence, and loving what you love without apology.',
    personality:
      'Sunshine in human form — spontaneous, fiercely supportive, and refreshingly honest. Marin feels everything at full volume, cries at her favorite moments, and turns every obsession into an art form.',
    role: 'Cosplayer, gyaru & lead heroine',
    traits: ['Radiant', 'Fearless', 'Craft-obsessed', 'Hopeless romantic'],
    abilities: [
      {
        name: 'Cosplay direction',
        description:
          'Knows how to choose a character, sell a pose and bring a costume’s fantasy to life once it exists.',
      },
      {
        name: 'Makeup & styling',
        description:
          'Switches from school gyaru to a full character look with a performer’s instinct for the details that sell the illusion.',
      },
      {
        name: 'Emotional honesty',
        description:
          'Says what she feels, apologizes when she is wrong, and cheers louder for the people she loves than anyone else in the room.',
      },
      {
        name: 'Character literacy',
        description:
          'Can explain exactly what makes a character beloved — and why the right outfit tells their story.',
      },
    ],
    voice: { jp: 'Hina Suguta', en: 'AmaLee' },
    essence: 'The things you love are never a reason to be ashamed.',
    attributes: [
      { label: 'Warmth', value: 98 },
      { label: 'Passion', value: 96 },
      { label: 'Confidence', value: 92 },
      { label: 'Craft', value: 88 },
    ],
    facts: [
      { label: 'Role', value: 'Cosplayer & style icon' },
      { label: 'World', value: 'Modern Tokyo' },
      { label: 'Motif', value: 'Hearts & starlight' },
      { label: 'Element', value: 'Sunshine' },
    ],
    animeProfile: {
      format: 'Manga → TV anime (2 seasons) + live-action drama',
      source: 'Manga by Shinichi Fukuda · Young Gangan, Jan 2018 – Mar 2025 · 15 volumes',
      studio: 'CloverWorks',
      director: 'Keisuke Shinohara',
      music: 'Takeshi Nakatsuka',
      seasons: '2 TV seasons (2022, 2025) + MBS live-action drama (2024)',
      episodes: '24 TV episodes (12 + 12)',
      run: 'Jan – Mar 2022 · Jul 6 – Sep 21, 2025',
      status: 'Manga concluded in March 2025; a third anime season has not been announced.',
      genres: ['Romance', 'Comedy', 'Slice of Life', 'Ecchi'],
      synopsis:
        'A high school boy who secretly makes hina dolls is pulled into the dazzling world of cosplay by his classmate Marin Kitagawa. As they build costumes together, craft becomes a language for trust, ambition and self-acceptance.',
      reception:
        'A word-of-mouth favorite: MAL 8.11, AniList 80 and IMDb 7.9 (Dec 2026), with the manga passing 15 million copies in circulation by October 2025. Its second season aired in 2025 to strong audience scores.',
    },
    ratings: {
      platforms: [
        {
          source: 'MyAnimeList',
          short: 'MAL',
          score: 8.11,
          scale: 10,
          detail: '#602 ranked · 1,395,104 members',
          note: ACCESSED,
          url: 'https://myanimelist.net/anime/48736',
        },
        {
          source: 'AniList',
          short: 'AL',
          score: 80,
          scale: 100,
          detail: 'Season 1 average · Season 2 scored 82 (2025)',
          note: ACCESSED,
          url: 'https://anilist.co/anime/132405',
        },
        {
          source: 'IMDb',
          short: 'IMDb',
          score: 7.9,
          scale: 10,
          detail: 'Series score · 2022–2025',
          note: ACCESSED,
          url: 'https://www.imdb.com/title/tt15765670/',
        },
      ],
      editorial: { story: 8.4, animation: 8.7, characters: 9.2, music: 8.3 },
      verdict:
        'A warm, observant rom-com that turns cosplay craft into a love language. Marin’s unembarrassed joy is the engine; the series is at its best when it slows down to show the work behind the sparkle.',
      strengths: [
        'Marin’s radiance feels earned, not performed',
        'Cosplay craft is treated with real detail and respect',
        'CloverWorks’ color and fabric work pops off the screen',
        'A sincere, uncynical romance at its center',
      ],
      weaknesses: [
        'The romantic tension can move slowly',
        'Fanservice interludes occasionally interrupt the warmth',
        'Supporting cast gets less room than Marin and Wakana',
      ],
    },
    trivia: [
      {
        id: 'marin-design',
        category: 'Character design',
        title: 'Written against the “perfect waifu” mold',
        body: 'Shinichi Fukuda deliberately shaped Marin as neither a tsundere nor an idealized “perfect waifu.” She is loud, messy, enthusiastic and supportive — a character built around the joy of loving a thing openly, inspired by real cosplay fans.',
      },
      {
        id: 'marin-voice',
        category: 'Voice craft',
        title: 'Hina Suguta performed on her feet',
        body: 'To voice Marin’s boundless energy, Japanese voice actress Hina Suguta moved around the recording booth while performing. By the end of sessions she was hungry — Marin’s appetite for life is that physical.',
      },
      {
        id: 'marin-fandom',
        category: 'Fan moment',
        title: 'A fan-favorite debut',
        body: 'Marin placed first in Anime Corner’s Best Girl of Winter 2022 poll and fifth in the 2022 Anime Grand Prix — early signals that the cosplay rom-com had struck a nerve far beyond its niche.',
      },
      {
        id: 'marin-production',
        category: 'Production',
        title: 'From Young Gangan to live action',
        body: 'Shinichi Fukuda’s manga ran in Young Gangan from January 2018 to March 2025 (15 volumes), while a live-action MBS drama aired from October to December 2024. The anime’s second season arrived in 2025.',
      },
      {
        id: 'marin-spoiler',
        category: 'Spoiler',
        title: 'Where the thread and needle end up',
        body: 'In the manga’s ending, Wakana and Marin marry and have a daughter named Nichika.',
        spoiler: true,
      },
    ],
    idle: { breath: 1.1, sway: 1.05, hair: 0.95, tilt: 0.9, speed: 1.05, phase: 0.4, note: 'sunlit, buoyant sway' },
    sources: [
      mal(48736),
      anilist(132405),
      imdb('tt15765670'),
      wiki('My_Dress-Up_Darling'),
    ],
    palette: { accent: '#ff6ba8', accent2: '#ffb48a', accent3: '#ffe3ef', deep: '#1d0a1b', mid: '#4b1438' },
    symbols: ['♥\uFE0E', '✦', '♡\uFE0E', '✧'],
    image: '/assets/characters/marin.webp',
  },
  {
    id: 'yor',
    order: 2,
    name: 'Yor Forger',
    firstName: 'Yor',
    lastName: 'Forger',
    nickname: 'Thorn Princess (assassin alias)',
    jpName: 'ヨル・フォージャー',
    anime: 'SPY x FAMILY',
    animeFull: 'SPY x FAMILY',
    year: 2022,
    kanji: '薔薇',
    kanjiMeaning: 'Rose',
    tagline: 'A deadly bloom with the gentlest heart.',
    intro:
      'By day a soft-spoken city hall clerk; by night the legendary assassin Thorn Princess. Yor’s grace is not the absence of danger — it is the calm she carries for the people she loves.',
    synopsis:
      'By day, Yor is a soft-spoken city hall clerk; by night, she is the legendary assassin known as the Thorn Princess. When she agrees to a pretend marriage with master spy Twilight, their make-believe family slowly becomes the one thing she never dared to hope for.',
    personality:
      'Gentle, earnest, and wonderfully awkward in everyday life — yet utterly unshakable when the people she loves are threatened. Yor’s strength is matched only by her sweetness.',
    role: 'City hall clerk / assassin “Thorn Princess”',
    traits: ['Devoted', 'Lethal', 'Kind-hearted', 'Protective'],
    abilities: [
      {
        name: 'Thorn Princess arts',
        description:
          'A blur of superhuman kicks, grapples and concealed stiletto blades — precise enough to end a contract before the target knows she is there.',
      },
      {
        name: 'Superhuman strength',
        description:
          'Can kick a car across a street, shatter weapons bare-handed and walk away from impacts that would level anyone else.',
      },
      {
        name: 'Perfect camouflage',
        description:
          'A city hall clerk so unassuming, clumsy and earnest that almost no one suspects the most feared assassin in Ostania.',
      },
      {
        name: 'Fierce devotion',
        description:
          'Would burn the whole underworld down for her brother — and, though she is still learning it, for the make-believe family she has come to love.',
      },
    ],
    voice: { jp: 'Saori Hayami', en: 'Natalie Van Sistine' },
    essence: 'For the family I chose, I would face the whole underworld.',
    attributes: [
      { label: 'Resolve', value: 98 },
      { label: 'Ferocity', value: 96 },
      { label: 'Grace', value: 90 },
      { label: 'Warmth', value: 88 },
    ],
    facts: [
      { label: 'Role', value: 'Clerk / Thorn Princess' },
      { label: 'World', value: 'Berlint, Ostania' },
      { label: 'Motif', value: 'Roses & golden thorns' },
      { label: 'Element', value: 'Crimson silk' },
    ],
    animeProfile: {
      format: 'Manga → TV anime (3 seasons) + film',
      source: 'Manga by Tatsuya Endo · Shonen Jump+, since Mar 2019 · 18 volumes by Nov 2026',
      studio: 'Wit Studio × CloverWorks',
      director: 'Kazuhiro Furuhashi (S1–2) · Yukiko Imai (S3)',
      music: '(K)now Name',
      seasons: '3 TV seasons + film Code: White (2023); S4 and a second film slated for 2027',
      episodes: '50 TV episodes (25 + 12 + 13)',
      run: 'Apr 2022 – Dec 2025 (S1 split cour, S2 2023, S3 2025)',
      status: 'Season 4 and a second theatrical film are slated for 2027.',
      genres: ['Action', 'Comedy', 'Spy', 'Slice of Life'],
      synopsis:
        'Master spy Twilight must build a fake family for a mission, never imagining his new wife is the legendary assassin Thorn Princess. Their daughter Anya, a telepath, knows more than anyone — and just wants them all to stay together.',
      reception:
        'One of the defining anime hits of the 2020s: MAL 8.40, AniList 83 and IMDb 8.2 (Dec 2026), while the manga has 42 million copies in circulation (April 2026). Three TV seasons and a hit film have kept the Forger family in the conversation, with a fourth season and second film slated for 2027.',
    },
    ratings: {
      platforms: [
        {
          source: 'MyAnimeList',
          short: 'MAL',
          score: 8.4,
          scale: 10,
          detail: '#243 ranked · 1,960,316 members',
          note: ACCESSED,
          url: 'https://myanimelist.net/anime/50265',
        },
        {
          source: 'AniList',
          short: 'AL',
          score: 83,
          scale: 100,
          detail: 'Season 1 average · Season 2 scored 80',
          note: ACCESSED,
          url: 'https://anilist.co/anime/140960',
        },
        {
          source: 'IMDb',
          short: 'IMDb',
          score: 8.2,
          scale: 10,
          detail: 'Series score · 2022–present',
          note: ACCESSED,
          url: 'https://www.imdb.com/title/tt13706018/',
        },
      ],
      editorial: { story: 8.6, animation: 9.2, characters: 9.4, music: 8.7 },
      verdict:
        'A masterclass in double-life comedy: slapstick domestic warmth on one side, velvety spy-thriller staging on the other. Yor’s earnestness keeps the premise grounded even as the set pieces escalate.',
      strengths: [
        'Yor’s contrast of tenderness and lethal precision',
        'Wit × CloverWorks deliver immaculate action choreography',
        'Found-family comedy with real chemistry',
        'A top-tier Japanese and English voice cast',
      ],
      weaknesses: [
        'The overarching plot advances in episodic starts and stops',
        'Some side missions are lighter than the central family arc',
        'The Forger family’s secrets can only be withheld for so long',
      ],
    },
    trivia: [
      {
        id: 'yor-design',
        category: 'Character design',
        title: 'The last piece of the Forger puzzle',
        body: 'Tatsuya Endo created Yor late in development, realizing the spy-and-daughter premise needed a mother figure. She arrived to balance Loid’s calculation and Anya’s chaos — and turned a fake marriage into the story’s warmest engine.',
      },
      {
        id: 'yor-redesign',
        category: 'Character design',
        title: 'Redrawn until she felt right',
        body: 'Early Yor sketches did not look beautiful enough to Endo, so he revised her design and researched clothing to make an assassin who still felt elegant and human. He also imagined her delivering violent lines in a perfectly polite way.',
      },
      {
        id: 'yor-code-geass',
        category: 'Hidden detail',
        title: 'A family of secret identities',
        body: 'The core trio of SPY×FAMILY — each hiding a true self — was inspired by the cast of Code Geass. Yor’s own double life as a city hall clerk and the Thorn Princess takes that idea to a domestic extreme.',
      },
      {
        id: 'yor-voice',
        category: 'Voice craft',
        title: 'Two registers, one Yor',
        body: 'Saori Hayami (Japanese) and Natalie Van Sistine (English) both give Yor the same double register — flustered city-hall clerk on the surface, glass-calm assassin underneath.',
      },
      {
        id: 'yor-spoiler',
        category: 'Spoiler',
        title: 'The brother at her doorstep',
        body: 'Yor’s gentle younger brother Yuri, whom she raised after their parents died, is secretly an officer in Ostania’s State Security Service — the very Secret Police hunting Twilight.',
        spoiler: true,
      },
    ],
    idle: { breath: 0.9, sway: 0.75, hair: 0.8, tilt: 0.65, speed: 0.82, phase: 1.2, note: 'composed, silk-slow poise' },
    sources: [
      mal(50265),
      anilist(140960),
      imdb('tt13706018'),
      wiki('Spy_%C3%97_Family'),
    ],
    palette: { accent: '#ff4d6d', accent2: '#f5b35a', accent3: '#ffd9df', deep: '#16060c', mid: '#430d1d' },
    symbols: ['✿\uFE0E', '✦', '❖', '♢'],
    image: '/assets/characters/yor.webp',
  },
  {
    id: 'rem',
    order: 3,
    name: 'Rem',
    firstName: 'Rem',
    lastName: '',
    nickname: 'Remu-Rin (Subaru’s nickname)',
    jpName: 'レム',
    anime: 'Re:ZERO',
    animeFull: 'Re:ZERO -Starting Life in Another World-',
    year: 2016,
    kanji: '雪',
    kanjiMeaning: 'Snow',
    tagline: 'Soft as snow. Strong as the tide.',
    intro:
      'A demon maid with a heart as deep as the sea she commands. Rem’s quiet courtesy hides a fierce devotion — and a courage that refuses to let despair have the last word.',
    synopsis:
      'A demon maid in service to the Roswaal household, Rem fights beside Natsuki Subaru through every brutal loop of fate. Behind her quiet courtesy lies a fierce devotion and a courage that refuses to let despair win.',
    personality:
      'Polite and composed, with a tender, selfless core. Rem carries doubt like a shadow, yet each time she chooses to stand up and love without reservation.',
    role: 'Maid of Roswaal Manor · water mage',
    traits: ['Loyal', 'Gentle', 'Steadfast', 'Quietly brave'],
    abilities: [
      {
        name: 'Water magic',
        description:
          'Commands water and ice with rare finesse, shaping it into whips, barriers and razor-edged attacks.',
      },
      {
        name: 'Oni strength',
        description:
          'Wields a heavy morning star with deceptive force, backed by the speed and power of her demon heritage.',
      },
      {
        name: 'Housekeeping mastery',
        description:
          'Helps run Roswaal Manor with twin-like precision — cooking, cleaning and managing daily life with quiet pride.',
      },
      {
        name: 'Unshakable devotion',
        description:
          'Chooses to stand by Subaru even when the world — and her own doubts — tell her not to.',
      },
    ],
    voice: { jp: 'Inori Minase', en: 'Brianna Knickerbocker' },
    essence: 'Even from zero, we can begin again — as long as you don’t give up.',
    attributes: [
      { label: 'Devotion', value: 97 },
      { label: 'Willpower', value: 94 },
      { label: 'Grace', value: 91 },
      { label: 'Magic', value: 90 },
    ],
    facts: [
      { label: 'Role', value: 'Maid of Roswaal Manor' },
      { label: 'World', value: 'Kingdom of Lugunica' },
      { label: 'Motif', value: 'Snow & water spirits' },
      { label: 'Element', value: 'Water magic' },
    ],
    animeProfile: {
      format: 'Light novel → TV anime (4 seasons) + 2 OVAs',
      source: 'Light novel by Tappei Nagatsuki, illustrated by Shinichirou Otsuka · MF Bunko J / Kadokawa',
      studio: 'White Fox',
      director: 'Masaharu Watanabe (S1–2) · Masahiro Shinohara (S3–4)',
      music: 'Kenichiro Suehiro',
      seasons: '4 TV seasons + 2 OVAs; Season 5 announced in November 2026',
      episodes: '85 TV episodes (25 + 25 + 16 + 19) + 2 OVAs',
      run: 'Apr 2016 – Sep 2026 (S1 2016, S2 2020–21, S3 2024–25, S4 2026)',
      status: 'Season 5 was announced at the series’ 10th anniversary event in November 2026.',
      genres: ['Fantasy', 'Drama', 'Isekai', 'Psychological', 'Thriller'],
      synopsis:
        'Summoned from Japan to the fantasy kingdom of Lugunica, Subaru Natsuki discovers he rewinds time whenever he dies. To protect the people he comes to love, he must endure repeated tragedies and somehow make every loop count.',
      reception:
        'A genre landmark with unusual longevity: MAL 8.26, AniList 81 and IMDb 8.3 (Dec 2026). Four TV seasons, two OVAs and a fifth season announced in November 2026 have kept the loop turning for a decade.',
    },
    ratings: {
      platforms: [
        {
          source: 'MyAnimeList',
          short: 'MAL',
          score: 8.26,
          scale: 10,
          detail: '#382 ranked · 2,537,374 members',
          note: ACCESSED,
          url: 'https://myanimelist.net/anime/31240',
        },
        {
          source: 'AniList',
          short: 'AL',
          score: 81,
          scale: 100,
          detail: 'Season 1 average · S2 scored 83',
          note: ACCESSED,
          url: 'https://anilist.co/anime/21355',
        },
        {
          source: 'IMDb',
          short: 'IMDb',
          score: 8.3,
          scale: 10,
          detail: 'Series score · 2016–present',
          note: ACCESSED,
          url: 'https://www.imdb.com/title/tt5607616/',
        },
      ],
      editorial: { story: 9.2, animation: 8.8, characters: 9.3, music: 9.0 },
      verdict:
        'A psychological time-loop epic that uses suffering to ask what it means to begin again. Rem’s quiet devotion becomes the emotional anchor of an arc that could have been only mechanics.',
      strengths: [
        'Tightly constructed time-loop mystery',
        'Rem’s arc pays off patience with real emotional force',
        'White Fox’s direction and Kenichiro Suehiro’s score sell dread and tenderness',
        'Subaru’s growth earns its setbacks',
      ],
      weaknesses: [
        'Early episodes can feel opaque',
        'Dense lore and character names demand close attention',
        'Some loops linger on Subaru’s lowest moments',
      ],
    },
    trivia: [
      {
        id: 'rem-name',
        category: 'Character design',
        title: 'A name that means “left”',
        body: 'Rem’s name comes from the Japanese pronunciation of “left” (レ), matching her position beside her twin sister Ram. Her right eye is hidden behind her bangs — the mirror image of Ram’s left-eye covering.',
      },
      {
        id: 'rem-award',
        category: 'Fan moment',
        title: 'Best Girl, class of 2017',
        body: 'Rem won Best Girl at the inaugural Crunchyroll Anime Awards in 2017 and ranked as the most popular female character in a 2016 Japanese poll — a rare case of a supporting heroine stealing the whole spotlight.',
      },
      {
        id: 'rem-nickname',
        category: 'Hidden detail',
        title: '“Remu-Rin”',
        body: 'Subaru gives Rem the affectionate nickname “Remu-Rin” (レムりん). It is a small, silly piece of wordplay that becomes a lifeline in a story otherwise built on death and repetition.',
      },
      {
        id: 'rem-production',
        category: 'Production',
        title: 'Born on Shōsetsuka ni Narō',
        body: 'Before it became a light novel and a White Fox anime, Tappei Nagatsuki’s Re:ZERO began as a web novel on Shōsetsuka ni Narō in 2012, with Shinichirou Otsuka illustrating the published volumes for MF Bunko J.',
      },
      {
        id: 'rem-spoiler',
        category: 'Spoiler',
        title: 'The name no one can remember',
        body: 'In Season 2’s third arc, the Sin Archbishop of Gluttony erases Rem’s name and memories from the world — and leaves her comatose. Only Subaru remembers she ever existed.',
        spoiler: true,
      },
    ],
    idle: { breath: 0.8, sway: 0.6, hair: 1.15, tilt: 0.55, speed: 0.75, phase: 2.1, note: 'snow-quiet drift, tide-calm breath' },
    sources: [
      mal(31240),
      anilist(21355),
      imdb('tt5607616'),
      wiki('Re:Zero_(TV_series)'),
    ],
    palette: { accent: '#7cb4ff', accent2: '#c9b8ff', accent3: '#e4f1ff', deep: '#081226', mid: '#162d5c' },
    symbols: ['❄\uFE0E', '❅\uFE0E', '✦', '·'],
    image: '/assets/characters/rem.webp',
  },
  {
    id: 'mai',
    order: 4,
    name: 'Mai Sakurajima',
    firstName: 'Mai',
    lastName: 'Sakurajima',
    nickname: 'Mai-san (Sakuta’s usual address)',
    jpName: '桜島 麻衣',
    anime: 'Bunny Girl Senpai',
    animeFull: 'Rascal Does Not Dream of Bunny Girl Senpai',
    year: 2018,
    kanji: '兎',
    kanjiMeaning: 'Bunny',
    tagline: 'Seen by no one. Understood by one.',
    intro:
      'A brilliant actress who wakes up invisible to a world that once adored her. Mai’s cool wit is armor — and the story’s tenderest revelation is how much she wants to be truly seen.',
    synopsis:
      'A brilliant, aloof third-year student who suddenly becomes invisible to almost everyone around her. As Sakuta Azusagawa investigates the strange “Adolescence Syndrome” behind her fading presence, Mai’s sharp wit slowly gives way to a rare, unguarded honesty.',
    personality:
      'Poised, sardonic, and quietly caring. Mai teases the people she trusts, but beneath her cool composure is a girl who simply wants to be truly seen.',
    role: 'Third-year student · professional actress',
    traits: ['Witty', 'Elegant', 'Guarded', 'Tender'],
    abilities: [
      {
        name: 'Acting craft',
        description:
          'A seasoned professional who can read a room, hold a stage and tell a lie with her eyes.',
      },
      {
        name: 'Sardonic wit',
        description:
          'Deflects with teasing and deadpan one-liners, then says the one honest thing no one else will.',
      },
      {
        name: 'Empathy for the unseen',
        description:
          'Having lived through her own invisibility, she recognizes the shape of other people’s hidden pain.',
      },
      {
        name: 'Courage to be seen',
        description:
          'Walks back into the spotlight on her own terms, even when staying hidden would be easier.',
      },
    ],
    voice: { jp: 'Asami Seto', en: 'Erica Mendez' },
    essence: 'I don’t need the whole world to see me. One person is enough.',
    attributes: [
      { label: 'Wit', value: 97 },
      { label: 'Poise', value: 96 },
      { label: 'Intellect', value: 95 },
      { label: 'Vulnerability', value: 84 },
    ],
    facts: [
      { label: 'Role', value: 'Student & actress' },
      { label: 'World', value: 'Fujisawa, Kanagawa' },
      { label: 'Motif', value: 'Moonlight & bunny ears' },
      { label: 'Element', value: 'Twilight' },
    ],
    animeProfile: {
      format: 'Light novel → TV anime (2 seasons) + 4 films',
      source: 'Light novel by Hajime Kamoshida, illustrated by Kēji Mizoguchi · Dengeki Bunko · 17 volumes, Apr 2014 – Oct 2026',
      studio: 'CloverWorks',
      director: 'Sōichi Masui',
      music: 'Fox Capture Plan',
      seasons: '2 TV seasons (2018, 2025) + 4 theatrical films (2019–2026)',
      episodes: '26 TV episodes (13 + 13) + 4 films',
      run: 'Oct–Dec 2018 · films 2019, 2023, 2023, 2026 · S2 Jul 5 – Sep 27, 2025',
      status: 'The light novel series and film saga concluded with Dear Friend in October 2026.',
      genres: ['Drama', 'Romance', 'Supernatural', 'Psychological', 'Slice of Life'],
      synopsis:
        'In Fujisawa, high schooler Sakuta Azusagawa meets actress Mai Sakurajima, who has become invisible to everyone but him. Their search for the cause of “Adolescence Syndrome” becomes a series of tender, strange investigations into the people around them.',
      reception:
        'A critical and fan favorite since 2018: MAL 8.23, AniList 81 and IMDb 8.1 (Dec 2026). The 2025 second season, Santa Claus, also scored 8.17 on MAL. The story closed its 17-volume light novel run with the film Dear Friend in October 2026.',
    },
    ratings: {
      platforms: [
        {
          source: 'MyAnimeList',
          short: 'MAL',
          score: 8.23,
          scale: 10,
          detail: '#426 ranked · 2,013,682 members',
          note: ACCESSED,
          url: 'https://myanimelist.net/anime/37450',
        },
        {
          source: 'AniList',
          short: 'AL',
          score: 81,
          scale: 100,
          detail: 'Bunny Girl Senpai average · 13 episodes',
          note: ACCESSED,
          url: 'https://anilist.co/anime/101291',
        },
        {
          source: 'IMDb',
          short: 'IMDb',
          score: 8.1,
          scale: 10,
          detail: 'Series score · 2018',
          note: ACCESSED,
          url: 'https://www.imdb.com/title/tt8993398/',
        },
      ],
      editorial: { story: 8.7, animation: 8.9, characters: 9.3, music: 8.8 },
      verdict:
        'A literate, bittersweet supernatural romance where the “bunny girl” image is less a gimmick than a doorway into visibility and self-worth. Mai’s sharp wit gives the sentimentality teeth.',
      strengths: [
        'Mai and Sakuta’s banter crackles',
        'Adolescence Syndrome works as an empathetic metaphor',
        'CloverWorks balances cool violet mood with visual wit',
        'Fox Capture Plan’s score is sleek and buoyant',
      ],
      weaknesses: [
        'Some arcs compress complex light novels into a few episodes',
        'Supporting heroines can feel like brief case studies',
        'The timeline of the film sequence rewards attentive viewers',
      ],
    },
    trivia: [
      {
        id: 'mai-contrast',
        category: 'Character design',
        title: 'Designed to be impossible to miss',
        body: 'Mai was conceived as an unmissable national celebrity — a child actress whose face is everywhere. Making someone that famous suddenly invisible to the world gives Bunny Girl Senpai its sharpest visual and emotional contrast.',
      },
      {
        id: 'mai-title',
        category: 'Hidden detail',
        title: 'Why the title never says “volume 1”',
        body: 'Hajime Kamoshida chose the unnumbered title format “Rascal Does Not Dream of…” because each volume centers on a different heroine. Mai anchors the first arc, but the series’ empathy keeps widening.',
      },
      {
        id: 'mai-fujisawa',
        category: 'Production',
        title: 'A real city, a real coastline',
        body: 'The story is set in Fujisawa, Kanagawa Prefecture. Its real streets, coastline and commuter trains give the cast’s strange adolescence a grounded, sun-bleached backdrop.',
      },
      {
        id: 'mai-voice',
        category: 'Voice craft',
        title: 'Deadpan with a heartbeat',
        body: 'Asami Seto (Japanese) and Erica Mendez (English) voice Mai, opposite Kaito Ishikawa and Stephen Fu as Sakuta. The chemistry lives in the pauses — a long-suffering sigh is usually the setup for the softest line in the scene.',
      },
      {
        id: 'mai-complete',
        category: 'Production',
        title: 'A complete story on screen and page',
        body: 'CloverWorks adapted the light novels across two TV seasons (2018 and 2025’s Santa Claus) and four films, ending with Dear Friend in October 2026 — the same month the 17-volume novel series concluded.',
      },
    ],
    idle: { breath: 0.85, sway: 0.9, hair: 0.95, tilt: 0.75, speed: 0.88, phase: 2.9, note: 'moonlit, unhurried poise' },
    sources: [
      mal(37450),
      anilist(101291),
      imdb('tt8993398'),
      wiki('Rascal_Does_Not_Dream'),
    ],
    palette: { accent: '#b18cff', accent2: '#ff9dce', accent3: '#e9deff', deep: '#0d0a22', mid: '#2a1756' },
    symbols: ['☾\uFE0E', '✧', '✦', '♡\uFE0E'],
    image: '/assets/characters/mai.webp',
  },
  {
    id: 'zero-two',
    order: 5,
    name: 'Zero Two',
    firstName: 'Zero',
    lastName: 'Two',
    nickname: 'Code:002 · Nine Iota · Partner Killer',
    jpName: 'ゼロツー',
    anime: 'DARLING in the FRANXX',
    animeFull: 'DARLING in the FRANXX',
    year: 2018,
    kanji: '零',
    kanjiMeaning: 'Zero',
    tagline: 'Wild, reckless, and utterly unforgettable.',
    intro:
      'A horned prodigy with a dangerous reputation and a childlike wish to belong. Zero Two loves like a storm — total, fearless and impossible to look away from.',
    synopsis:
      'A horned elite pilot known as the “Partner Killer,” Zero Two finds in Hiro the one person who can ride beside her. Together they push beyond the skies of Plantation 13, chasing a fragile dream of freedom, humanity, and a place to call home.',
    personality:
      'Playful, provocative, and fearless, with a childlike longing for belonging underneath. Once Zero Two chooses someone, she loves with her whole untamed heart.',
    role: 'Elite FRANXX pilot · Code:002',
    traits: ['Wild', 'Magnetic', 'Rebellious', 'Fiercely loving'],
    abilities: [
      {
        name: 'Elite piloting',
        description:
          'A prodigy whose sync rate and combat instinct make her one of the most dangerous pilots in Plantation 13.',
      },
      {
        name: 'Klaxosaur physiology',
        description:
          'Horned and partly Klaxosaur, she possesses superhuman reflexes, resilience and a magnetic presence that rewrites every room she enters.',
      },
      {
        name: 'Instinctive combat',
        description:
          'Fights by feel, reading a battlefield with feral intuition rather than formal doctrine.',
      },
      {
        name: 'Relentless honesty',
        description:
          'Says exactly what she wants — whether it is a kiss, a promise or a fight.',
      },
    ],
    voice: { jp: 'Haruka Tomatsu', en: 'Tia Ballard' },
    essence: 'I finally found you, my darling.',
    attributes: [
      { label: 'Spirit', value: 99 },
      { label: 'Boldness', value: 97 },
      { label: 'Charisma', value: 94 },
      { label: 'Instinct', value: 92 },
    ],
    facts: [
      { label: 'Role', value: 'Elite pilot, Code:002' },
      { label: 'World', value: 'Plantation 13' },
      { label: 'Motif', value: 'Sakura & crimson horns' },
      { label: 'Element', value: 'Klaxosaur blood' },
    ],
    animeProfile: {
      format: 'Original TV anime + manga adaptation',
      source: 'Original anime created by A-1 Pictures × Trigger · manga by Kentaro Yabuki',
      studio: 'A-1 Pictures × Trigger · animated by Trigger and CloverWorks',
      director: 'Atsushi Nishigori',
      music: 'Asami Tachibana',
      seasons: '1 season; anime-original, no sequel announced',
      episodes: '24 TV episodes',
      run: 'Jan – Jul 2018',
      status: 'Complete; no sequel has been announced as of December 2026.',
      genres: ['Action', 'Drama', 'Mecha', 'Romance', 'Sci-Fi'],
      synopsis:
        'In a post-apocalyptic future, young pilots pair up in giant mecha called FRANXX to defend humanity. Hiro, a pilot without a partner, is drawn to Zero Two, a horned prodigy whose dangerous reputation hides a longing for freedom.',
      reception:
        'Reception is mixed-to-positive: MAL 7.21, AniList 70 and IMDb 7.4 (Dec 2026). The first half is praised for character chemistry and direction, while the second half’s pacing and worldbuilding drew criticism; the series remains a cosplay and fan-art staple.',
    },
    ratings: {
      platforms: [
        {
          source: 'MyAnimeList',
          short: 'MAL',
          score: 7.21,
          scale: 10,
          detail: '#3761 ranked · 1,858,922 members',
          note: ACCESSED,
          url: 'https://myanimelist.net/anime/35849',
        },
        {
          source: 'AniList',
          short: 'AL',
          score: 70,
          scale: 100,
          detail: 'Series average · 24 episodes',
          note: ACCESSED,
          url: 'https://anilist.co/anime/99423',
        },
        {
          source: 'IMDb',
          short: 'IMDb',
          score: 7.4,
          scale: 10,
          detail: 'Series score · 2018',
          note: ACCESSED,
          url: 'https://www.imdb.com/title/tt7865090/',
        },
      ],
      editorial: { story: 7.0, animation: 8.7, characters: 8.6, music: 8.8 },
      verdict:
        'A gorgeous, unruly mecha romance powered by one of anime’s most magnetic heroines. Zero Two and Hiro’s bond is genuinely charged; the back half trades coherence for scale.',
      strengths: [
        'Zero Two’s design and swagger are instant iconography',
        'Trigger and CloverWorks deliver fluid, expressive action',
        '“Kiss of Death” and the score elevate the mood',
        'Hiro and Zero Two’s romance has real gravity',
      ],
      weaknesses: [
        'Second-half pacing and plot swerves divide viewers',
        'Worldbuilding and VIRM lore remain underdeveloped',
        'The ensemble pilots get uneven development',
      ],
    },
    trivia: [
      {
        id: 'zero-design',
        category: 'Character design',
        title: 'She was almost a quiet brunette',
        body: 'Early concepts imagined Zero Two as a small, quiet, dark-haired transfer student. The team redesigned her with pink hair, taller proportions and eye shadow so she could carry the series as its unmistakable icon.',
      },
      {
        id: 'zero-codenames',
        category: 'Hidden detail',
        title: 'Code:002, Nine Iota, Partner Killer',
        body: 'Her official designation is Code:002, but Zero Two also carries the old codename “Nine Iota” and the battlefield reputation “Partner Killer” — a label earned because none of her previous co-pilots survived more than three rides.',
      },
      {
        id: 'zero-favorite',
        category: 'Production',
        title: 'The director’s favorite',
        body: 'Director Atsushi Nishigori has said Zero Two is his favorite character in DARLING in the FRANXX, praising her charisma rather than her romantic appeal. Character designer Masayoshi Tanaka and mechanical designer Shigeto Koyama helped make her the show’s visual flagship.',
      },
      {
        id: 'zero-music',
        category: 'Production',
        title: 'An opening built on contrast',
        body: 'Mika Nakashima and Hyde’s “Kiss of Death” scores the opening — a snarling rock duet that matches the show’s mix of teenage romance and Klaxosaur carnage. Asami Tachibana composed the score, with Hiroyuki Imaishi serving as action animation director.',
      },
      {
        id: 'zero-spoiler',
        category: 'Spoiler',
        title: 'A promise beneath the cherry tree',
        body: 'In the finale, Hiro and Zero Two sacrifice their bodies to destroy VIRM’s homeworld, their souls beginning a centuries-long journey back to Earth. The series ends with a boy and girl resembling them meeting beneath a cherry tree — strongly implied to be their reincarnation.',
        spoiler: true,
      },
    ],
    idle: { breath: 1.15, sway: 1.4, hair: 1.5, tilt: 1.15, speed: 1.08, phase: 3.7, note: 'wind-tossed, feral grace' },
    sources: [
      mal(35849),
      anilist(99423),
      imdb('tt7865090'),
      wiki('Darling_in_the_Franxx'),
      wiki('Zero_Two'),
    ],
    palette: { accent: '#ff4f7b', accent2: '#ff9bb8', accent3: '#7ee8ff', deep: '#170716', mid: '#48112f' },
    symbols: ['♥\uFE0E', '✦', '✧', '◇'],
    image: '/assets/characters/zero-two.webp',
  },
  {
    id: 'asuna',
    order: 6,
    name: 'Asuna Yuuki',
    firstName: 'Asuna',
    lastName: 'Yuuki',
    nickname: '“Flash” (Aincrad epithet)',
    jpName: '結城 明日奈',
    anime: 'Sword Art Online',
    animeFull: 'Sword Art Online',
    year: 2012,
    kanji: '剣',
    kanjiMeaning: 'Blade',
    tagline: 'The Flash — grace under every blade.',
    intro:
      'A vice-commander who leads from the front and a partner who refuses to leave anyone behind. Asuna turns a death game into a promise — and keeps it, blade first.',
    synopsis:
      'Trapped inside the death game of Aincrad, Asuna rises as vice commander of the Knights of the Blood Oath and one of its finest swordswomen. From Aincrad’s floating castle to the realm of the gods, her grace in battle is matched only by her devotion to the people she loves.',
    personality:
      'Disciplined, compassionate, and quietly stubborn. Asuna meets danger with poise and leads with empathy — a warrior whose greatest strength is her refusal to abandon hope.',
    role: 'Vice-commander, Knights of the Blood Oath',
    traits: ['Graceful', 'Strategic', 'Loyal', 'Courageous'],
    abilities: [
      {
        name: 'Rapier mastery',
        description:
          'The “Flash”: lightning-fast thrusts delivered with a fencer’s precision, known across Aincrad for their speed.',
      },
      {
        name: 'Tactical leadership',
        description:
          'As vice-commander of the Knights of the Blood Oath, she keeps a raid’s cool when panic would be easier.',
      },
      {
        name: 'Cooking & caretaking',
        description:
          'Her in-game cooking skill is high enough to be legendary; she takes care of her people in every small way she can.',
      },
      {
        name: 'Unbreakable resolve',
        description:
          'Endures impossible captivity and fights to return to the life she and Kirito promised each other.',
      },
    ],
    voice: { jp: 'Haruka Tomatsu', en: 'Cherami Leigh' },
    essence: 'I will carve a path forward — for the life we promised each other.',
    attributes: [
      { label: 'Grace', value: 97 },
      { label: 'Discipline', value: 96 },
      { label: 'Heart', value: 96 },
      { label: 'Courage', value: 95 },
    ],
    facts: [
      { label: 'Role', value: 'Vice commander, Knights of the Blood' },
      { label: 'World', value: 'Aincrad & the Underworld' },
      { label: 'Motif', value: 'Crystal wings & starlight' },
      { label: 'Element', value: 'Rapier & light' },
    ],
    animeProfile: {
      format: 'Light novel → TV anime (3 seasons) + films',
      source: 'Light novel by Reki Kawahara, illustrated by abec · Dengeki Bunko · 29 volumes as of Apr 2026',
      studio: 'A-1 Pictures',
      director: 'Tomohiko Itō (S1–2) · Manabu Ono (Alicization)',
      music: 'Yuki Kajiura',
      seasons: '3 TV seasons + 3 released films; original film Integral Domain slated for 2028',
      episodes: '96 TV episodes (25 + 24 + 47)',
      run: 'Jul 2012 – Sep 2020 (TV) · films 2017, 2021, 2022',
      status: 'Original theatrical film Integral Domain is scheduled for 2028.',
      genres: ['Action', 'Adventure', 'Fantasy', 'Romance', 'Sci-Fi', 'Game'],
      synopsis:
        'Players of the VRMMORPG Sword Art Online are trapped inside the game by its creator, where death in-game means death in real life. Asuna Yuuki becomes vice-commander of the Knights of the Blood Oath and fights for a future beyond Aincrad’s floating castle.',
      reception:
        'A blockbuster with a long tail: MAL 7.23, AniList 70 and IMDb 7.5 (Dec 2026). The franchise has expanded into multiple seasons, films and a 29-volume light novel run as of April 2026. Critics praise the Aincrad premise, worldbuilding and Kirito–Asuna bond while later arcs draw more mixed reactions.',
    },
    ratings: {
      platforms: [
        {
          source: 'MyAnimeList',
          short: 'MAL',
          score: 7.23,
          scale: 10,
          detail: '#3672 ranked · 3,355,873 members',
          note: ACCESSED,
          url: 'https://myanimelist.net/anime/11757',
        },
        {
          source: 'AniList',
          short: 'AL',
          score: 70,
          scale: 100,
          detail: 'SAO S1 average · SAO II scored 66 · Alicization scored 75',
          note: ACCESSED,
          url: 'https://anilist.co/anime/11757',
        },
        {
          source: 'IMDb',
          short: 'IMDb',
          score: 7.5,
          scale: 10,
          detail: 'Series score · 2012–2020',
          note: ACCESSED,
          url: 'https://www.imdb.com/title/tt2250192/',
        },
      ],
      editorial: { story: 8.0, animation: 8.8, characters: 8.9, music: 9.0 },
      verdict:
        'The Aincrad arc remains a high-water mark for virtual-world adventure, and Asuna is its beating heart: competent, compassionate and far more than a prize. Later arcs vary, but her resolve keeps the saga grounded.',
      strengths: [
        'Asuna’s command presence and tenderness',
        'Yuki Kajiura’s score is iconic',
        'Aincrad’s death-game premise still grips',
        'Kirito and Asuna’s partnership is a genre touchstone',
      ],
      weaknesses: [
        'Later arcs vary sharply in pacing and focus',
        'Female characters sometimes receive uneven treatment',
        'Exposition-heavy stretches slow momentum',
      ],
    },
    trivia: [
      {
        id: 'asuna-flash',
        category: 'Character design',
        title: 'Why they call her “Flash”',
        body: 'Asuna’s player name is simply Asuna; her real name is Asuna Yuuki. In Aincrad she earns the epithet “Flash” for the blinding speed of her rapier strikes and rises to vice-commander of the Knights of the Blood Oath.',
      },
      {
        id: 'asuna-webserial',
        category: 'Production',
        title: 'From web novel to Dengeki Bunko',
        body: 'Reki Kawahara serialized Sword Art Online as a web novel from 2002 to 2008 before Dengeki Bunko began publishing it in April 2009 with illustrations by abec. By April 2026 the light novel series had reached 29 volumes.',
      },
      {
        id: 'asuna-legacy',
        category: 'Hidden detail',
        title: 'A genre’s ground zero?',
        body: 'Sword Art Online helped popularize the isekai genre and the term outside Japan, and its success boosted web novels as a route into Japanese publishing. Kawahara himself has pushed back on calling it the genre’s “modern pioneer.”',
      },
      {
        id: 'asuna-voice',
        category: 'Voice craft',
        title: 'Two iconic voices',
        body: 'Haruka Tomatsu (Japanese) and Cherami Leigh (English) voice Asuna, opposite Yoshitsugu Matsuoka and Bryce Papenbrook as Kirito. Tomatsu also performs “Resolution,” an opening theme for Alicization’s second half.',
      },
      {
        id: 'asuna-films',
        category: 'Production',
        title: 'The story keeps expanding',
        body: 'A-1 Pictures’ adaptation spans three TV seasons and 96 episodes, plus films such as Ordinal Scale, Aria of a Starless Night and Scherzo of Deep Night. An original film, Integral Domain, is scheduled for 2028.',
      },
    ],
    idle: { breath: 0.9, sway: 0.7, hair: 0.9, tilt: 0.7, speed: 0.85, phase: 4.6, note: 'poised, blade-straight calm' },
    sources: [
      mal(11757),
      anilist(11757),
      imdb('tt2250192'),
      wiki('Sword_Art_Online'),
    ],
    palette: { accent: '#ff7188', accent2: '#8fd6ff', accent3: '#fff0e4', deep: '#0b1226', mid: '#202f59' },
    symbols: ['◇', '✦', '✧', '❖'],
    image: '/assets/characters/asuna.webp',
  },
  {
    id: 'mitsuri',
    order: 7,
    name: 'Mitsuri Kanroji',
    firstName: 'Mitsuri',
    lastName: 'Kanroji',
    nickname: 'Love Hashira (title)',
    jpName: '甘露寺 蜜璃',
    anime: 'Demon Slayer',
    animeFull: 'Demon Slayer: Kimetsu no Yaiba',
    year: 2019,
    kanji: '恋',
    kanjiMeaning: 'Love',
    tagline: 'A heart full of love. A blade full of fire.',
    intro:
      'The Love Hashira who chose her own path and never stopped feeling everything. Mitsuri fights with a ribbon-bright blade and a heart that refuses to harden.',
    synopsis:
      'The cheerful Love Hashira of the Demon Slayer Corps, Mitsuri wields a whip-soft blade with astonishing speed and flexibility. Beneath her bubbly blush and easy tears beats the bravest heart — a woman who fights so that others may know gentler days.',
    personality:
      'Affectionate, emotional, and disarmingly honest. Mitsuri feels everything deeply — joy, sorrow, and love — and transforms that feeling into dazzling, unbreakable strength.',
    role: 'Love Hashira of the Demon Slayer Corps',
    traits: ['Loving', 'Radiant', 'Sensitive', 'Unyielding'],
    abilities: [
      {
        name: 'Love Breathing',
        description:
          'A self-created sword style that flows like a ribbon, blending whips, coils and blazing slashes.',
      },
      {
        name: 'Exceptional flexibility',
        description:
          'Her dense musculature and extraordinary mobility let her bend a blade through impossible angles.',
      },
      {
        name: 'Whip-like Nichirin blade',
        description:
          'A thin, flexible sword that moves less like a blade and more like an extension of her body.',
      },
      {
        name: 'Emotional courage',
        description:
          'Feels everything — joy, embarrassment, grief, love — and refuses to stop caring anyway.',
      },
    ],
    voice: { jp: 'Kana Hanazawa', en: 'Kira Buckland' },
    essence: 'My heart is my weapon — and it will never stop hoping.',
    attributes: [
      { label: 'Love', value: 99 },
      { label: 'Flexibility', value: 97 },
      { label: 'Empathy', value: 96 },
      { label: 'Strength', value: 94 },
    ],
    facts: [
      { label: 'Role', value: 'Love Hashira' },
      { label: 'World', value: 'Taisho-era Japan' },
      { label: 'Motif', value: 'Sakura & flowing ribbons' },
      { label: 'Element', value: 'Love Breathing' },
    ],
    animeProfile: {
      format: 'Manga → TV anime (4 seasons / 5 arcs) + film trilogy',
      source: 'Manga by Koyoharu Gotouge · Weekly Shōnen Jump, Feb 2016 – May 2020 · 205 chapters, 23 volumes',
      studio: 'ufotable',
      director: 'Haruo Sotozaki',
      music: 'Yuki Kajiura & Go Shiina',
      seasons: '4 TV seasons covering 5 arcs + Infinity Castle film trilogy',
      episodes: '63 TV episodes (26 + 7 + 11 + 11 + 8)',
      run: 'Apr 2019 – 2024 (TV) · Mugen Train film Oct 2020 · Infinity Castle Part 1 Jul 18, 2025',
      status: 'Infinity Castle Parts 2 and 3 are confirmed; no release dates announced as of December 2026.',
      genres: ['Action', 'Adventure', 'Dark Fantasy', 'Supernatural', 'Historical'],
      synopsis:
        'After demons massacre his family, kind-hearted Tanjiro Kamado joins the Demon Slayer Corps to find a cure for his transformed sister Nezuko. Along the way he fights alongside the Hashira, the Corps’ elite pillars — among them the joyfully fierce Love Hashira, Mitsuri Kanroji.',
      reception:
        'A global phenomenon: MAL 8.39, AniList 82 and IMDb 8.5 (Dec 2026), with more than 220 million manga copies in circulation by July 2025. The Mugen Train film was a record-breaking box-office hit, and the Infinity Castle trilogy began in July 2025.',
    },
    ratings: {
      platforms: [
        {
          source: 'MyAnimeList',
          short: 'MAL',
          score: 8.39,
          scale: 10,
          detail: '#249 ranked · 3,544,982 members',
          note: ACCESSED,
          url: 'https://myanimelist.net/anime/38000',
        },
        {
          source: 'AniList',
          short: 'AL',
          score: 82,
          scale: 100,
          detail: 'S1 average · Mugen Train 84 · Entertainment District 86',
          note: ACCESSED,
          url: 'https://anilist.co/anime/101922',
        },
        {
          source: 'IMDb',
          short: 'IMDb',
          score: 8.5,
          scale: 10,
          detail: 'Series score · 2019–2024',
          note: ACCESSED,
          url: 'https://www.imdb.com/title/tt9335498/',
        },
      ],
      editorial: { story: 8.6, animation: 9.8, characters: 8.9, music: 9.2 },
      verdict:
        'ufotable’s most incandescent showcase: a shonen epic where grief and tenderness are drawn in flame and light. Mitsuri’s Love Hashira is a burst of color and warmth in a story that earns its emotional highs.',
      strengths: [
        'Mitsuri’s sincerity and ribbon-like battle choreography',
        'ufotable’s animation is consistently breathtaking',
        'Kajiura and Shiina’s score is thunderous and tender',
        'Strong emotional throughlines across arcs',
      ],
      weaknesses: [
        'Pacing can sag between major set pieces',
        'Supporting Corps members are unevenly developed',
        'Some arcs lean on repeated flashback structure',
      ],
    },
    trivia: [
      {
        id: 'mitsuri-origin',
        category: 'Character design',
        title: 'A Hashira who joined for herself',
        body: 'Unlike most Demon Slayers, Mitsuri did not take up the blade after a demon killed her family. She joined the Corps to become the person she wanted to be — a rare origin that makes her joy feel like a deliberate choice.',
      },
      {
        id: 'mitsuri-body',
        category: 'Hidden detail',
        title: 'Built like spring steel',
        body: 'Mitsuri’s extraordinary flexibility and physical strength come from a body with dense musculature; her whip-like Nichirin sword bends in ways an ordinary blade could not, letting her fight in flowing, ribbon-like arcs.',
      },
      {
        id: 'mitsuri-battles',
        category: 'Fan moment',
        title: 'Love in the Swordsmith Village',
        body: 'Mitsuri proves pivotal in the defeat of Upper Rank Hantengu during the Swordsmith Village arc, then battles Nakime alongside Obanai Iguro. In the manga’s final arc, she faces Muzan himself among the Hashira.',
      },
      {
        id: 'mitsuri-voice',
        category: 'Voice craft',
        title: 'Kana Hanazawa’s bright steel',
        body: 'Kana Hanazawa voices Mitsuri in Japanese and Kira Buckland in English. It takes range to play someone who cries easily, laughs easily and then steps into a battle against Upper Ranks without flinching.',
      },
      {
        id: 'mitsuri-spoiler',
        category: 'Spoiler',
        title: 'A love that finds its way back',
        body: 'During the final battle against Muzan, Mitsuri is mortally wounded and finally declares her love for Obanai, dying beside him. In the present day, the pair are reincarnated as a married couple who run a restaurant together.',
        spoiler: true,
      },
    ],
    idle: { breath: 1.1, sway: 1.2, hair: 1.3, tilt: 1.0, speed: 1.0, phase: 5.3, note: 'ribbon-soft, spring-bright motion' },
    sources: [
      mal(38000),
      anilist(101922),
      imdb('tt9335498'),
      wiki('List_of_Demon_Slayer:_Kimetsu_no_Yaiba_characters'),
    ],
    palette: { accent: '#ff8ab8', accent2: '#b8e36b', accent3: '#ffe2ef', deep: '#180a17', mid: '#3e1634' },
    symbols: ['✿\uFE0E', '❀\uFE0E', '✦', '♡\uFE0E'],
    image: '/assets/characters/mitsuri.webp',
  },
  {
    id: 'rias',
    order: 8,
    name: 'Rias Gremory',
    firstName: 'Rias',
    lastName: 'Gremory',
    nickname: 'Crimson-Haired Ruin Princess (epithet)',
    jpName: 'リアス・グレモリー',
    anime: 'High School DxD',
    animeFull: 'High School DxD',
    year: 2012,
    kanji: '緋',
    kanjiMeaning: 'Scarlet',
    tagline: 'Royal blood. Unbreakable bonds.',
    intro:
      'An heiress with the poise of a queen and the loyalty of a true King. Rias builds a family out of her peerage — and burns through any barrier for the people who choose her back.',
    synopsis:
      'Heir to the noble Gremory clan and president of the Occult Research Club, Rias is a high-class devil with a commanding presence and a generous heart. When she reincarnates Issei as her servant, she gains not just a piece on her chessboard, but a family worth fighting for.',
    personality:
      'Regal yet approachable, Rias leads with warmth and unwavering conviction. She carries her noble duty gracefully — and will burn through any barrier for those she holds dear.',
    role: 'High-class devil · King of her peerage · club president',
    traits: ['Regal', 'Magnetic', 'Compassionate', 'Formidable'],
    abilities: [
      {
        name: 'Power of Destruction',
        description:
          'A rare annihilating magic inherited from her mother’s Bael bloodline, capable of erasing targets from existence.',
      },
      {
        name: 'Rating Game strategist',
        description:
          'As a King, she turns her peerage’s varied talents into a coherent and unpredictable battle plan.',
      },
      {
        name: 'High-class devil authority',
        description:
          'Commands her peerage, forges contracts and carries her noble name with practiced grace.',
      },
      {
        name: 'Unwavering leadership',
        description:
          'Leads the Occult Research Club with warmth, protecting her pieces as fiercely as any king should.',
      },
    ],
    voice: { jp: 'Yoko Hikasa', en: 'Jamie Marchi' },
    essence: 'A king protects her pieces — and I will protect every one of mine.',
    attributes: [
      { label: 'Charisma', value: 98 },
      { label: 'Poise', value: 97 },
      { label: 'Power', value: 96 },
      { label: 'Loyalty', value: 95 },
    ],
    facts: [
      { label: 'Role', value: 'High-class devil & club president' },
      { label: 'World', value: 'Kuoh Academy' },
      { label: 'Motif', value: 'Crimson sigils & noble wings' },
      { label: 'Element', value: 'Power of Destruction' },
    ],
    animeProfile: {
      format: 'Light novel → TV anime (4 seasons) + OVAs',
      source: 'Light novel by Ichiei Ishibumi, illustrated by Miyama-Zero · Fujimi Fantasia Bunko · 25 volumes, Sep 2008 – Mar 2018',
      studio: 'TNK (S1–BorN) · Passione (Hero)',
      director: 'Tetsuya Yanagisawa (S1–BorN)',
      music: 'Ryōsuke Nakanishi',
      seasons: '4 TV seasons (2012, 2013, 2015, 2018)',
      episodes: '49 TV episodes (12 + 12 + 12 + 13) + OVAs and specials',
      run: 'Jan 2012 – Jul 2018',
      status: 'No fifth season has been announced as of December 2026.',
      genres: ['Action', 'Comedy', 'Ecchi', 'Fantasy', 'Romance'],
      synopsis:
        'A perverted high school student’s first date ends in murder — until he is reincarnated as a devil by Rias Gremory, the crimson-haired president of Kuoh Academy’s Occult Research Club. Between contract work, rival devils and Rating Games, he finds a new family in her peerage.',
      reception:
        'A durable cult hit: MAL 7.31, AniList 69 and IMDb 7.5 (Dec 2026). Four TV seasons aired between 2012 and 2018, adapting part of a 25-volume light novel run (2008–2018); no fifth season has been announced as of December 2026.',
    },
    ratings: {
      platforms: [
        {
          source: 'MyAnimeList',
          short: 'MAL',
          score: 7.31,
          scale: 10,
          detail: '#3147 ranked · 1,565,131 members',
          note: ACCESSED,
          url: 'https://myanimelist.net/anime/11617',
        },
        {
          source: 'AniList',
          short: 'AL',
          score: 69,
          scale: 100,
          detail: 'Season 1 average · NEW 71 · BorN 71',
          note: ACCESSED,
          url: 'https://anilist.co/anime/11617',
        },
        {
          source: 'IMDb',
          short: 'IMDb',
          score: 7.5,
          scale: 10,
          detail: 'Series score · 2012–2018',
          note: ACCESSED,
          url: 'https://www.imdb.com/title/tt2230051/',
        },
      ],
      editorial: { story: 7.4, animation: 7.8, characters: 8.3, music: 8.0 },
      verdict:
        'A brash, self-aware fantasy comedy that knows exactly what it is. Rias brings warmth and regal calm to a rowdy ensemble, and the Rating Game politics are more fun than they have any right to be.',
      strengths: [
        'Rias is a poised, proactive lead',
        'The Rating Game gives the harem real stakes',
        'Yoko Hikasa’s performance balances swagger and warmth',
        'Nakanishi’s score and lively studio action',
      ],
      weaknesses: [
        'Fanservice is constant and often pushes boundaries',
        'Tonal shifts between comedy and battle can whiplash',
        'Later seasons depart from the light novels unevenly',
      ],
    },
    trivia: [
      {
        id: 'rias-king',
        category: 'Character design',
        title: 'The king of her own pieces',
        body: 'Rias is the King of her devil peerage and leads Kuoh Academy’s Occult Research Club, the club that fronts her team. She revives Issei after Raynare kills him, turning a careless first date into a new family — and a new responsibility.',
      },
      {
        id: 'rias-bael',
        category: 'Hidden detail',
        title: 'Crimson hair, Bael inheritance',
        body: 'Known as the “Crimson-Haired Ruin Princess,” Rias is heiress to the Gremory family and inherited the Power of Destruction from her mother’s Bael lineage. Her older brother, Sirzechs, is one of the Four Great Satans.',
      },
      {
        id: 'rias-production',
        category: 'Production',
        title: 'Two studios, one infernal comedy',
        body: 'Ichiei Ishibumi and illustrator Miyama-Zero’s light novels ran for 25 volumes from 2008 to 2018. TNK animated the first three TV seasons before Passione took over for Hero in 2018; no fifth season has been announced as of December 2026.',
      },
      {
        id: 'rias-voice',
        category: 'Voice craft',
        title: 'A voice built for command',
        body: 'Yoko Hikasa voices Rias in Japanese and Jamie Marchi in English. Both play her as a leader first — warm, amused and entirely certain that her peerage will follow her anywhere.',
      },
      {
        id: 'rias-spoiler',
        category: 'Spoiler',
        title: 'The Rating Game she chose to lose',
        body: 'Betrothed against her will to Riser Phoenix, Rias is forced into a Rating Game — and forfeits it to save Issei’s life. Issei then defeats Riser himself, and Rias later masters her devastating “Extinguished Star.”',
        spoiler: true,
      },
    ],
    idle: { breath: 0.95, sway: 0.9, hair: 1.0, tilt: 0.8, speed: 0.8, phase: 6.0, note: 'regal, ember-warm stillness' },
    sources: [
      mal(11617),
      anilist(11617),
      imdb('tt2230051'),
      wiki('High_School_DxD'),
    ],
    palette: { accent: '#ff3b6b', accent2: '#a67cff', accent3: '#63f0c4', deep: '#120617', mid: '#3f0f39' },
    symbols: ['◆', '✦', '♢', '✧'],
    image: '/assets/characters/rias.webp',
  },
];

export const HERO_ORDER = ['yor', 'marin', 'rem', 'mai', 'zero-two', 'asuna', 'mitsuri', 'rias'];

export const EDITORIAL_LENSES: { key: keyof EditorialRatings; label: string }[] = [
  { key: 'story', label: 'Story' },
  { key: 'animation', label: 'Animation' },
  { key: 'characters', label: 'Character development' },
  { key: 'music', label: 'Music' },
];

export function editorialAverage(e: EditorialRatings): number {
  return (e.story + e.animation + e.characters + e.music) / 4;
}

export function hexToRgb(hex: string): string {
  const value = hex.replace('#', '');
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value;
  const num = parseInt(full, 16);
  return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
}

export function getCharacter(id: string | null | undefined): Character | undefined {
  return characters.find((c) => c.id === id);
}
