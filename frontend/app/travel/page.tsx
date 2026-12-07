import type { Metadata } from "next";
import { TravelExplorer } from "@/components/travel/TravelExplorer";

export const metadata: Metadata = {
  title: "Travel Atlas · Srikresh",
  description: "Explore Srikresh’s personal travel atlas, from home in Chennai to the hills and coasts of southern India.",
};
export default function TravelPage() { return <TravelExplorer />; }
