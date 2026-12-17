import { buildQrSvgMarkup } from '../components/QrCodeSvg';
import { AppEnv } from '../config/env';

export interface HealthCardPdfParams {
  patientId: string;
  familyId?: string;
  name: string;
  mobile?: string;
  age?: number;
  gender?: string;
  bloodGroup?: string;
  city?: string;
  photoUri?: string;
  logoUri?: string;
  verifyUrl: string;
  isActive: boolean;
  isSeniorCitizen?: boolean;
  cardVersion?: number;
}

function escapeHtml(raw?: string | number | null): string {
  if (raw === undefined || raw === null) return '';
  return String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildHealthCardPrintHtml(params: HealthCardPdfParams): string {
  const {
    patientId,
    familyId,
    name,
    mobile,
    age,
    gender,
    bloodGroup,
    city,
    photoUri,
    logoUri,
    verifyUrl,
    isActive,
    isSeniorCitizen,
    cardVersion = 1,
  } = params;

  const qrSvg = buildQrSvgMarkup(
    verifyUrl,
    110,
    isActive ? '#004D26' : '#64748B',
    '#FFFFFF'
  );
  const resolvedLogoUrl = logoUri || `${AppEnv.webBaseUrl}/Dr.Jhatka.png`;
  const cleanDigits = (mobile || '').replace(/\D/g, '').slice(-10);
  const formattedMobile = cleanDigits.length === 10 ? `+91 ${cleanDigits}` : mobile || '';
  const ageGender = [age !== undefined ? `${age} Yrs` : null, gender || null]
    .filter(Boolean)
    .join(' • ');

  const avatarBlock = photoUri
    ? `<img src="${escapeHtml(photoUri)}" alt="${escapeHtml(name)}" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display='none';this.nextElementSibling.style.display='flex';" /><div style="display:none;width:100%;height:100%;align-items:center;justify-content:center;font-size:11px;font-weight:800;color:#006837;text-align:center;">DJM<br/>ID</div>`
    : `<div style="font-size:11px;font-weight:800;color:#006837;text-align:center;">DJM<br/>ID</div>`;

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    @page { size: A4 portrait; margin: 16mm; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      background: #ffffff;
      color: #111827;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 18px;
      padding: 12px 0;
    }
    .doc-head {
      text-align: center;
      margin-bottom: 4px;
    }
    .doc-title { font-size: 16px; font-weight: 800; color: #004d26; }
    .doc-sub { font-size: 11px; color: #64748b; margin-top: 2px; }
    .side-label {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 1px;
      text-transform: uppercase;
      color: #6b7280;
      margin-bottom: 6px;
      text-align: center;
    }
    .card {
      position: relative;
      width: 514px;
      height: 324px;
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid #d1d5db;
      background: linear-gradient(135deg, #ffffff 0%, #f6fbf8 60%, #e7f7ee 100%);
      box-shadow: 0 8px 20px rgba(0, 77, 38, 0.08);
      page-break-inside: avoid;
    }
    .card-back {
      background: linear-gradient(135deg, #ffffff 0%, #f7fcf9 70%, #ebf9f1 100%);
    }
    .front-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      padding: 14px 20px 6px 20px;
    }
    .logo { height: 40px; max-width: 180px; object-fit: contain; }
    .logo-fallback {
      display: none;
      font-size: 14px;
      font-weight: 900;
      color: #006837;
    }
    .badge-top-right {
      background: #006837;
      color: #ffffff;
      padding: 6px 16px;
      border-bottom-left-radius: 14px;
      border-top-right-radius: 12px;
      margin-right: -20px;
      margin-top: -14px;
      text-align: center;
    }
    .badge-top-right .tiny {
      display: block;
      font-size: 8.5px;
      font-weight: 700;
      letter-spacing: 1px;
      color: #a7f3d0;
    }
    .badge-top-right .main {
      display: block;
      font-size: 12px;
      font-weight: 900;
      letter-spacing: 0.5px;
    }
    .front-body {
      display: flex;
      align-items: center;
      padding: 8px 20px;
      gap: 14px;
    }
    .avatar-box {
      width: 78px;
      height: 88px;
      border-radius: 12px;
      border: 2px solid #006837;
      background: #ecfdf5;
      overflow: hidden;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .details-col {
      flex: 1;
      font-size: 10.5px;
      line-height: 1.45;
    }
    .detail-row {
      display: flex;
      align-items: center;
      margin-bottom: 4px;
    }
    .detail-label { width: 72px; color: #4b5563; font-weight: 600; }
    .detail-colon { width: 10px; color: #4b5563; }
    .detail-val { flex: 1; font-weight: 800; color: #111827; }
    .id-pill {
      display: inline-block;
      background: #dcfce7;
      color: #006837;
      font-weight: 900;
      padding: 1px 6px;
      border-radius: 4px;
      letter-spacing: 0.4px;
    }
    .qr-col {
      width: 128px;
      display: flex;
      flex-direction: column;
      align-items: center;
      flex-shrink: 0;
    }
    .qr-box {
      background: #ffffff;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      padding: 5px;
      text-align: center;
    }
    .qr-caption {
      display: block;
      font-size: 7.5px;
      font-weight: 800;
      color: #4b5563;
      margin-top: 2px;
      letter-spacing: 0.4px;
    }
    .status-pill {
      margin-top: 6px;
      width: 100%;
      text-align: center;
      padding: 3px 8px;
      border-radius: 999px;
      font-size: 9.5px;
      font-weight: 900;
      color: #ffffff;
      background: ${isActive ? '#006837' : '#dc2626'};
      letter-spacing: 0.8px;
    }
    .bottom-strip {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      background: linear-gradient(90deg, #004d26 0%, #006837 50%, #004d26 100%);
      color: #ffffff;
      padding: 7px 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 8.5px;
      font-weight: 600;
    }
    .back-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 14px 20px 10px 20px;
      border-bottom: 1px solid #d1fae5;
    }
    .priority-pill {
      background: #ecfdf5;
      border: 1px solid #a7f3d0;
      color: #006837;
      border-radius: 999px;
      padding: 4px 12px;
      font-size: 10.5px;
      font-weight: 800;
    }
    .back-body {
      display: flex;
      padding: 14px 20px;
      gap: 14px;
    }
    .back-left {
      flex: 1.3;
      padding-right: 10px;
    }
    .back-heading {
      font-size: 11px;
      font-weight: 800;
      color: #004d26;
      text-transform: uppercase;
      letter-spacing: 0.6px;
      margin-bottom: 6px;
    }
    .back-list {
      padding-left: 15px;
      font-size: 9.5px;
      color: #374151;
      line-height: 1.6;
      font-weight: 500;
    }
    .back-id-note {
      margin-top: 10px;
      font-size: 8.5px;
      color: #6b7280;
      font-family: monospace;
    }
    .back-right {
      flex: 1;
      border-left: 1px solid #d1fae5;
      padding-left: 14px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 10px;
      font-size: 10.5px;
    }
    .contact-item strong { display: block; color: #111827; font-size: 11px; }
    .contact-item span { display: block; color: #6b7280; font-size: 8.5px; }
  </style>
</head>
<body>
  <div class="doc-head">
    <div class="doc-title">Dr Jhatka Medicare · Free Digital Health Card (v${cardVersion})</div>
    <div class="doc-sub">PVC Print-Ready Front &amp; Back · Verify at ${escapeHtml(verifyUrl)}</div>
  </div>

  <div>
    <div class="side-label">Front Side</div>
    <div class="card">
      <div class="front-top">
        <div>
          <img src="${escapeHtml(resolvedLogoUrl)}" class="logo" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" />
          <span class="logo-fallback">Dr Jhatka Medicare</span>
        </div>
        <div class="badge-top-right">
          <span class="tiny">LIFETIME</span>
          <span class="main">FREE HEALTH CARD</span>
        </div>
      </div>

      <div class="front-body">
        <div class="avatar-box">${avatarBlock}</div>
        <div class="details-col">
          <div class="detail-row">
            <div class="detail-label">Name</div><div class="detail-colon">:</div>
            <div class="detail-val">${escapeHtml(name)}</div>
          </div>
          <div class="detail-row">
            <div class="detail-label">Patient ID</div><div class="detail-colon">:</div>
            <div class="detail-val"><span class="id-pill">${escapeHtml(patientId)}</span></div>
          </div>
          ${
            familyId
              ? `<div class="detail-row"><div class="detail-label">Family ID</div><div class="detail-colon">:</div><div class="detail-val"><span class="id-pill">${escapeHtml(familyId)}</span></div></div>`
              : ''
          }
          ${
            formattedMobile
              ? `<div class="detail-row"><div class="detail-label">Mobile</div><div class="detail-colon">:</div><div class="detail-val">${escapeHtml(formattedMobile)}</div></div>`
              : ''
          }
          ${
            ageGender
              ? `<div class="detail-row"><div class="detail-label">Age / Sex</div><div class="detail-colon">:</div><div class="detail-val">${escapeHtml(ageGender)}</div></div>`
              : ''
          }
          ${
            bloodGroup
              ? `<div class="detail-row"><div class="detail-label">Blood Group</div><div class="detail-colon">:</div><div class="detail-val" style="color:#dc2626;">${escapeHtml(bloodGroup)}</div></div>`
              : ''
          }
        </div>
        <div class="qr-col">
          <div class="qr-box">
            ${qrSvg}
            <span class="qr-caption">SCAN TO VERIFY</span>
          </div>
          <div class="status-pill">${isActive ? 'ACTIVE' : 'INACTIVE'}</div>
        </div>
      </div>

      <div class="bottom-strip">
        <div>Health Check-up · Physiotherapy Guidance · Special Offers${isSeniorCitizen ? ' · Senior Citizen*' : ''}</div>
        <div style="font-style:italic;color:#d1fae5;">Speed, Care &amp; Trust — All in One</div>
      </div>
    </div>
  </div>

  <div>
    <div class="side-label">Back Side</div>
    <div class="card card-back">
      <div class="back-top">
        <div>
          <img src="${escapeHtml(resolvedLogoUrl)}" class="logo" style="height:34px;" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" />
          <span class="logo-fallback">Dr Jhatka Medicare</span>
        </div>
        <div class="priority-pill">♥ Your Health Our Priority</div>
      </div>

      <div class="back-body">
        <div class="back-left">
          <div class="back-heading">Important Information:</div>
          <ol class="back-list">
            <li>This card is a healthcare identification &amp; benefits card.</li>
            <li>Benefits are subject to applicable terms.</li>
            <li>Not a treatment guarantee or insurance card.</li>
            <li>Please keep this card for future services.</li>
          </ol>
          <div class="back-id-note">ID: ${escapeHtml(patientId)} • Lifetime Permanent</div>
        </div>

        <div class="back-right">
          <div class="contact-item">
            <strong>+91 87077 90677</strong>
            <span>WhatsApp / Helpline</span>
          </div>
          <div class="contact-item">
            <strong>www.drjhatka.com</strong>
            <span>Official Website</span>
          </div>
          <div class="contact-item">
            <strong>${escapeHtml(city ? `${city}, Uttar Pradesh, India` : 'Lucknow, Uttar Pradesh, India')}</strong>
            <span>Service Hub</span>
          </div>
        </div>
      </div>

      <div class="bottom-strip">
        <div>♥ People | Care | Community | Better Health for Lucknow</div>
        <div style="font-style:italic;color:#d1fae5;">Speed, Care &amp; Trust — All in One</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}
