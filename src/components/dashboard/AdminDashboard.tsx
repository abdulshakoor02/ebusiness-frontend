"use client";

import {
  DashboardPermissionState,
  FeatureChart,
  HeadlineMetrics,
  LeadStatusPanel,
  RecentLeadsPanel,
  SupportingMetricsPanel,
  UpcomingPanel,
} from "./DashboardPrimitives";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { DashboardSummary } from "@/lib/dashboard";

export function AdminDashboard({
  summary,
  permissions,
}: {
  summary: DashboardSummary;
  permissions: DashboardPermissionState;
}) {
  return (
    <div className="dashboard-view dashboard-view-tenant">
      <HeadlineMetrics summary={summary} />
      <section aria-label="Workspace pulse and lead health">
        <Stagger className="dashboard-feature-grid dashboard-feature-grid-tenant" stagger={0.07} once>
          <StaggerItem className="dashboard-stagger-item dashboard-stagger-item-panel">
            <FeatureChart summary={summary} />
          </StaggerItem>
          <StaggerItem className="dashboard-stagger-item dashboard-stagger-item-panel">
            <LeadStatusPanel summary={summary} />
          </StaggerItem>
        </Stagger>
      </section>
      <section aria-label="Upcoming work and recent leads">
        <Stagger className="dashboard-context-grid dashboard-context-grid-tenant" stagger={0.07} once>
          <StaggerItem className="dashboard-stagger-item dashboard-stagger-item-panel">
            <UpcomingPanel summary={summary} />
          </StaggerItem>
          <StaggerItem className="dashboard-stagger-item dashboard-stagger-item-panel">
            <RecentLeadsPanel summary={summary} permissions={permissions} />
          </StaggerItem>
        </Stagger>
      </section>
      <Reveal y={12} once>
        <SupportingMetricsPanel summary={summary} />
      </Reveal>
    </div>
  );
}
