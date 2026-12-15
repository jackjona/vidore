import ErrorPage from "@/components/ErrorPage";

export default function NotFoundPage() {
  return (
    <ErrorPage
      statusCode={404}
      title="Page Not Found"
      description="The page you requested does not exist or may have moved."
    />
  );
}
