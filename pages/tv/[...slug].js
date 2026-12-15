import { useState } from "react";
import PageHero from "@/components/PageHero";
import TrailerOverlay from "@/components/TrailerOverlay";
import PageContent from "@/components/PageContent";
import Meta from "@/components/Meta";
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

  return (
    <>
      <Meta title={data.name && data.name} />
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
        id="tv-page"
        className={`${openTrailer ? "w-full h-full blur-sm" : "visible"} `}
      >
        <PageHero
          data={data}
          provider={provider}
          showTrailer={showTrailer}
          tv
        />
        <PageContent data={data} type="tv" />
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
    const [TVData, providerData] = await Promise.all([
      fetchTMDBJson(`/tv/${slug}`, {
        append_to_response:
          "content_ratings,videos,keywords,credits,recommendations",
      }),
      fetchTMDBJson(`/tv/${slug}/watch/providers`),
    ]);

    return {
      props: {
        data: TVData,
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
