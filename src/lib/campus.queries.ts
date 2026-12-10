import { queryOptions } from "@tanstack/react-query";

import { getAgentLogs, getFoundItems, getMyCases } from "./campus.functions";

export const foundItemsQuery = queryOptions({
  queryKey: ["found-items"],
  queryFn: () => getFoundItems(),
  refetchInterval: 8000,
});

export const agentLogsQuery = queryOptions({
  queryKey: ["agent-logs"],
  queryFn: () => getAgentLogs(),
  refetchInterval: 1500,
});

export const myCasesQuery = (clientId: string) =>
  queryOptions({
    queryKey: ["my-cases", clientId],
    queryFn: () => getMyCases({ data: { clientId } }),
    refetchInterval: 5000,
  });
