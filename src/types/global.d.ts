// TypeScript shims for JS/JSX modules consumed by TS files

declare module "./components/HeroRocketFox" {
  const Component: any;
  export default Component;
}

declare module "./components/redsocial/demosocial.data.js" {
  export const BRAND: { appName: string; handle: string };
  export const STOCK: {
    avatars: string[];
    squares: string[];
    verticals: string[];
    landscapes: string[];
  };
  export const storiesSeed: Array<{
    id: string;
    author: string;
    avatar: string;
    imageUrl: string;
    seen?: boolean;
  }>;
  export const postsSeed: Array<{
    id: string;
    author: string;
    avatar?: string;
    imageUrl?: string;
    imageUrls?: string[];
    caption: string;
    likes: number;
    timeISO: string;
    comments?: any[];
    isReel?: boolean;
  }>;
  export const chatsSeed: Array<{
    id: string;
    name: string;
    avatar: string;
    unread?: number;
    messages: Array<{ id: string; from: "yo" | "ellos"; text: string; timeISO: string }>;
  }>;
  export const NAME_POOL: string[];
  export const PROFILE_DEFAULT: { name: string; bio: string; avatar?: string };
}
