import HomeSlider from "@/components/HomeSlider";
import Hero from "@/components/Hero";
import Meta from "@/components/Meta";
import NetworkSlider from "@/components/NetworkSlider";
import { fetchTMDBJson } from "@/lib/tmdb";

export default function Home({
  trending,
  mostWatchedMovies,
  highestRatedMovies,
  highestRatedTV,
  airingTV,
  upcomingMovies,
}) {
  return (
    <>
      <Meta />
      <main className="bg-black text-white text-center md:text-left">
        <Hero data={trending?.results?.slice(0, 5)} />

        <NetworkSlider />

        <HomeSlider
          type="trending"
          name="Trending Now"
          location="home"
          data={trending?.results || []}
          label
        />

        <HomeSlider
          type="mostWatchedMovies"
          name="Most Watched Movies"
          location="home"
          data={mostWatchedMovies?.results || []}
          path="movie"
        />

        <HomeSlider
          type="highestRatedTV"
          name="Highest Rated TV Shows"
          location="home"
          data={highestRatedTV?.results || []}
          path="tv"
        />

        <HomeSlider
          type="highestRatedMovies"
          name="Highest Rated Movies"
          location="home"
          data={highestRatedMovies?.results || []}
          path="movie"
        />

        <HomeSlider
          type="airingTV"
          name="TV Shows Airing Now"
          location="home"
          data={airingTV?.results || []}
          path="tv"
        />

        <HomeSlider
          type="upcomingMovies"
          name="Upcoming Movies"
          location="home"
          data={upcomingMovies?.results || []}
          path="movie"
        />
      </main>
    </>
  );
}

export async function getServerSideProps() {
  const endpoints = {
    trending: ["/trending/all/week"],
    mostWatchedMovies: [
      "/discover/movie",
      { sort_by: "popularity.desc", include_adult: "false" },
    ],
    highestRatedMovies: [
      "/discover/movie",
      { sort_by: "vote_count.desc", include_adult: "false" },
    ],
    highestRatedTV: [
      "/discover/tv",
      { sort_by: "vote_count.desc", include_adult: "false" },
    ],
    airingTV: ["/tv/on_the_air", { language: "en-US", page: "1" }],
    upcomingMovies: ["/movie/upcoming", { include_adult: "false" }],
  };

  try {
    const responses = await Promise.all(
      Object.values(endpoints).map(([path, searchParams]) =>
        fetchTMDBJson(path, searchParams),
      ),
    );

    return {
      props: {
        trending: responses[0],
        mostWatchedMovies: responses[1],
        highestRatedMovies: responses[2],
        highestRatedTV: responses[3],
        airingTV: responses[4],
        upcomingMovies: responses[5],
      },
    };
  } catch (error) {
    console.error("Error fetching data:", error);
    return {
      props: {
        trending: null,
        mostWatchedMovies: null,
        highestRatedMovies: null,
        highestRatedTV: null,
        airingTV: null,
        upcomingMovies: null,
      },
    };
  }
}
