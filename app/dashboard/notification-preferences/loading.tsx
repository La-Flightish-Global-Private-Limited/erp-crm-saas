import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-9 w-80" />
        <Skeleton className="h-5 w-96 mt-2" />
      </div>
      <Skeleton className="h-[600px] w-full" />
    </div>
  )
}
