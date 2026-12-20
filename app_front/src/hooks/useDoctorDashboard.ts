import { useEffect, useState } from "react";
import { doctorApi } from "@/lib/api/doctor";

export function useDoctorDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const res = await doctorApi.getDashboard();
      setData(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();

    const interval = setInterval(fetchData, 10000); // 🔥 refresh auto
    return () => clearInterval(interval);
  }, []);

  return { data, loading, refresh: fetchData };
}