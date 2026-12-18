/** A song of the background music. Original music made for the app (scripts/music/compose.py). */
export interface MusicTrack {
  id: string;
  title: string;
  mood: string;
  description: string;
  tags: string[];
  emoji: string;
  /** Length in seconds. */
  duration: number;
  /** Address of the MP3: a path of the app or, with Supabase, the public link of the "music" bucket. */
  url: string;
}
