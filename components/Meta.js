import React, { useEffect } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { APP_VERSION } from "@/lib/version";

const Meta = (props) => {
  const router = useRouter();
  const host = process.env.NEXT_PUBLIC_HOST_URL?.replace(/\/$/, "");
  const canonicalUrl =
    props.url || (host ? `${host}${router.asPath}` : undefined);
  const image =
    props.image ||
    (host ? `${host}/share.png` : undefined);
  const title = `Vidore ${
    props.title
      ? `- ${props.title}`
      : "- A Modern Video Discovery & Streaming Site"
  }  `;
  const description = `${
    props.desc
      ? `${props.desc}`
      : "Vidore - A modern video discovery and streaming website that includes everything you'll ever need."
  }`;

  useEffect(() => {
    if (typeof sessionStorage !== "undefined") {
      if (!sessionStorage.getItem("version")) {
        console.log(`%c Version: ${APP_VERSION}`, `color:green`);
        sessionStorage.setItem("version", APP_VERSION);
      }
    } else {
      console.error(
        "Error: sessionStorage is not available or not defined in this browser.",
      );
    }
  }, []);

  return (
    <Head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>{title}</title>
      <meta name="description" content={description} />
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}
      <link type="text/plain" rel="author" href="/humans.txt" />
      <link
        rel="apple-touch-icon"
        sizes="180x180"
        href="/apple-touch-icon.png"
      />
      <link
        rel="icon"
        type="image/png"
        sizes="32x32"
        href="/favicon-32x32.png"
      />
      <link
        rel="icon"
        type="image/png"
        sizes="16x16"
        href="/favicon-16x16.png"
      />
      <link rel="mask-icon" href="/safari-pinned-tab.svg" color="#121212" />
      <link rel="manifest" href="/manifest.webmanifest" />
      <meta name="msapplication-TileColor" content="#121212" />
      <meta name="theme-color" content="#1681CC" />
      <meta property="og:title" content={props.title || "Vidore"} />
      <meta property="og:description" content={description} />
      <meta property="og:site_name" content="Vidore" />
      <meta property="og:type" content={props.type || "website"} />
      {canonicalUrl && <meta property="og:url" content={canonicalUrl} />}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={props.title || "Vidore"} />
      <meta name="twitter:description" content={description} />
      {image && <meta property="og:image" content={image} />}
      {image && <meta name="twitter:image" content={image} />}
    </Head>
  );
};

export default Meta;
