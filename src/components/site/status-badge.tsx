import { Badge } from "@/components/ui/badge";

const statusLabel = {
  pending: "در انتظار",
  accepted: "پذیرفته‌شده",
  declined: "رد شده",
  cancelled: "لغو شده",
  completed: "ویزیت انجام شد",
  no_show: "عدم مراجعه",
} as const;

const statusClass = {
  pending: "border-transparent bg-status-pending text-status-pending-foreground",
  accepted: "border-transparent bg-status-accepted text-status-accepted-foreground",
  declined: "border-transparent bg-destructive/10 text-destructive",
  cancelled: "border-transparent bg-muted text-muted-foreground",
  completed: "border-transparent bg-status-reserved text-status-reserved-foreground",
  no_show: "border-transparent bg-destructive/10 text-destructive",
} as const;


export type RequestStatus = keyof typeof statusLabel;

export function StatusBadge({ status }: { status: RequestStatus }) {
  return (
    <Badge variant="outline" className={statusClass[status]}>
      {statusLabel[status]}
    </Badge>
  );
}
