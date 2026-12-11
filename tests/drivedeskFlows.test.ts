import assert from 'node:assert/strict';

// Browser global shims required before importing storage.ts
const store = new Map<string, string>();
const dispatchedEvents: string[] = [];

(globalThis as any).localStorage = {
  getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
  setItem: (k: string, v: string) => {
    store.set(k, String(v));
  },
  removeItem: (k: string) => {
    store.delete(k);
  },
  clear: () => {
    store.clear();
  },
};

(globalThis as any).window = {
  localStorage: (globalThis as any).localStorage,
  dispatchEvent: (ev: { type?: string }) => {
    dispatchedEvents.push(ev?.type || 'event');
    return true;
  },
};

if (typeof (globalThis as any).CustomEvent === 'undefined') {
  (globalThis as any).CustomEvent = class {
    type: string;
    detail: any;
    constructor(type: string, init?: { detail?: any }) {
      this.type = type;
      this.detail = init?.detail;
    }
  };
}

import { db } from '../src/lib/storage';

async function runTests() {
  // Ensure clean deterministic starting state
  store.clear();
  db.ensureInitialized(true, false);

  const packages = db.getPackages(true);
  const pkg8000 = packages.find((p) => p.fee === 8000) || packages[0];
  assert.ok(pkg8000, 'Expected default ₹8,000 (or first active) package');

  // -------------------------------------------------------------------------
  // 1. Regular course enquiry converts to the correct matched package
  // -------------------------------------------------------------------------
  const regularEnq = db.addEnquiry({
    full_name: 'Rohan Regular',
    phone: '9800011122',
    service_type: 'training',
    package_id: pkg8000.id,
    course_interest: pkg8000.name,
    source: 'direct',
  });
  const regularCand = await db.convertEnquiryToCandidateAsync(regularEnq.id, 'staff');
  const regularEnrs = db.getEnrollments(regularCand.id);
  assert.equal(regularEnrs.length, 1);
  assert.equal(regularEnrs[0].package_id, pkg8000.id);
  assert.equal(regularEnrs[0].agreed_fee, pkg8000.fee);
  assert.equal(regularEnrs[0].discount_amount, 0);
  console.log('PASS 1: Regular course enquiry converts to matched package with regular fee');

  // -------------------------------------------------------------------------
  // 2. Birthday Month Offer on ₹8,000 package -> ₹7,200 fee & snapshot invariance
  // -------------------------------------------------------------------------
  const bdayOffer = db.getOfferBySlugOrId('birthday-month', true);
  assert.ok(bdayOffer, 'Birthday Month offer must be published by default');
  assert.equal(bdayOffer.status, 'published');
  assert.equal(bdayOffer.discount_percent, 10);

  const bdayEnq = db.addEnquiry({
    full_name: 'Meera Birthday',
    phone: '9800022233',
    service_type: 'training',
    package_id: pkg8000.id,
    course_interest: pkg8000.name,
    offer_id: bdayOffer.id,
    offer_slug: bdayOffer.slug,
    offer_title: bdayOffer.title,
    source: 'whatsapp',
  });
  const bdayCand = await db.convertEnquiryToCandidateAsync(bdayEnq.id, 'admin', {
    packageId: pkg8000.id,
    offerIdOrSlug: 'birthday-month',
    offerEligibilityConfirmed: true,
    dateOfBirth: '1999-05-14',
    initialPayment: { amount: 3000, mode: 'upi', remarks: 'Booking deposit' },
  });
  const bdayEnr = db.getEnrollments(bdayCand.id)[0];
  const bdayStats = db.calculateEnrollmentStats(bdayEnr.id);
  assert.equal(bdayEnr.original_fee, 8000);
  assert.equal(bdayEnr.discount_amount, 800);
  assert.equal(bdayEnr.agreed_fee, 7200);
  assert.equal(bdayStats.amount_paid, 3000);
  assert.equal(bdayStats.balance, 4200);

  // CMS edit later MUST preserve earlier enrolment snapshot
  db.updateOffer(bdayOffer.id, { discount_percent: 20, title: 'Updated Birthday 20%' }, 'admin');
  const bdayEnrAfterCmsEdit = db.getEnrollmentById(bdayEnr.id)!;
  assert.equal(bdayEnrAfterCmsEdit.agreed_fee, 7200);
  assert.equal(bdayEnrAfterCmsEdit.offer_title, 'Birthday Month Offer');
  // Restore 10% for subsequent clarity
  db.updateOffer(bdayOffer.id, { discount_percent: 10, title: 'Birthday Month Offer' }, 'admin');
  console.log('PASS 2: Birthday ₹8,000 -> ₹7,200 fee, ₹4,200 balance, snapshot preserved across CMS edits');

  // -------------------------------------------------------------------------
  // 3. Licence Renewal Assistance: no training enrolment, idempotent case,
  //    30-day due window, unknown expiry access, and completion history
  // -------------------------------------------------------------------------
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 10);
  const dueStr = dueDate.toISOString().slice(0, 10);

  const renewalEnq = db.addEnquiry({
    full_name: 'Suresh Renewal',
    phone: '9800033344',
    service_type: 'licence_renewal',
    course_interest: 'Licence Renewal Assistance',
    licence_expiry_date: dueStr,
    expiry_unknown: false,
    source: 'direct',
  });
  assert.equal(db.isRenewalEnquiry(renewalEnq), true);

  await assert.rejects(
    () => db.convertEnquiryToCandidateAsync(renewalEnq.id, 'admin'),
    /Licence Renewal/i,
    'Renewal-only enquiry must NEVER create a training enrolment'
  );

  const case1 = db.startRenewalFromEnquiry(renewalEnq.id, 'staff');
  const case2 = db.startRenewalFromEnquiry(renewalEnq.id, 'staff');
  assert.equal(case1.id, case2.id, 'Repeated Start Renewal clicks must return the same case');
  assert.equal(db.getCandidates(true).some((c) => c.mobile === '9800033344'), false);

  const dueCases = db.getDueRenewalCases();
  assert.ok(dueCases.some((c) => c.id === case1.id && !c.isOverdue && c.daysRemaining <= 30));

  // Unknown expiry case remains accessible
  const unknownEnq = db.addEnquiry({
    full_name: 'Anita UnknownExp',
    phone: '9800044455',
    service_type: 'licence_renewal',
    expiry_unknown: true,
  });
  const unknownCase = db.startRenewalFromEnquiry(unknownEnq.id, 'staff');
  assert.ok(db.getUnknownExpiryRenewalCases().some((c) => c.id === unknownCase.id));

  // Admin marks renewal complete with new future expiry date (+3 years)
  const futureYear = new Date().getFullYear() + 3;
  const nextExp = `${futureYear}-08-20`;
  const completedCase = db.completeRenewalCase(
    case1.id,
    {
      completionDate: new Date().toISOString().slice(0, 10),
      newExpiryDate: nextExp,
      licenceNumber: 'DL-14202600099',
      notes: 'Renewed cleanly via RTO',
    },
    'admin'
  );
  assert.equal(completedCase.licence_expiry_date, nextExp);
  assert.equal(completedCase.history.length, 1);
  assert.equal(completedCase.history[0].previous_expiry_date, dueStr);
  assert.equal(completedCase.history[0].new_expiry_date, nextExp);
  assert.equal(completedCase.last_completed_at, new Date().toISOString().slice(0, 10));
  // Verify next 30-day reminder window works from the NEW expiry date!
  const reminderProbe = new Date(`${nextExp}T00:00:00Z`);
  reminderProbe.setDate(reminderProbe.getDate() - 15);
  const reminderProbeStr = reminderProbe.toISOString().slice(0, 10);
  assert.ok(
    db.getDueRenewalCases(reminderProbeStr).some((c) => c.id === case1.id && c.daysRemaining === 15),
    'Next reminder must calculate from new expiry date'
  );
  assert.equal(
    db.getDueRenewalCases().some((c) => c.id === case1.id),
    false,
    'Completed renewal with new expiry 3 years ahead should leave current 30-day due list'
  );
  console.log('PASS 3: Licence Renewal 1-to-1 idempotent case, unknown expiry, and completion history');

  // -------------------------------------------------------------------------
  // 4. Draft offers stay private (even when opened via campaign URL) & Friend/Pay-in-2/Schedule/Route
  // -------------------------------------------------------------------------
  const draftRouteOffer = db.getOfferBySlugOrId('everyday-route', true);
  assert.equal(draftRouteOffer, undefined, 'Draft offer must NOT resolve in published-only lookup');

  // Simulate an older legacy localStorage enquiry with no attribution or service_type fields
  const existingEnqs = JSON.parse(localStorage.getItem('gem_enquiries') || '[]');
  existingEnqs.push({
    id: 'legacy-enq-1',
    full_name: 'Legacy Lead',
    phone: '9800055566',
    course_interest: pkg8000.name,
    status: 'new',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
  localStorage.setItem('gem_enquiries', JSON.stringify(existingEnqs));

  // Instagram campaign lead targeting draft everyday-route still saves lead at regular terms
  const igEnq = db.addEnquiry({
    full_name: 'Kavya Instagram',
    phone: '9800066677',
    service_type: 'training',
    package_id: pkg8000.id,
    course_interest: pkg8000.name,
    source: 'instagram',
    campaign: 'local-route',
    offer_id: null,
    offer_slug: null,
    offer_title: null,
  });
  db.updateEnquiryStatus(igEnq.id, 'contacted', 'Called once on IG lead', 'staff');
  const contactedIg = db.getEnquiryById(igEnq.id)!;
  assert.ok(contactedIg.contacted_at, 'Contacted timestamp must be set');

  const igCand = await db.convertEnquiryToCandidateAsync(igEnq.id, 'staff', {
    packageId: pkg8000.id,
  });
  const igEnqAfter = db.getEnquiryById(igEnq.id)!;
  assert.ok(igEnqAfter.contacted_at, 'Contacted history must be preserved after conversion');
  assert.equal(igCand.source, 'instagram');
  assert.equal(igCand.campaign, 'local-route');

  const report = db.getCampaignAttributionSummary();
  const igRow = report.groups.find(
    (g) => g.source === 'instagram' && g.campaign === 'local-route'
  );
  assert.ok(igRow, 'Instagram campaign row must exist in Reports');
  assert.equal(igRow.uniqueTrainingEnquiries, 1);
  assert.equal(igRow.enquiriesContacted, 1);
  assert.equal(igRow.trainingAdmissions, 1);
  assert.equal(igRow.conversionRate, 100);
  assert.equal(igRow.renewalEnquiries, 0);

  const unknownRow = report.groups.find((g) => g.source === 'Unknown');
  assert.ok(unknownRow && unknownRow.uniqueTrainingEnquiries >= 1, 'Legacy lead grouped under Unknown');
  assert.equal(
    report.totals.renewalEnquiries,
    2,
    'Both renewal enquiries must stay separate from training admissions'
  );
  console.log('PASS 4 & 5: Draft privacy, Instagram campaign preserved & appears once, Renewals separate');

  // -------------------------------------------------------------------------
  // 5B. Friend & Family validation + pairing discount + 24h Schedule Change + Everyday Route
  // -------------------------------------------------------------------------
  assert.throws(
    () => db.updateOffer('offer-friend-family', { status: 'published' }, 'admin'),
    /fixed discount amount/i,
    'Publishing Friend/Family without amount > 0 must be blocked'
  );
  db.updateOffer('offer-friend-family', { discount_amount: 500, status: 'published' }, 'admin');
  const f1 = await db.createCandidateWithEnrollmentAsync(
    { full_name: 'Friend One', mobile: '9800077701', joining_date: '2026-12-01', status: 'active' },
    {
      package_id: pkg8000.id,
      total_classes: pkg8000.total_classes,
      total_fee: pkg8000.fee,
      discount_amount: 0,
      offer_id: 'offer-friend-family',
      offer_slug: 'friend-family',
      offer_benefit_type: 'fixed_discount',
      friend_discount_amount: 500,
      friend_discount_applied: false,
      start_date: '2026-12-01',
    },
    undefined,
    'admin'
  );
  const f2 = await db.createCandidateWithEnrollmentAsync(
    { full_name: 'Friend Two', mobile: '9800077702', joining_date: '2026-12-01', status: 'active' },
    {
      package_id: pkg8000.id,
      total_classes: pkg8000.total_classes,
      total_fee: pkg8000.fee,
      discount_amount: 0,
      offer_id: 'offer-friend-family',
      offer_slug: 'friend-family',
      offer_benefit_type: 'fixed_discount',
      friend_discount_amount: 500,
      friend_discount_applied: false,
      start_date: '2026-12-01',
    },
    undefined,
    'admin'
  );
  const linked = db.linkFriendEnrollments(f1.enrollment.id, f2.enrollment.id, 'admin');
  assert.equal(linked.enrollmentA.discount_amount, 500);
  assert.equal(linked.enrollmentB.discount_amount, 500);
  assert.equal(linked.enrollmentA.agreed_fee, pkg8000.fee - 500);
  // Idempotent re-linking must NOT double-apply the discount
  const relinked = db.linkFriendEnrollments(f1.enrollment.id, f2.enrollment.id, 'admin');
  assert.equal(relinked.enrollmentA.discount_amount, 500, 'Friend discount must only apply once');
  assert.equal(relinked.enrollmentB.discount_amount, 500, 'Friend discount must only apply once');

  // Schedule change & Everyday route appointment checks
  if (db.getInstructors().length === 0) {
    localStorage.setItem(
      'gem_instructors',
      JSON.stringify([
        {
          id: 'inst-test-1',
          name: 'Test Instructor Ramesh',
          mobile: '9800000011',
          licence_number: 'DL-INST-01',
          working_start_time: '06:00',
          working_end_time: '20:00',
          status: 'active',
          joining_date: '2025-01-01',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      ])
    );
  }
  if (db.getVehicles().length === 0) {
    db.createVehicle(
      {
        registration_number: 'KA-01-TEST-01',
        type: 'car',
        model: 'Maruti Dzire',
        status: 'available',
      },
      'admin'
    );
  }
  const insts = db.getInstructors();
  const vehs = db.getVehicles();
  const farDateObj = new Date();
  farDateObj.setDate(farDateObj.getDate() + 5);
  const farDate = farDateObj.toISOString().slice(0, 10);
  const movedDateObj = new Date();
  movedDateObj.setDate(movedDateObj.getDate() + 6);
  const movedDate = movedDateObj.toISOString().slice(0, 10);

  db.updateOffer('offer-schedule-change', { status: 'published' }, 'admin');
  const schedCand = await db.createCandidateWithEnrollmentAsync(
    { full_name: 'Sched Learner', mobile: '9800088801', joining_date: '2026-12-01', status: 'active' },
    {
      package_id: pkg8000.id,
      total_classes: pkg8000.total_classes,
      total_fee: pkg8000.fee,
      discount_amount: 0,
      schedule_change_allowed: true,
      everyday_route_allowed: true,
      start_date: '2026-12-01',
    },
    undefined,
    'admin'
  );
  const app = db.createAppointment(
    {
      candidate_id: schedCand.candidate.id,
      enrollment_id: schedCand.enrollment.id,
      instructor_id: insts[0].id,
      vehicle_id: vehs[0].id,
      appointment_date: farDate,
      start_time: '09:00',
      end_time: '09:30',
      status: 'booked',
    },
    'staff'
  );
  // Enforce >= 24h notice: trying with only 2 hours notice MUST throw
  const tooLateIso = new Date(
    new Date(`${farDate}T09:00:00`).getTime() - 2 * 60 * 60 * 1000
  ).toISOString();
  assert.throws(
    () => db.useOneTimeScheduleChange(app.id, movedDate, '10:00', '10:30', 'Too late', 'staff', tooLateIso),
    /24 hours/i,
    'Must enforce at least 24 hours notice'
  );

  const movedApp = db.useOneTimeScheduleChange(app.id, movedDate, '10:00', '10:30', 'Morning work', 'staff');
  assert.equal(movedApp.appointment_date, movedDate);
  assert.equal(movedApp.schedule_change_benefit_used, true);
  assert.equal(db.getEnrollmentById(schedCand.enrollment.id)!.schedule_change_used, true);
  assert.throws(
    () => db.useOneTimeScheduleChange(app.id, movedDate, '11:00', '11:30', 'Second try', 'staff'),
    /already used/i
  );

  const routedApp = db.updateAppointmentCustomRoute(
    app.id,
    { routeRequested: 'Home -> Indiranagar Metro', approvalStatus: 'approved', approvedBy: insts[0].name },
    'staff'
  );
  assert.equal(routedApp.custom_route_requested, 'Home -> Indiranagar Metro');
  assert.equal(routedApp.custom_route_approval_status, 'approved');
  assert.equal(db.getEnrollmentById(schedCand.enrollment.id)!.total_classes, pkg8000.total_classes);
  console.log('PASS 5B: Friend discount pairing, 24h Schedule Change, Everyday Route approval invariants');

  // -------------------------------------------------------------------------
  // 6. Operational Reset preserves Admin config (Packages, Offers, Settings)
  //    while clearing operational records including Renewal Cases
  // -------------------------------------------------------------------------
  const customPkg = db.createPackage({
    name: 'Custom Reset-Preserved Course',
    vehicle_type: 'car',
    total_classes: 25,
    fee: 9500,
    validity_days: 90,
    description: 'Isolated test package',
    is_active: true,
  });
  db.updateOffer('offer-birthday-month', { badge: 'Saved Across Reset' }, 'admin');
  db.clearAllData();

  assert.equal(db.getCandidates(true).length, 0);
  assert.equal(db.getEnrollments().length, 0);
  assert.equal(db.getEnquiries().length, 0);
  assert.equal(db.getRenewalCases().length, 0, 'Operational reset must clear renewal_cases');
  assert.ok(
    db.getPackages(true).some((p) => p.id === customPkg.id),
    'Operational reset must preserve Admin packages'
  );
  assert.equal(
    db.getOfferBySlugOrId('birthday-month')?.badge,
    'Saved Across Reset',
    'Operational reset must preserve Admin Offers CMS config'
  );
  console.log('PASS 6: Operational reset clears renewal cases & leads while preserving Admin CMS & packages');

  // -------------------------------------------------------------------------
  // 7. Two-Installment 50/50 Plan keeps total fee unchanged +
  //    Refresh / cross-session persistence via localStorage reload
  // -------------------------------------------------------------------------
  db.updateOffer('offer-pay-in-two', { status: 'published' }, 'admin');
  const splitOffer = db.getOfferBySlugOrId('pay-in-two', true)!;
  const splitPricing = db.calculateOfferPricing({ offer: splitOffer, originalFee: 8000 });
  assert.equal(splitPricing.originalFee, 8000);
  assert.equal(splitPricing.discountAmount, 0);
  assert.equal(splitPricing.agreedFee, 8000);
  assert.equal(splitPricing.paymentPlan, 'two_installments');

  const splitEnq = db.addEnquiry({
    full_name: 'Vikram SplitPlan',
    phone: '9800099900',
    service_type: 'training',
    package_id: pkg8000.id,
    course_interest: pkg8000.name,
    offer_id: splitOffer.id,
    offer_slug: splitOffer.slug,
    offer_title: splitOffer.title,
    source: 'facebook',
  });
  const splitCand = await db.convertEnquiryToCandidateAsync(splitEnq.id, 'admin', {
    packageId: pkg8000.id,
    offerIdOrSlug: 'pay-in-two',
    initialPayment: { amount: 4000, mode: 'upi', remarks: 'First 50% installment' },
  });
  const reloadedEnr = db.getEnrollments(splitCand.id)[0];
  const reloadedStats = db.calculateEnrollmentStats(reloadedEnr.id);
  assert.equal(reloadedEnr.payment_plan, 'two_installments');
  assert.equal(reloadedStats.net_fee, 8000);
  assert.equal(reloadedStats.amount_paid, 4000);
  assert.equal(reloadedStats.balance, 4000);
  console.log('PASS 7: Pay-in-Two 50%/50% fee invariant & balance tracking across reload');

  // -------------------------------------------------------------------------
  // 8. Video Gallery Catalog & Legacy Cache Hydration
  // -------------------------------------------------------------------------
  localStorage.removeItem('gem_videos');
  const freshVideos = db.getVideos(true);
  const v1 = freshVideos.find((v) => v.id === 'video-01');
  const v2 = freshVideos.find((v) => v.id === 'video-02');
  const v3 = freshVideos.find((v) => v.id === 'video-03');
  assert.equal(v1?.videoUrl, '/videos/school-video-01.mp4?v=2');
  assert.equal(v1?.posterUrl, '/videos/school-video-01.jpg?v=2');
  assert.equal(v2?.videoUrl, '/videos/school-video-02.mp4?v=2');
  assert.equal(v3?.videoUrl, '/videos/school-video-03.mp4?v=2');

  // Simulate older cached localStorage gem_videos (both empty & unversioned builtin) + custom Admin URL
  localStorage.setItem(
    'gem_videos',
    JSON.stringify([
      { id: 'video-01', order: 1, title: 'School video 01', duration: '0:05', orientation: 'portrait', status: 'published', featuredOnHomepage: true, videoUrl: '/videos/school-video-01.mp4' },
      { id: 'video-02', order: 2, title: 'Custom Admin Clip', duration: '0:30', orientation: 'portrait', status: 'published', featuredOnHomepage: true, videoUrl: '/videos/custom.mp4' },
    ])
  );
  const hydratedVideos = db.getVideos(true);
  assert.equal(hydratedVideos.find((v) => v.id === 'video-01')?.videoUrl, '/videos/school-video-01.mp4?v=2');
  assert.equal(hydratedVideos.find((v) => v.id === 'video-01')?.duration, '0:25');
  assert.equal(hydratedVideos.find((v) => v.id === 'video-02')?.videoUrl, '/videos/custom.mp4');
  console.log('PASS 8: Video gallery defaults & cached video hydration');

  // -------------------------------------------------------------------------
  // 9. Website Settings (Call/WhatsApp numbers & Role Guard)
  // -------------------------------------------------------------------------
  const currentLanding = db.getLandingConfig();
  assert.throws(
    () => db.saveLandingConfig({ ...currentLanding, phone: '+91 90000 11111' }, 'staff'),
    /Only Admin/
  );
  const updatedLanding = db.saveLandingConfig(
    {
      ...currentLanding,
      phone: '+91 90000 11111',
      whatsappNumber: '+919000011111',
    },
    'admin'
  );
  assert.equal(updatedLanding.phone, '+91 90000 11111');
  assert.ok(Boolean(updatedLanding.updated_at));
  assert.equal(db.getLandingConfig().phone, '+91 90000 11111');
  assert.equal(db.getLandingConfig().whatsappNumber, '+919000011111');
  console.log('PASS 9: Website CMS phone & WhatsApp settings persistence & Admin role guard');
}

runTests().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
