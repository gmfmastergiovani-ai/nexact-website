import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Heading } from "@/components/ui/Heading";
import { Paragraph } from "@/components/ui/Paragraph";
import type { ClientNotification } from "@/data/client-portal";

type NotificationCardProps = {
  notification: ClientNotification;
};

export function NotificationCard({ notification }: NotificationCardProps) {
  return (
    <Card className="p-5" interactive>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Badge variant={notification.read ? "outline" : "primary"}>
          {notification.category}
        </Badge>
        {!notification.read ? (
          <span className="rounded-full bg-cyan-100 px-2 py-1 text-xs font-semibold text-cyan-800">
            Nova
          </span>
        ) : null}
      </div>
      <Heading as="h2" className="mt-4" size="sm">
        {notification.title}
      </Heading>
      <Paragraph className="mt-2" size="sm">
        {notification.description}
      </Paragraph>
    </Card>
  );
}
