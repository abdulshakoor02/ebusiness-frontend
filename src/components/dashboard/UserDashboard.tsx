"use client";

import {
  DashboardPermissionState,
  DueFocusPanel,
  FeatureChart,
  HeadlineMetrics,
  RecentLeadsPanel,
  SupportingMetricsPanel,
  UpcomingPanel,
} from "./DashboardPrimitives";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { DashboardSummary } from "@/lib/dashboard";

export function UserDashboard({
  summary,
  permissions,
}: {
  summary: DashboardSummary;
  permissions: DashboardPermissionState;
}) {
  return (
    <div className="dashboard-view dashboard-view-personal">
      <HeadlineMetrics summary={summary} />
      <section aria-label="Personal activity and due focus">
        <Stagger className="dashboard-feature-grid dashboard-feature-grid-personal" stagger={0.07} once>
          <StaggerItem className="dashboard-stagger-item dashboard-stagger-item-panel">
            <FeatureChart summary={summary} />
          </StaggerItem>
          <StaggerItem className="dashboard-stagger-item dashboard-stagger-item-panel">
            <DueFocusPanel summary={summary} />
          </StaggerItem>
        </Stagger>
      </section>
      <section aria-label="Your next actions and recent leads">
        <Stagger className="dashboard-context-grid dashboard-context-grid-personal" stagger={0.07} once>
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
