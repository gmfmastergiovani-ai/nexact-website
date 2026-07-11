import type {
  Company,
  DocumentationEntry,
  Download,
  Feedback,
  License,
  NexactApp,
  Notification,
  Plan,
  Subscription,
  User,
} from "@/server/domain";
import { repositories } from "@/server/repositories/registry";
import { BaseService } from "./base-service";

export class UserService extends BaseService<User> {}
export class CompanyService extends BaseService<Company> {}
export class AppService extends BaseService<NexactApp> {}
export class LicenseService extends BaseService<License> {}
export class SubscriptionService extends BaseService<Subscription> {}
export class PlanService extends BaseService<Plan> {}
export class FeedbackService extends BaseService<Feedback> {}
export class DownloadService extends BaseService<Download> {}
export class DocumentationService extends BaseService<DocumentationEntry> {}
export class NotificationService extends BaseService<Notification> {}

export class AuthService {
  readonly supportedStrategies = [
    "credentials",
    "jwt",
    "refresh-token",
    "google",
    "microsoft",
    "github",
    "apple",
    "magic-link",
    "2fa",
    "rbac",
  ] as const;

  describe() {
    return {
      mode: "mock",
      supportedStrategies: this.supportedStrategies,
    };
  }
}

export class AIService {
  describe() {
    return {
      mode: "prepared",
      useCases: [
        "support",
        "automation",
        "analytics",
        "content",
        "classification",
      ],
    };
  }
}

export const services = {
  ai: new AIService(),
  apps: new AppService(repositories.apps),
  auth: new AuthService(),
  companies: new CompanyService(repositories.companies),
  documentation: new DocumentationService(repositories.documentation),
  downloads: new DownloadService(repositories.downloads),
  feedbacks: new FeedbackService(repositories.feedbacks),
  licenses: new LicenseService(repositories.licenses),
  notifications: new NotificationService(repositories.notifications),
  plans: new PlanService(repositories.plans),
  subscriptions: new SubscriptionService(repositories.subscriptions),
  users: new UserService(repositories.users),
};
