/**
 * Navigator Certificate Sync
 *
 * Scans Gmail message headers and attachment names only.
 * It does not read message bodies or download attachments.
 * Candidates are queued for explicit verification; nothing is published
 * until approveCertificateCandidate() is called with confirmed public metadata.
 *
 * Required Script Properties:
 *   NAVIGATOR_GITHUB_TOKEN       Fine-grained token for fibra-01/navigator,
 *                               Contents: Read and write
 *   NAVIGATOR_GITHUB_BRANCH     portfolio-build
 *
 * Enable the Advanced Gmail service (Gmail API v1).
 */

const NAVIGATOR_CONFIG = Object.freeze({
  owner: 'fibra-01',
  repository: 'navigator',
  dataPath: 'src/data/certificates.json',
  defaultBranch: 'portfolio-build',
  maxResults: 50,
  pendingProperty: 'NAVIGATOR_PENDING_CERTIFICATES',
  scanQuery: 'newer_than:2y {subject:certificate subject:certification subject:achievement subject:completion}'
});

function scanCertificateEmails() {
  const props = PropertiesService.getScriptProperties();
  const pending = readPendingCandidates_();
  const knownIds = new Set(pending.map(item => item.messageId));
  const response = Gmail.Users.Messages.list('me', {
    q: NAVIGATOR_CONFIG.scanQuery,
    maxResults: NAVIGATOR_CONFIG.maxResults
  });
  const messages = response.messages || [];
  let scanned = 0;
  let queued = 0;
  let excluded = 0;

  messages.forEach(message => {
    if (knownIds.has(message.id)) return;
    scanned++;
    try {
      const full = Gmail.Users.Messages.get('me', message.id, { format: 'full' });
      const headers = (full.payload && full.payload.headers) || [];
      const header = name => {
        const item = headers.find(h => String(h.name).toLowerCase() === name.toLowerCase());
        return item ? item.value : '';
      };
      const subject = header('Subject');
      const from = header('From');
      const date = header('Date');
      const attachmentNames = [];
      collectAttachmentNames_(full.payload, attachmentNames);

      if (!isLikelyCertificate_(subject, from, attachmentNames)) {
        excluded++;
        return;
      }

      pending.push({
        messageId: message.id,
        subject: subject.slice(0, 240),
        sender: extractEmail_(from),
        receivedDate: date,
        attachmentNames: attachmentNames.slice(0, 10),
        detectedAt: new Date().toISOString(),
        status: 'needs-verification'
      });
      knownIds.add(message.id);
      queued++;
    } catch (error) {
      console.error('Could not inspect one message: ' + String(error));
    }
  });

  props.setProperty(NAVIGATOR_CONFIG.pendingProperty, JSON.stringify(pending.slice(-200)));
  console.log(JSON.stringify({
    scanned: scanned,
    queuedForVerification: queued,
    excludedAsUnlikely: excluded,
    pendingTotal: pending.length,
    note: 'No email body or attachment content was read or published.'
  }));
}

function installDailyCertificateScan() {
  const existing = ScriptApp.getProjectTriggers();
  existing.forEach(trigger => {
    if (trigger.getHandlerFunction() === 'scanCertificateEmails') {
      ScriptApp.deleteTrigger(trigger);
    }
  });
  ScriptApp.newTrigger('scanCertificateEmails').timeBased().everyDays(1).atHour(7).create();
  console.log('Daily certificate scan scheduled. The first run requires Gmail authorization.');
}

function getPendingCertificateCandidates() {
  const pending = readPendingCandidates_();
  console.log(JSON.stringify(pending, null, 2));
  return pending;
}

/**
 * Publish only after the certificate has been independently checked.
 * Supply clean public metadata; never pass email bodies, message IDs,
 * private credential IDs, or attachment contents into the public record.
 */
function approveCertificateCandidate(messageId, publicTitle, issuer, issuedOn, verificationUrl) {
  if (!messageId || !publicTitle || !issuer || !issuedOn) {
    throw new Error('messageId, publicTitle, issuer and issuedOn are required.');
  }
  const pending = readPendingCandidates_();
  const candidate = pending.find(item => item.messageId === messageId);
  if (!candidate) throw new Error('Candidate not found in the pending verification queue.');

  const title = String(publicTitle).trim().slice(0, 180);
  const safeIssuer = String(issuer).trim().slice(0, 100);
  const date = String(issuedOn).trim().slice(0, 40);
  const url = String(verificationUrl || '').trim();
  if (url && !/^https:\/\//i.test(url) && !/^mailto:/i.test(url)) {
    throw new Error('Verification link must use https:// or mailto:, or be blank.');
  }

  const digest = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    messageId,
    Utilities.Charset.UTF_8
  );
  const stableId = 'gmail-' + digest.map(byte => ('0' + ((byte + 256) % 256).toString(16)).slice(-2)).join('').slice(0, 20);
  const record = {
    id: stableId,
    issuer: safeIssuer.toUpperCase(),
    type: 'CERTIFICATE',
    title: title,
    description: 'Certificate issued by ' + safeIssuer + '.',
    issuedOn: date,
    verificationUrl: url,
    verificationLabel: url ? 'Verify credential' : ''
  };

  updatePublicCertificateData_(record);
  candidate.status = 'published';
  candidate.publicRecordId = stableId;
  PropertiesService.getScriptProperties().setProperty(
    NAVIGATOR_CONFIG.pendingProperty,
    JSON.stringify(pending)
  );
  console.log('Published verified public metadata: ' + stableId);
}

function updatePublicCertificateData_(record) {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty('NAVIGATOR_GITHUB_TOKEN');
  const branch = props.getProperty('NAVIGATOR_GITHUB_BRANCH') || NAVIGATOR_CONFIG.defaultBranch;
  if (!token) throw new Error('Missing NAVIGATOR_GITHUB_TOKEN in Script Properties.');

  const api = 'https://api.github.com/repos/' + NAVIGATOR_CONFIG.owner + '/' +
    NAVIGATOR_CONFIG.repository + '/contents/' + NAVIGATOR_CONFIG.dataPath;
  const headers = {
    Authorization: 'Bearer ' + token,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28'
  };
  const getResponse = UrlFetchApp.fetch(api + '?ref=' + encodeURIComponent(branch), {
    method: 'get', headers: headers, muteHttpExceptions: true
  });
  if (getResponse.getResponseCode() !== 200) {
    throw new Error('GitHub read failed (' + getResponse.getResponseCode() + ').');
  }
  const file = JSON.parse(getResponse.getContentText());
  const currentText = Utilities.newBlob(
    Utilities.base64Decode((file.content || '').replace(/\s/g, ''))
  ).getDataAsString('UTF-8');
  const certificates = JSON.parse(currentText);
  if (!Array.isArray(certificates)) throw new Error('Certificate data file is not an array.');
  if (certificates.some(item => item.id === record.id)) {
    console.log('Duplicate certificate ignored: ' + record.id);
    return;
  }
  certificates.push(record);
  const encoded = Utilities.base64Encode(
    Utilities.newBlob(JSON.stringify(certificates, null, 2), 'application/json').getBytes()
  );
  const payload = {
    message: 'Publish verified certificate metadata',
    content: encoded,
    sha: file.sha,
    branch: branch
  };
  const putResponse = UrlFetchApp.fetch(api, {
    method: 'put',
    contentType: 'application/json',
    headers: headers,
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });
  if (putResponse.getResponseCode() < 200 || putResponse.getResponseCode() >= 300) {
    throw new Error('GitHub update failed (' + putResponse.getResponseCode() + ').');
  }
}

function readPendingCandidates_() {
  const raw = PropertiesService.getScriptProperties().getProperty(NAVIGATOR_CONFIG.pendingProperty);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Pending queue was invalid JSON; starting with an empty queue.');
    return [];
  }
}

function collectAttachmentNames_(part, output) {
  if (!part) return;
  if (part.filename) output.push(String(part.filename).slice(0, 180));
  (part.parts || []).forEach(child => collectAttachmentNames_(child, output));
}

function isLikelyCertificate_(subject, from, attachmentNames) {
  const text = String(subject || '').toLowerCase();
  const sender = String(from || '').toLowerCase();
  const excluded = [
    /newsletter/, /unsubscribe/, /earn .* certificate/, /certificate courses/,
    /new .* certificate courses/, /explore edx/, /upgrade to earn/,
    /college standout/, /promotional/, /limited.time/, /discount/
  ];
  if (excluded.some(pattern => pattern.test(text))) return false;
  const explicitSubject = /(your certificate|certificate is available|certificate of completion|certificate awarded|you.?ve earned.*certificate|certification completed|certificate for)/i.test(subject || '');
  const certificatePdf = attachmentNames.some(name => /\.(pdf)$/i.test(name) && /(cert|certificate|credential|diploma)/i.test(name));
  const knownEventPattern = /(stem2connect|saylor)/i.test(sender) && /(certificate|certification)/i.test(text);
  return explicitSubject || certificatePdf || knownEventPattern;
}

function extractEmail_(from) {
  const match = String(from || '').match(/<([^>]+)>/);
  return (match ? match[1] : String(from || '')).trim().slice(0, 180);
}
