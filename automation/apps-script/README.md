# Navigator certificate sync (Google Apps Script)

This folder contains the source for the Gmail-to-GitHub certificate workflow.

## Safety model

- Gmail is queried for certificate-related message subjects.
- The scanner reads message headers and MIME attachment filenames only.
- It does **not** read message bodies or download attachments.
- Potential matches are stored in the private Apps Script property `NAVIGATOR_PENDING_CERTIFICATES`.
- Nothing is published automatically from a subject match.
- A person must verify the credential and call `approveCertificateCandidate()` with clean public metadata.
- Public records contain only issuer, title, type, date, a short description and an optional verification URL.
- Email addresses, Gmail message IDs, credential IDs and attachment files are never added to the public JSON.

The initial filtering excludes common promotional patterns, including certificate-course advertisements and newsletters. Filtering is a convenience, not proof that a credential is genuine.

## Deploy to the existing Apps Script project

The source in this repository is not automatically installed into Google Apps Script. To update the existing project:

1. Open the **Navigator Certificate Sync** Apps Script project.
2. Replace `Code.gs` with this folder's `Code.gs`.
3. Update the project manifest using this folder's `appsscript.json`.
4. Confirm the Advanced Gmail service (Gmail API v1) is enabled.
5. Review the requested scopes: Gmail read-only, Apps Script trigger management and external requests.
6. Store the GitHub token in **Project Settings → Script Properties**, under `NAVIGATOR_GITHUB_TOKEN`. Never put it in source code, GitHub files, logs or chat.
7. Add `NAVIGATOR_GITHUB_BRANCH` with value `portfolio-build`.
8. Run `scanCertificateEmails` once and inspect the execution log.
9. Run `installDailyCertificateScan` once to schedule daily scans.

Use a fine-grained GitHub token restricted to `fibra-01/navigator`, with Contents read/write permission only. Because this grants write access to a public website repository, have a parent/guardian review the permission and setup. Do not share the token.

## Verify and publish a candidate

1. Run `getPendingCertificateCandidates` and inspect the candidate metadata in the Apps Script execution log.
2. Independently verify the certificate with the issuer or official credential page.
3. Only then call:

```javascript
approveCertificateCandidate(
  'PRIVATE_GMAIL_MESSAGE_ID_FROM_PENDING_QUEUE',
  'Public certificate title',
  'Issuing organization',
  'Month DD, YYYY',
  'https://official-verification-page.example/'
);
```

Use an empty string for the verification URL if none exists. Do not publish private credential numbers or upload certificate PDFs without a separate, deliberate decision.

The function updates `src/data/certificates.json` on `portfolio-build`. The GitHub Pages workflow then builds and deploys the site after the branch receives the update.

## Current limitations

- The first occurrence from a new issuer requires human verification; this prevents promotional email from becoming a public credential.
- This workflow has not been installed or authorized in the live Apps Script project merely by adding these files to GitHub.
- GitHub Pages deployment must be enabled for the repository, and the Actions workflow must complete successfully.
