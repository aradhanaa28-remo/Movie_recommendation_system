# Handover Checklist (DB owner ticks everything before announcing "database v1.0")

- [ ] Fresh clone + docs/database/SETUP.md only -> `npm run setup` works
- [ ] `npm test` passes completely (output pasted in TEST_REPORT.md)
- [ ] Migrations and seed run twice with no change (covered by the tests)
- [ ] Every catalogue query has a header and sample params; QUERY_CATALOGUE.md regenerated
- [ ] API_TO_QUERY_MAP.md covers every endpoint in docs/04-api-requirements.md
- [ ] No secrets in the repository; `.env.example` is complete
- [ ] A teammate followed SETUP.md on their own machine successfully
- [ ] Release tagged: `git tag db-v1.0 && git push --tags`
