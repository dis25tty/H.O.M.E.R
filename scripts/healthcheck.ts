export {};

const port = Number(process.env.PORT || 4317);
const response = await fetch(`http://127.0.0.1:${port}/api/state`, {
  signal: AbortSignal.timeout(10000),
});
if (!response.ok) throw new Error(`HOMER returned HTTP ${response.status}`);
const d = await response.json();
console.log(
  JSON.stringify(
    {
      url: `http://127.0.0.1:${port}`,
      timezone: d.profile.timezone,
      localAIEnabled: d.profile.ollama,
      gmailConnected: d.gmailStatus.connected,
      resumes: d.resume.length,
      jobs: d.job.length,
      backendRoles: d.job.filter((j: any) => j.fit.roleRelevant).length,
      eligibleBackendRoles: d.job.filter((j: any) => j.fit.eligible).length,
      careerFactsAwaitReview: d.careerEvidence.needsConfirmation,
      sourceStatuses: d.discovery.providers.map((p: any) => ({
        name: p.name,
        state: p.state,
      })),
      transactions: d.transaction.length,
      curriculumModules: d.curriculum.length,
      studySessions: d.study.length,
      failedTasks: d.tasks.filter((t: any) => t.state === "failed").length,
    },
    null,
    2,
  ),
);
