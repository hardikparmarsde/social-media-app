import { useParams } from "react-router";
import { Hash } from "lucide-react";
import { useFeed } from "../lib/queries";
import { Feed } from "../components/Feed";
import { PageHeader } from "../components/Layout";
import { EmptyState } from "../components/ui";

export function Tag() {
  const tag = (useParams().tag ?? "").toLowerCase();
  const feed = useFeed("all", tag);
  return (
    <>
      <PageHeader title={`#${tag}`} back />
      <div className="p-3 sm:p-4">
        <Feed query={feed} empty={<EmptyState icon={<Hash className="size-6" />} title={`No posts with #${tag}`}>Use #{tag} in a post to start this topic.</EmptyState>} />
      </div>
    </>
  );
}
