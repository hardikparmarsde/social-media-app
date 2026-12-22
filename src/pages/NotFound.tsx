import { Link } from "react-router";
import { Compass } from "lucide-react";
import { Button, EmptyState } from "../components/ui";

export function NotFound() {
  return (
    <EmptyState icon={<Compass className="size-6" />} title="Page not found" action={<Link to="/"><Button>Go home</Button></Link>}>
      The link may be broken, or the page may have moved.
    </EmptyState>
  );
}
