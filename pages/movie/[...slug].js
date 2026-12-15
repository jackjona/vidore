import { useState } from "react";
import TrailerOverlay from "@/components/TrailerOverlay";
import Meta from "@/components/Meta";
import PageContent from "@/components/PageContent";
import PageHero from "@/components/PageHero";
import { fetchTMDBJson } from "@/lib/tmdb";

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
      <Meta title={data.original_title && data.original_title} />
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
          "content_ratings,videos,keywords,credits,recommendations",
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
