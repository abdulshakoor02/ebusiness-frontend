"use client";

import {
  DashboardPermissionState,
  FeatureChart,
  HeadlineMetrics,
  LeadStatusPanel,
  PlatformOnboardingPanel,
  SupportingMetricsPanel,
  TenantHighlightsPanel,
} from "./DashboardPrimitives";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { DashboardSummary } from "@/lib/dashboard";

export function SuperadminDashboard({
  summary,
  permissions,
}: {
  summary: DashboardSummary;
  permissions: DashboardPermissionState;
}) {
  return (
    <div className="dashboard-view dashboard-view-platform">
      <HeadlineMetrics summary={summary} />
      <section aria-label="Platform growth and onboarding">
        <Stagger className="dashboard-feature-grid dashboard-feature-grid-platform" stagger={0.07} once>
          <StaggerItem className="dashboard-stagger-item dashboard-stagger-item-panel">
            <FeatureChart summary={summary} />
          </StaggerItem>
          <StaggerItem className="dashboard-stagger-item dashboard-stagger-item-panel">
            <PlatformOnboardingPanel summary={summary} permissions={permissions} />
          </StaggerItem>
        </Stagger>
      </section>
      <section aria-label="Tenant momentum and lead health">
        <Stagger className="dashboard-context-grid dashboard-context-grid-platform" stagger={0.07} once>
          <StaggerItem className="dashboard-stagger-item dashboard-stagger-item-panel">
            <TenantHighlightsPanel summary={summary} permissions={permissions} />
          </StaggerItem>
          <StaggerItem className="dashboard-stagger-item dashboard-stagger-item-panel">
            <LeadStatusPanel summary={summary} />
          </StaggerItem>
        </Stagger>
      </section>
      <Reveal y={12} once>
        <SupportingMetricsPanel summary={summary} />
      </Reveal>
    </div>
  );
}
