import { Skeleton } from "@/components/ui/skeleton"

export default function SecurityComplianceLoading() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-5 w-96 mt-2" />
      </div>
      <Skeleton className="h-[600px] w-full" />
    </div>
  )
}
