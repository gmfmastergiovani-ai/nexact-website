import type {
  Company,
  DocumentationEntry,
  DomainEntity,
  Download,
  Feedback,
  License,
  NexactApp,
  Notification,
  Plan,
  Subscription,
  User,
} from "@/server/domain";
import {
  mockApps,
  mockCompanies,
  mockDocumentation,
  mockDownloads,
  mockFeedbacks,
  mockLicenses,
  mockNotifications,
  mockPlans,
  mockSubscriptions,
  mockUsers,
} from "@/server/mock/platform-data";
import { InMemoryRepository } from "./in-memory-repository";
import type { Repository } from "./repository";

export type PlatformRepositories = {
  apps: Repository<NexactApp>;
  companies: Repository<Company>;
  documentation: Repository<DocumentationEntry>;
  downloads: Repository<Download>;
  feedbacks: Repository<Feedback>;
  licenses: Repository<License>;
  notifications: Repository<Notification>;
  plans: Repository<Plan>;
  subscriptions: Repository<Subscription>;
  users: Repository<User>;
};

export const repositories: PlatformRepositories = {
  apps: new InMemoryRepository(mockApps),
  companies: new InMemoryRepository(mockCompanies),
  documentation: new InMemoryRepository(mockDocumentation),
  downloads: new InMemoryRepository(mockDownloads),
  feedbacks: new InMemoryRepository(mockFeedbacks),
  licenses: new InMemoryRepository(mockLicenses),
  notifications: new InMemoryRepository(mockNotifications),
  plans: new InMemoryRepository(mockPlans),
  subscriptions: new InMemoryRepository(mockSubscriptions),
  users: new InMemoryRepository(mockUsers),
};

export const repositoryMap: Record<string, Repository<DomainEntity>> = {
  apps: repositories.apps as Repository<DomainEntity>,
  companies: repositories.companies as Repository<DomainEntity>,
  documentation: repositories.documentation as Repository<DomainEntity>,
  downloads: repositories.downloads as Repository<DomainEntity>,
  feedbacks: repositories.feedbacks as Repository<DomainEntity>,
  licenses: repositories.licenses as Repository<DomainEntity>,
  notifications: repositories.notifications as Repository<DomainEntity>,
  plans: repositories.plans as Repository<DomainEntity>,
  subscriptions: repositories.subscriptions as Repository<DomainEntity>,
  users: repositories.users as Repository<DomainEntity>,
};
