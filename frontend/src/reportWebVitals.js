/**
 * What it does: Encapsulates the report web vitals behavior in a named helper.
 * How it works: It receives the required values from the caller, performs the local
 * calculation or side effect, and returns the value or UI fragment needed by the
 * surrounding module.
 */
const reportWebVitals = onPerfEntry => {
  if (onPerfEntry && onPerfEntry instanceof Function) {
    import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
      getCLS(onPerfEntry);
      getFID(onPerfEntry);
      getFCP(onPerfEntry);
      getLCP(onPerfEntry);
      getTTFB(onPerfEntry);
    });
  }
};

export default reportWebVitals;
