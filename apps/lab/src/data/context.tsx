import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { DemoRepository } from "./demo-repository";
import type { Resource, Scenario } from "./types";
const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false, staleTime: 30000, refetchOnWindowFocus: false },
    mutations: { retry: false },
  },
});
const repository = new DemoRepository();
const Context = createContext<{
  repository: DemoRepository;
  scenario: Scenario;
  setScenario: (s: Scenario) => void;
  session: boolean;
  setSession: (s: boolean) => void;
} | null>(null);
export function DemoProvider({
  children,
  repository: customRepository = repository,
  client = queryClient,
}: {
  children: ReactNode;
  repository?: DemoRepository;
  client?: QueryClient;
}) {
  return (
    <QueryClientProvider client={client}>
      <Inner repository={customRepository} client={client}>
        {children}
      </Inner>
    </QueryClientProvider>
  );
}
function Inner({
  children,
  repository,
  client: queryClient,
}: {
  children: ReactNode;
  repository: DemoRepository;
  client: QueryClient;
}) {
  const [scenario, setScenario] = useState<Scenario>("normal"),
    [session, setSessionState] = useState(true);
  useEffect(
    () =>
      repository.subscribe(() => {
        for (const key of [
          "apps",
          "files",
          "credentials",
          "sites",
          "nodes",
          "shares",
        ] as const)
          queryClient.setQueryData(
            ["demo", key, "normal"],
            repository.peek(key),
          );
      }),
    [repository, queryClient],
  );
  const setSession = (value: boolean) => {
    if (!value) {
      repository.endSession();
      void queryClient.cancelQueries();
      queryClient.clear();
    }
    setSessionState(value);
    setScenario("normal");
  };
  return (
    <Context.Provider
      value={{ repository, scenario, setScenario, session, setSession }}
    >
      {children}
    </Context.Provider>
  );
}
export function useDemo() {
  const value = useContext(Context);
  if (!value) throw new Error("Missing DemoProvider");
  return value;
}
export function useDemoList<K extends Resource>(resource: K) {
  const { repository, scenario, session } = useDemo();
  return useQuery({
    queryKey: ["demo", resource, scenario],
    queryFn: ({ signal }) => repository.read(resource, scenario, signal),
    enabled: session,
  });
}
export function useTransfers() {
  const { repository } = useDemo();
  return useSyncExternalStore(
    repository.subscribe,
    repository.getTransfers,
    repository.getTransfers,
  );
}
export function useRefresh(resource: Resource) {
  const queryClient = useQueryClient();
  const { scenario, setScenario } = useDemo();
  return () => {
    if (scenario === "error") setScenario("normal");
    else
      void queryClient.invalidateQueries({
        queryKey: ["demo", resource, scenario],
      });
  };
}
