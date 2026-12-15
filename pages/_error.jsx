import * as Sentry from "@sentry/nextjs";
import Error from "next/error";
import ErrorPage from "@/components/ErrorPage";

const CustomErrorComponent = (props) => {
  const statusCode = props.statusCode || 500;

  return (
    <ErrorPage
      statusCode={statusCode}
      title="Something Went Wrong"
      description="Vidore encountered an unexpected error. Please try again."
    />
  );
};

CustomErrorComponent.getInitialProps = async (contextData) => {
  // In case this is running in a serverless function, await this in order to give Sentry
  // time to send the error before the lambda exits
  await Sentry.captureUnderscoreErrorException(contextData);

  // This will contain the status code of the response
  return Error.getInitialProps(contextData);
};

export default CustomErrorComponent;
