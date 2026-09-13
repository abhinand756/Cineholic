export interface Genre {
  id: number;
  name: string;
}

export interface Movie {
  adult: boolean;
  backdrop_path: string | null;
  genre_ids: number[];
  id: number;
  original_language: string;
  original_title: string;
  overview: string;
  popularity: number;
  poster_path: string | null;
  release_date: string;
  title: string;
  video: boolean;
  vote_average: number;
  vote_count: number;
}

export interface MovieResponse {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
}

export interface ProductionCompany {
  id: number;
  logo_path: string | null;
  name: string;
  origin_country: string;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
  popularity: number;
}

export interface CrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string | null;
  popularity: number;
}

export interface Credits {
  id: number;
  cast: CastMember[];
  crew: CrewMember[];
}

export interface MovieDetails {
  adult: boolean;
  backdrop_path: string | null;
  belongs_to_collection: {
    id: number;
    name: string;
    poster_path: string | null;
    backdrop_path: string | null;
  } | null;
  budget: number;
  genres: Genre[];
  homepage: string | null;
  id: number;
  imdb_id: string | null;
  origin_country: string[];
  original_language: string;
  original_title: string;
  overview: string;
  popularity: number;
  poster_path: string | null;
  production_companies: ProductionCompany[];
  production_countries: {
    iso_3166_1: string;
    name: string;
  }[];
  release_date: string;
  revenue: number;
  runtime: number | null;
  spoken_languages: {
    english_name: string;
    iso_639_1: string;
    name: string;
  }[];
  status: string;
  tagline: string;
  title: string;
  video: boolean;
  vote_average: number;
  vote_count: number;
  videos?: {
    results: Video[];
  };
  credits?: Credits;
  recommendations?: MovieResponse;
  similar?: MovieResponse;
  keywords?: {
    keywords: Keyword[];
  };
  release_dates?: ReleaseDatesResult;
  "watch/providers"?: WatchProvidersResult;
  images?: ImagesResult;
  reviews?: ReviewsResult;
}

export interface Video {
  id: string;
  iso_639_1: string;
  iso_3166_1: string;
  key: string;
  name: string;
  official: boolean;
  published_at: string;
  site: string;
  size: number;
  type: string;
}

export interface Comment {
  _id: string;
  movieId: number;
  userId: string;
  username: string;
  userImage?: string;
  text: string;
  upvoteCount: number;
  upvotedByMe?: boolean;
  createdAt: string;
}

export interface RatingData {
  _id: string;
  movieId: number;
  value: number;
  userId: string;
  createdAt: string;
}

export interface PersonDetails {
  adult: boolean;
  also_known_as: string[];
  biography: string;
  birthday: string | null;
  deathday: string | null;
  gender: number;
  homepage: string | null;
  id: number;
  imdb_id: string | null;
  known_for_department: string;
  name: string;
  place_of_birth: string | null;
  popularity: number;
  profile_path: string | null;
}

export interface PersonCredit {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  character?: string;
  job?: string;
  release_date: string;
  vote_average: number;
  vote_count: number;
  genre_ids: number[];
  popularity: number;
}

export interface PersonMovieCredits {
  id: number;
  cast: PersonCredit[];
  crew: PersonCredit[];
}

export interface PersonSearchResult {
  adult: boolean;
  id: number;
  known_for: Movie[];
  name: string;
  popularity: number;
  profile_path: string | null;
}

export interface WatchProvider {
  logo_path: string | null;
  provider_id: number;
  provider_name: string;
  display_priority: number;
}

export interface WatchProviderCountryEntry {
  link: string;
  flatrate?: WatchProvider[];
  rent?: WatchProvider[];
  buy?: WatchProvider[];
  free?: WatchProvider[];
  ads?: WatchProvider[];
  cinema?: WatchProvider[];
}

export interface WatchProvidersResult {
  id: number;
  results: {
    [countryCode: string]: WatchProviderCountryEntry;
  };
}

export interface ReleaseDate {
  certification: string;
  iso_639_1: string;
  note: string;
  release_date: string;
  type: number;
}

export interface ReleaseDatesResult {
  id: number;
  results: {
    iso_3166_1: string;
    release_dates: ReleaseDate[];
  }[];
}

export interface ImageItem {
  aspect_ratio: number;
  file_path: string;
  height: number;
  width: number;
}

export interface ImagesResult {
  id: number;
  backdrops: ImageItem[];
  posters: ImageItem[];
  logos: ImageItem[];
}

export interface Review {
  author: string;
  author_details: {
    name: string | null;
    username: string | null;
    avatar_path: string | null;
    rating: number | null;
  };
  content: string;
  created_at: string;
  id: string;
  updated_at: string;
  url: string;
}

export interface ReviewsResult {
  id: number;
  page: number;
  results: Review[];
  total_pages: number;
  total_results: number;
}

export interface Keyword {
  id: number;
  name: string;
}

export interface KeywordsResult {
  id: number;
  keywords: Keyword[];
}

export interface CollectionDetails {
  id: number;
  name: string;
  overview: string | null;
  poster_path: string | null;
  backdrop_path: string | null;
  parts: Movie[];
}

export interface PersonSearchResponse {
  page: number;
  results: PersonSearchResult[];
  total_pages: number;
  total_results: number;
}

export type Category = "popular" | "top_rated" | "now_playing" | "upcoming";

export const CATEGORY_CONFIG: Record<
  Category,
  { label: string; description: string }
> = {
  popular: { label: "Popular", description: "Movies everyone is watching right now" },
  top_rated: { label: "Top Rated", description: "Critically acclaimed masterpieces" },
  now_playing: { label: "Now Playing", description: "Currently showing in theaters" },
  upcoming: { label: "Upcoming", description: "Highly anticipated releases" },
};