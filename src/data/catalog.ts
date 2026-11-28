export interface BookItem {
  /** Unique slug identifier used in URLs and API routes */
  id: string;
  /** Book title */
  title: string;
  /** Author name */
  author: string;
  /** Path or URL to the cover image (relative to /public or external URL) */
  cover: string;
  /** Natural pixel width of the cover, used to preserve original proportions */
  coverWidth: number;
  /** Natural pixel height of the cover, used to preserve original proportions */
  coverHeight: number;
  /** Concise summary shown on every grade card in "Explore the bookshelf" */
  shortDescription: string;
  /** Full blurb shown under the hero headline and in "Read the Full Book" */
  description: string;
  /** Display price (e.g. "$19.95"). Omit or leave undefined if pricing is by enquiry */
  price?: string;
  /**
   * Dedicated sample page assets.
   * Served via /api/books/[id]/sample?page=1..N so no full manuscript
   * is ever placed in public assets.
   */
  samplePages: string[];
  /**
   * External or store checkout URL for "Purchase Book".
   * When omitted or empty, the reader displays "Enquire to Purchase" instead
   * and opens the enquiry modal preselected with this title.
   */
  purchaseUrl?: string;
  /** Marks placeholder demo titles so visitors know they are sample books */
  isDemo?: boolean;
  /** Optional category / genre tag */
  genre?: string;
}

export interface BookstoreConfig {
  /** Bookstore display name shown in the header and metadata */
  name: string;
  /** Short subtitle under the hero headline */
  heroSubtitle: string;
  /** Audio narration synced with the hero description */
  heroAudioUrl?: string;
  /** Optional announcement text in the top bar (leave empty to hide) */
  announcement?: string;
  /** Path to custom logo image, or undefined to render the built-in emblem */
  logoUrl?: string;
  /** Default footer copyright holder */
  copyright: string;
}

/**
 * Single editable configuration & catalog source.
 * Replace `bookstoreConfig` and `BOOKS_CATALOG` with your own store details,
 * covers, sample pages, prices, and purchase URLs.
 */
export const SERIES_SHORT_DESCRIPTION =
  "Digital Literacy, Computational Thinking, Coding, AI, Robotics & Electronics — Aligned with NEP 2020.";

export const SERIES_DESCRIPTION =
  "NextGen Minds makes learning digital literacy, computational thinking and coding, AI, robotics, and electronics simple and exciting. Aligned with NEP 2020 and CBSE, ICSE, International & State Boards, every edition builds creativity, logical thinking, and problem-solving skills through fun activities and hands-on projects.";

export const bookstoreConfig: BookstoreConfig = {
  name: "AiRoboskills",
  heroSubtitle: SERIES_DESCRIPTION,
  heroAudioUrl: "/audio/nextgen-minds-description.mp3",
  logoUrl: "/logo-airoboskills.png",
  copyright: "AiRoboskills LLP",
};

export const BOOKS_CATALOG: BookItem[] = [
  {
    id: "nextgen-minds-grade-1",
    title: "NextGen Minds — Grade 1",
    author: "AiRoboskills (IIT Alumni)",
    cover: "/covers/nextgen-minds-grade-1.png",
    coverWidth: 864,
    coverHeight: 1296,
    genre: "Computers, Coding, AI & Robotics",
    shortDescription: SERIES_SHORT_DESCRIPTION,
    description: SERIES_DESCRIPTION,
    samplePages: [
      "/api/books/nextgen-minds-grade-1/sample?page=1",
      "/api/books/nextgen-minds-grade-1/sample?page=2",
      "/api/books/nextgen-minds-grade-1/sample?page=3",
      "/api/books/nextgen-minds-grade-1/sample?page=4",
      "/api/books/nextgen-minds-grade-1/sample?page=5",
      "/api/books/nextgen-minds-grade-1/sample?page=6",
    ],
    purchaseUrl: undefined,
    isDemo: false,
  },
  {
    id: "nextgen-minds-grade-2",
    title: "NextGen Minds — Grade 2",
    author: "AiRoboskills (IIT Alumni)",
    cover: "/covers/nextgen-minds-grade-2.png",
    coverWidth: 864,
    coverHeight: 1295,
    genre: "Computers, Coding, AI & Robotics",
    shortDescription: SERIES_SHORT_DESCRIPTION,
    description: SERIES_DESCRIPTION,
    samplePages: [
      "/api/books/nextgen-minds-grade-2/sample?page=1",
      "/api/books/nextgen-minds-grade-2/sample?page=2",
      "/api/books/nextgen-minds-grade-2/sample?page=3",
      "/api/books/nextgen-minds-grade-2/sample?page=4",
      "/api/books/nextgen-minds-grade-2/sample?page=5",
      "/api/books/nextgen-minds-grade-2/sample?page=6",
    ],
    purchaseUrl: undefined,
    isDemo: false,
  },
  {
    id: "nextgen-minds-grade-3",
    title: "NextGen Minds — Grade 3",
    author: "AiRoboskills (IIT Alumni)",
    cover: "/covers/nextgen-minds-grade-3.png",
    coverWidth: 864,
    coverHeight: 1295,
    genre: "Computers, Coding, AI & Robotics",
    shortDescription: SERIES_SHORT_DESCRIPTION,
    description: SERIES_DESCRIPTION,
    samplePages: [
      "/api/books/nextgen-minds-grade-3/sample?page=1",
      "/api/books/nextgen-minds-grade-3/sample?page=2",
      "/api/books/nextgen-minds-grade-3/sample?page=3",
      "/api/books/nextgen-minds-grade-3/sample?page=4",
      "/api/books/nextgen-minds-grade-3/sample?page=5",
      "/api/books/nextgen-minds-grade-3/sample?page=6",
    ],
    purchaseUrl: undefined,
    isDemo: false,
  },
  {
    id: "nextgen-minds-grade-4",
    title: "NextGen Minds — Grade 4",
    author: "AiRoboskills (IIT Alumni)",
    cover: "/covers/nextgen-minds-grade-4.png",
    coverWidth: 893,
    coverHeight: 1263,
    genre: "Computers, Coding, AI & Robotics",
    shortDescription: SERIES_SHORT_DESCRIPTION,
    description: SERIES_DESCRIPTION,
    samplePages: [
      "/api/books/nextgen-minds-grade-4/sample?page=1",
      "/api/books/nextgen-minds-grade-4/sample?page=2",
      "/api/books/nextgen-minds-grade-4/sample?page=3",
      "/api/books/nextgen-minds-grade-4/sample?page=4",
      "/api/books/nextgen-minds-grade-4/sample?page=5",
      "/api/books/nextgen-minds-grade-4/sample?page=6",
    ],
    purchaseUrl: undefined,
    isDemo: false,
  },
  {
    id: "nextgen-minds-grade-6",
    title: "NextGen Minds — Grade 6",
    author: "AiRoboskills (IIT Alumni)",
    cover: "/covers/nextgen-minds-grade-6.png",
    coverWidth: 893,
    coverHeight: 1263,
    genre: "Computers, Coding, AI & Robotics",
    shortDescription: SERIES_SHORT_DESCRIPTION,
    description: SERIES_DESCRIPTION,
    samplePages: [
      "/api/books/nextgen-minds-grade-6/sample?page=1",
      "/api/books/nextgen-minds-grade-6/sample?page=2",
      "/api/books/nextgen-minds-grade-6/sample?page=3",
      "/api/books/nextgen-minds-grade-6/sample?page=4",
      "/api/books/nextgen-minds-grade-6/sample?page=5",
      "/api/books/nextgen-minds-grade-6/sample?page=6",
    ],
    purchaseUrl: undefined,
    isDemo: false,
  },
  {
    id: "nextgen-minds-grade-8",
    title: "NextGen Minds — Grade 8",
    author: "AiRoboskills (IIT Alumni)",
    cover: "/covers/nextgen-minds-grade-8.png",
    coverWidth: 893,
    coverHeight: 1263,
    genre: "Computers, Coding, AI & Robotics",
    shortDescription: SERIES_SHORT_DESCRIPTION,
    description: SERIES_DESCRIPTION,
    samplePages: [
      "/api/books/nextgen-minds-grade-8/sample?page=1",
      "/api/books/nextgen-minds-grade-8/sample?page=2",
      "/api/books/nextgen-minds-grade-8/sample?page=3",
      "/api/books/nextgen-minds-grade-8/sample?page=4",
      "/api/books/nextgen-minds-grade-8/sample?page=5",
      "/api/books/nextgen-minds-grade-8/sample?page=6",
    ],
    purchaseUrl: undefined,
    isDemo: false,
  },
];

export function getBookById(id: string): BookItem | undefined {
  return BOOKS_CATALOG.find((book) => book.id === id);
}
