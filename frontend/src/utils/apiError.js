export function getApiError(error, fallback) {
  return (
    error.response?.data?.message ||
    error.response?.data?.errors?.[0]?.msg ||
    error.response?.data?.errors?.[0]?.message ||
    fallback
  );
}

