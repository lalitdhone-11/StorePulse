import { useCallback, useEffect, useState } from "react";
import { api } from "../api/client.js";

export default function useFetch(path, params) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const paramsKey = JSON.stringify(params ?? {});

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await api.get(path, JSON.parse(paramsKey)));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [path, paramsKey]);

  useEffect(() => {
    load();
  }, [load]);

  return { data, setData, loading, error, reload: load };
}
