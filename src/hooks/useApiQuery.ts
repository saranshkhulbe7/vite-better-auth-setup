import { useQuery, UseQueryOptions } from "@tanstack/react-query";
import apiInstance from "../api/queryClient";
import { BACKEND_BASE_URL } from "@/constants";
// import { trimUrl } from "@/utils/formatter"; // not needed for the key

export const useApiQuery = (
  route: string,
  options?: UseQueryOptions<any, any>
) => {
  // Keep this if you want, but include the querystring in the log:

  return useQuery({
    // 👇 include full route (WITH ?page=…&pageSize=…) so key changes when page changes
    queryKey: ["GET", route],
    queryFn: async () => {
      const response = await apiInstance.get(`${BACKEND_BASE_URL}${route}`);
      return response;
    },
    // if you usually want this behavior, set defaults here;
    // caller can still override via options.
    keepPreviousData: true,
    staleTime: 0,
    refetchOnWindowFocus: false,
    ...options,
  });
};
