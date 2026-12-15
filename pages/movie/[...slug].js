import { useState } from "react";
import TrailerOverlay from "@/components/TrailerOverlay";
import Meta from "@/components/Meta";
import PageContent from "@/components/PageContent";
import PageHero from "@/components/PageHero";
import { fetchTMDBJson } from "@/lib/tmdb";
import StructuredData from "@/components/StructuredData";
import CommonSenseRatings from "@/components/CommonSenseRatings";

const Slug = ({ data, provider }) => {
  const [openTrailer, setOpenTrailer] = useState(false);
  const [trailerLoaded, setTrailerLoaded] = useState(false);

  const loadComplete = () => {
    setTrailerLoaded(true);
  };

  const showTrailer = () => {
    !openTrailer ? setOpenTrailer(true) : setOpenTrailer(false);
  };
  /*   console.log(data); */
  return (
    <>
      <Meta
        title={data.original_title}
        desc={data.overview}
        image={
          data.backdrop_path
            ? `https://image.tmdb.org/t/p/w1280${data.backdrop_path}`
            : undefined
        }
        type="video.movie"
      />
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "Movie",
          name: data.title || data.original_title,
          description: data.overview,
          datePublished: data.release_date,
          image: data.poster_path
            ? `https://image.tmdb.org/t/p/w500${data.poster_path}`
            : undefined,
          aggregateRating:
            data.vote_count > 0
              ? {
                  "@type": "AggregateRating",
                  ratingValue: data.vote_average,
                  ratingCount: data.vote_count,
                }
              : undefined,
        }}
      />
      {/* Youtube Trailer Modal */}
      {openTrailer && (
        <TrailerOverlay
          data={data}
          loaded={trailerLoaded}
          loadCompleted={loadComplete}
          showTrailer={showTrailer}
        />
      )}

      <div
        id="movie-page"
        className={`${openTrailer ? "w-full h-full blur-sm" : "visible"} `}
      >
        <PageHero
          data={data}
          provider={provider}
          showTrailer={showTrailer}
          movie
        />
        <CommonSenseRatings title={data.title || data.original_title} />
        <PageContent data={data} type="movie" />
      </div>
    </>
  );
};

export async function getServerSideProps({ params }) {
  const [slug, ...extraSegments] = params.slug;

  if (extraSegments.length || !/^\d+$/.test(slug)) {
    return { notFound: true };
  }

  try {
    const [movieData, providerData] = await Promise.all([
      fetchTMDBJson(`/movie/${slug}`, {
        append_to_response:
          "content_ratings,videos,keywords,credits,recommendations,reviews",
      }),
      fetchTMDBJson(`/movie/${slug}/watch/providers`),
    ]);
    return {
      props: {
        data: movieData,
        provider: providerData,
      },
    };
  } catch (error) {
    if (error.name === "TMDBError" && error.status === 404) {
      return { notFound: true };
    }

    throw error;
  }
}

export default Slug;
