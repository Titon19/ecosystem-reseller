'use client';

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { storage, AUTH_KEY } from "@/utils/storage";
import { Box, CircularProgress } from "@mui/material";

export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    const auth = storage.get(AUTH_KEY);
    if (auth) {
      router.push("/dashboard");
    } else {
      router.push("/login");
    }
  }, [router]);

  return (
    <Box sx={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center" }}>
      <CircularProgress />
    </Box>
  );
}
