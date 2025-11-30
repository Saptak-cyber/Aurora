"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function SearchBar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(() => searchParams.get("q") ?? "");

  useEffect(() => {
    // Keeping the input in sync with the URL query string.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setValue(searchParams.get("q") ?? "");
  }, [searchParams]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set("q", value);
      } else {
        params.delete("q");
      }
      const next = params.toString();
      if (next === searchParams.toString()) {
        return;
      }
      router.push(next ? `${pathname}?${next}` : pathname);
    }, 350);

    return () => clearTimeout(timeout);
  }, [pathname, router, searchParams, value]);

  return (
    <div className="relative flex w-full max-w-md items-center">
      <input
        aria-label="Search posts or tags"
        className="w-full rounded-md border border-slate-300 bg-white py-2 px-4 text-sm text-slate-800 shadow-sm transition focus:border-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-slate-500 dark:focus:ring-slate-600"
        placeholder="Search posts or tags..."
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
    </div>
  );
}

