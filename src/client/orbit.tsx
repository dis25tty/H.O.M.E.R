import React from "react";
import { ArrowUpRight, Aperture, ScanLine } from "lucide-react";

const photos = {
  aurora: {
    src: "/photos/orbit/aurora.jpg",
    alt: "Green aurora above snow-covered mountains in Norway",
    source: "https://unsplash.com/photos/hKEkRTw8E80",
    credit: "Lukas Seitz / Unsplash",
  },
  city: {
    src: "/photos/orbit/hongkong.jpg",
    alt: "Hong Kong skyscrapers illuminated at night",
    source: "https://unsplash.com/photos/0qT2Dxqbn_c",
    credit: "Henry Lai / Unsplash",
  },
  skyline: {
    src: "/photos/orbit/shanghai.jpg",
    alt: "Shanghai skyline with colorful lights reflected in the water",
    source: "https://unsplash.com/photos/OPCq0GQaFFQ",
    credit: "Mahosadha Ong / Unsplash",
  },
  library: {
    src: "/photos/orbit/library.jpg",
    alt: "A grand library with multiple levels of bookshelves",
    source: "https://unsplash.com/photos/Ow0iu69oyxU",
    credit: "Unsplash",
  },
  code: {
    src: "/photos/orbit/code.jpg",
    alt: "A laptop displaying programming code in blue light",
    source:
      "https://www.pexels.com/photo/programming-code-on-laptop-screen-6424590/",
    credit: "Pexels",
  },
  circuit: {
    src: "/photos/orbit/circuit.jpg",
    alt: "Close-up photograph of chips and traces on a computer circuit board",
    source: "https://unsplash.com/photos/FO7JIlwjOtU",
    credit: "Alexandre Debiève / Unsplash",
  },
  stars: {
    src: "/photos/orbit/stars.jpg",
    alt: "A star-filled night sky over mountains reflected in a lake",
    source:
      "https://www.pexels.com/photo/body-of-water-near-mountains-under-starry-night-114251/",
    credit: "Pexels",
  },
  forest: {
    src: "/photos/forest.jpg",
    alt: "People walking through a sunlit forest",
    source:
      "https://www.pexels.com/photo/sunlight-through-trees-on-a-misty-path-with-hikers-29256717/",
    credit: "Pexels",
  },
  journal: {
    src: "/photos/journal.jpg",
    alt: "Notebook and pens beside a laptop on a cafe table",
    source:
      "https://www.pexels.com/photo/planner-and-pens-on-table-with-laptop-4559555/",
    credit: "Pexels",
  },
  reading: {
    src: "/photos/reading.jpg",
    alt: "Reading chair beside a plant and arched window",
    source:
      "https://www.pexels.com/photo/armchair-between-potted-plant-and-window-20554739/",
    credit: "Pexels",
  },
  dosa: {
    src: "/photos/dosa.jpg",
    alt: "Golden masala dosa with potato filling and coconut chutney",
    source: "https://www.pexels.com/photo/close-up-of-food-12392915/",
    credit: "Pexels",
  },
  rice: {
    src: "/photos/rice.jpg",
    alt: "Vegetarian curry and rice on a blue ceramic plate",
    source:
      "https://www.pexels.com/photo/curry-and-rice-served-on-blue-plate-9213999/",
    credit: "Pexels",
  },
  market: {
    src: "/photos/market.jpg",
    alt: "Fresh vegetables displayed at a farmers market",
    source:
      "https://www.pexels.com/photo/vibrant-farmers-market-with-fresh-vegetables-28991059/",
    credit: "Pexels",
  },
  chatNotes: {
    src: "/photos/orbit/chatNotes.jpg",
    alt: "An open lined notebook and pen on a wooden desk",
    source:
      "https://www.pexels.com/photo/open-notebook-with-pen-on-wooden-desk-33887246/",
    credit: "Pexels",
  },
  chatBridge: {
    src: "/photos/orbit/chatBridge.jpg",
    alt: "An illuminated contemporary bridge at night",
    source:
      "https://www.pexels.com/photo/contemporary-urban-bridge-at-night-35411458/",
    credit: "Pexels",
  },
  jobsReview: {
    src: "/photos/orbit/jobsReview.jpg",
    alt: "A person reviewing documents at a desk",
    source:
      "https://www.pexels.com/photo/a-person-examining-documents-8297020/",
    credit: "Pexels",
  },
  jobsStory: {
    src: "/photos/orbit/jobsStory.jpg",
    alt: "A person making notes beside a laptop and sticky notes",
    source:
      "https://www.pexels.com/photo/a-person-writing-on-sticky-note-8640080/",
    credit: "Pexels",
  },
  jobsPractice: {
    src: "/photos/orbit/jobsPractice.jpg",
    alt: "A programmer working with a computer and laptop",
    source:
      "https://www.pexels.com/photo/man-writing-a-code-on-a-computer-and-laptop-9553905/",
    credit: "Pexels",
  },
  applicationsHorizon: {
    src: "/photos/orbit/applicationsHorizon.jpg",
    alt: "A modern illuminated building and bridge at night",
    source:
      "https://www.pexels.com/photo/modern-urban-building-at-night-with-bridge-34926701/",
    credit: "Pexels",
  },
  applicationsFoundation: {
    src: "/photos/orbit/applicationsFoundation.jpg",
    alt: "A professional handshake over documents at a work desk",
    source:
      "https://www.pexels.com/photo/people-doing-hand-shake-at-the-work-desk-7109289/",
    credit: "Pexels",
  },
  applicationsInterview: {
    src: "/photos/orbit/applicationsInterview.jpg",
    alt: "Two people discussing an application in an office",
    source:
      "https://www.pexels.com/photo/professional-man-interviewing-an-applicant-5668863/",
    credit: "Pexels",
  },
  moneyBudget: {
    src: "/photos/orbit/moneyBudget.jpg",
    alt: "Coins collected in a glass savings jar",
    source: "https://www.pexels.com/photo/coins-in-a-jar-6863252/",
    credit: "Pexels",
  },
  moneyLedger: {
    src: "/photos/orbit/moneyLedger.jpg",
    alt: "A black calculator beside silver coins",
    source:
      "https://www.pexels.com/photo/black-calculator-beside-silver-round-coins-7111575/",
    credit: "Pexels",
  },
  moneyReflection: {
    src: "/photos/orbit/moneyReflection.jpg",
    alt: "Gentle ocean waves beneath a dusk sky",
    source: "https://www.pexels.com/photo/ocean-waves-during-sunset-10985728/",
    credit: "Pexels",
  },
  learningBooks: {
    src: "/photos/orbit/learningBooks.jpg",
    alt: "A stack of books in a dimly lit library",
    source: "https://www.pexels.com/photo/stack-of-books-8390506/",
    credit: "Pexels",
  },
  learningOffice: {
    src: "/photos/orbit/learningOffice.jpg",
    alt: "Modern office meeting spaces with red window frames",
    source:
      "https://www.pexels.com/photo/modern-offices-with-red-windows-18513001/",
    credit: "Pexels",
  },
  journalWriting: {
    src: "/photos/orbit/journalWriting.jpg",
    alt: "An open notebook and glass of tea on a desk",
    source:
      "https://www.pexels.com/photo/open-notebook-with-glass-of-tea-on-desk-31373535/",
    credit: "Pexels",
  },
  journalMovement: {
    src: "/photos/orbit/journalMovement.jpg",
    alt: "A person practicing yoga outdoors among trees",
    source:
      "https://www.pexels.com/photo/a-person-doing-yoga-in-a-forest-19714770/",
    credit: "Pexels",
  },
  journalTalk: {
    src: "/photos/orbit/journalTalk.jpg",
    alt: "A studio microphone and headphones",
    source:
      "https://www.pexels.com/photo/a-close-up-shot-of-a-microphone-and-headphones-6892700/",
    credit: "Pexels",
  },
  memoryTypewriter: {
    src: "/photos/orbit/memoryTypewriter.jpg",
    alt: "A vintage typewriter on a wooden desk",
    source:
      "https://www.pexels.com/photo/a-typewriter-on-a-wooden-desk-8872588/",
    credit: "Pexels",
  },
  memoryArchive: {
    src: "/photos/orbit/memoryArchive.jpg",
    alt: "Wooden archive drawers with metal handles",
    source:
      "https://www.pexels.com/photo/wooden-cabinet-with-rows-of-drawers-7794448/",
    credit: "Pexels",
  },
  memoryKeyboard: {
    src: "/photos/orbit/memoryKeyboard.jpg",
    alt: "A computer keyboard on a textured surface",
    source:
      "https://www.pexels.com/photo/a-computer-keyboard-on-a-rough-surface-9128858/",
    credit: "Pexels",
  },
  settingsClock: {
    src: "/photos/orbit/settingsClock.jpg",
    alt: "An analog alarm clock beside a laptop on a desk",
    source:
      "https://www.pexels.com/photo/black-twin-bell-alarm-desk-clock-on-table-714701/",
    credit: "Pexels",
  },
  settingsReminders: {
    src: "/photos/orbit/settingsReminders.jpg",
    alt: "A close-up of a smartphone screen with app icons",
    source:
      "https://www.pexels.com/photo/close-up-of-smartphone-with-social-media-icons-32944546/",
    credit: "Pexels",
  },
  settingsServers: {
    src: "/photos/orbit/settingsServers.jpg",
    alt: "Blue light illuminating computer server hardware",
    source: "https://www.pexels.com/photo/light-on-computer-hardware-17489150/",
    credit: "Pexels",
  },
  bowl: {
    src: "/photos/bowl.jpg",
    alt: "Rice with broccoli and peppers in a bowl",
    source:
      "https://www.pexels.com/photo/rice-with-vegetables-in-bowl-beside-chopsticks-7111470/",
    credit: "Pexels",
  },
  soup: {
    src: "/photos/soup.jpg",
    alt: "Vegetable soup with tofu in a ceramic bowl",
    source: "https://www.pexels.com/photo/bowl-with-soup-11834941/",
    credit: "Pexels",
  },
};
type Photo = keyof typeof photos;
type Tile = {
  photo: Photo;
  label: string;
  detail: string;
  route?: string;
  section?: string;
  tab?: string;
  journal?: boolean;
};
const scenes: Record<
  string,
  { photo: Photo; code: string; caption: string; tiles: Tile[] }
> = {
  Chat: {
    photo: "aurora",
    code: "01",
    caption: "A little perspective. Infinite possibilities.",
    tiles: [
      {
        photo: "chatNotes",
        label: "Capture a thought",
        detail: "Your journal",
        route: "Journal",
      },
      {
        photo: "forest",
        label: "Build your daily rhythm",
        detail: "Wellness & movement",
        route: "Wellness",
      },
      {
        photo: "chatBridge",
        label: "Find your next move",
        detail: "Career discovery",
        route: "Jobs",
      },
    ],
  },
  Wellness: {
    photo: "forest",
    code: "02",
    caption: "Find your rhythm in the real world.",
    tiles: [
      {
        photo: "forest",
        label: "75 days of consistency",
        detail: "Your 75 Hard roadmap",
        tab: "75 Hard",
      },
      {
        photo: "forest",
        label: "Make time to move",
        detail: "Your exercise timer",
        tab: "Movement",
      },
      {
        photo: "forest",
        label: "Your daily rhythm",
        detail: "Movement, work and rest",
        tab: "Timetable",
      },
    ],
  },
  Jobs: {
    photo: "city",
    code: "03",
    caption: "There’s a whole world beyond your next step.",
    tiles: [
      {
        photo: "jobsReview",
        label: "Your applications",
        detail: "Prepare & follow through",
        route: "Applications",
      },
      {
        photo: "jobsStory",
        label: "Your story, clearly",
        detail: "Resume & career facts",
        route: "Memory",
      },
      {
        photo: "jobsPractice",
        label: "Build your edge",
        detail: "Focused practice",
        route: "Learning",
      },
    ],
  },
  Applications: {
    photo: "journal",
    code: "04",
    caption: "Make the next chapter yours.",
    tiles: [
      {
        photo: "applicationsHorizon",
        label: "Explore the horizon",
        detail: "Find a role",
        route: "Jobs",
      },
      {
        photo: "applicationsFoundation",
        label: "The foundation",
        detail: "Your confirmed experience",
        route: "Memory",
      },
      {
        photo: "applicationsInterview",
        label: "Get interview ready",
        detail: "Your learning sessions",
        route: "Learning",
      },
    ],
  },
  Money: {
    photo: "skyline",
    code: "05",
    caption: "A clearer view of the bigger picture.",
    tiles: [
      {
        photo: "moneyBudget",
        label: "Make room for what matters",
        detail: "Monthly budgets",
        section: "Monthly budgets",
      },
      {
        photo: "moneyLedger",
        label: "Every detail, together",
        detail: "Your ledger",
        section: "Your ledger",
      },
      {
        photo: "moneyReflection",
        label: "Think it through",
        detail: "Talk with HOMER",
        route: "Chat",
      },
    ],
  },
  Learning: {
    photo: "code",
    code: "06",
    caption: "Curiosity is your next superpower.",
    tiles: [
      {
        photo: "reading",
        label: "Enter focus mode",
        detail: "Your study sessions",
        section: "Your sessions",
      },
      {
        photo: "learningBooks",
        label: "Explore your curriculum",
        detail: "Build your knowledge",
        section: "Editable curriculum",
      },
      {
        photo: "learningOffice",
        label: "Put it into practice",
        detail: "Career opportunities",
        route: "Jobs",
      },
    ],
  },
  Journal: {
    photo: "stars",
    code: "07",
    caption: "Some space for your inner universe.",
    tiles: [
      {
        photo: "journalWriting",
        label: "A moment for yourself",
        detail: "Write a reflection",
        journal: true,
      },
      {
        photo: "journalMovement",
        label: "Come back to yourself",
        detail: "Wellness & movement",
        route: "Wellness",
      },
      {
        photo: "journalTalk",
        label: "Let it out",
        detail: "Talk with HOMER",
        route: "Chat",
      },
    ],
  },
  Memory: {
    photo: "library",
    code: "08",
    caption: "The collection that makes you, you.",
    tiles: [
      {
        photo: "memoryTypewriter",
        label: "Your career story",
        detail: "Master resume",
        section: "Your master resume",
      },
      {
        photo: "memoryArchive",
        label: "Keep what matters",
        detail: "Remembered information",
        section: "Remembered information",
      },
      {
        photo: "memoryKeyboard",
        label: "Make it personal",
        detail: "Your preferences",
        route: "Settings",
      },
    ],
  },
  Settings: {
    photo: "circuit",
    code: "09",
    caption: "Your world. Your controls.",
    tiles: [
      {
        photo: "settingsClock",
        label: "Set your rhythm",
        detail: "Profile & preferences",
        section: "Your profile & rhythm",
      },
      {
        photo: "settingsReminders",
        label: "Stay in the loop",
        detail: "Your reminders",
        section: "Reminders",
      },
      {
        photo: "settingsServers",
        label: "Behind the scenes",
        detail: "Background work",
        section: "Background work",
      },
    ],
  },
};
export function OrbitBackdrop({ page }: { page: string }) {
  const scene = scenes[page];
  if (!scene) return null;
  const photo = photos[scene.photo];
  return (
    <figure className="orbit-backdrop">
      <img
        src={photo.src}
        alt={photo.alt}
        width={1600}
        height={1067}
        fetchPriority="high"
      />
      <span className="orbit-coordinate">
        <ScanLine size={14} /> HOMER / {scene.code}
      </span>
      <figcaption>
        <span>{scene.caption}</span>
        <a href={photo.source} target="_blank" rel="noreferrer">
          <Aperture size={12} />
          {photo.credit}
        </a>
      </figcaption>
    </figure>
  );
}
export function OrbitDeck({
  page,
  onNavigate,
  onJournal,
}: {
  page: string;
  onNavigate: (page: string) => void;
  onJournal: () => void;
}) {
  const scene = scenes[page];
  if (!scene) return null;
  const activate = (tile: Tile) => {
    if (tile.route) onNavigate(tile.route);
    else if (tile.journal) onJournal();
    else if (tile.tab) {
      Array.from(
        document.querySelectorAll<HTMLButtonElement>(".journey-tabs button"),
      )
        .find((button) => button.textContent?.trim() === tile.tab)
        ?.click();
      document
        .querySelector(".journey-toolbar")
        ?.scrollIntoView({ block: "start" });
    } else if (tile.section) {
      const heading = Array.from(
        document.querySelectorAll<HTMLElement>("main h2"),
      ).find((element) => element.textContent?.startsWith(tile.section!));
      if (heading) {
        heading.scrollIntoView({
          block: "start",
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "instant"
            : "smooth",
        });
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    }
  };
  return (
    <nav className="orbit-deck" aria-label={`${page} visual shortcuts`}>
      {scene.tiles.map((tile, index) => (
        <button key={tile.label} onClick={() => activate(tile)}>
          <img
            src={photos[tile.photo].src}
            alt=""
            width={600}
            height={350}
            loading="lazy"
          />
          <span className="orbit-tile-index">
            0{index + 1} / {tile.detail}
          </span>
          <span className="orbit-tile-title">
            {tile.label}
            <ArrowUpRight size={19} />
          </span>
        </button>
      ))}
    </nav>
  );
}
export function OrbitCredits() {
  return (
    <details className="orbit-credits">
      <summary>
        <Aperture size={13} /> Photography credits
      </summary>
      <p>
        Real photographs from Unsplash and Pexels, used as illustrative scenery.
      </p>
      <div>
        {Object.entries(photos).map(([name, photo]) => (
          <a key={name} href={photo.source} target="_blank" rel="noreferrer">
            {name} · {photo.credit}
            <ArrowUpRight size={12} />
          </a>
        ))}
      </div>
    </details>
  );
}
