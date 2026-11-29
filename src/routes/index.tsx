import { createFileRoute } from "@tanstack/react-router";
import { PosApp } from "@/components/pos/pos-app";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <PosApp />;
}
