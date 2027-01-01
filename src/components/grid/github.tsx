import React, { useCallback, useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import Button from "@/components/button";
import Card from "@/components/card";
import { ActivityCalendar } from "react-activity-calendar";

interface Activity {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface ApiResponse {
  total: {
    [year: number]: number;
    [year: string]: number;
  };
  contributions: Array<Activity>;
}

interface ApiErrorResponse {
  error: string;
}

async function fetchCalendarData(username: string): Promise<ApiResponse> {
  const response = await fetch(
    `https://github-contributions-api.jogruber.de/v4/${username}?y=last`
  );
  const data: ApiResponse | ApiErrorResponse = await response.json();

  if (!response.ok) {
    throw Error(
      `Fetching GitHub contribution data for "${username}" failed: ${
        (data as ApiErrorResponse).error
      }`
    );
  }

  return data as ApiResponse;
}

// The contributions service sometimes refuses a request, so try a few times
async function fetchWithRetry(username: string, retries = 3): Promise<ApiResponse> {
  try {
    return await fetchCalendarData(username);
  } catch (error) {
    if (retries === 0) throw error;
    await new Promise((resolve) => setTimeout(resolve, 1000 * (4 - retries)));
    return fetchWithRetry(username, retries - 1);
  }
}

export default function Github() {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const { theme } = useTheme();
  const cardRef = useRef<HTMLDivElement>(null);
  const [daysToShow, setDaysToShow] = useState<number>(300);
  const [blockSize, setBlockSize] = useState<number>(6);
  const [hideLabels, setHideLabels] = useState<boolean>(true);

  const fetchData = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchWithRetry("mohanedashraf")
      .then(setData)
      .catch(setError)
      .finally(() => setLoading(false));
  }, []);

  useEffect(fetchData, [fetchData]);

  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      if (entries && entries.length > 0) {
        const cardWidth = entries[0].contentRect.width;
        
        // Responsive sizing with 3 breakpoints: mobile, tablet, desktop
        let newBlockSize: number;
        let padding: number;
        
        if (cardWidth < 350) {
          // Mobile: smallest blocks, minimal padding
          newBlockSize = 5;
          padding = 40;
        } else if (cardWidth < 500) {
          // Large mobile / small tablet: small blocks
          newBlockSize = 6;
          padding = 50;
        } else if (cardWidth < 700) {
          // Tablet: medium blocks
          newBlockSize = 9;
          padding = 70;
        } else {
          // Desktop: large blocks, minimal padding
          newBlockSize = 12;
          padding = 48;
        }
        
        setBlockSize(newBlockSize);
        
        // Hide labels on mobile, phone, and small tablet (under 700px)
        setHideLabels(cardWidth < 700);

        // Calculate days to fit: (Width - Padding) / (BlockWidth + margin) * 7
        const blockWithMargin = newBlockSize + 2;
        const maxWeeks = Math.floor((cardWidth - padding) / blockWithMargin);
        const calculatedDaysToShow = Math.max(21, maxWeeks * 7); // Min 3 weeks
        
        setDaysToShow(calculatedDaysToShow);
      }
    });

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => {
      if (cardRef.current) {
        observer.unobserve(cardRef.current);
      }
    };
  }, []);

  const selectLastNDays = (contributions: any[]) => {
    const today = new Date();
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - daysToShow);

    return contributions.filter((activity) => {
      const activityDate = new Date(activity.date);
      return activityDate >= startDate && activityDate <= today;
    });
  };

  if (error) {
    return (
      <Link href="https://github.com/mohanedashraf" target="_blank" className="block h-full">
        <Card
          ref={cardRef}
          variant="glass"
          className="relative flex h-full flex-col items-center justify-center"
        >
          <p className="text-center w-48 bento-lg:w-64 text-muted-foreground text-sm">
            See my work on GitHub
          </p>
        </Card>
      </Link>
    );
  }

  if (loading || !data) {
    return (
      <Link href="https://github.com/mohanedashraf" target="_blank" className="block h-full">
        <Card
          ref={cardRef}
          variant="glass"
          className="relative flex h-full flex-col items-center justify-center"
        >
          <p className="text-center w-48 bento-lg:w-64 text-muted-foreground text-sm">
            Loading...
          </p>
        </Card>
      </Link>
    );
  }

  return (
    <Link href="https://github.com/mohanedashraf" target="_blank" className="block h-full">
      <Card
        ref={cardRef}
        variant="glass"
        className="relative flex h-full flex-col items-center justify-center"
      >
        <div className="github-chart flex h-full w-full flex-col items-center justify-center gap-2 md:gap-3">
        <ActivityCalendar
        key={`calendar-${hideLabels}-${blockSize}-${daysToShow}`}
        loading={loading}
        data={selectLastNDays(data?.contributions || [])}
        theme={{
          light: ["#e5e7eb", "#2dd4bf", "#14b8a6", "#fbbf24", "#f59e0b"],
          dark: ["#1f2937", "#2dd4bf", "#14b8a6", "#fbbf24", "#f59e0b"],
        }}
        //@ts-ignore
        colorScheme={theme}
        blockRadius={20}
        maxLevel={4}
        blockSize={blockSize}
        blockMargin={2}
        showMonthLabels={!hideLabels}
        showTotalCount={false}
        showColorLegend={false}
        />
          <p className="font-hand text-xs font-semibold text-foreground/70 md:text-sm">
            {data.contributions.reduce((sum, day) => sum + day.count, 0)} GitHub contributions in the last year
          </p>
        </div>
      </Card>
    </Link>
  );
}
