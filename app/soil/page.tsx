import type { Metadata } from "next";
import { SoilMonitoringPage } from "../components/pages/SoilMonitoringPage";

export const metadata: Metadata = { title: "Soil Monitoring | Rékolt Alert" };

export default function SoilRoute() {
  return <SoilMonitoringPage />;
}
