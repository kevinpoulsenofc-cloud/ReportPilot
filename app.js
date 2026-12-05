/* =====================================================================
   ReportPilot — Personal Social Media Reporting & Case Management
   Single-user, local-only. No network calls, no libraries, no login.
   Data: localStorage key "reportpilot.master.v1".
   Evidence file bytes: IndexedDB database "reportpilot-evidence".
   The app NEVER submits reports automatically. Official pages are
   opened for the USER to submit manually. No mass reporting, no
   CAPTCHA bypass, no fabricated evidence or confirmations.
   ===================================================================== */
'use strict';

/* ---------------- 1. CONSTANTS: platforms, categories, statuses ---------------- */

var PLATFORMS = [
  { name: 'Facebook',  url: 'https://www.facebook.com/help/174210519303259', host: 'facebook.com' },
  { name: 'Instagram', url: 'https://help.instagram.com/192435014247952', host: 'instagram.com' },
  { name: 'TikTok',    url: 'https://support.tiktok.com/en/safety-hc/report-a-problem', host: 'tiktok.com' },
  { name: 'YouTube',   url: 'https://support.google.com/youtube/answer/2802027', host: 'youtube.com' },
  { name: 'X',         url: 'https://help.x.com/en/safety-and-security/report-abusive-behavior', host: 'x.com' },
  { name: 'Telegram',  url: 'https://telegram.org/faq', host: 'telegram.org' },
  { name: 'WhatsApp',  url: 'https://www.whatsapp.com/contact', host: 'whatsapp.com' },
  { name: 'Snapchat',  url: 'https://help.snapchat.com/hc/en-us/articles/7012386695956-How-do-I-report-abuse-or-illegal-content-on-Snapchat', host: 'snapchat.com' },
  { name: 'Reddit',    url: 'https://support.reddithelp.com/hc/en-us/articles/360043513151-What-should-I-do-if-I-see-something-I-don-t-like-or-think-breaks-the-rules', host: 'reddit.com' },
  { name: 'Pinterest', url: 'https://help.pinterest.com/en/article/report-something-on-pinterest', host: 'pinterest.com' },
  { name: 'LinkedIn',  url: 'https://www.linkedin.com/help/linkedin/answer/a1347205', host: 'linkedin.com' },
  { name: 'Other',     url: '', host: '' }
];

var CATEGORIES = [
  { key: 'fake', en: 'Fake Account', bn: 'ফেক অ্যাকাউন্ট', subs: [
    { en: 'Fake identity', bn: 'ভুয়া পরিচয়' },
    { en: 'Fake personal profile', bn: 'ভুয়া ব্যক্তিগত প্রোফাইল' },
    { en: 'Fake business profile', bn: 'ভুয়া ব্যবসায়িক প্রোফাইল' },
    { en: 'Fake organization', bn: 'ভুয়া সংস্থা' },
    { en: 'Fake celebrity or public figure account', bn: 'ভুয়া সেলিব্রিটি বা জনপ্রিয় ব্যক্তির অ্যাকাউন্ট' } ] },
  { key: 'impersonation', en: 'Impersonation', bn: 'ছদ্মবেশ / পরিচয় নকল', subs: [
    { en: 'Someone pretending to be me', bn: 'কেউ আমার ছদ্মবেশ ধরেছে' },
    { en: 'Someone copying my identity', bn: 'কেউ আমার পরিচয় নকল করছে' },
    { en: 'Someone using my photographs', bn: 'কেউ আমার ছবি ব্যবহার করছে' },
    { en: 'Someone copying my page or brand', bn: 'কেউ আমার পেজ বা ব্র্যান্ড নকল করছে' },
    { en: 'Someone impersonating another person with authorization or documented complaint', bn: 'অনুমতি বা নথিভুক্ত অভিযোগসহ অন্য ব্যক্তির ছদ্মবেশ' } ] },
  { key: 'harassment', en: 'Harassment', bn: 'হয়রানি', subs: [
    { en: 'Repeated targeted harassment', bn: 'বারবার লক্ষ্য করে হয়রানি' },
    { en: 'Cyberbullying', bn: 'সাইবার বুলিং' },
    { en: 'Threatening messages', bn: 'হুমকিমূলক বার্তা' },
    { en: 'Abusive content', bn: 'অশালীন কনটেন্ট' },
    { en: 'Targeted humiliation', bn: 'লক্ষ্য করে অপমান' },
    { en: 'Non-consensual sharing of private images', bn: 'সম্মতি ছাড়া ব্যক্তিগত ছবি শেয়ার' } ] },
  { key: 'scam', en: 'Scam and Fraud', bn: 'প্রতারণা ও জালিয়াতি', subs: [
    { en: 'Fake investment schemes', bn: 'ভুয়া বিনিয়োগ স্কিম' },
    { en: 'Financial scams', bn: 'আর্থিক প্রতারণা' },
    { en: 'Phishing', bn: 'ফিশিং' },
    { en: 'Fraudulent accounts', bn: 'প্রতারণামূলক অ্যাকাউন্ট' },
    { en: 'Fake business pages', bn: 'ভুয়া ব্যবসায়িক পেজ' },
    { en: 'Impersonation scams', bn: 'ছদ্মবেশী প্রতারণা' } ] },
  { key: 'privacy', en: 'Privacy Violations', bn: 'গোপনীয়তা লঙ্ঘন', subs: [
    { en: 'Personal information exposure', bn: 'ব্যক্তিগত তথ্য প্রকাশ' },
    { en: 'Private photographs shared without consent', bn: 'সম্মতি ছাড়া ব্যক্তিগত ছবি শেয়ার' },
    { en: 'Doxxing', bn: 'ডক্সিং' },
    { en: 'Unauthorized personal information publication', bn: 'অননুমোদিত ব্যক্তিগত তথ্য প্রকাশ' } ] },
  { key: 'copyright', en: 'Copyright and Intellectual Property', bn: 'কপিরাইট ও মেধাস্বত্ব', subs: [
    { en: 'Unauthorized use of photographs', bn: 'ছবির অননুমোদিত ব্যবহার' },
    { en: 'Stolen videos', bn: 'চুরি করা ভিডিও' },
    { en: 'Reuploaded original content', bn: 'আসল কনটেন্ট পুনরায় আপলোড' },
    { en: 'Brand impersonation', bn: 'ব্র্যান্ডের ছদ্মবেশ' },
    { en: 'Other documented intellectual property violations', bn: 'অন্যান্য নথিভুক্ত মেধাস্বত্ব লঙ্ঘন' } ] },
  { key: 'other', en: 'Other Policy Violations', bn: 'অন্যান্য নীতি লঙ্ঘন', subs: [
    { en: 'Spam', bn: 'স্প্যাম' },
    { en: 'Harmful content', bn: 'ক্ষতিকর কনটেন্ট' },
    { en: 'Prohibited content', bn: 'নিষিদ্ধ কনটেন্ট' },
    { en: 'Platform-specific policy violations', bn: 'প্ল্যাটফর্ম-নির্দিষ্ট নীতি লঙ্ঘন' } ] }
];

var STATUSES = [
  { en: 'Draft', bn: 'খসড়া' },
  { en: 'Ready to Submit', bn: 'জমা দিতে প্রস্তুত' },
  { en: 'Submitted', bn: 'জমা দেওয়া হয়েছে' },
  { en: 'Submission Confirmation Recorded', bn: 'জমার নিশ্চিতকরণ সংরক্ষিত' },
  { en: 'Under Review', bn: 'পর্যালোচনাধীন' },
  { en: 'Additional Information Requested', bn: 'অতিরিক্ত তথ্য চাওয়া হয়েছে' },
  { en: 'Resolved', bn: 'সমাধান হয়েছে' },
  { en: 'Rejected', bn: 'প্রত্যাখ্যাত' },
  { en: 'Appealed', bn: 'আপিল করা হয়েছে' },
  { en: 'Closed', bn: 'বন্ধ' }
];

var PRIORITIES = [
  { en: 'Low', bn: 'কম' },
  { en: 'Medium', bn: 'মাঝারি' },
  { en: 'High', bn: 'উচ্চ' },
  { en: 'Urgent', bn: 'জরুরি' }
];

var VERIF_OUTCOMES = [
  { key: 'unknown', en: 'Status unknown', bn: 'অবস্থা অজানা' },
  { key: 'still-active', en: 'Account still active', bn: 'অ্যাকাউন্ট এখনো সক্রিয়' },
  { key: 'unavailable', en: 'Account unavailable', bn: 'অ্যাকাউন্ট পাওয়া যাচ্ছে না' },
  { key: 'suspended', en: 'Account suspended', bn: 'অ্যাকাউন্ট স্থগিত' },
  { key: 'removed', en: 'Account removed', bn: 'অ্যাকাউন্ট সরানো হয়েছে' },
  { key: 'content-removed', en: 'Content removed', bn: 'কনটেন্ট সরানো হয়েছে' },
  { key: 'unable-to-verify', en: 'Unable to verify', bn: 'যাচাই করা যায়নি' }
];

/* Platform guides: static reference data, not user-editable. */
var PLATFORM_GUIDES = [
  { platform: 'Facebook', officialUrl: PLATFORMS[0].url, lastVerifiedAt: '2026-10-31',
    categories: ['Fake Account', 'Impersonation', 'Harassment', 'Scam and Fraud', 'Privacy Violations', 'Copyright and Intellectual Property'],
    en: 'Use the report link on the profile, Page, post or photo itself, or the Help Center reporting flow. Keep screenshots and the exact profile/post URLs.',
    bn: 'প্রোফাইল, পেজ, পোস্ট বা ছবির উপরেই রিপোর্ট লিংক ব্যবহার করুন, অথবা হেল্প সেন্টারের রিপোর্টিং ফ্লো অনুসরণ করুন। স্ক্রিনশট ও সঠিক URL সংরক্ষণ করুন।' },
  { platform: 'Instagram', officialUrl: PLATFORMS[1].url, lastVerifiedAt: '2026-10-31',
    categories: ['Fake Account', 'Impersonation', 'Harassment', 'Privacy Violations', 'Copyright and Intellectual Property'],
    en: 'Report from the profile menu (three dots) or the post options. For impersonation, use the in-app impersonation report and keep proof of your identity ready.',
    bn: 'প্রোফাইল মেনু (তিন ডট) বা পোস্ট অপশন থেকে রিপোর্ট করুন। ছদ্মবেশের ক্ষেত্রে অ্যাপের ভেতরের impersonation রিপোর্ট ব্যবহার করুন এবং পরিচয়ের প্রমাণ প্রস্তুত রাখুন।' },
  { platform: 'TikTok', officialUrl: PLATFORMS[2].url, lastVerifiedAt: '2026-10-31',
    categories: ['Fake Account', 'Impersonation', 'Harassment', 'Scam and Fraud', 'Privacy Violations'],
    en: 'Report from the video or profile share/report menu. Save the video link, username and screenshots before reporting.',
    bn: 'ভিডিও বা প্রোফাইলের শেয়ার/রিপোর্ট মেনু থেকে রিপোর্ট করুন। রিপোর্টের আগে ভিডিও লিংক, ইউজারনেম ও স্ক্রিনশট সংরক্ষণ করুন।' },
  { platform: 'YouTube', officialUrl: PLATFORMS[3].url, lastVerifiedAt: '2026-10-31',
    categories: ['Impersonation', 'Harassment', 'Privacy Violations', 'Copyright and Intellectual Property', 'Spam'],
    en: 'Report a video, comment or channel from its report menu. Copyright claims use the dedicated copyright complaint process; keep your original work evidence ready.',
    bn: 'ভিডিও, কমেন্ট বা চ্যানেলের রিপোর্ট মেনু থেকে রিপোর্ট করুন। কপিরাইটের জন্য আলাদা কপিরাইট অভিযোগ প্রক্রিয়া ব্যবহার করুন; আসল কাজের প্রমাণ প্রস্তুত রাখুন।' },
  { platform: 'X', officialUrl: PLATFORMS[4].url, lastVerifiedAt: '2026-10-31',
    categories: ['Fake Account', 'Impersonation', 'Harassment', 'Scam and Fraud', 'Privacy Violations'],
    en: 'Report from the post or profile menu. For impersonation, X asks for identification details in its impersonation form; keep them ready.',
    bn: 'পোস্ট বা প্রোফাইল মেনু থেকে রিপোর্ট করুন। ছদ্মবেশের ক্ষেত্রে X-এর ফর্মে পরিচয়ের তথ্য চাওয়া হয়; সেগুলো প্রস্তুত রাখুন।' },
  { platform: 'Telegram', officialUrl: PLATFORMS[5].url, lastVerifiedAt: '2026-10-31',
    categories: ['Fake Account', 'Impersonation', 'Scam and Fraud', 'Spam'],
    en: 'Report inside the app from the chat or channel menu, or use the FAQ/support contact. Telegram has no public web report form for most cases; in-app reporting is the official route.',
    bn: 'অ্যাপের ভেতরে চ্যাট বা চ্যানেল মেনু থেকে রিপোর্ট করুন, অথবা FAQ/সাপোর্ট যোগাযোগ ব্যবহার করুন। বেশিরভাগ ক্ষেত্রে টেলিগ্রামের পাবলিক ওয়েব রিপোর্ট ফর্ম নেই; অ্যাপের ভেতরের রিপোর্টই অফিসিয়াল পথ।' },
  { platform: 'WhatsApp', officialUrl: PLATFORMS[6].url, lastVerifiedAt: '2026-10-31',
    categories: ['Impersonation', 'Harassment', 'Scam and Fraud', 'Spam'],
    en: 'Report and block from within the chat. Keep the phone number, chat screenshots and message dates.',
    bn: 'চ্যাটের ভেতর থেকেই রিপোর্ট ও ব্লক করুন। ফোন নম্বর, চ্যাটের স্ক্রিনশট ও বার্তার তারিখ সংরক্ষণ করুন।' },
  { platform: 'Snapchat', officialUrl: PLATFORMS[7].url, lastVerifiedAt: '2026-10-31',
    categories: ['Impersonation', 'Harassment', 'Privacy Violations', 'Spam'],
    en: 'Report a Snap, Story or account from inside the app, or use the support article. Save usernames, dates and screenshots quickly because Snaps disappear.',
    bn: 'অ্যাপের ভেতর থেকে Snap, Story বা অ্যাকাউন্ট রিপোর্ট করুন, অথবা সাপোর্ট আর্টিকেল ব্যবহার করুন। Snap মুছে যায়, তাই ইউজারনেম, তারিখ ও স্ক্রিনশট দ্রুত সংরক্ষণ করুন।' },
  { platform: 'Reddit', officialUrl: PLATFORMS[8].url, lastVerifiedAt: '2026-10-31',
    categories: ['Impersonation', 'Harassment', 'Privacy Violations', 'Spam', 'Copyright and Intellectual Property'],
    en: 'Report the post or comment, or use the report form linked from the Help Center. For impersonation and copyright, Reddit has dedicated forms.',
    bn: 'পোস্ট বা কমেন্ট রিপোর্ট করুন, অথবা হেল্প সেন্টারের রিপোর্ট ফর্ম ব্যবহার করুন। ছদ্মবেশ ও কপিরাইটের জন্য রেডিটের আলাদা ফর্ম আছে।' },
  { platform: 'Pinterest', officialUrl: PLATFORMS[9].url, lastVerifiedAt: '2026-10-31',
    categories: ['Fake Account', 'Impersonation', 'Spam', 'Copyright and Intellectual Property'],
    en: 'Report a Pin, board or profile from its menu. Copyright claims use the DMCA process described in the Help Center.',
    bn: 'Pin, বোর্ড বা প্রোফাইলের মেনু থেকে রিপোর্ট করুন। কপিরাইটের অভিযোগে হেল্প সেন্টারে বর্ণিত DMCA প্রক্রিয়া ব্যবহার করুন।' },
  { platform: 'LinkedIn', officialUrl: PLATFORMS[10].url, lastVerifiedAt: '2026-10-31',
    categories: ['Fake Account', 'Impersonation', 'Harassment', 'Scam and Fraud'],
    en: 'Report a profile, post or message from its menu. Keep the profile URL and screenshots; LinkedIn reviews fake-profile reports through its Help Center flow.',
    bn: 'প্রোফাইল, পোস্ট বা বার্তার মেনু থেকে রিপোর্ট করুন। প্রোফাইল URL ও স্ক্রিনশট রাখুন; লিংকডইন হেল্প সেন্টার ফ্লোর মাধ্যমে ভুয়া প্রোফাইল রিপোর্ট পর্যালোচনা করে।' },
  { platform: 'Other', officialUrl: '', lastVerifiedAt: '2026-10-31',
    categories: ['Fake Account', 'Impersonation', 'Harassment', 'Scam and Fraud', 'Privacy Violations', 'Copyright and Intellectual Property', 'Other Policy Violations'],
    en: 'Find the platform’s own Help Center or safety page and use its official reporting flow. Do not use unofficial third-party reporting sites.',
    bn: 'সংশ্লিষ্ট প্ল্যাটফর্মের নিজস্ব হেল্প সেন্টার বা সেফটি পেজ খুঁজে তার অফিসিয়াল রিপোর্টিং ফ্লো ব্যবহার করুন। অনানুষ্ঠানিক তৃতীয় পক্ষের রিপোর্টিং সাইট ব্যবহার করবেন না।' }
];

/* ---------------- 2. I18N DICTIONARY ---------------- */

var I18N = {
  bn: {
    tagline: 'ব্যক্তিগত রিপোর্ট ডেস্ক',
    footer_note: 'ReportPilot একটি ব্যক্তিগত কেস অর্গানাইজার। রিপোর্ট নিজে জমা দিতে হয় অফিসিয়াল চ্যানেলে; অ্যাপ কখনো স্বয়ংক্রিয়ভাবে রিপোর্ট পাঠায় না।',
    nav_dashboard: 'ড্যাশবোর্ড', nav_platforms: 'প্ল্যাটফর্ম', nav_fake: 'ফেক অ্যাকাউন্ট সেন্টার',
    nav_create: 'রিপোর্ট তৈরি', nav_evidence: 'এভিডেন্স সেন্টার', nav_generator: 'রিপোর্ট জেনারেটর',
    nav_tracker: 'সাবমিশন ট্র্যাকার', nav_followups: 'ফলো-আপ সেন্টার', nav_history: 'কেস হিস্ট্রি',
    nav_analytics: 'অ্যানালিটিক্স', nav_backup: 'ব্যাকআপ ও রিস্টোর', nav_settings: 'সেটিংস',
    dash_title: 'ড্যাশবোর্ড', dash_sub: 'আপনার সব কেসের লাইভ সারাংশ — সব সংখ্যা সংরক্ষিত রেকর্ড থেকে হিসাব করা হয়।',
    stat_total: 'মোট কেস', stat_fake: 'ফেক অ্যাকাউন্ট', stat_impersonation: 'ছদ্মবেশ', stat_harassment: 'হয়রানি',
    stat_scam: 'প্রতারণা/জালিয়াতি', stat_privacy: 'গোপনীয়তা লঙ্ঘন', stat_copyright: 'কপিরাইট',
    stat_draft: 'খসড়া', stat_ready: 'জমা দিতে প্রস্তুত', stat_submitted: 'জমা দেওয়া', stat_review: 'পর্যালোচনাধীন',
    stat_resolved: 'সমাধান হয়েছে', stat_rejected: 'প্রত্যাখ্যাত', stat_pending_fu: 'ফলো-আপ বাকি',
    recent_cases: 'সাম্প্রতিক কেস', recent_updated: 'সম্প্রতি আপডেট হয়েছে', high_priority: 'উচ্চ অগ্রাধিকারের কেস',
    upcoming_fu: 'আসন্ন ফলো-আপ', overdue_fu: 'মেয়াদ পেরিয়ে গেছে', platform_stats: 'প্ল্যাটফর্ম অনুযায়ী পরিসংখ্যান',
    monthly_subs: 'মাসিক জমার ধারা (শেষ ৬ মাস)', search_placeholder: 'ইউজারনেম, URL, কেস ID, বিবরণ দিয়ে খুঁজুন…',
    jump_history: 'কেস হিস্ট্রিতে দেখুন',
    plat_title: 'সোশ্যাল প্ল্যাটফর্ম', plat_sub: 'প্রতিটি প্ল্যাটফর্মের নিজস্ব ড্যাশবোর্ড, ক্যাটাগরি, অফিসিয়াল রিপোর্টিং লিংক ও নির্দেশনা।',
    plat_cases: 'কেস', plat_official: 'অফিসিয়াল রিপোর্টিং পেজ', plat_instructions: 'রিপোর্টিং নির্দেশনা',
    plat_new_report: 'এই প্ল্যাটফর্মের জন্য নতুন রিপোর্ট', plat_last_verified: 'নির্দেশনা সর্বশেষ যাচাই',
    plat_no_cases: 'এই প্ল্যাটফর্মে এখনো কোনো কেস নেই।', plat_back: 'সব প্ল্যাটফর্মে ফিরুন',
    plat_find_help: 'প্ল্যাটফর্মের নিজস্ব হেল্প সেন্টার থেকে অফিসিয়াল রিপোর্টিং পেজ খুঁজুন।',
    f_platform: 'প্ল্যাটফর্ম', f_category: 'রিপোর্ট ক্যাটাগরি', f_subcategory: 'সাব-ক্যাটাগরি',
    f_username: 'টার্গেট অ্যাকাউন্টের ইউজারনেম', f_target_url: 'টার্গেট প্রোফাইল URL', f_content_url: 'টার্গেট পোস্ট/ভিডিও URL',
    f_content_id: 'টার্গেট কনটেন্ট ID', f_victim_url: 'ভুক্তভোগী/আসল অ্যাকাউন্টের URL (যদি থাকে)',
    f_incident_date: 'ঘটনার তারিখ', f_incident_time: 'ঘটনার সময় (জানা থাকলে)', f_country: 'দেশ / প্রাসঙ্গিক এখতিয়ার (যদি থাকে)',
    f_description: 'বিস্তারিত তথ্যভিত্তিক বিবরণ', f_policy: 'প্রাসঙ্গিক প্ল্যাটফর্ম নীতি ক্যাটাগরি',
    f_priority: 'অগ্রাধিকার', f_notes: 'ব্যক্তিগত নোট', f_status: 'রিপোর্টের অবস্থা',
    f_submission_date: 'জমার তারিখ', f_confirmation: 'অফিসিয়াল নিশ্চিতকরণ/রেফারেন্স নম্বর',
    f_followup_date: 'ফলো-আপের তারিখ', f_followup_notes: 'ফলো-আপ নোট', f_appeal_deadline: 'আপিলের শেষ তারিখ (জানা থাকলে)',
    f_evidence_files: 'এভিডেন্স ফাইল সংযুক্ত করুন (ছবি/ভিডিও)', f_screenshots: 'স্ক্রিনশট রেফারেন্স (প্রতি লাইনে একটি URL)',
    f_videos: 'ভিডিও রেফারেন্স (প্রতি লাইনে একটি URL)', f_extra_urls: 'অতিরিক্ত এভিডেন্স URL (প্রতি লাইনে একটি)',
    f_kind: 'এভিডেন্সের ধরন', f_save: 'সংরক্ষণ করুন', f_cancel: 'বাতিল', f_update: 'আপডেট করুন',
    create_title: 'নতুন রিপোর্ট তৈরি', edit_title: 'রিপোর্ট সম্পাদনা', create_sub: 'শুধু যাচাইযোগ্য সত্য তথ্য লিখুন। অনুমান বা অসমর্থিত অভিযোগ এড়িয়ে চলুন।',
    required: 'আবশ্যক', optional: 'ঐচ্ছিক',
    val_platform: 'প্ল্যাটফর্ম বেছে নিন।', val_category: 'ক্যাটাগরি বেছে নিন।',
    val_description: 'বিবরণ কমপক্ষে ৪০ অক্ষরের হতে হবে।',
    val_url_needed: 'টার্গেট প্রোফাইল URL বা কনটেন্ট URL — অন্তত একটি দিতে হবে।',
    val_url_bad: 'URL সঠিক নয়। http:// বা https:// দিয়ে শুরু হতে হবে।',
    val_url_mismatch: 'সতর্কতা: URL-এর ঠিকানা নির্বাচিত প্ল্যাটফর্মের সঙ্গে মিলছে না। ভুল প্ল্যাটফর্ম বেছে নিয়ে থাকলে ঠিক করুন।',
    val_platform_url: 'প্ল্যাটফর্মের URL-এর সঙ্গে মিলছে না',
    ev_title: 'এভিডেন্স সেন্টার', ev_sub: 'সব কেসের প্রমাণ এক জায়গায়। মূল ফাইল কখনো পরিবর্তন করা হয় না।',
    ev_upload: 'ফাইল আপলোড', ev_url_add: 'URL এভিডেন্স যোগ করুন', ev_filename: 'ফাইলের নাম', ev_size: 'আকার',
    ev_added: 'যোগের তারিখ', ev_desc: 'বিবরণ', ev_kind: 'ধরন', ev_original: 'মূল (Original)', ev_annotated: 'সম্পাদিত কপি (Annotated)',
    ev_preview: 'প্রিভিউ', ev_remove: 'মুছুন', ev_export_list: 'এভিডেন্স তালিকা এক্সপোর্ট (JSON)',
    ev_duplicate_warn: 'এই কেসে একই ফাইল ইতিমধ্যে আছে। ডুপ্লিকেট যোগ করা হয়নি। আগের ফাইল:',
    ev_type_error: 'শুধু ছবি বা ভিডিও ফাইল যোগ করা যাবে।', ev_size_error: 'ফাইল ৫০ MB-এর বেশি হতে পারবে না।',
    ev_no_case: 'প্রথমে একটি কেস বেছে নিন।', ev_filter_case: 'কেস দিয়ে ফিল্টার', ev_search_ph: 'ফাইলের নাম বা বিবরণ দিয়ে খুঁজুন…',
    ev_hash: 'SHA-256 / হ্যাশ', ev_hash_fallback: 'ফলব্যাক হ্যাশ (FNV-1a)', ev_url_label: 'এভিডেন্স URL', ev_case_label: 'কেস',
    ev_confirm_remove: 'এই এভিডেন্সটি স্থায়ীভাবে মুছবেন?', ev_file_label: 'ফাইল', ev_download: 'ডাউনলোড',
    q_score: 'কোয়ালিটি স্কোর', q_checklist: 'সম্পূর্ণতার চেকলিস্ট',
    q_disclaimer: 'কোয়ালিটি স্কোর শুধু সম্পূর্ণতা মাপে। এটি প্ল্যাটফর্মের পদক্ষেপের পূর্বাভাস নয়।',
    q_cat: 'সঠিক ক্যাটাগরি নির্বাচিত', q_url: 'বৈধ টার্গেট URL', q_desc: 'পরিষ্কার তথ্যভিত্তিক বিবরণ',
    q_evidence: 'প্রাসঙ্গিক এভিডেন্স সংযুক্ত', q_date: 'ঘটনার তারিখ ও প্রেক্ষাপট', q_policy: 'নীতির প্রাসঙ্গিকতা',
    q_suggest: 'উন্নতির পরামর্শ',
    gen_title: 'রিপোর্ট জেনারেটর', gen_sub: 'কেসের আসল তথ্য দিয়ে নিরপেক্ষ, পেশাদার অভিযোগপত্র তৈরি করুন। কোনো তথ্য বানানো হয় না।',
    gen_pick_case: 'কেস বেছে নিন', gen_lang: 'অভিযোগের ভাষা', gen_format: 'ফরম্যাট',
    gen_short: 'সংক্ষিপ্ত অভিযোগ', gen_detailed: 'বিস্তারিত অভিযোগ', gen_formal: 'আনুষ্ঠানিক অভিযোগ',
    gen_followup: 'ফলো-আপ বার্তা', gen_appeal: 'আপিল বার্তা',
    gen_output: 'তৈরি অভিযোগপত্র (সম্পাদনা করা যাবে)', gen_run: 'অভিযোগপত্র তৈরি করুন', gen_copy: 'কপি করুন', gen_copied: 'কপি হয়েছে',
    gen_open_official: 'অফিসিয়াল পেজ খুলুন', gen_missing: 'অনুপস্থিত তথ্য',
    gen_missing_note: 'নিচের তথ্যগুলো কেসে নেই — এগুলো ছাড়া অভিযোগপত্র অসম্পূর্ণ থাকবে। অনুমান দিয়ে পূরণ করা হয়নি।',
    tr_title: 'সাবমিশন ট্র্যাকার', tr_sub: 'প্রতিটি কেসের জমা ও অবস্থার ইতিহাস। জমা আপনি নিজে অফিসিয়াল পেজে দেবেন — অ্যাপ শুধু রেকর্ড রাখে।',
    tr_record: 'জমা রেকর্ড করুন', tr_status_change: 'অবস্থা পরিবর্তন', tr_channel: 'অফিসিয়াল চ্যানেল (URL)',
    tr_submitted_at: 'জমার তারিখ ও সময়', tr_response: 'প্ল্যাটফর্মের জবাব', tr_sub_status: 'জমার অবস্থা',
    tr_notes: 'নোট', tr_timeline: 'টাইমলাইন', tr_prev: 'আগের অবস্থা', tr_new: 'নতুন অবস্থা', tr_save: 'সংরক্ষণ করুন',
    tr_no_submissions: 'এখনো কোনো জমার রেকর্ড নেই।', tr_platform_response: 'প্ল্যাটফর্মের জবাব (যদি থাকে)',
    fu_title: 'ফলো-আপ সেন্টার', fu_sub: 'ফলো-আপের তারিখ ও জবাব ট্র্যাক করুন। প্ল্যাটফর্ম জবাব না দিলে বারবার একই রিপোর্ট পাঠাবেন না — প্ল্যাটফর্মের প্রকাশিত ফলো-আপ ও আপিল পদ্ধতি অনুসরণ করুন।',
    fu_add: 'ফলো-আপ যোগ করুন', fu_due: 'নির্ধারিত তারিখ', fu_notes: 'নোট', fu_complete: 'সম্পন্ন করুন',
    fu_completed: 'সম্পন্ন', fu_response: 'প্ল্যাটফর্মের জবাব রেকর্ড করুন', fu_overdue: 'মেয়াদোত্তীর্ণ',
    fu_upcoming: 'আসন্ন', fu_none: 'কোনো ফলো-আপ নেই।', fu_case: 'কেস', fu_mark_done: 'সম্পন্ন হিসেবে চিহ্নিত',
    fu_appeal_deadline: 'আপিলের শেষ তারিখ', fu_response_saved: 'জবাব সংরক্ষিত হয়েছে।',
    h_title: 'কেস হিস্ট্রি', h_sub: 'সব কেস খুঁজুন, ফিল্টার করুন ও পরিচালনা করুন।',
    h_search_ph: 'ইউজারনেম, URL, কেস ID, ক্যাটাগরি, রেফারেন্স, বিবরণ…',
    h_filter_platform: 'প্ল্যাটফর্ম', h_filter_category: 'ক্যাটাগরি', h_filter_status: 'অবস্থা', h_filter_priority: 'অগ্রাধিকার',
    h_from: 'তারিখ থেকে', h_to: 'তারিখ পর্যন্ত', h_sort: 'সাজান', h_sort_newest: 'নতুন আগে', h_sort_oldest: 'পুরনো আগে',
    h_sort_priority: 'অগ্রাধিকার অনুযায়ী', h_sort_quality: 'কোয়ালিটি স্কোর অনুযায়ী',
    h_view: 'দেখুন', h_edit: 'সম্পাদনা', h_duplicate: 'ডুপ্লিকেট (নতুন খসড়া)', h_archive: 'আর্কাইভ',
    h_unarchive: 'আর্কাইভ থেকে ফেরান', h_delete: 'মুছুন', h_export: 'কেস JSON এক্সপোর্ট',
    h_dup_warn: 'এটি একটি ডুপ্লিকেট কেস। মূল কেস:', h_confirm_delete: 'এই কেস ও এর সব এভিডেন্স, জমা, টাইমলাইন ও ফলো-আপ স্থায়ীভাবে মুছে যাবে। নিশ্চিত?',
    h_archived: 'আর্কাইভ করা', h_no_results: 'কোনো কেস পাওয়া যায়নি।', h_show_archived: 'আর্কাইভ করাগুলোও দেখান',
    d_quality: 'কোয়ালিটি', d_evidence: 'এভিডেন্স', d_submissions: 'জমার রেকর্ড', d_timeline: 'টাইমলাইন',
    d_followups: 'ফলো-আপ', d_verification: 'ফলাফল যাচাইকরণ', d_outcome: 'চূড়ান্ত ফলাফল',
    d_verif_date: 'যাচাইয়ের তারিখ', d_verif_url: 'যাচাইয়ের URL', d_verif_notes: 'নোট', d_verif_save: 'যাচাইকরণ সংরক্ষণ',
    d_actions: 'কাজ', d_created: 'তৈরি', d_updated: 'আপডেট', d_case_id: 'কেস ID',
    d_verif_note: 'প্রোফাইল পাওয়া না গেলেই ধরে নেবেন না যে আপনার রিপোর্টের কারণে সরানো হয়েছে। যাচাই করা তথ্যই শুধু সংরক্ষণ করুন।',
    d_back: 'কেস হিস্ট্রিতে ফিরুন',
    an_title: 'অ্যানালিটিক্স', an_sub: 'শুধু আসল রেকর্ড থেকে হিসাব করা পরিসংখ্যান। কোনো অনুমান নেই।',
    an_submitted: 'জমা দেওয়া', an_review: 'পর্যালোচনাধীন', an_resolved: 'সমাধান হয়েছে', an_rejected: 'প্রত্যাখ্যাত',
    an_awaiting: 'জবাবের অপেক্ষায়', an_platform: 'প্ল্যাটফর্ম অনুযায়ী কেস', an_category: 'ক্যাটাগরি অনুযায়ী কেস',
    an_monthly: 'মাসিক জমার ধারা', an_avg_resolution: 'গড় সমাধান সময় (দিন)', an_not_enough: 'পর্যাপ্ত তথ্য নেই',
    an_outcomes: 'যাচাইকৃত ফলাফল', an_out_submitted: 'রিপোর্ট জমা দেওয়া হয়েছে', an_out_ack: 'প্ল্যাটফর্ম নিশ্চিত করেছে',
    an_out_restricted: 'অ্যাকাউন্ট সীমিত (যাচাইকৃত)', an_out_removed: 'অ্যাকাউন্ট/কনটেন্ট সরানো হয়েছে (যাচাইকৃত)',
    an_out_rejected: 'প্রত্যাখ্যাত', an_outcomes_note: 'অ্যাকাউন্ট সরানো হয়েছে বলে গণনা করা হয় শুধু আপনার নিজের যাচাইকৃত ফলাফল থেকে — কখনো অনুমান করা হয় না।',
    b_title: 'ব্যাকআপ ও রিস্টোর', b_sub: 'আপনার ডেটা আপনার কাছেই থাকে। নিয়মিত ব্যাকআপ নিন।',
    b_export_all: 'সব কেস এক্সপোর্ট (JSON)', b_export_selected: 'নির্বাচিত কেস এক্সপোর্ট (JSON)',
    b_export_csv: 'সারাংশ এক্সপোর্ট (CSV)', b_import: 'ব্যাকআপ ইমপোর্ট (JSON)',
    b_import_preview: 'ইমপোর্ট প্রিভিউ', b_import_confirm: 'ইমপোর্ট নিশ্চিত করুন', b_replace: 'একই ID থাকলে আগেরটি বদলে ফেলুন',
    b_download_ev_list: 'এভিডেন্স তালিকা ডাউনলোড (JSON)', b_warn_bytes: 'সতর্কতা: JSON ব্যাকআপে এভিডেন্স ফাইলের বাইট থাকে না — শুধু মেটাডেটা ও URL থাকে। অন্য ডিভাইসে রিস্টোর করলে ফাইলগুলো আসবে না।',
    b_validation: 'ব্যাকআপ যাচাই', b_imported: 'ইমপোর্ট হয়েছে', b_skipped: 'বাদ দেওয়া হয়েছে (আগে থেকে আছে)',
    b_invalid: 'ফাইলটি বৈধ ReportPilot ব্যাকআপ নয়।', b_select_cases: 'এক্সপোর্টের জন্য কেস বেছে নিন',
    b_import_file: 'ব্যাকআপ JSON ফাইল', b_preview_new: 'নতুন কেস', b_preview_existing: 'আগে থেকে আছে',
    b_no_cases: 'এক্সপোর্ট করার মতো কেস নেই।',
    s_title: 'সেটিংস', s_language: 'ভাষা', s_theme: 'থিম', s_theme_light: 'হালকা', s_theme_dark: 'গাঢ়',
    s_storage: 'স্টোরেজ ব্যবহার', s_delete_all: 'সব ডেটা মুছে ফেলুন', s_delete_confirm1: 'সব কেস, এভিডেন্স, জমা, টাইমলাইন ও ফলো-আপ স্থায়ীভাবে মুছে যাবে। নিশ্চিত?',
    s_delete_confirm2: 'এই কাজটি ফেরানো যাবে না। আবার নিশ্চিত করছেন?', s_about: 'এই অ্যাপ সম্পর্কে',
    s_about_text: 'ReportPilot একটি একক ব্যবহারকারীর ব্যক্তিগত অ্যাপ। কোনো সার্ভার, লগইন, ট্র্যাকিং বা নেটওয়ার্ক কল নেই। সব ডেটা এই ডিভাইসে থাকে। লোকাল স্টোরেজ এনক্রিপ্ট করা নয় — ডিভাইসের অন্য ব্যবহারকারীর কাছ থেকে এটি সুরক্ষিত নয়।',
    s_guides: 'প্ল্যাটফর্ম নির্দেশনা (সর্বশেষ যাচাই)', s_deleted: 'সব ডেটা মুছে ফেলা হয়েছে।',
    s_storage_local: 'লোকাল স্টোরেজ', s_storage_idb: 'এভিডেন্স ডাটাবেস (আনুমানিক)',
    save: 'সংরক্ষণ করুন', cancel: 'বাতিল', close: 'বন্ধ করুন', delete: 'মুছুন', edit: 'সম্পাদনা',
    view: 'দেখুন', back: 'ফিরুন', add: 'যোগ করুন', search: 'খুঁজুন', all: 'সবগুলো', none: 'কোনোটিই নয়',
    yes: 'হ্যাঁ', confirm: 'নিশ্চিত করুন', new_report: 'নতুন রিপোর্ট', unknown: 'অজানা', missing: 'অনুপস্থিত',
    toast_saved: 'সংরক্ষিত হয়েছে।', toast_deleted: 'মুছে ফেলা হয়েছে।', toast_updated: 'আপডেট হয়েছে।',
    toast_exported: 'এক্সপোর্ট হয়েছে।', toast_imported: 'ইমপোর্ট সম্পন্ন হয়েছে।', toast_copied: 'কপি হয়েছে।',
    toast_error: 'একটি সমস্যা হয়েছে।', toast_status: 'অবস্থা আপডেট হয়েছে।',
    empty_dashboard: 'এখনো কোনো কেস নেই। প্রথম রিপোর্ট তৈরি করুন।', empty_cases: 'কোনো কেস নেই।',
    empty_evidence: 'কোনো এভিডেন্স নেই।', empty_followups: 'কোনো ফলো-আপ নেই।',
    empty_timeline: 'কোনো টাইমলাইন ইভেন্ট নেই।', empty_submissions: 'কোনো জমার রেকর্ড নেই।',
    open_official: 'অফিসিয়াল পেজ খুলুন', disclaimer_action: 'চূড়ান্ত সিদ্ধান্ত প্ল্যাটফর্মের। অ্যাপ অ্যাকাউন্ট অপসারণের প্রতিশ্রুতি দেয় না।',
    status_label: 'অবস্থা', priority_label: 'অগ্রাধিকার', category_label: 'ক্যাটাগরি', platform_label: 'প্ল্যাটফর্ম',
    today: 'আজ', overdue: 'মেয়াদোত্তীর্ণ', due_in_days: 'দিন বাকি', completed_on: 'সম্পন্ন হয়েছে',
    file_too_large: 'ফাইল অনেক বড়।', preview_unavailable: 'এই ফাইলের প্রিভিউ দেখানো যাচ্ছে না।',
    gen_need_case: 'প্রথমে একটি কেস বেছে নিন।', quality_label: 'কোয়ালিটি স্কোর'
  },
  en: {
    tagline: 'Personal Report Desk',
    footer_note: 'ReportPilot is a personal case organizer. Reports must be submitted by you through official channels; the app never submits reports automatically.',
    nav_dashboard: 'Dashboard', nav_platforms: 'Platforms', nav_fake: 'Fake Account Center',
    nav_create: 'Create Report', nav_evidence: 'Evidence Center', nav_generator: 'Report Generator',
    nav_tracker: 'Submission Tracker', nav_followups: 'Follow-up Center', nav_history: 'Case History',
    nav_analytics: 'Analytics', nav_backup: 'Backup & Restore', nav_settings: 'Settings',
    dash_title: 'Dashboard', dash_sub: 'Live summary of your cases — every number is calculated from saved records.',
    stat_total: 'Total Cases', stat_fake: 'Fake Account', stat_impersonation: 'Impersonation', stat_harassment: 'Harassment',
    stat_scam: 'Scam / Fraud', stat_privacy: 'Privacy Violation', stat_copyright: 'Copyright',
    stat_draft: 'Draft', stat_ready: 'Ready to Submit', stat_submitted: 'Submitted', stat_review: 'Under Review',
    stat_resolved: 'Resolved', stat_rejected: 'Rejected', stat_pending_fu: 'Pending Follow-ups',
    recent_cases: 'Recent cases', recent_updated: 'Recently updated', high_priority: 'High-priority cases',
    upcoming_fu: 'Upcoming follow-ups', overdue_fu: 'Overdue', platform_stats: 'Platform statistics',
    monthly_subs: 'Monthly submission trend (last 6 months)', search_placeholder: 'Search username, URL, case ID, description…',
    jump_history: 'View in Case History',
    plat_title: 'Social Platforms', plat_sub: 'Each platform has its own dashboard, categories, official reporting links and instructions.',
    plat_cases: 'cases', plat_official: 'Official reporting page', plat_instructions: 'Reporting instructions',
    plat_new_report: 'New report for this platform', plat_last_verified: 'Instructions last verified',
    plat_no_cases: 'No cases for this platform yet.', plat_back: 'Back to all platforms',
    plat_find_help: 'Find the official reporting page in the platform’s own Help Center.',
    f_platform: 'Platform', f_category: 'Report category', f_subcategory: 'Subcategory',
    f_username: 'Target account username', f_target_url: 'Target profile URL', f_content_url: 'Target post/video URL',
    f_content_id: 'Target content ID', f_victim_url: 'Victim / original account URL (if any)',
    f_incident_date: 'Incident date', f_incident_time: 'Incident time (if known)', f_country: 'Country / relevant jurisdiction (if any)',
    f_description: 'Detailed factual description', f_policy: 'Relevant platform policy category',
    f_priority: 'Priority', f_notes: 'Personal notes', f_status: 'Report status',
    f_submission_date: 'Submission date', f_confirmation: 'Official confirmation / reference number',
    f_followup_date: 'Follow-up date', f_followup_notes: 'Follow-up notes', f_appeal_deadline: 'Appeal deadline (if known)',
    f_evidence_files: 'Attach evidence files (images/video)', f_screenshots: 'Screenshot references (one URL per line)',
    f_videos: 'Video references (one URL per line)', f_extra_urls: 'Additional evidence URLs (one per line)',
    f_kind: 'Evidence kind', f_save: 'Save', f_cancel: 'Cancel', f_update: 'Update',
    create_title: 'Create New Report', edit_title: 'Edit Report', create_sub: 'Write only verifiable facts. Avoid speculation or unsupported accusations.',
    required: 'Required', optional: 'Optional',
    val_platform: 'Please choose a platform.', val_category: 'Please choose a category.',
    val_description: 'Description must be at least 40 characters.',
    val_url_needed: 'At least one of target profile URL or content URL is required.',
    val_url_bad: 'URL is not valid. It must start with http:// or https://.',
    val_url_mismatch: 'Warning: the URL host does not match the selected platform. Fix it if you picked the wrong platform.',
    val_platform_url: 'does not match the platform URL',
    ev_title: 'Evidence Center', ev_sub: 'All case evidence in one place. Original files are never modified.',
    ev_upload: 'Upload files', ev_url_add: 'Add URL evidence', ev_filename: 'Filename', ev_size: 'Size',
    ev_added: 'Added', ev_desc: 'Description', ev_kind: 'Kind', ev_original: 'Original', ev_annotated: 'Annotated copy',
    ev_preview: 'Preview', ev_remove: 'Remove', ev_export_list: 'Export evidence list (JSON)',
    ev_duplicate_warn: 'The same file already exists in this case. Duplicate not added. Existing file:',
    ev_type_error: 'Only image or video files can be attached.', ev_size_error: 'File must be 50 MB or smaller.',
    ev_no_case: 'Please choose a case first.', ev_filter_case: 'Filter by case', ev_search_ph: 'Search filename or description…',
    ev_hash: 'SHA-256 / hash', ev_hash_fallback: 'Fallback hash (FNV-1a)', ev_url_label: 'Evidence URL', ev_case_label: 'Case',
    ev_confirm_remove: 'Permanently remove this evidence?', ev_file_label: 'File', ev_download: 'Download',
    q_score: 'Quality score', q_checklist: 'Completeness checklist',
    q_disclaimer: 'Quality score measures completeness only. It is not a prediction of platform action.',
    q_cat: 'Correct category selected', q_url: 'Valid target URL', q_desc: 'Clear factual description',
    q_evidence: 'Relevant evidence attached', q_date: 'Incident date and context', q_policy: 'Policy relevance',
    q_suggest: 'Improvement suggestions',
    gen_title: 'Report Generator', gen_sub: 'Build a neutral, professional complaint from the case’s real facts only. Nothing is invented.',
    gen_pick_case: 'Choose a case', gen_lang: 'Complaint language', gen_format: 'Format',
    gen_short: 'Short complaint', gen_detailed: 'Detailed complaint', gen_formal: 'Formal complaint',
    gen_followup: 'Follow-up message', gen_appeal: 'Appeal message',
    gen_output: 'Generated complaint (editable)', gen_run: 'Generate complaint', gen_copy: 'Copy', gen_copied: 'Copied',
    gen_open_official: 'Open official page', gen_missing: 'Missing facts',
    gen_missing_note: 'These facts are missing from the case — the complaint will be incomplete without them. Nothing was filled in by guesswork.',
    tr_title: 'Submission Tracker', tr_sub: 'Submission and status history for every case. You submit on the official page yourself — the app only keeps the record.',
    tr_record: 'Record submission', tr_status_change: 'Change status', tr_channel: 'Official channel (URL)',
    tr_submitted_at: 'Submission date and time', tr_response: 'Platform response', tr_sub_status: 'Submission status',
    tr_notes: 'Notes', tr_timeline: 'Timeline', tr_prev: 'Previous status', tr_new: 'New status', tr_save: 'Save',
    tr_no_submissions: 'No submission records yet.', tr_platform_response: 'Platform response (if any)',
    fu_title: 'Follow-up Center', fu_sub: 'Track follow-up dates and responses. Do not re-send the same report because a platform has not replied — follow the platform’s published follow-up and appeal procedure.',
    fu_add: 'Add follow-up', fu_due: 'Due date', fu_notes: 'Notes', fu_complete: 'Mark completed',
    fu_completed: 'Completed', fu_response: 'Record platform response', fu_overdue: 'Overdue',
    fu_upcoming: 'Upcoming', fu_none: 'No follow-ups.', fu_case: 'Case', fu_mark_done: 'Mark as completed',
    fu_appeal_deadline: 'Appeal deadline', fu_response_saved: 'Response recorded.',
    h_title: 'Case History', h_sub: 'Search, filter and manage all cases.',
    h_search_ph: 'Username, URL, case ID, category, reference, description…',
    h_filter_platform: 'Platform', h_filter_category: 'Category', h_filter_status: 'Status', h_filter_priority: 'Priority',
    h_from: 'Date from', h_to: 'Date to', h_sort: 'Sort', h_sort_newest: 'Newest first', h_sort_oldest: 'Oldest first',
    h_sort_priority: 'By priority', h_sort_quality: 'By quality score',
    h_view: 'View', h_edit: 'Edit', h_duplicate: 'Duplicate (new draft)', h_archive: 'Archive',
    h_unarchive: 'Unarchive', h_delete: 'Delete', h_export: 'Export case JSON',
    h_dup_warn: 'This is a duplicate case. Original case:', h_confirm_delete: 'This case and all its evidence, submissions, timeline and follow-ups will be permanently deleted. Are you sure?',
    h_archived: 'Archived', h_no_results: 'No cases found.', h_show_archived: 'Also show archived',
    d_quality: 'Quality', d_evidence: 'Evidence', d_submissions: 'Submission records', d_timeline: 'Timeline',
    d_followups: 'Follow-ups', d_verification: 'Outcome verification', d_outcome: 'Final outcome',
    d_verif_date: 'Verification date', d_verif_url: 'Verification URL', d_verif_notes: 'Notes', d_verif_save: 'Save verification',
    d_actions: 'Actions', d_created: 'Created', d_updated: 'Updated', d_case_id: 'Case ID',
    d_verif_note: 'An unavailable profile does not by itself prove it was removed because of your report. Only save verified information.',
    d_back: 'Back to Case History',
    an_title: 'Analytics', an_sub: 'Statistics calculated only from real records. No estimates.',
    an_submitted: 'Submitted', an_review: 'Under review', an_resolved: 'Resolved', an_rejected: 'Rejected',
    an_awaiting: 'Awaiting response', an_platform: 'Cases by platform', an_category: 'Cases by category',
    an_monthly: 'Monthly submission trend', an_avg_resolution: 'Average resolution time (days)', an_not_enough: 'Not enough data',
    an_outcomes: 'Verified outcomes', an_out_submitted: 'Reports submitted', an_out_ack: 'Acknowledged by platform',
    an_out_restricted: 'Account restricted (verified)', an_out_removed: 'Account/content removed (verified)',
    an_out_rejected: 'Rejected', an_outcomes_note: 'Removal is counted only from your own verified outcomes — never assumed.',
    b_title: 'Backup & Restore', b_sub: 'Your data stays with you. Take regular backups.',
    b_export_all: 'Export all cases (JSON)', b_export_selected: 'Export selected cases (JSON)',
    b_export_csv: 'Export summary (CSV)', b_import: 'Import backup (JSON)',
    b_import_preview: 'Import preview', b_import_confirm: 'Confirm import', b_replace: 'Replace existing records with the same ID',
    b_download_ev_list: 'Download evidence list (JSON)', b_warn_bytes: 'Warning: the JSON backup does not contain evidence file bytes — only metadata and URLs. Restoring on another device will not bring the files.',
    b_validation: 'Backup validation', b_imported: 'imported', b_skipped: 'skipped (already exists)',
    b_invalid: 'This file is not a valid ReportPilot backup.', b_select_cases: 'Choose cases to export',
    b_import_file: 'Backup JSON file', b_preview_new: 'New cases', b_preview_existing: 'Already exist',
    b_no_cases: 'No cases to export.',
    s_title: 'Settings', s_language: 'Language', s_theme: 'Theme', s_theme_light: 'Light', s_theme_dark: 'Dark',
    s_storage: 'Storage usage', s_delete_all: 'Delete all data', s_delete_confirm1: 'All cases, evidence, submissions, timeline and follow-ups will be permanently deleted. Are you sure?',
    s_delete_confirm2: 'This cannot be undone. Confirm again?', s_about: 'About this app',
    s_about_text: 'ReportPilot is a private single-user app. No server, no login, no tracking, no network calls. All data stays on this device. Local storage is not encrypted and is not secure against other users of the device.',
    s_guides: 'Platform guidance (last verified)', s_deleted: 'All data has been deleted.',
    s_storage_local: 'Local storage', s_storage_idb: 'Evidence database (estimate)',
    save: 'Save', cancel: 'Cancel', close: 'Close', delete: 'Delete', edit: 'Edit',
    view: 'View', back: 'Back', add: 'Add', search: 'Search', all: 'All', none: 'None',
    yes: 'Yes', confirm: 'Confirm', new_report: 'New report', unknown: 'Unknown', missing: 'Missing',
    toast_saved: 'Saved.', toast_deleted: 'Deleted.', toast_updated: 'Updated.',
    toast_exported: 'Exported.', toast_imported: 'Import complete.', toast_copied: 'Copied.',
    toast_error: 'Something went wrong.', toast_status: 'Status updated.',
    empty_dashboard: 'No cases yet. Create your first report.', empty_cases: 'No cases.',
    empty_evidence: 'No evidence.', empty_followups: 'No follow-ups.',
    empty_timeline: 'No timeline events.', empty_submissions: 'No submission records.',
    open_official: 'Open official page', disclaimer_action: 'The platform makes the final enforcement decision. The app does not promise account removal.',
    status_label: 'Status', priority_label: 'Priority', category_label: 'Category', platform_label: 'Platform',
    today: 'Today', overdue: 'Overdue', due_in_days: 'days left', completed_on: 'Completed on',
    file_too_large: 'File is too large.', preview_unavailable: 'Preview is not available for this file.',
    gen_need_case: 'Please choose a case first.', quality_label: 'Quality score'
  }
};

/* ---------------- 3. STATE & STORAGE ---------------- */

var LS_KEY = 'reportpilot.master.v1';
var LS_LANG = 'reportpilot.master.lang';
var LS_THEME = 'reportpilot.master.theme';

function defaultState() {
  return { cases: [], evidence: [], submissions: [], timeline: [], followups: [] };
}
var state = defaultState();

function loadState() {
  try {
    var raw = localStorage.getItem(LS_KEY);
    if (!raw) { state = defaultState(); return; }
    var parsed = JSON.parse(raw);
    state = {
      cases: Array.isArray(parsed.cases) ? parsed.cases : [],
      evidence: Array.isArray(parsed.evidence) ? parsed.evidence : [],
      submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
      timeline: Array.isArray(parsed.timeline) ? parsed.timeline : [],
      followups: Array.isArray(parsed.followups) ? parsed.followups : []
    };
  } catch (e) { state = defaultState(); }
}
function saveState() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { toast(t('toast_error')); }
}

var lang = 'bn';
var theme = 'light';
try { lang = localStorage.getItem(LS_LANG) || 'bn'; } catch (e) {}
try { theme = localStorage.getItem(LS_THEME) || 'light'; } catch (e) {}
if (lang !== 'bn' && lang !== 'en') lang = 'bn';
if (theme !== 'light' && theme !== 'dark') theme = 'light';

function t(key) {
  var d = I18N[lang] || I18N.bn;
  if (d[key] !== undefined) return d[key];
  if (I18N.en[key] !== undefined) return I18N.en[key];
  return key;
}
function loc(pair) { return lang === 'bn' ? (pair.bn || pair.en) : pair.en; }

/* ---------------- 4. UTILITIES ---------------- */

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function $(id) { return document.getElementById(id); }
function uid(prefix) {
  return prefix + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
}
function genCaseId() {
  var chars = '0123456789abcdefghijklmnopqrstuvwxyz', out = '';
  for (var i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * 36)];
  var num = String(Math.floor(1000 + Math.random() * 9000));
  var id = 'RP-' + out.toUpperCase() + '-' + num;
  if (state.cases.some(function (c) { return c.id === id; })) return genCaseId();
  return id;
}
function todayISO() {
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function nowISO() { return new Date().toISOString(); }
function fmtDate(iso) {
  if (!iso) return '—';
  var d = new Date(iso.length === 10 ? iso + 'T00:00:00' : iso);
  if (isNaN(d.getTime())) return esc(iso);
  return d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { year: 'numeric', month: 'short', day: 'numeric' });
}
function fmtDateTime(iso) {
  if (!iso) return '—';
  var d = new Date(iso);
  if (isNaN(d.getTime())) return esc(iso);
  return d.toLocaleString(lang === 'bn' ? 'bn-BD' : 'en-GB', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}
function fmtSize(bytes) {
  if (bytes == null) return '—';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1048576).toFixed(2) + ' MB';
}
function parseUrlList(text) {
  return String(text || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
}
function isValidHttpUrl(v) {
  try { var u = new URL(v); return u.protocol === 'http:' || u.protocol === 'https:'; } catch (e) { return false; }
}
function urlHost(v) {
  try { return new URL(v).hostname.toLowerCase(); } catch (e) { return ''; }
}
function platformForName(name) {
  for (var i = 0; i < PLATFORMS.length; i++) if (PLATFORMS[i].name === name) return PLATFORMS[i];
  return null;
}
function hostMatchesPlatform(host, platformName) {
  var p = platformForName(platformName);
  if (!p || !p.host) return true; /* Other platform: cannot check */
  if (!host) return false;
  return host === p.host || host.endsWith('.' + p.host);
}
function categoryGroup(key) {
  for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].key === key) return CATEGORIES[i];
  return null;
}
function catLabel(key) { var g = categoryGroup(key); return g ? loc(g) : (key || '—'); }
function subLabel(groupKey, subEn) {
  var g = categoryGroup(groupKey);
  if (!g) return subEn || '—';
  for (var i = 0; i < g.subs.length; i++) if (g.subs[i].en === subEn) return loc(g.subs[i]);
  return subEn || '—';
}
function statusLabel(s) {
  for (var i = 0; i < STATUSES.length; i++) if (STATUSES[i].en === s) return loc(STATUSES[i]);
  return s || '—';
}
function priorityLabel(p) {
  for (var i = 0; i < PRIORITIES.length; i++) if (PRIORITIES[i].en === p) return loc(PRIORITIES[i]);
  return p || '—';
}
function verifLabel(key) {
  for (var i = 0; i < VERIF_OUTCOMES.length; i++) if (VERIF_OUTCOMES[i].key === key) return loc(VERIF_OUTCOMES[i]);
  return key || '—';
}
function guideFor(platform) {
  for (var i = 0; i < PLATFORM_GUIDES.length; i++) if (PLATFORM_GUIDES[i].platform === platform) return PLATFORM_GUIDES[i];
  return PLATFORM_GUIDES[PLATFORM_GUIDES.length - 1];
}
function findCase(id) {
  for (var i = 0; i < state.cases.length; i++) if (state.cases[i].id === id) return state.cases[i];
  return null;
}
function evidenceFor(caseId) {
  return state.evidence.filter(function (e) { return e.caseId === caseId; });
}
function submissionsFor(caseId) {
  return state.submissions.filter(function (s) { return s.caseId === caseId; });
}
function timelineFor(caseId) {
  return state.timeline.filter(function (x) { return x.caseId === caseId; })
    .sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
}
function followupsFor(caseId) {
  return state.followups.filter(function (f) { return f.caseId === caseId; });
}
function addTimeline(caseId, prev, next, event, note) {
  state.timeline.push({ id: uid('tl_'), caseId: caseId, previousStatus: prev || '', newStatus: next || '', event: event || '', note: note || '', createdAt: nowISO() });
}
function csvEscape(v) {
  var s = String(v == null ? '' : v);
  if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
  return s;
}
function downloadFile(filename, content, mime) {
  var blob = content instanceof Blob ? content : new Blob([content], { type: mime || 'application/json' });
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
}
function copyText(text, done) {
  function fallback() {
    var ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove(); if (done) done();
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(function () { if (done) done(); }, fallback);
  } else fallback();
}

/* ---------------- 5. HASHING (SHA-256 with FNV-1a fallback) ---------------- */

function fnv1aHex(str) {
  /* 64-bit FNV-1a over UTF-8 bytes. Fallback only; labelled as such. */
  var h1 = 0xcbf29ce484222325n, h2 = 0x100000001b3n, mask = 0xffffffffffffffffn;
  var bytes = new TextEncoder().encode(str);
  var h = h1;
  for (var i = 0; i < bytes.length; i++) { h ^= BigInt(bytes[i]); h = (h * h2) & mask; }
  return h.toString(16).padStart(16, '0');
}
function hashBytes(arrayBuffer) {
  return new Promise(function (resolve) {
    try {
      if (window.crypto && crypto.subtle && crypto.subtle.digest) {
        crypto.subtle.digest('SHA-256', arrayBuffer).then(function (digest) {
          var view = new Uint8Array(digest), hex = '';
          for (var i = 0; i < view.length; i++) hex += view[i].toString(16).padStart(2, '0');
          resolve({ hash: hex, algo: 'SHA-256' });
        }).catch(function () {
          resolve({ hash: fnv1aHex(arrayBufferToB64(arrayBuffer)), algo: 'FNV-1a-fallback' });
        });
      } else {
        resolve({ hash: fnv1aHex(arrayBufferToB64(arrayBuffer)), algo: 'FNV-1a-fallback' });
      }
    } catch (e) {
      resolve({ hash: null, algo: 'unavailable' });
    }
  });
}
function arrayBufferToB64(buf) {
  var bytes = new Uint8Array(buf), out = '', chunk = 0x8000;
  for (var i = 0; i < bytes.length; i += chunk) {
    out += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(out);
}

/* ---------------- 6. INDEXEDDB (evidence blobs) ---------------- */

var IDB_NAME = 'reportpilot-evidence';
var idb = null;
function idbOpen() {
  return new Promise(function (resolve, reject) {
    if (idb) return resolve(idb);
    try {
      var req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = function () {
        if (!req.result.objectStoreNames.contains('blobs')) req.result.createObjectStore('blobs');
      };
      req.onsuccess = function () { idb = req.result; resolve(idb); };
      req.onerror = function () { reject(req.error); };
    } catch (e) { reject(e); }
  });
}
function idbPut(key, blob) {
  return idbOpen().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction('blobs', 'readwrite');
      tx.objectStore('blobs').put(blob, key);
      tx.oncomplete = resolve; tx.onerror = function () { reject(tx.error); };
    });
  });
}
function idbGet(key) {
  return idbOpen().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction('blobs', 'readonly');
      var req = tx.objectStore('blobs').get(key);
      req.onsuccess = function () { resolve(req.result || null); };
      req.onerror = function () { reject(req.error); };
    });
  });
}
function idbDelete(key) {
  return idbOpen().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction('blobs', 'readwrite');
      tx.objectStore('blobs').delete(key);
      tx.oncomplete = resolve; tx.onerror = function () { reject(tx.error); };
    });
  }).catch(function () {});
}
function idbClearAll() {
  return idbOpen().then(function (db) {
    return new Promise(function (resolve, reject) {
      var tx = db.transaction('blobs', 'readwrite');
      tx.objectStore('blobs').clear();
      tx.oncomplete = resolve; tx.onerror = function () { reject(tx.error); };
    });
  }).catch(function () {});
}

/* ---------------- 7. QUALITY ENGINE ---------------- */

function qualityScore(c, evList) {
  var checks = [];
  var score = 0;
  var catOk = !!(c.category && c.subcategory);
  if (catOk) score += 20;
  checks.push({ key: 'q_cat', ok: catOk, points: 20 });
  var urlOk = !!(c.targetUrl && isValidHttpUrl(c.targetUrl));
  if (urlOk) score += 15;
  checks.push({ key: 'q_url', ok: urlOk, points: 15 });
  var desc = (c.description || '').trim();
  var descPts = desc.length >= 120 ? 20 : (desc.length >= 40 ? 10 : 0);
  score += descPts;
  checks.push({ key: 'q_desc', ok: descPts === 20, partial: descPts === 10, points: 20 });
  var evOk = evList.length > 0;
  if (evOk) score += 25;
  checks.push({ key: 'q_evidence', ok: evOk, points: 25 });
  var dateOk = !!c.incidentDate;
  if (dateOk) score += 10;
  checks.push({ key: 'q_date', ok: dateOk, points: 10 });
  var polOk = !!(c.policyCategory && c.policyCategory.trim());
  if (polOk) score += 10;
  checks.push({ key: 'q_policy', ok: polOk, points: 10 });
  return { score: score, checks: checks };
}
function recomputeQuality(c) {
  var q = qualityScore(c, evidenceFor(c.id));
  c.qualityScore = q.score;
  return q;
}
function scoreBadge(score) {
  var cls = score >= 80 ? '' : (score >= 50 ? 'mid' : 'low');
  return '<span class="score-badge ' + cls + '">' + score + '/100</span>';
}
function qualityChecklistHtml(c) {
  var q = qualityScore(c, evidenceFor(c.id));
  var items = q.checks.map(function (ch) {
    var mark = ch.ok ? '<span class="ok">✓</span>' : (ch.partial ? '<span class="miss">◐</span>' : '<span class="miss">✗</span>');
    return '<li>' + mark + ' ' + esc(t(ch.key)) + ' <small>(' + ch.points + ')</small></li>';
  }).join('');
  var missing = q.checks.filter(function (ch) { return !ch.ok; }).map(function (ch) { return t(ch.key); });
  var sug = missing.length
    ? '<p><b>' + esc(t('q_suggest')) + ':</b> ' + esc(missing.join('; ')) + '</p>'
    : '';
  return '<p>' + esc(t('q_score')) + ': ' + scoreBadge(q.score) + '</p>'
    + '<p class="help">' + esc(t('q_disclaimer')) + '</p>'
    + '<ul class="checklist">' + items + '</ul>' + sug;
}

/* ---------------- 8. UI HELPERS: toast, dialogs, i18n ---------------- */

var toastTimer = null;
function toast(msg) {
  var el = $('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.hidden = true; }, 2600);
}
function openDialog(title, bodyHtml) {
  $('dlgTitle').textContent = title;
  $('dlgBody').innerHTML = bodyHtml;
  var d = $('dlg');
  if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
}
function closeDialog() {
  var d = $('dlg');
  if (typeof d.close === 'function') d.close(); else d.removeAttribute('open');
}
function closePreview() {
  var d = $('previewDlg');
  if (typeof d.close === 'function') d.close(); else d.removeAttribute('open');
  $('previewBody').innerHTML = '';
}
function confirmDialog(title, message, okLabel, cb) {
  openDialog(title,
    '<p>' + esc(message) + '</p>' +
    '<div class="btn-row"><button type="button" class="btn danger" id="cfOk">' + esc(okLabel) + '</button>' +
    '<button type="button" class="btn secondary" data-action="close-dialog">' + esc(t('cancel')) + '</button></div>');
  $('cfOk').addEventListener('click', function () { closeDialog(); cb(); });
}
function applyI18n() {
  document.documentElement.lang = lang;
  document.documentElement.setAttribute('data-theme', theme);
  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  $('langToggle').textContent = lang === 'bn' ? 'EN' : 'বাং';
  $('themeToggle').textContent = theme === 'dark' ? '☀️' : '🌙';
  try { localStorage.setItem(LS_LANG, lang); localStorage.setItem(LS_THEME, theme); } catch (e) {}
}
function setActiveNav(name) {
  document.querySelectorAll('[data-nav]').forEach(function (a) {
    a.classList.toggle('active', a.getAttribute('data-nav') === name);
  });
}
function statusPill(s) {
  var cls = (s === 'Resolved' || s === 'Closed') ? '' : (s === 'Rejected' ? 'danger' : (s === 'Draft' ? 'neutral' : 'warn'));
  if (s === 'Submitted' || s === 'Submission Confirmation Recorded') cls = 'blue';
  return '<span class="pill ' + cls + '">' + esc(statusLabel(s)) + '</span>';
}
function priorityPill(p) {
  var cls = (p === 'Urgent' || p === 'High') ? 'danger' : (p === 'Medium' ? 'warn' : 'neutral');
  return '<span class="pill ' + cls + '">' + esc(priorityLabel(p)) + '</span>';
}
function caseCardHtml(c, showScore) {
  var evCount = evidenceFor(c.id).length;
  var score = (typeof c.qualityScore === 'number') ? c.qualityScore : qualityScore(c, evidenceFor(c.id)).score;
  return '<article class="case-item">' +
    '<h3><a href="#/case/' + esc(c.id) + '">' + esc(c.id) + ' · ' + esc(c.targetUsername || c.targetUrl || c.platform) + '</a></h3>' +
    '<div class="case-meta">' +
    '<span class="pill">' + esc(c.platform) + '</span>' +
    '<span class="pill neutral">' + esc(catLabel(c.category)) + '</span>' +
    statusPill(c.status) + priorityPill(c.priority) +
    (showScore ? scoreBadge(score) : '') +
    '<span>🗂 ' + evCount + '</span>' +
    '<span>' + esc(fmtDate(c.incidentDate)) + '</span>' +
    (c.archived ? '<span class="pill warn">' + esc(t('h_archived')) + '</span>' : '') +
    '</div>' +
    '<p>' + esc((c.description || '').slice(0, 180)) + ((c.description || '').length > 180 ? '…' : '') + '</p>' +
    '<div class="btn-row">' +
    '<a class="btn small" href="#/case/' + esc(c.id) + '">' + esc(t('view')) + '</a>' +
    '<a class="btn small secondary" href="#/create?edit=' + esc(c.id) + '">' + esc(t('edit')) + '</a>' +
    '</div></article>';
}

/* ---------------- 9. ROUTER ---------------- */

var historyFilter = { q: '', platform: 'all', category: 'all', status: 'all', priority: 'all', from: '', to: '', sort: 'newest', showArchived: false };
var evidenceFilter = { caseId: 'all', q: '' };

function parseHash() {
  var h = location.hash.replace(/^#\/?/, '');
  var parts = h.split('?');
  var path = parts[0].split('/');
  var query = {};
  if (parts[1]) {
    parts[1].split('&').forEach(function (kv) {
      var p = kv.split('=');
      if (p[0]) query[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || '');
    });
  }
  return { path: path, query: query };
}
function route() {
  var r = parseHash();
  var seg = r.path[0] || 'dashboard';
  var view = $('view');
  var navName = seg;
  if (seg === 'dashboard') { renderDashboard(view); }
  else if (seg === 'platforms') { renderPlatforms(view); }
  else if (seg === 'platform') { renderPlatformDetail(view, decodeURIComponent(r.path[1] || '')); navName = 'platforms'; }
  else if (seg === 'create') { renderCaseForm(view, r.query); navName = 'create'; }
  else if (seg === 'evidence') { renderEvidence(view); }
  else if (seg === 'generator') { renderGenerator(view, r.query); }
  else if (seg === 'tracker') { renderTracker(view); }
  else if (seg === 'followups') { renderFollowups(view); }
  else if (seg === 'history') {
    if (r.query.preset === 'fake') { historyFilter.category = '__fake__'; }
    if (r.query.q) historyFilter.q = r.query.q;
    if (r.query.platform) historyFilter.platform = r.query.platform;
    if (r.query.status) historyFilter.status = r.query.status;
    if (r.query.preset === 'fake') navName = 'fake'; else navName = 'history';
    renderHistory(view);
  }
  else if (seg === 'case') { renderCaseDetail(view, decodeURIComponent(r.path[1] || '')); navName = 'history'; }
  else if (seg === 'analytics') { renderAnalytics(view); }
  else if (seg === 'backup') { renderBackup(view); }
  else if (seg === 'settings') { renderSettings(view); }
  else { renderDashboard(view); navName = 'dashboard'; }
  setActiveNav(navName);
  view.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

/* ---------------- 10. DASHBOARD ---------------- */

function activeCases() { return state.cases.filter(function (c) { return !c.archived; }); }

function renderDashboard(view) {
  var cs = activeCases();
  function count(fn) { return cs.filter(fn).length; }
  var byCat = function (k) { return count(function (c) { return c.category === k; }); };
  var byStatus = function (s) { return count(function (c) { return c.status === s; }); };
  var today = todayISO();
  var soon = new Date(); soon.setDate(soon.getDate() + 7);
  var soonISO = soon.toISOString().slice(0, 10);
  var pendingFu = state.followups.filter(function (f) {
    if (f.completed) return false;
    var c = findCase(f.caseId);
    return c && !c.archived && f.dueDate && f.dueDate <= soonISO;
  }).length;
  var stats = [
    ['stat_total', cs.length], ['stat_fake', byCat('fake')], ['stat_impersonation', byCat('impersonation')],
    ['stat_harassment', byCat('harassment')], ['stat_scam', byCat('scam')], ['stat_privacy', byCat('privacy')],
    ['stat_copyright', byCat('copyright')], ['stat_draft', byStatus('Draft')], ['stat_ready', byStatus('Ready to Submit')],
    ['stat_submitted', byStatus('Submitted')], ['stat_review', byStatus('Under Review')], ['stat_resolved', byStatus('Resolved')],
    ['stat_rejected', byStatus('Rejected')], ['stat_pending_fu', pendingFu]
  ];
  var statHtml = stats.map(function (s) {
    return '<div class="stat"><small>' + esc(t(s[0])) + '</small><b>' + s[1] + '</b></div>';
  }).join('');
  var recent = cs.slice().sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); }).slice(0, 5);
  var updated = cs.slice().sort(function (a, b) { return new Date(b.updatedAt) - new Date(a.updatedAt); }).slice(0, 5);
  var high = cs.filter(function (c) { return (c.priority === 'High' || c.priority === 'Urgent') && c.status !== 'Closed' && c.status !== 'Resolved'; })
    .sort(function (a, b) { return new Date(b.updatedAt) - new Date(a.updatedAt); }).slice(0, 5);
  var fuList = state.followups.filter(function (f) {
    if (f.completed) return false;
    var c = findCase(f.caseId);
    return c && !c.archived && f.dueDate && f.dueDate <= soonISO;
  }).sort(function (a, b) { return a.dueDate < b.dueDate ? -1 : 1; }).slice(0, 8);
  var fuHtml = fuList.length ? fuList.map(function (f) {
    var c = findCase(f.caseId);
    var overdue = f.dueDate < today;
    return '<li><b>' + esc(fmtDate(f.dueDate)) + '</b> — <a href="#/case/' + esc(f.caseId) + '">' + esc(f.caseId) + '</a> ' +
      esc(c ? (c.targetUsername || c.platform) : '') +
      (overdue ? ' <span class="pill danger">' + esc(t('overdue')) + '</span>' : '') +
      (f.notes ? '<br><small>' + esc(f.notes) + '</small>' : '') + '</li>';
  }).join('') : '<li class="muted">' + esc(t('empty_followups')) + '</li>';
  var platRows = PLATFORMS.map(function (p) {
    var n = count(function (c) { return c.platform === p.name; });
    return '<tr><td>' + esc(p.name) + '</td><td>' + n + '</td></tr>';
  }).join('');
  /* Monthly submissions, last 6 months, by submissionDate */
  var months = [];
  var base = new Date(); base.setDate(1);
  for (var i = 5; i >= 0; i--) {
    var d = new Date(base.getFullYear(), base.getMonth() - i, 1);
    months.push({ key: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), label: d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { month: 'short', year: 'numeric' }), n: 0 });
  }
  cs.forEach(function (c) {
    if (!c.submissionDate) return;
    var k = c.submissionDate.slice(0, 7);
    for (var j = 0; j < months.length; j++) if (months[j].key === k) months[j].n++;
  });
  var maxN = Math.max.apply(null, months.map(function (m) { return m.n; }).concat([1]));
  var bars = months.map(function (m) {
    return '<div class="bar-row"><span>' + esc(m.label) + '</span><div class="bar-track"><div class="bar-fill" style="width:' + Math.round(m.n / maxN * 100) + '%"></div></div><b>' + m.n + '</b></div>';
  }).join('');
  view.innerHTML =
    '<h1>' + esc(t('dash_title')) + '</h1><p class="muted">' + esc(t('dash_sub')) + '</p>' +
    '<div class="toolbar"><input id="dashSearch" class="search-input" type="text" placeholder="' + esc(t('search_placeholder')) + '" value="' + esc(historyFilter.q) + '">' +
    '<select id="dashPlatform"><option value="all">' + esc(t('all')) + ' — ' + esc(t('platform_label')) + '</option>' +
    PLATFORMS.map(function (p) { return '<option value="' + esc(p.name) + '">' + esc(p.name) + '</option>'; }).join('') + '</select>' +
    '<select id="dashStatus"><option value="all">' + esc(t('all')) + ' — ' + esc(t('status_label')) + '</option>' +
    STATUSES.map(function (s) { return '<option value="' + esc(s.en) + '">' + esc(loc(s)) + '</option>'; }).join('') + '</select>' +
    '<button type="button" class="btn" data-action="dash-search">' + esc(t('search')) + '</button></div>' +
    '<div class="grid stats">' + statHtml + '</div>' +
    '<div class="grid two">' +
    '<section class="card"><h2>' + esc(t('recent_cases')) + '</h2>' + (recent.length ? '<div class="case-list">' + recent.map(function (c) { return caseCardHtml(c, true); }).join('') + '</div>' : '<div class="empty">' + esc(t('empty_dashboard')) + '</div>') + '</section>' +
    '<section class="card"><h2>' + esc(t('recent_updated')) + '</h2>' + (updated.length ? '<div class="case-list">' + updated.map(function (c) { return caseCardHtml(c, false); }).join('') + '</div>' : '<div class="empty">' + esc(t('empty_cases')) + '</div>') + '</section>' +
    '</div>' +
    '<div class="grid two">' +
    '<section class="card"><h2>' + esc(t('high_priority')) + '</h2>' + (high.length ? '<div class="case-list">' + high.map(function (c) { return caseCardHtml(c, false); }).join('') + '</div>' : '<div class="empty">' + esc(t('empty_cases')) + '</div>') + '</section>' +
    '<section class="card"><h2>' + esc(t('upcoming_fu')) + ' / ' + esc(t('overdue_fu')) + '</h2><ul class="checklist">' + fuHtml + '</ul></section>' +
    '</div>' +
    '<div class="grid two">' +
    '<section class="card"><h2>' + esc(t('platform_stats')) + '</h2><div class="table-wrap"><table><thead><tr><th>' + esc(t('platform_label')) + '</th><th>' + esc(t('stat_total')) + '</th></tr></thead><tbody>' + platRows + '</tbody></table></div></section>' +
    '<section class="card"><h2>' + esc(t('monthly_subs')) + '</h2>' + bars + '</section>' +
    '</div>' +
    '<div class="btn-row"><a class="btn" href="#/create">' + esc(t('new_report')) + '</a>' +
    '<a class="btn secondary" href="#/history">' + esc(t('jump_history')) + '</a></div>';
  var ds = $('dashSearch');
  if (ds) ds.addEventListener('keydown', function (e) { if (e.key === 'Enter') applyDashSearch(); });
  function applyDashSearch() {
    historyFilter.q = $('dashSearch').value.trim();
    historyFilter.platform = $('dashPlatform').value;
    historyFilter.status = $('dashStatus').value;
    location.hash = '#/history';
  }
}

/* ---------------- 11. PLATFORMS ---------------- */

function renderPlatforms(view) {
  var cards = PLATFORMS.map(function (p) {
    var n = activeCases().filter(function (c) { return c.platform === p.name; }).length;
    var g = guideFor(p.name);
    return '<a class="platform-card" href="#/platform/' + encodeURIComponent(p.name) + '"><b>' + esc(p.name) + '</b>' +
      '<p>' + n + ' ' + esc(t('plat_cases')) + '</p>' +
      '<p>' + esc(loc({ en: g.en, bn: g.bn }).slice(0, 110)) + '…</p></a>';
  }).join('');
  view.innerHTML = '<h1>' + esc(t('plat_title')) + '</h1><p class="muted">' + esc(t('plat_sub')) + '</p>' +
    '<div class="platform-grid">' + cards + '</div>';
}

function renderPlatformDetail(view, name) {
  var p = platformForName(name);
  if (!p) { view.innerHTML = '<p>' + esc(t('toast_error')) + '</p>'; return; }
  var g = guideFor(p.name);
  var cs = activeCases().filter(function (c) { return c.platform === p.name; });
  var byStatus = STATUSES.map(function (s) {
    var n = cs.filter(function (c) { return c.status === s.en; }).length;
    return '<div class="stat"><small>' + esc(loc(s)) + '</small><b>' + n + '</b></div>';
  }).join('');
  var cats = g.categories.map(function (cat) {
    return '<span class="pill">' + esc(cat) + '</span>';
  }).join(' ');
  var evList = state.evidence.filter(function (e) { var c = findCase(e.caseId); return c && c.platform === p.name && !c.archived; });
  var evHtml = evList.length ? evList.map(function (e) {
    return '<li><a href="#/case/' + esc(e.caseId) + '">' + esc(e.caseId) + '</a> — ' + esc(e.filename) + ' <small>(' + esc(fmtSize(e.size)) + ')</small></li>';
  }).join('') : '<li class="muted">' + esc(t('empty_evidence')) + '</li>';
  view.innerHTML =
    '<p><a href="#/platforms">← ' + esc(t('plat_back')) + '</a></p>' +
    '<h1>' + esc(p.name) + '</h1>' +
    '<div class="grid stats">' + byStatus + '</div>' +
    '<section class="card"><h2>' + esc(t('plat_instructions')) + '</h2><p>' + esc(loc({ en: g.en, bn: g.bn })) + '</p>' +
    '<p><small>' + esc(t('plat_last_verified')) + ': ' + esc(g.lastVerifiedAt) + '</small></p>' +
    (p.url ? '<p><a class="btn" href="' + esc(p.url) + '" target="_blank" rel="noopener noreferrer">' + esc(t('plat_official')) + ' ↗</a></p>'
      : '<p class="help">' + esc(t('plat_find_help')) + '</p>') + '</section>' +
    '<section class="card"><h2>' + esc(t('f_category')) + '</h2><p>' + cats + '</p></section>' +
    '<section class="card"><h2>' + esc(t('plat_cases')) + ' (' + cs.length + ')</h2>' +
    (cs.length ? '<div class="case-list">' + cs.map(function (c) { return caseCardHtml(c, true); }).join('') + '</div>' : '<div class="empty">' + esc(t('plat_no_cases')) + '</div>') +
    '<div class="btn-row"><a class="btn" href="#/create?platform=' + encodeURIComponent(p.name) + '">' + esc(t('plat_new_report')) + '</a></div></section>' +
    '<section class="card"><h2>' + esc(t('d_evidence')) + '</h2><ul class="checklist">' + evHtml + '</ul></section>' +
    '<p class="help">' + esc(t('disclaimer_action')) + '</p>';
}

/* ---------------- 12. CASE FORM (create / edit) ---------------- */

function subcategoryOptions(groupKey, selected) {
  var g = categoryGroup(groupKey);
  if (!g) return '<option value="">—</option>';
  return '<option value="">—</option>' + g.subs.map(function (s) {
    return '<option value="' + esc(s.en) + '"' + (s.en === selected ? ' selected' : '') + '>' + esc(loc(s)) + '</option>';
  }).join('');
}
function categoryOptions(selected) {
  var out = '<option value="">—</option>';
  CATEGORIES.forEach(function (g) {
    out += '<optgroup label="' + esc(loc(g)) + '">';
    /* group value: selecting the group itself is allowed; subcategory refines it */
    out += '<option value="' + esc(g.key) + '"' + (g.key === selected ? ' selected' : '') + '>' + esc(loc(g)) + '</option>';
    out += '</optgroup>';
  });
  return out;
}
function urlEvidenceByList(caseId, list) {
  return state.evidence.filter(function (e) { return e.caseId === caseId && e.url && !e.dataId && e.list === list; });
}
function urlsToText(list) { return list.map(function (e) { return e.url; }).join('\n'); }

function renderCaseForm(view, query) {
  var editId = query.edit || '';
  var c = editId ? findCase(editId) : null;
  var prePlatform = query.platform || '';
  var isEdit = !!c;
  var d = c || {
    id: '', platform: prePlatform, category: '', subcategory: '', targetUsername: '', targetUrl: '',
    contentUrl: '', contentId: '', victimUrl: '', incidentDate: '', incidentTime: '', country: '',
    description: '', policyCategory: '', priority: 'Medium', notes: '', status: 'Draft',
    submissionDate: '', confirmationNumber: '', followUpDate: '', followUpNotes: '', appealDeadline: ''
  };
  var guide = guideFor(d.platform || 'Other');
  var policyOpts = guide.categories.map(function (cat) {
    return '<option value="' + esc(cat) + '"' + (cat === d.policyCategory ? ' selected' : '') + '>' + esc(cat) + '</option>';
  }).join('');
  var policyCustom = guide.categories.indexOf(d.policyCategory) === -1 ? d.policyCategory : '';
  view.innerHTML =
    '<h1>' + esc(isEdit ? t('edit_title') : t('create_title')) + '</h1><p class="muted">' + esc(t('create_sub')) + '</p>' +
    '<form id="caseForm" novalidate><div class="card">' +
    '<div id="formErrors" role="alert"></div>' +
    '<div class="field-row"><div><label>' + esc(t('f_platform')) + ' <span class="req">*</span><select id="fPlatform" name="platform" required>' +
    '<option value="">—</option>' + PLATFORMS.map(function (p) { return '<option value="' + esc(p.name) + '"' + (p.name === d.platform ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select></label></div>' +
    '<div><label>' + esc(t('f_priority')) + '<select id="fPriority" name="priority">' + PRIORITIES.map(function (p) { return '<option value="' + esc(p.en) + '"' + (p.en === d.priority ? ' selected' : '') + '>' + esc(loc(p)) + '</option>'; }).join('') + '</select></label></div></div>' +
    '<div class="field-row"><div><label>' + esc(t('f_category')) + ' <span class="req">*</span><select id="fCategory" name="category" required>' + categoryOptions(d.category) + '</select></label></div>' +
    '<div><label>' + esc(t('f_subcategory')) + '<select id="fSubcategory" name="subcategory">' + subcategoryOptions(d.category, d.subcategory) + '</select></label></div></div>' +
    '<div class="field-row"><div><label>' + esc(t('f_username')) + '<input type="text" id="fUsername" value="' + esc(d.targetUsername) + '" autocomplete="off"></label></div>' +
    '<div><label>' + esc(t('f_content_id')) + '<input type="text" id="fContentId" value="' + esc(d.contentId) + '" autocomplete="off"></label></div></div>' +
    '<label>' + esc(t('f_target_url')) + ' <span class="req">*</span><input type="url" id="fTargetUrl" value="' + esc(d.targetUrl) + '" placeholder="https://…" autocomplete="off"><span class="help">' + esc(t('val_url_needed')) + '</span></label>' +
    '<label>' + esc(t('f_content_url')) + '<input type="url" id="fContentUrl" value="' + esc(d.contentUrl) + '" placeholder="https://…" autocomplete="off"></label>' +
    '<label>' + esc(t('f_victim_url')) + ' <span class="help">(' + esc(t('optional')) + ')</span><input type="url" id="fVictimUrl" value="' + esc(d.victimUrl) + '" placeholder="https://…" autocomplete="off"></label>' +
    '<div class="field-row"><div><label>' + esc(t('f_incident_date')) + '<input type="date" id="fIncidentDate" value="' + esc(d.incidentDate) + '"></label></div>' +
    '<div><label>' + esc(t('f_incident_time')) + '<input type="time" id="fIncidentTime" value="' + esc(d.incidentTime) + '"></label></div></div>' +
    '<label>' + esc(t('f_country')) + '<input type="text" id="fCountry" value="' + esc(d.country) + '" autocomplete="off"></label>' +
    '<label>' + esc(t('f_description')) + ' <span class="req">*</span><textarea id="fDescription" rows="5" minlength="40" required>' + esc(d.description) + '</textarea><span class="help">40+ ' + esc(t('f_description')) + '</span></label>' +
    '<div class="field-row"><div><label>' + esc(t('f_policy')) + '<select id="fPolicySelect">' + '<option value="">—</option>' + policyOpts + '</select></label></div>' +
    '<div><label>' + esc(t('f_policy')) + ' (' + esc(t('optional')) + ')<input type="text" id="fPolicyCustom" value="' + esc(policyCustom) + '" placeholder="' + esc(t('f_policy')) + '"></label></div></div>' +
    '<label>' + esc(t('f_notes')) + '<textarea id="fNotes" rows="3">' + esc(d.notes) + '</textarea></label>' +
    '<div class="field-row"><div><label>' + esc(t('f_status')) + '<select id="fStatus">' + STATUSES.map(function (s) { return '<option value="' + esc(s.en) + '"' + (s.en === d.status ? ' selected' : '') + '>' + esc(loc(s)) + '</option>'; }).join('') + '</select></label></div>' +
    '<div><label>' + esc(t('f_submission_date')) + '<input type="date" id="fSubmissionDate" value="' + esc(d.submissionDate) + '"></label></div></div>' +
    '<label>' + esc(t('f_confirmation')) + '<input type="text" id="fConfirmation" value="' + esc(d.confirmationNumber) + '" autocomplete="off"></label>' +
    '<div class="field-row"><div><label>' + esc(t('f_followup_date')) + '<input type="date" id="fFollowUpDate" value="' + esc(d.followUpDate) + '"></label></div>' +
    '<div><label>' + esc(t('f_appeal_deadline')) + '<input type="date" id="fAppealDeadline" value="' + esc(d.appealDeadline) + '"></label></div></div>' +
    '<label>' + esc(t('f_followup_notes')) + '<textarea id="fFollowUpNotes" rows="2">' + esc(d.followUpNotes) + '</textarea></label>' +
    '<label>' + esc(t('f_evidence_files')) + '<input type="file" id="fFiles" accept="image/*,video/*" multiple></label>' +
    '<div class="field-row"><div><label>' + esc(t('f_kind')) + '<select id="fKind"><option value="original">' + esc(t('ev_original')) + '</option><option value="annotated">' + esc(t('ev_annotated')) + '</option></select></label></div></div>' +
    '<label>' + esc(t('f_screenshots')) + '<textarea id="fScreenshots" rows="2">' + esc(isEdit ? urlsToText(urlEvidenceByList(c.id, 'screenshot')) : '') + '</textarea></label>' +
    '<label>' + esc(t('f_videos')) + '<textarea id="fVideos" rows="2">' + esc(isEdit ? urlsToText(urlEvidenceByList(c.id, 'video')) : '') + '</textarea></label>' +
    '<label>' + esc(t('f_extra_urls')) + '<textarea id="fExtraUrls" rows="2">' + esc(isEdit ? urlsToText(urlEvidenceByList(c.id, 'extra')) : '') + '</textarea></label>' +
    '<div id="urlWarn" class="warn-text" hidden></div>' +
    '<div class="btn-row"><button type="submit" class="btn">' + esc(isEdit ? t('f_update') : t('f_save')) + '</button>' +
    '<a class="btn secondary" href="#/history">' + esc(t('cancel')) + '</a></div>' +
    '</div></form>';
  $('fCategory').addEventListener('change', function () {
    $('fSubcategory').innerHTML = subcategoryOptions(this.value, '');
  });
  $('fPlatform').addEventListener('change', function () {
    var g2 = guideFor(this.value || 'Other');
    $('fPolicySelect').innerHTML = '<option value="">—</option>' + g2.categories.map(function (cat) {
      return '<option value="' + esc(cat) + '">' + esc(cat) + '</option>';
    }).join('');
  });
  ['fTargetUrl', 'fContentUrl', 'fVictimUrl'].forEach(function (id) {
    $(id).addEventListener('input', checkUrlMismatch);
  });
  $('fPlatform').addEventListener('change', checkUrlMismatch);
  function checkUrlMismatch() {
    var warn = $('urlWarn');
    var plat = $('fPlatform').value;
    var msgs = [];
    ['fTargetUrl', 'fContentUrl', 'fVictimUrl'].forEach(function (id) {
      var v = $(id).value.trim();
      if (v && isValidHttpUrl(v) && plat && !hostMatchesPlatform(urlHost(v), plat)) msgs.push(v + ' — ' + t('val_platform_url'));
    });
    if (msgs.length) { warn.hidden = false; warn.textContent = t('val_url_mismatch') + ' ' + msgs.join('; '); }
    else { warn.hidden = true; warn.textContent = ''; }
  }
  $('caseForm').addEventListener('submit', function (e) { e.preventDefault(); saveCaseForm(isEdit, c); });
}

function readFormUrls() {
  return {
    screenshots: parseUrlList($('fScreenshots').value),
    videos: parseUrlList($('fVideos').value),
    extra: parseUrlList($('fExtraUrls').value)
  };
}

function saveCaseForm(isEdit, existing) {
  var errors = [];
  var platform = $('fPlatform').value;
  var category = $('fCategory').value;
  var subcategory = $('fSubcategory').value;
  var targetUrl = $('fTargetUrl').value.trim();
  var contentUrl = $('fContentUrl').value.trim();
  var victimUrl = $('fVictimUrl').value.trim();
  var description = $('fDescription').value.trim();
  if (!platform) errors.push(t('val_platform'));
  if (!category) errors.push(t('val_category'));
  if (description.length < 40) errors.push(t('val_description'));
  if (!targetUrl && !contentUrl) errors.push(t('val_url_needed'));
  [targetUrl, contentUrl, victimUrl].forEach(function (u) {
    if (u && !isValidHttpUrl(u)) errors.push(t('val_url_bad') + ' ' + u);
  });
  var urlLists = readFormUrls();
  var allListUrls = urlLists.screenshots.concat(urlLists.videos, urlLists.extra);
  allListUrls.forEach(function (u) { if (!isValidHttpUrl(u)) errors.push(t('val_url_bad') + ' ' + u); });
  var errBox = $('formErrors');
  if (errors.length) {
    errBox.innerHTML = '<div class="notice danger">' + errors.map(esc).join('<br>') + '</div>';
    errBox.scrollIntoView();
    return;
  }
  errBox.innerHTML = '';
  var policyCustom = $('fPolicyCustom').value.trim();
  var policy = policyCustom || $('fPolicySelect').value;
  var now = nowISO();
  var c;
  if (isEdit) {
    c = existing;
  } else {
    c = { id: genCaseId(), createdAt: now, archived: false, verification: { outcome: 'unknown', date: '', url: '', notes: '' } };
    state.cases.push(c);
  }
  var prevStatus = c.status;
  c.platform = platform; c.category = category; c.subcategory = subcategory;
  c.targetUsername = $('fUsername').value.trim(); c.targetUrl = targetUrl;
  c.contentUrl = contentUrl; c.contentId = $('fContentId').value.trim(); c.victimUrl = victimUrl;
  c.incidentDate = $('fIncidentDate').value; c.incidentTime = $('fIncidentTime').value;
  c.country = $('fCountry').value.trim(); c.description = description;
  c.policyCategory = policy; c.priority = $('fPriority').value; c.notes = $('fNotes').value.trim();
  c.status = $('fStatus').value; c.submissionDate = $('fSubmissionDate').value;
  c.confirmationNumber = $('fConfirmation').value.trim();
  c.followUpDate = $('fFollowUpDate').value; c.followUpNotes = $('fFollowUpNotes').value.trim();
  c.appealDeadline = $('fAppealDeadline').value;
  c.updatedAt = now;
  if (!c.verification) c.verification = { outcome: 'unknown', date: '', url: '', notes: '' };
  if (isEdit && prevStatus !== c.status) addTimeline(c.id, prevStatus, c.status, 'Status changed', '');
  if (!isEdit) addTimeline(c.id, '', c.status, 'Created', '');
  /* Reconcile URL evidence lists: replace old URL-only evidence with the form lists. */
  state.evidence = state.evidence.filter(function (e) { return !(e.caseId === c.id && e.url && !e.dataId); });
  [['screenshot', urlLists.screenshots], ['video', urlLists.videos], ['extra', urlLists.extra]].forEach(function (pair) {
    pair[1].forEach(function (u) {
      state.evidence.push({
        id: uid('ev_'), caseId: c.id, filename: u, mime: '', size: null, addedAt: now,
        description: '', kind: 'original', sha256: null, hashAlgo: '', url: u, dataId: null, list: pair[0]
      });
    });
  });
  /* Follow-up record from the form date. */
  if (c.followUpDate) {
    var fu = state.followups.filter(function (f) { return f.caseId === c.id && !f.completed; })[0];
    if (fu) { fu.dueDate = c.followUpDate; fu.notes = c.followUpNotes; }
    else state.followups.push({ id: uid('fu_'), caseId: c.id, dueDate: c.followUpDate, notes: c.followUpNotes, completed: false, createdAt: now, completedAt: '' });
  }
  /* File attachments: async hash + IndexedDB, then save + navigate. */
  var files = $('fFiles').files;
  var kind = $('fKind').value;
  var done = function (msgs) {
    recomputeQuality(c);
    saveState();
    if (msgs && msgs.length) toast(msgs.join(' '));
    else toast(t('toast_saved'));
    location.hash = '#/case/' + c.id;
  };
  if (files && files.length) {
    handleEvidenceFiles(c.id, files, kind).then(done).catch(function () { done([]); });
  } else {
    done([]);
  }
}

/* ---------------- 13. EVIDENCE FILE HANDLING ---------------- */

function handleEvidenceFiles(caseId, fileList, kind) {
  var msgs = [];
  var chain = Promise.resolve();
  Array.prototype.forEach.call(fileList, function (file) {
    chain = chain.then(function () {
      if (!/^image\//.test(file.type) && !/^video\//.test(file.type)) {
        msgs.push(t('ev_type_error') + ' ' + file.name);
        return;
      }
      if (file.size > 50 * 1024 * 1024) {
        msgs.push(t('ev_size_error') + ' ' + file.name);
        return;
      }
      return file.arrayBuffer().then(function (buf) {
        return hashBytes(buf).then(function (h) {
          var dup = state.evidence.filter(function (e) {
            return e.caseId === caseId && e.sha256 && h.hash && e.sha256 === h.hash;
          })[0];
          if (dup) {
            msgs.push(t('ev_duplicate_warn') + ' ' + dup.filename);
            return;
          }
          var id = uid('ev_');
          return idbPut(id, file).then(function () {
            state.evidence.push({
              id: id, caseId: caseId, filename: file.name, mime: file.type, size: file.size,
              addedAt: nowISO(), description: '', kind: kind || 'original',
              sha256: h.hash, hashAlgo: h.algo, url: '', dataId: id, list: ''
            });
          }).catch(function () {
            msgs.push(t('toast_error') + ' ' + file.name);
          });
        });
      });
    });
  });
  return chain.then(function () { return msgs; });
}

function previewEvidence(evId) {
  var ev = null;
  for (var i = 0; i < state.evidence.length; i++) if (state.evidence[i].id === evId) ev = state.evidence[i];
  if (!ev) return;
  $('previewTitle').textContent = ev.filename;
  var body = $('previewBody');
  if (ev.dataId) {
    body.innerHTML = '<p class="muted">' + esc(t('preview_unavailable')) + '</p>';
    idbGet(ev.dataId).then(function (blob) {
      if (!blob) { body.innerHTML = '<p class="muted">' + esc(t('preview_unavailable')) + '</p>'; return; }
      var url = URL.createObjectURL(blob);
      if (/^image\//.test(ev.mime)) body.innerHTML = '<img src="' + esc(url) + '" alt="' + esc(ev.filename) + '">';
      else if (/^video\//.test(ev.mime)) body.innerHTML = '<video src="' + esc(url) + '" controls></video>';
      else body.innerHTML = '<p><a href="' + esc(url) + '" download="' + esc(ev.filename) + '">' + esc(t('ev_download')) + '</a></p>';
    }).catch(function () { body.innerHTML = '<p class="muted">' + esc(t('preview_unavailable')) + '</p>'; });
  } else if (ev.url) {
    body.innerHTML = '<p><a href="' + esc(ev.url) + '" target="_blank" rel="noopener noreferrer">' + esc(ev.url) + ' ↗</a></p>' +
      (ev.description ? '<p>' + esc(ev.description) + '</p>' : '');
  } else {
    body.innerHTML = '<p class="muted">' + esc(t('preview_unavailable')) + '</p>';
  }
  var d = $('previewDlg');
  if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
}

/* ---------------- 14. EVIDENCE CENTER ---------------- */

function evItemHtml(ev) {
  var c = findCase(ev.caseId);
  var icon = ev.dataId ? (/^video\//.test(ev.mime) ? '🎬' : '🖼️') : '🔗';
  var hashShort = ev.sha256 ? esc(ev.sha256.slice(0, 16)) + '…' : '—';
  var algo = ev.hashAlgo === 'FNV-1a-fallback' ? ' <small>(' + esc(t('ev_hash_fallback')) + ')</small>' : '';
  return '<div class="ev-item"><div class="ev-thumb" style="display:flex;align-items:center;justify-content:center;font-size:1.5rem" aria-hidden="true">' + icon + '</div>' +
    '<div class="ev-main"><b>' + esc(ev.filename) + '</b><br>' +
    '<small>' + esc(t('ev_case_label')) + ': <a href="#/case/' + esc(ev.caseId) + '">' + esc(ev.caseId) + '</a> · ' + esc(c ? (c.targetUsername || c.platform) : '') + '</small><br>' +
    '<small>' + esc(t('ev_size')) + ': ' + esc(fmtSize(ev.size)) + ' · ' + esc(t('ev_added')) + ': ' + esc(fmtDateTime(ev.addedAt)) + ' · ' + esc(t('ev_kind')) + ': ' + esc(ev.kind === 'annotated' ? t('ev_annotated') : t('ev_original')) + '</small><br>' +
    '<span class="hash">' + esc(t('ev_hash')) + ': ' + hashShort + '</span>' + algo +
    (ev.description ? '<br><small>' + esc(ev.description) + '</small>' : '') +
    (ev.url ? '<br><a href="' + esc(ev.url) + '" target="_blank" rel="noopener noreferrer">' + esc(ev.url) + ' ↗</a>' : '') +
    '</div><div class="btn-row" style="margin:0">' +
    '<button type="button" class="btn small secondary" data-action="preview-ev" data-id="' + esc(ev.id) + '">' + esc(t('ev_preview')) + '</button>' +
    (ev.dataId ? '<button type="button" class="btn small secondary" data-action="download-ev" data-id="' + esc(ev.id) + '">' + esc(t('ev_download')) + '</button>' : '') +
    '<button type="button" class="btn small danger" data-action="remove-ev" data-id="' + esc(ev.id) + '">' + esc(t('ev_remove')) + '</button>' +
    '</div></div>';
}

function renderEvidence(view) {
  var caseOpts = '<option value="all">' + esc(t('all')) + '</option>' + state.cases.map(function (c) {
    return '<option value="' + esc(c.id) + '"' + (evidenceFilter.caseId === c.id ? ' selected' : '') + '>' + esc(c.id) + ' — ' + esc(c.targetUsername || c.platform) + '</option>';
  }).join('');
  view.innerHTML =
    '<h1>' + esc(t('ev_title')) + '</h1><p class="muted">' + esc(t('ev_sub')) + '</p>' +
    '<div class="card"><h2>' + esc(t('ev_upload')) + '</h2>' +
    '<label>' + esc(t('ev_case_label')) + '<select id="evCase">' + caseOpts + '</select></label>' +
    '<label>' + esc(t('ev_file_label')) + '<input type="file" id="evFiles" accept="image/*,video/*" multiple></label>' +
    '<label>' + esc(t('ev_kind')) + '<select id="evKind"><option value="original">' + esc(t('ev_original')) + '</option><option value="annotated">' + esc(t('ev_annotated')) + '</option></select></label>' +
    '<label>' + esc(t('ev_desc')) + '<input type="text" id="evDesc" autocomplete="off"></label>' +
    '<div class="btn-row"><button type="button" class="btn" data-action="upload-ev">' + esc(t('ev_upload')) + '</button></div>' +
    '<h3>' + esc(t('ev_url_add')) + '</h3>' +
    '<label>' + esc(t('ev_url_label')) + '<input type="url" id="evUrl" placeholder="https://…" autocomplete="off"></label>' +
    '<label>' + esc(t('ev_desc')) + '<input type="text" id="evUrlDesc" autocomplete="off"></label>' +
    '<div class="btn-row"><button type="button" class="btn secondary" data-action="add-url-ev">' + esc(t('add')) + '</button></div></div>' +
    '<div class="toolbar"><select id="evFilterCase">' + caseOpts + '</select>' +
    '<input id="evSearch" class="search-input" type="text" placeholder="' + esc(t('ev_search_ph')) + '" value="' + esc(evidenceFilter.q) + '">' +
    '<button type="button" class="btn secondary" data-action="ev-filter">' + esc(t('search')) + '</button>' +
    '<button type="button" class="btn secondary" data-action="export-ev-list">' + esc(t('ev_export_list')) + '</button></div>' +
    '<div id="evList">' + evidenceListHtml() + '</div>';
  $('evFilterCase').value = evidenceFilter.caseId;
}
function evidenceListHtml() {
  var list = state.evidence.slice().sort(function (a, b) { return new Date(b.addedAt) - new Date(a.addedAt); });
  if (evidenceFilter.caseId !== 'all') list = list.filter(function (e) { return e.caseId === evidenceFilter.caseId; });
  if (evidenceFilter.q) {
    var q = evidenceFilter.q.toLowerCase();
    list = list.filter(function (e) { return (e.filename + ' ' + (e.description || '')).toLowerCase().indexOf(q) !== -1; });
  }
  if (!list.length) return '<div class="empty">' + esc(t('empty_evidence')) + '</div>';
  var groups = {};
  list.forEach(function (e) { (groups[e.caseId] = groups[e.caseId] || []).push(e); });
  return Object.keys(groups).map(function (cid) {
    return '<h3><a href="#/case/' + esc(cid) + '">' + esc(cid) + '</a></h3>' + groups[cid].map(evItemHtml).join('');
  }).join('');
}

/* ---------------- 15. REPORT GENERATOR (6 languages) ---------------- */
/* Templates use ONLY the case's real facts. Missing facts are shown as
   visible [missing: ...] markers — never invented. */

function genMissingFacts(c) {
  var missing = [];
  if (!c.targetUrl && !c.contentUrl) missing.push('target URL');
  if (!c.description || c.description.trim().length < 40) missing.push('description');
  if (!c.incidentDate) missing.push('incident date');
  if (!c.category) missing.push('category');
  return missing;
}

var GEN_T = {
  en: {
    subject: 'Report regarding {platform} account/content',
    short: 'Hello,\nI am reporting a {category} case on {platform}. Account: {username} ({url}). {contentLine}Incident date: {date}. Description: {desc} Evidence attached: {evCount} item(s). Please review under your {policy} policy. Thank you.',
    detailed: 'Hello {platform} Trust & Safety team,\n\nI am writing to report a {category} issue.\n\nReported account: {username}\nProfile URL: {url}\nContent URL: {contentUrl}\nIncident date: {date}\n\nFactual description:\n{desc}\n\nEvidence ({evCount} item(s)):\n{evList}\n\nI request a review under your {policy} policy. The information above is factual and verifiable to the best of my knowledge.\n\nThank you for your review.',
    formal: 'To the {platform} Trust & Safety Team,\n\nSubject: Formal complaint — {category}\n\nI hereby report the following account/content for violating your {policy} policy.\n\nReported account: {username}\nProfile URL: {url}\nContent URL: {contentUrl}\nIncident date: {date}\n\nStatement of facts:\n{desc}\n\nSupporting evidence ({evCount} item(s)):\n{evList}\n\nI confirm that the information provided is true and accurate to the best of my knowledge. I request appropriate action in accordance with your policies.\n\nRegards',
    followup: 'Hello,\n\nThis is a follow-up to my earlier report{refLine} regarding a {category} case on {platform}. Account: {username} ({url}). Incident date: {date}. I would appreciate an update on the review status. Additional information is available on request.\n\nThank you.',
    appeal: 'Hello,\n\nI am appealing the decision on my report{refLine} regarding a {category} case on {platform}. Account: {username} ({url}). Incident date: {date}.\n\nFactual basis for this appeal:\n{desc}\n\nEvidence ({evCount} item(s)):\n{evList}\n\nPlease reconsider the decision under your {policy} policy.\n\nThank you.'
  },
  bn: {
    subject: '{platform} অ্যাকাউন্ট/কনটেন্ট সংক্রান্ত রিপোর্ট',
    short: 'আসসালামু আলাইকুম,\nআমি {platform}-এ একটি {category} বিষয়ে রিপোর্ট করছি। অ্যাকাউন্ট: {username} ({url})। {contentLine}ঘটনার তারিখ: {date}। বিবরণ: {desc} সংযুক্ত এভিডেন্স: {evCount}টি। আপনার {policy} নীতি অনুযায়ী পর্যালোচনার অনুরোধ করছি। ধন্যবাদ।',
    detailed: '{platform} ট্রাস্ট ও সেফটি টিমের প্রতি,\n\nআমি একটি {category} বিষয়ে রিপোর্ট করছি।\n\nরিপোর্টকৃত অ্যাকাউন্ট: {username}\nপ্রোফাইল URL: {url}\nকনটেন্ট URL: {contentUrl}\nঘটনার তারিখ: {date}\n\nতথ্যভিত্তিক বিবরণ:\n{desc}\n\nএভিডেন্স ({evCount}টি):\n{evList}\n\nআপনার {policy} নীতি অনুযায়ী পর্যালোচনার অনুরোধ করছি। উপরের তথ্য আমার জানামতে সত্য ও যাচাইযোগ্য।\n\nধন্যবাদ।',
    formal: '{platform} ট্রাস্ট ও সেফটি টিমের প্রতি,\n\nবিষয়: আনুষ্ঠানিক অভিযোগ — {category}\n\nআমি আপনার {policy} নীতি লঙ্ঘনের জন্য নিচের অ্যাকাউন্ট/কনটেন্ট রিপোর্ট করছি।\n\nরিপোর্টকৃত অ্যাকাউন্ট: {username}\nপ্রোফাইল URL: {url}\nকনটেন্ট URL: {contentUrl}\nঘটনার তারিখ: {date}\n\nতথ্যের বিবরণ:\n{desc}\n\nসহায়ক এভিডেন্স ({evCount}টি):\n{evList}\n\nআমি নিশ্চিত করছি যে প্রদত্ত তথ্য আমার জানামতে সত্য ও সঠিক। আপনার নীতি অনুযায়ী উপযুক্ত ব্যবস্থা নেওয়ার অনুরোধ করছি।\n\nধন্যবাদ।',
    followup: 'আসসালামু আলাইকুম,\n\nএটি আমার আগের রিপোর্টের{refLine} ফলো-আপ — {platform}-এ একটি {category} বিষয়ে। অ্যাকাউন্ট: {username} ({url})। ঘটনার তারিখ: {date}। পর্যালোচনার অগ্রগতি জানালে কৃতজ্ঞ থাকব। প্রয়োজনে অতিরিক্ত তথ্য দিতে পারব।\n\nধন্যবাদ।',
    appeal: 'আসসালামু আলাইকুম,\n\nআমি আমার রিপোর্টের{refLine} সিদ্ধান্তের বিরুদ্ধে আপিল করছি — {platform}-এ একটি {category} বিষয়ে। অ্যাকাউন্ট: {username} ({url})। ঘটনার তারিখ: {date}।\n\nআপিলের তথ্যভিত্তিক কারণ:\n{desc}\n\nএভিডেন্স ({evCount}টি):\n{evList}\n\nআপনার {policy} নীতি অনুযায়ী সিদ্ধান্তটি পুনর্বিবেচনার অনুরোধ করছি।\n\nধন্যবাদ।'
  },
  de: {
    subject: 'Meldung betreffend {platform}-Konto/Inhalt',
    short: 'Guten Tag,\nich melde einen Fall von {category} auf {platform}. Konto: {username} ({url}). {contentLine}Datum des Vorfalls: {date}. Beschreibung: {desc} Beigefügte Nachweise: {evCount}. Bitte prüfen Sie dies gemäß Ihrer {policy}-Richtlinie. Vielen Dank.',
    detailed: 'Guten Tag, {platform} Trust-&-Safety-Team,\n\nich melde einen Fall von {category}.\n\nGemeldetes Konto: {username}\nProfil-URL: {url}\nInhalts-URL: {contentUrl}\nDatum des Vorfalls: {date}\n\nSachliche Beschreibung:\n{desc}\n\nNachweise ({evCount}):\n{evList}\n\nIch bitte um Prüfung gemäß Ihrer {policy}-Richtlinie. Die Angaben sind nach bestem Wissen sachlich und überprüfbar.\n\nVielen Dank.',
    formal: 'An das {platform} Trust-&-Safety-Team,\n\nBetreff: Formelle Beschwerde — {category}\n\nHiermit melde ich das folgende Konto/den folgenden Inhalt wegen Verstoßes gegen Ihre {policy}-Richtlinie.\n\nGemeldetes Konto: {username}\nProfil-URL: {url}\nInhalts-URL: {contentUrl}\nDatum des Vorfalls: {date}\n\nSachverhalt:\n{desc}\n\nBelege ({evCount}):\n{evList}\n\nIch bestätige, dass die Angaben nach bestem Wissen wahr und richtig sind, und bitte um angemessene Maßnahmen gemäß Ihren Richtlinien.\n\nMit freundlichen Grüßen',
    followup: 'Guten Tag,\n\ndies ist eine Nachfrage zu meiner früheren Meldung{refLine} betreffend {category} auf {platform}. Konto: {username} ({url}). Datum des Vorfalls: {date}. Ich bitte um eine Rückmeldung zum Prüfstand. Weitere Informationen stelle ich gern bereit.\n\nVielen Dank.',
    appeal: 'Guten Tag,\n\nich lege Widerspruch gegen die Entscheidung zu meiner Meldung{refLine} betreffend {category} auf {platform} ein. Konto: {username} ({url}). Datum des Vorfalls: {date}.\n\nSachliche Begründung:\n{desc}\n\nNachweise ({evCount}):\n{evList}\n\nBitte prüfen Sie die Entscheidung gemäß Ihrer {policy}-Richtlinie erneut.\n\nVielen Dank.'
  },
  fr: {
    subject: 'Signalement concernant un compte/contenu {platform}',
    short: 'Bonjour,\nje signale un cas de {category} sur {platform}. Compte : {username} ({url}). {contentLine}Date de l’incident : {date}. Description : {desc} Preuves jointes : {evCount}. Merci de l’examiner selon votre politique {policy}. Merci.',
    detailed: 'Bonjour, équipe Confiance et Sécurité de {platform},\n\nje signale un cas de {category}.\n\nCompte signalé : {username}\nURL du profil : {url}\nURL du contenu : {contentUrl}\nDate de l’incident : {date}\n\nDescription factuelle :\n{desc}\n\nPreuves ({evCount}) :\n{evList}\n\nJe demande un examen selon votre politique {policy}. Les informations ci-dessus sont factuelles et vérifiables à ma connaissance.\n\nMerci.',
    formal: 'À l’équipe Confiance et Sécurité de {platform},\n\nObjet : Plainte formelle — {category}\n\nJe signale par la présente le compte/contenu suivant pour violation de votre politique {policy}.\n\nCompte signalé : {username}\nURL du profil : {url}\nURL du contenu : {contentUrl}\nDate de l’incident : {date}\n\nExposé des faits :\n{desc}\n\nPreuves à l’appui ({evCount}) :\n{evList}\n\nJe confirme que les informations fournies sont vraies et exactes à ma connaissance. Je demande les mesures appropriées conformément à vos politiques.\n\nCordialement',
    followup: 'Bonjour,\n\nceci est un suivi de mon signalement précédent{refLine} concernant un cas de {category} sur {platform}. Compte : {username} ({url}). Date de l’incident : {date}. Je vous serais reconnaissant(e) d’une mise à jour sur l’examen. Des informations complémentaires sont disponibles sur demande.\n\nMerci.',
    appeal: 'Bonjour,\n\nje fais appel de la décision concernant mon signalement{refLine} relatif à un cas de {category} sur {platform}. Compte : {username} ({url}). Date de l’incident : {date}.\n\nMotifs factuels de cet appel :\n{desc}\n\nPreuves ({evCount}) :\n{evList}\n\nMerci de réexaminer la décision selon votre politique {policy}.\n\nMerci.'
  },
  es: {
    subject: 'Denuncia sobre una cuenta/contenido de {platform}',
    short: 'Hola,\ndenuncio un caso de {category} en {platform}. Cuenta: {username} ({url}). {contentLine}Fecha del incidente: {date}. Descripción: {desc} Pruebas adjuntas: {evCount}. Por favor, revísenlo según su política de {policy}. Gracias.',
    detailed: 'Hola, equipo de Confianza y Seguridad de {platform},\n\ndenuncio un caso de {category}.\n\nCuenta denunciada: {username}\nURL del perfil: {url}\nURL del contenido: {contentUrl}\nFecha del incidente: {date}\n\nDescripción factual:\n{desc}\n\nPruebas ({evCount}):\n{evList}\n\nSolicito una revisión según su política de {policy}. La información anterior es factual y verificable según mi conocimiento.\n\nGracias.',
    formal: 'Al equipo de Confianza y Seguridad de {platform},\n\nAsunto: Denuncia formal — {category}\n\nPor la presente denuncio la siguiente cuenta/contenido por infringir su política de {policy}.\n\nCuenta denunciada: {username}\nURL del perfil: {url}\nURL del contenido: {contentUrl}\nFecha del incidente: {date}\n\nExposición de los hechos:\n{desc}\n\nPruebas de apoyo ({evCount}):\n{evList}\n\nConfirmo que la información proporcionada es verdadera y precisa según mi conocimiento. Solicito las medidas adecuadas de acuerdo con sus políticas.\n\nAtentamente',
    followup: 'Hola,\n\neste es un seguimiento de mi denuncia anterior{refLine} sobre un caso de {category} en {platform}. Cuenta: {username} ({url}). Fecha del incidente: {date}. Agradecería una actualización sobre el estado de la revisión. Hay información adicional disponible si la solicitan.\n\nGracias.',
    appeal: 'Hola,\n\napelo la decisión sobre mi denuncia{refLine} relativa a un caso de {category} en {platform}. Cuenta: {username} ({url}). Fecha del incidente: {date}.\n\nMotivos factuales de esta apelación:\n{desc}\n\nPruebas ({evCount}):\n{evList}\n\nPor favor, reconsideren la decisión según su política de {policy}.\n\nGracias.'
  },
  ja: {
    subject: '{platform}のアカウント/コンテンツに関する報告',
    short: 'こんにちは。\n{platform}における{category}の件を報告します。アカウント: {username} ({url})。{contentLine}発生日: {date}。内容: {desc} 証拠: {evCount}件。{policy}ポリシーに基づく確認をお願いします。ありがとうございます。',
    detailed: '{platform}トラスト＆セーフティチームの皆様へ。\n\n{category}の件を報告します。\n\n報告対象アカウント: {username}\nプロフィールURL: {url}\nコンテンツURL: {contentUrl}\n発生日: {date}\n\n事実の説明:\n{desc}\n\n証拠（{evCount}件）:\n{evList}\n\n{policy}ポリシーに基づく確認をお願いします。上記の情報は、私の知る限り事実であり確認可能です。\n\nありがとうございます。',
    formal: '{platform}トラスト＆セーフティチーム御中。\n\n件名: 正式な苦情 — {category}\n\n{policy}ポリシー違反のため、以下のアカウント/コンテンツを報告します。\n\n報告対象アカウント: {username}\nプロフィールURL: {url}\nコンテンツURL: {contentUrl}\n発生日: {date}\n\n事実の説明:\n{desc}\n\n裏付けとなる証拠（{evCount}件）:\n{evList}\n\n提供した情報が私の知る限り真実かつ正確であることを確認し、ポリシーに従った適切な対応をお願いします。\n\nよろしくお願いいたします。',
    followup: 'こんにちは。\n\n以前の報告{refLine}に関するフォローアップです。{platform}における{category}の件、アカウント: {username} ({url})、発生日: {date}。確認状況についてご連絡いただければ幸いです。追加情報はご依頼に応じて提供できます。\n\nありがとうございます。',
    appeal: 'こんにちは。\n\n{platform}における{category}の件に関する報告{refLine}の決定について、不服を申し立てます。アカウント: {username} ({url})、発生日: {date}。\n\n不服申立ての事実に基づく理由:\n{desc}\n\n証拠（{evCount}件）:\n{evList}\n\n{policy}ポリシーに基づき、決定の再検討をお願いします。\n\nありがとうございます。'
  }
};

var GEN_MISSING_LABEL = {
  en: 'missing', bn: 'অনুপস্থিত', de: 'fehlt', fr: 'manquant', es: 'falta', ja: '未記入'
};

function fillTemplate(tpl, map) {
  return tpl.replace(/\{(\w+)\}/g, function (m, k) { return map[k] !== undefined ? map[k] : m; });
}

function generateComplaint(c, genLang, format) {
  var T = GEN_T[genLang] || GEN_T.en;
  var miss = GEN_MISSING_LABEL[genLang] || 'missing';
  var ev = evidenceFor(c.id);
  var mark = function (v, label) { return v ? v : '[' + miss + ': ' + label + ']'; };
  var evList = ev.length
    ? ev.map(function (e, i) { return (i + 1) + '. ' + e.filename + (e.sha256 ? ' (hash: ' + e.sha256.slice(0, 12) + '…)' : ''); }).join('\n')
    : '[' + miss + ': evidence]';
  var map = {
    platform: c.platform,
    category: subLabel(c.category, c.subcategory) || catLabel(c.category),
    username: mark(c.targetUsername, 'username'),
    url: mark(c.targetUrl, 'profile URL'),
    contentUrl: mark(c.contentUrl, 'content URL'),
    contentLine: c.contentUrl ? 'Content: ' + c.contentUrl + '. ' : '',
    date: mark(c.incidentDate, 'incident date'),
    desc: mark((c.description || '').trim(), 'description'),
    evCount: String(ev.length),
    evList: evList,
    policy: mark(c.policyCategory, 'policy category'),
    refLine: c.confirmationNumber ? ' (ref: ' + c.confirmationNumber + ')' : ''
  };
  var key = format === 'short' ? 'short' : format === 'detailed' ? 'detailed' : format === 'formal' ? 'formal' : format === 'followup' ? 'followup' : 'appeal';
  var body = fillTemplate(T[key], map);
  var subject = fillTemplate(T.subject, map);
  return { subject: subject, body: body, missing: genMissingFacts(c) };
}

function renderGenerator(view, query) {
  var caseOpts = '<option value="">—</option>' + state.cases.map(function (c) {
    return '<option value="' + esc(c.id) + '"' + (query.case === c.id ? ' selected' : '') + '>' + esc(c.id) + ' — ' + esc(c.targetUsername || c.platform) + '</option>';
  }).join('');
  var langs = [['en', 'English'], ['bn', 'বাংলা (Bengali)'], ['de', 'Deutsch (German)'], ['fr', 'Français (French)'], ['es', 'Español (Spanish)'], ['ja', '日本語 (Japanese)']];
  view.innerHTML =
    '<h1>' + esc(t('gen_title')) + '</h1><p class="muted">' + esc(t('gen_sub')) + '</p>' +
    '<div class="card"><div class="field-row"><div><label>' + esc(t('gen_pick_case')) + '<select id="genCase">' + caseOpts + '</select></label></div>' +
    '<div><label>' + esc(t('gen_lang')) + '<select id="genLang">' + langs.map(function (l) { return '<option value="' + l[0] + '">' + esc(l[1]) + '</option>'; }).join('') + '</select></label></div></div>' +
    '<label>' + esc(t('gen_format')) + '<select id="genFormat">' +
    '<option value="short">' + esc(t('gen_short')) + '</option><option value="detailed">' + esc(t('gen_detailed')) + '</option>' +
    '<option value="formal">' + esc(t('gen_formal')) + '</option><option value="followup">' + esc(t('gen_followup')) + '</option>' +
    '<option value="appeal">' + esc(t('gen_appeal')) + '</option></select></label>' +
    '<div class="btn-row"><button type="button" class="btn" data-action="gen-run">' + esc(t('gen_run')) + '</button></div>' +
    '<div id="genMissing"></div>' +
    '<label>' + esc(t('gen_output')) + '<textarea id="genOutput" rows="14" placeholder=""></textarea></label>' +
    '<div class="btn-row"><button type="button" class="btn secondary" data-action="gen-copy">' + esc(t('gen_copy')) + '</button>' +
    '<button type="button" class="btn secondary" data-action="gen-official">' + esc(t('gen_open_official')) + '</button></div>' +
    '<p class="help">' + esc(t('disclaimer_action')) + '</p></div>';
  $('genCase').addEventListener('change', runGenerator);
  $('genLang').addEventListener('change', runGenerator);
  $('genFormat').addEventListener('change', runGenerator);
  if (query.case) runGenerator();
  function runGenerator() {
    var id = $('genCase').value;
    if (!id) { $('genOutput').value = ''; $('genMissing').innerHTML = '<p class="help">' + esc(t('gen_need_case')) + '</p>'; return; }
    var c = findCase(id);
    if (!c) return;
    var res = generateComplaint(c, $('genLang').value, $('genFormat').value);
    $('genOutput').value = res.subject + '\n\n' + res.body;
    if (res.missing.length) {
      $('genMissing').innerHTML = '<div class="notice"><b>' + esc(t('gen_missing')) + ':</b> ' + esc(res.missing.join(', ')) + '<br>' + esc(t('gen_missing_note')) + '</div>';
    } else $('genMissing').innerHTML = '';
  }
}

/* ---------------- 16. SUBMISSION TRACKER ---------------- */

function renderTracker(view) {
  var cs = activeCases().slice().sort(function (a, b) { return new Date(b.updatedAt) - new Date(a.updatedAt); });
  var rows = cs.map(function (c) {
    var subs = submissionsFor(c.id);
    var last = subs[subs.length - 1];
    return '<tr><td><a href="#/case/' + esc(c.id) + '">' + esc(c.id) + '</a></td><td>' + esc(c.platform) + '</td>' +
      '<td>' + statusPill(c.status) + '</td><td>' + esc(fmtDate(c.submissionDate)) + '</td>' +
      '<td>' + esc(c.confirmationNumber || '—') + '</td><td>' + esc(last ? (last.platformResponse || '—') : '—') + '</td>' +
      '<td><button type="button" class="btn small" data-action="record-sub" data-id="' + esc(c.id) + '">' + esc(t('tr_record')) + '</button> ' +
      '<button type="button" class="btn small secondary" data-action="change-status" data-id="' + esc(c.id) + '">' + esc(t('tr_status_change')) + '</button></td></tr>';
  }).join('');
  view.innerHTML = '<h1>' + esc(t('tr_title')) + '</h1><p class="muted">' + esc(t('tr_sub')) + '</p>' +
    (cs.length ? '<div class="card table-wrap"><table><thead><tr><th>' + esc(t('d_case_id')) + '</th><th>' + esc(t('platform_label')) + '</th><th>' + esc(t('status_label')) + '</th><th>' + esc(t('f_submission_date')) + '</th><th>' + esc(t('f_confirmation')) + '</th><th>' + esc(t('tr_response')) + '</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>'
      : '<div class="empty">' + esc(t('empty_cases')) + '</div>') +
    '<p class="help">' + esc(t('disclaimer_action')) + '</p>';
}

function openRecordSubmission(caseId) {
  var c = findCase(caseId);
  if (!c) return;
  var g = guideFor(c.platform);
  openDialog(t('tr_record') + ' — ' + c.id,
    '<form id="subForm">' +
    '<label>' + esc(t('tr_channel')) + '<input type="url" id="subChannel" value="' + esc(g.officialUrl) + '" placeholder="https://…"></label>' +
    '<label>' + esc(t('tr_submitted_at')) + '<input type="datetime-local" id="subAt" value="' + esc(new Date().toISOString().slice(0, 16)) + '"></label>' +
    '<label>' + esc(t('f_confirmation')) + '<input type="text" id="subConf" autocomplete="off"></label>' +
    '<label>' + esc(t('tr_platform_response')) + '<input type="text" id="subResp" autocomplete="off"></label>' +
    '<label>' + esc(t('tr_sub_status')) + '<select id="subStatus">' + STATUSES.map(function (s) { return '<option value="' + esc(s.en) + '"' + (s.en === 'Submitted' ? ' selected' : '') + '>' + esc(loc(s)) + '</option>'; }).join('') + '</select></label>' +
    '<label>' + esc(t('tr_notes')) + '<textarea id="subNotes" rows="3"></textarea></label>' +
    '<div class="btn-row"><button type="submit" class="btn">' + esc(t('save')) + '</button>' +
    '<button type="button" class="btn secondary" data-action="close-dialog">' + esc(t('cancel')) + '</button></div></form>');
  $('subForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var prev = c.status;
    var channel = $('subChannel').value.trim();
    if (channel && !isValidHttpUrl(channel)) { toast(t('val_url_bad')); return; }
    state.submissions.push({
      id: uid('sb_'), caseId: c.id, channel: channel, submittedAt: $('subAt').value || nowISO(),
      confirmationNumber: $('subConf').value.trim(), platformResponse: $('subResp').value.trim(),
      submissionStatus: $('subStatus').value, notes: $('subNotes').value.trim()
    });
    c.status = $('subStatus').value;
    c.submissionDate = ($('subAt').value || '').slice(0, 10) || c.submissionDate;
    if ($('subConf').value.trim()) c.confirmationNumber = $('subConf').value.trim();
    c.updatedAt = nowISO();
    addTimeline(c.id, prev, c.status, 'Submission recorded', $('subNotes').value.trim());
    saveState(); closeDialog(); toast(t('toast_saved')); route();
  });
}

function openChangeStatus(caseId) {
  var c = findCase(caseId);
  if (!c) return;
  openDialog(t('tr_status_change') + ' — ' + c.id,
    '<form id="stForm">' +
    '<label>' + esc(t('tr_prev')) + '<input type="text" value="' + esc(statusLabel(c.status)) + '" disabled></label>' +
    '<label>' + esc(t('tr_new')) + '<select id="stNew">' + STATUSES.map(function (s) { return '<option value="' + esc(s.en) + '"' + (s.en === c.status ? ' selected' : '') + '>' + esc(loc(s)) + '</option>'; }).join('') + '</select></label>' +
    '<label>' + esc(t('tr_platform_response')) + '<input type="text" id="stResp" autocomplete="off"></label>' +
    '<label>' + esc(t('f_confirmation')) + '<input type="text" id="stConf" value="' + esc(c.confirmationNumber) + '" autocomplete="off"></label>' +
    '<label>' + esc(t('tr_notes')) + '<textarea id="stNote" rows="3"></textarea></label>' +
    '<div class="btn-row"><button type="submit" class="btn">' + esc(t('save')) + '</button>' +
    '<button type="button" class="btn secondary" data-action="close-dialog">' + esc(t('cancel')) + '</button></div></form>');
  $('stForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var prev = c.status;
    var next = $('stNew').value;
    c.status = next;
    c.confirmationNumber = $('stConf').value.trim();
    c.updatedAt = nowISO();
    var note = $('stNote').value.trim();
    var resp = $('stResp').value.trim();
    addTimeline(c.id, prev, next, 'Status changed', (note ? note + ' ' : '') + (resp ? '(' + resp + ')' : ''));
    saveState(); closeDialog(); toast(t('toast_status')); route();
  });
}

/* ---------------- 17. FOLLOW-UP CENTER ---------------- */

function renderFollowups(view) {
  var today = todayISO();
  var list = state.followups.slice().sort(function (a, b) { return a.dueDate < b.dueDate ? -1 : 1; });
  function fuItem(f) {
    var c = findCase(f.caseId);
    var overdue = !f.completed && f.dueDate && f.dueDate < today;
    var dueLabel = f.dueDate ? fmtDate(f.dueDate) : '—';
    return '<div class="ev-item"><div class="ev-main"><b><a href="#/case/' + esc(f.caseId) + '">' + esc(f.caseId) + '</a></b> ' +
      (f.completed ? '<span class="pill">' + esc(t('fu_completed')) + '</span>' : overdue ? '<span class="pill danger">' + esc(t('fu_overdue')) + '</span>' : '<span class="pill warn">' + esc(t('fu_upcoming')) + '</span>') +
      '<br><small>' + esc(t('fu_due')) + ': ' + esc(dueLabel) + ' · ' + esc(c ? (c.targetUsername || c.platform) : '') + '</small>' +
      (f.notes ? '<br>' + esc(f.notes) : '') +
      (f.response ? '<br><small>' + esc(t('tr_response')) + ': ' + esc(f.response) + '</small>' : '') +
      (c && c.appealDeadline ? '<br><small>' + esc(t('fu_appeal_deadline')) + ': ' + esc(fmtDate(c.appealDeadline)) + '</small>' : '') +
      '</div><div class="btn-row" style="margin:0">' +
      (!f.completed ? '<button type="button" class="btn small" data-action="fu-done" data-id="' + esc(f.id) + '">' + esc(t('fu_complete')) + '</button>' : '') +
      '<button type="button" class="btn small secondary" data-action="fu-response" data-id="' + esc(f.id) + '">' + esc(t('fu_response')) + '</button>' +
      '</div></div>';
  }
  var overdue = list.filter(function (f) { return !f.completed && f.dueDate && f.dueDate < today; });
  var upcoming = list.filter(function (f) { return !f.completed && !(f.dueDate && f.dueDate < today); });
  var done = list.filter(function (f) { return f.completed; });
  view.innerHTML = '<h1>' + esc(t('fu_title')) + '</h1><p class="muted">' + esc(t('fu_sub')) + '</p>' +
    '<div class="card"><h2>' + esc(t('fu_add')) + '</h2><form id="fuForm">' +
    '<label>' + esc(t('fu_case')) + '<select id="fuCase">' + state.cases.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.id) + ' — ' + esc(c.targetUsername || c.platform) + '</option>'; }).join('') + '</select></label>' +
    '<label>' + esc(t('fu_due')) + '<input type="date" id="fuDue" required></label>' +
    '<label>' + esc(t('fu_notes')) + '<textarea id="fuNotes" rows="2"></textarea></label>' +
    '<div class="btn-row"><button type="submit" class="btn">' + esc(t('add')) + '</button></div></form></div>' +
    '<section class="card"><h2>' + esc(t('overdue')) + ' (' + overdue.length + ')</h2>' + (overdue.length ? overdue.map(fuItem).join('') : '<p class="muted">' + esc(t('fu_none')) + '</p>') + '</section>' +
    '<section class="card"><h2>' + esc(t('fu_upcoming')) + ' (' + upcoming.length + ')</h2>' + (upcoming.length ? upcoming.map(fuItem).join('') : '<p class="muted">' + esc(t('fu_none')) + '</p>') + '</section>' +
    '<section class="card"><h2>' + esc(t('fu_completed')) + ' (' + done.length + ')</h2>' + (done.length ? done.map(fuItem).join('') : '<p class="muted">' + esc(t('fu_none')) + '</p>') + '</section>';
  $('fuForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var cid = $('fuCase').value;
    if (!cid) return;
    state.followups.push({ id: uid('fu_'), caseId: cid, dueDate: $('fuDue').value, notes: $('fuNotes').value.trim(), completed: false, createdAt: nowISO(), completedAt: '', response: '' });
    var c = findCase(cid);
    if (c) { c.followUpDate = $('fuDue').value; c.updatedAt = nowISO(); }
    saveState(); toast(t('toast_saved')); route();
  });
}

/* ---------------- 18. CASE HISTORY ---------------- */

function applyHistoryFilters(list) {
  var f = historyFilter;
  var out = list.slice();
  if (!f.showArchived) out = out.filter(function (c) { return !c.archived; });
  if (f.category === '__fake__') {
    out = out.filter(function (c) { return c.category === 'fake' || c.category === 'impersonation'; });
  } else if (f.category !== 'all') {
    out = out.filter(function (c) { return c.category === f.category; });
  }
  if (f.platform !== 'all') out = out.filter(function (c) { return c.platform === f.platform; });
  if (f.status !== 'all') out = out.filter(function (c) { return c.status === f.status; });
  if (f.priority !== 'all') out = out.filter(function (c) { return c.priority === f.priority; });
  if (f.from) out = out.filter(function (c) { return (c.incidentDate || '') >= f.from; });
  if (f.to) out = out.filter(function (c) { return (c.incidentDate || '') <= f.to; });
  if (f.q) {
    var q = f.q.toLowerCase();
    out = out.filter(function (c) {
      var hay = [c.id, c.targetUsername, c.targetUrl, c.contentUrl, c.platform, catLabel(c.category), c.subcategory, c.confirmationNumber, c.description, c.incidentDate, c.status].join(' ').toLowerCase();
      return hay.indexOf(q) !== -1;
    });
  }
  var pw = { Urgent: 4, High: 3, Medium: 2, Low: 1 };
  if (f.sort === 'newest') out.sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });
  else if (f.sort === 'oldest') out.sort(function (a, b) { return new Date(a.createdAt) - new Date(b.createdAt); });
  else if (f.sort === 'priority') out.sort(function (a, b) { return (pw[b.priority] || 0) - (pw[a.priority] || 0); });
  else if (f.sort === 'quality') out.sort(function (a, b) { return (b.qualityScore || 0) - (a.qualityScore || 0); });
  return out;
}

function renderHistory(view) {
  var f = historyFilter;
  var isFake = f.category === '__fake__';
  var list = applyHistoryFilters(state.cases);
  var catOpts = '<option value="all">' + esc(t('all')) + '</option>' + CATEGORIES.map(function (g) {
    return '<option value="' + esc(g.key) + '"' + (f.category === g.key ? ' selected' : '') + '>' + esc(loc(g)) + '</option>';
  }).join('');
  view.innerHTML =
    '<h1>' + esc(isFake ? t('nav_fake') : t('h_title')) + '</h1><p class="muted">' + esc(t('h_sub')) + '</p>' +
    '<div class="toolbar"><input id="hSearch" class="search-input" type="text" placeholder="' + esc(t('h_search_ph')) + '" value="' + esc(f.q) + '">' +
    '<select id="hPlatform"><option value="all">' + esc(t('all')) + ' — ' + esc(t('platform_label')) + '</option>' + PLATFORMS.map(function (p) { return '<option value="' + esc(p.name) + '"' + (f.platform === p.name ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>' +
    '<select id="hCategory">' + catOpts + '</select>' +
    '<select id="hStatus"><option value="all">' + esc(t('all')) + ' — ' + esc(t('status_label')) + '</option>' + STATUSES.map(function (s) { return '<option value="' + esc(s.en) + '"' + (f.status === s.en ? ' selected' : '') + '>' + esc(loc(s)) + '</option>'; }).join('') + '</select>' +
    '<select id="hPriority"><option value="all">' + esc(t('all')) + ' — ' + esc(t('priority_label')) + '</option>' + PRIORITIES.map(function (p) { return '<option value="' + esc(p.en) + '"' + (f.priority === p.en ? ' selected' : '') + '>' + esc(loc(p)) + '</option>'; }).join('') + '</select>' +
    '<label>' + esc(t('h_from')) + ' <input type="date" id="hFrom" value="' + esc(f.from) + '"></label>' +
    '<label>' + esc(t('h_to')) + ' <input type="date" id="hTo" value="' + esc(f.to) + '"></label>' +
    '<select id="hSort"><option value="newest"' + (f.sort === 'newest' ? ' selected' : '') + '>' + esc(t('h_sort_newest')) + '</option><option value="oldest"' + (f.sort === 'oldest' ? ' selected' : '') + '>' + esc(t('h_sort_oldest')) + '</option><option value="priority"' + (f.sort === 'priority' ? ' selected' : '') + '>' + esc(t('h_sort_priority')) + '</option><option value="quality"' + (f.sort === 'quality' ? ' selected' : '') + '>' + esc(t('h_sort_quality')) + '</option></select>' +
    '<label><input type="checkbox" id="hArchived"' + (f.showArchived ? ' checked' : '') + '> ' + esc(t('h_show_archived')) + '</label>' +
    '<button type="button" class="btn" data-action="h-apply">' + esc(t('search')) + '</button></div>' +
    '<p class="muted">' + list.length + ' / ' + state.cases.length + '</p>' +
    (list.length ? '<div class="case-list">' + list.map(function (c) { return historyItemHtml(c); }).join('') + '</div>'
      : '<div class="empty">' + esc(t('h_no_results')) + '</div>');
  $('hSearch').addEventListener('keydown', function (e) { if (e.key === 'Enter') applyHistoryToolbar(); });
}
function historyItemHtml(c) {
  var score = (typeof c.qualityScore === 'number') ? c.qualityScore : qualityScore(c, evidenceFor(c.id)).score;
  var evCount = evidenceFor(c.id).length;
  return '<article class="case-item">' +
    '<h3><a href="#/case/' + esc(c.id) + '">' + esc(c.id) + ' · ' + esc(c.targetUsername || c.targetUrl || c.platform) + '</a></h3>' +
    '<div class="case-meta"><span class="pill">' + esc(c.platform) + '</span>' +
    '<span class="pill neutral">' + esc(catLabel(c.category)) + (c.subcategory ? ' · ' + esc(subLabel(c.category, c.subcategory)) : '') + '</span>' +
    statusPill(c.status) + priorityPill(c.priority) + scoreBadge(score) +
    '<span>🗂 ' + evCount + '</span><span>' + esc(fmtDate(c.incidentDate)) + '</span>' +
    (c.confirmationNumber ? '<span>Ref: ' + esc(c.confirmationNumber) + '</span>' : '') +
    (c.archived ? '<span class="pill warn">' + esc(t('h_archived')) + '</span>' : '') + '</div>' +
    '<p>' + esc((c.description || '').slice(0, 180)) + '</p>' +
    '<div class="btn-row">' +
    '<a class="btn small" href="#/case/' + esc(c.id) + '">' + esc(t('view')) + '</a>' +
    '<a class="btn small secondary" href="#/create?edit=' + esc(c.id) + '">' + esc(t('edit')) + '</a>' +
    '<button type="button" class="btn small secondary" data-action="dup-case" data-id="' + esc(c.id) + '">' + esc(t('h_duplicate')) + '</button>' +
    '<button type="button" class="btn small secondary" data-action="archive-case" data-id="' + esc(c.id) + '">' + esc(c.archived ? t('h_unarchive') : t('h_archive')) + '</button>' +
    '<button type="button" class="btn small secondary" data-action="export-case" data-id="' + esc(c.id) + '">' + esc(t('h_export')) + '</button>' +
    '<button type="button" class="btn small danger" data-action="delete-case" data-id="' + esc(c.id) + '">' + esc(t('delete')) + '</button>' +
    '</div></article>';
}
function applyHistoryToolbar() {
  historyFilter.q = $('hSearch').value.trim();
  historyFilter.platform = $('hPlatform').value;
  historyFilter.category = $('hCategory').value;
  historyFilter.status = $('hStatus').value;
  historyFilter.priority = $('hPriority').value;
  historyFilter.from = $('hFrom').value;
  historyFilter.to = $('hTo').value;
  historyFilter.sort = $('hSort').value;
  historyFilter.showArchived = $('hArchived').checked;
  route();
}
function deleteCase(id) {
  var evs = evidenceFor(id);
  var chain = Promise.resolve();
  evs.forEach(function (e) { if (e.dataId) chain = chain.then(function () { return idbDelete(e.dataId); }); });
  chain.then(function () {
    state.cases = state.cases.filter(function (c) { return c.id !== id; });
    state.evidence = state.evidence.filter(function (e) { return e.caseId !== id; });
    state.submissions = state.submissions.filter(function (s) { return s.caseId !== id; });
    state.timeline = state.timeline.filter(function (x) { return x.caseId !== id; });
    state.followups = state.followups.filter(function (f) { return f.caseId !== id; });
    saveState(); toast(t('toast_deleted')); route();
  });
}
function duplicateCase(id) {
  var src = findCase(id);
  if (!src) return;
  var now = nowISO();
  var copy = JSON.parse(JSON.stringify(src));
  copy.id = genCaseId();
  copy.status = 'Draft';
  copy.submissionDate = ''; copy.confirmationNumber = '';
  copy.createdAt = now; copy.updatedAt = now; copy.archived = false;
  copy.notes = ((src.notes || '') + ' [' + t('h_dup_warn') + ' ' + src.id + ']').trim();
  copy.qualityScore = 0;
  state.cases.push(copy);
  addTimeline(copy.id, '', 'Draft', 'Created as duplicate', t('h_dup_warn') + ' ' + src.id);
  /* Copy URL-only evidence; file evidence is NOT duplicated. */
  evidenceFor(src.id).forEach(function (e) {
    if (e.url && !e.dataId) {
      state.evidence.push({
        id: uid('ev_'), caseId: copy.id, filename: e.filename, mime: '', size: null, addedAt: now,
        description: e.description, kind: e.kind, sha256: null, hashAlgo: '', url: e.url, dataId: null, list: e.list || ''
      });
    }
  });
  recomputeQuality(copy);
  saveState();
  toast(t('toast_saved') + ' ' + copy.id);
  location.hash = '#/case/' + copy.id;
}
function exportCaseJson(id) {
  var c = findCase(id);
  if (!c) return;
  var payload = {
    app: 'ReportPilot', version: 1, exportedAt: nowISO(), cases: [c],
    evidence: evidenceFor(id).map(function (e) { var x = JSON.parse(JSON.stringify(e)); return x; }),
    submissions: submissionsFor(id), timeline: timelineFor(id), followups: followupsFor(id)
  };
  downloadFile('reportpilot-case-' + id + '.json', JSON.stringify(payload, null, 2));
  toast(t('toast_exported'));
}

/* ---------------- 19. CASE DETAIL ---------------- */

function renderCaseDetail(view, id) {
  var c = findCase(id);
  if (!c) { view.innerHTML = '<div class="empty">' + esc(t('h_no_results')) + '</div>'; return; }
  var g = guideFor(c.platform);
  var ev = evidenceFor(c.id);
  var subs = submissionsFor(c.id);
  var tl = timelineFor(c.id);
  var fus = followupsFor(c.id);
  var ver = c.verification || { outcome: 'unknown', date: '', url: '', notes: '' };
  function row(label, val) { return '<dt>' + esc(label) + '</dt><dd>' + val + '</dd>'; }
  function linkVal(u) { return u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">' + esc(u) + ' ↗</a>' : '—'; }
  view.innerHTML =
    '<p><a href="#/history">← ' + esc(t('d_back')) + '</a></p>' +
    '<h1>' + esc(c.id) + ' ' + statusPill(c.status) + ' ' + priorityPill(c.priority) + '</h1>' +
    '<p class="muted">' + esc(t('d_created')) + ': ' + esc(fmtDateTime(c.createdAt)) + ' · ' + esc(t('d_updated')) + ': ' + esc(fmtDateTime(c.updatedAt)) + (c.archived ? ' · ' + esc(t('h_archived')) : '') + '</p>' +
    '<div class="btn-row">' +
    '<a class="btn" href="#/create?edit=' + esc(c.id) + '">' + esc(t('edit')) + '</a>' +
    '<button type="button" class="btn secondary" data-action="record-sub" data-id="' + esc(c.id) + '">' + esc(t('tr_record')) + '</button>' +
    '<button type="button" class="btn secondary" data-action="change-status" data-id="' + esc(c.id) + '">' + esc(t('tr_status_change')) + '</button>' +
    '<a class="btn secondary" href="#/generator?case=' + esc(c.id) + '">' + esc(t('nav_generator')) + '</a>' +
    '<button type="button" class="btn secondary" data-action="export-case" data-id="' + esc(c.id) + '">' + esc(t('h_export')) + '</button>' +
    (g.officialUrl ? '<a class="btn secondary" href="' + esc(g.officialUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(t('open_official')) + ' ↗</a>' : '') +
    '</div>' +
    '<section class="card"><h2>' + esc(t('d_case_id')) + '</h2><dl class="kv">' +
    row(t('platform_label'), esc(c.platform)) +
    row(t('category_label'), esc(catLabel(c.category)) + (c.subcategory ? ' · ' + esc(subLabel(c.category, c.subcategory)) : '')) +
    row(t('f_username'), esc(c.targetUsername || '—')) +
    row(t('f_target_url'), linkVal(c.targetUrl)) +
    row(t('f_content_url'), linkVal(c.contentUrl)) +
    row(t('f_content_id'), esc(c.contentId || '—')) +
    row(t('f_victim_url'), linkVal(c.victimUrl)) +
    row(t('f_incident_date'), esc(fmtDate(c.incidentDate)) + (c.incidentTime ? ' ' + esc(c.incidentTime) : '')) +
    row(t('f_country'), esc(c.country || '—')) +
    row(t('f_description'), esc(c.description || '—')) +
    row(t('f_policy'), esc(c.policyCategory || '—')) +
    row(t('f_notes'), esc(c.notes || '—')) +
    row(t('f_submission_date'), esc(fmtDate(c.submissionDate))) +
    row(t('f_confirmation'), esc(c.confirmationNumber || '—')) +
    row(t('f_followup_date'), esc(fmtDate(c.followUpDate))) +
    row(t('f_appeal_deadline'), esc(fmtDate(c.appealDeadline))) +
    '</dl></section>' +
    '<div class="grid two">' +
    '<section class="card"><h2>' + esc(t('d_quality')) + '</h2>' + qualityChecklistHtml(c) + '</section>' +
    '<section class="card"><h2>' + esc(t('d_verification')) + '</h2>' +
    '<p class="help">' + esc(t('d_verif_note')) + '</p>' +
    '<form id="verifForm"><label>' + esc(t('d_outcome')) + '<select id="vOutcome">' + VERIF_OUTCOMES.map(function (o) { return '<option value="' + esc(o.key) + '"' + (ver.outcome === o.key ? ' selected' : '') + '>' + esc(loc(o)) + '</option>'; }).join('') + '</select></label>' +
    '<label>' + esc(t('d_verif_date')) + '<input type="date" id="vDate" value="' + esc(ver.date || '') + '"></label>' +
    '<label>' + esc(t('d_verif_url')) + '<input type="url" id="vUrl" value="' + esc(ver.url || '') + '" placeholder="https://…"></label>' +
    '<label>' + esc(t('d_verif_notes')) + '<textarea id="vNotes" rows="2">' + esc(ver.notes || '') + '</textarea></label>' +
    '<div class="btn-row"><button type="submit" class="btn small">' + esc(t('d_verif_save')) + '</button></div></form>' +
    '<p><b>' + esc(t('d_outcome')) + ':</b> ' + esc(verifLabel(ver.outcome)) + (ver.date ? ' · ' + esc(fmtDate(ver.date)) : '') + '</p>' +
    (ver.url ? '<p><a href="' + esc(ver.url) + '" target="_blank" rel="noopener noreferrer">' + esc(ver.url) + ' ↗</a></p>' : '') +
    '</section></div>' +
    '<section class="card"><h2>' + esc(t('d_evidence')) + ' (' + ev.length + ')</h2>' +
    (ev.length ? ev.map(evItemHtml).join('') : '<p class="muted">' + esc(t('empty_evidence')) + '</p>') +
    '<div class="btn-row"><a class="btn small secondary" href="#/evidence">' + esc(t('ev_upload')) + '</a></div></section>' +
    '<section class="card"><h2>' + esc(t('d_submissions')) + '</h2>' +
    (subs.length ? '<div class="table-wrap"><table><thead><tr><th>' + esc(t('tr_submitted_at')) + '</th><th>' + esc(t('tr_channel')) + '</th><th>' + esc(t('f_confirmation')) + '</th><th>' + esc(t('tr_response')) + '</th><th>' + esc(t('tr_sub_status')) + '</th></tr></thead><tbody>' +
      subs.map(function (s) { return '<tr><td>' + esc(fmtDateTime(s.submittedAt)) + '</td><td>' + (s.channel ? '<a href="' + esc(s.channel) + '" target="_blank" rel="noopener noreferrer">' + esc(s.channel) + ' ↗</a>' : '—') + '</td><td>' + esc(s.confirmationNumber || '—') + '</td><td>' + esc(s.platformResponse || '—') + '</td><td>' + esc(statusLabel(s.submissionStatus)) + '</td></tr>'; }).join('') + '</tbody></table></div>'
      : '<p class="muted">' + esc(t('empty_submissions')) + '</p>') + '</section>' +
    '<section class="card"><h2>' + esc(t('d_timeline')) + '</h2>' +
    (tl.length ? '<ul class="timeline">' + tl.map(function (x) {
      return '<li><b>' + esc(fmtDateTime(x.createdAt)) + '</b> — ' + esc(x.event || (x.previousStatus + ' → ' + x.newStatus)) +
        (x.previousStatus || x.newStatus ? '<br><small>' + esc(statusLabel(x.previousStatus) || '—') + ' → ' + esc(statusLabel(x.newStatus) || '—') + '</small>' : '') +
        (x.note ? '<br><small>' + esc(x.note) + '</small>' : '') + '</li>';
    }).join('') + '</ul>' : '<p class="muted">' + esc(t('empty_timeline')) + '</p>') + '</section>' +
    '<section class="card"><h2>' + esc(t('d_followups')) + '</h2>' +
    (fus.length ? fus.map(function (f) {
      return '<p><b>' + esc(fmtDate(f.dueDate)) + '</b> — ' + (f.completed ? esc(t('fu_completed')) : esc(t('fu_upcoming'))) + (f.notes ? '<br><small>' + esc(f.notes) + '</small>' : '') + '</p>';
    }).join('') : '<p class="muted">' + esc(t('empty_followups')) + '</p>') +
    '<div class="btn-row"><a class="btn small secondary" href="#/followups">' + esc(t('nav_followups')) + '</a></div></section>';
  $('verifForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var vUrl = $('vUrl').value.trim();
    if (vUrl && !isValidHttpUrl(vUrl)) { toast(t('val_url_bad')); return; }
    c.verification = { outcome: $('vOutcome').value, date: $('vDate').value, url: vUrl, notes: $('vNotes').value.trim() };
    c.updatedAt = nowISO();
    saveState(); toast(t('toast_saved')); route();
  });
}

/* ---------------- 20. ANALYTICS ---------------- */

function renderAnalytics(view) {
  var cs = activeCases();
  function count(fn) { return cs.filter(fn).length; }
  var submitted = count(function (c) { return ['Submitted', 'Submission Confirmation Recorded', 'Under Review', 'Additional Information Requested', 'Resolved', 'Rejected', 'Appealed', 'Closed'].indexOf(c.status) !== -1 && (c.submissionDate || submissionsFor(c.id).length); });
  var underReview = count(function (c) { return c.status === 'Under Review'; });
  var resolved = count(function (c) { return c.status === 'Resolved'; });
  var rejected = count(function (c) { return c.status === 'Rejected'; });
  var awaiting = count(function (c) { return ['Submitted', 'Under Review', 'Additional Information Requested'].indexOf(c.status) !== -1; });
  var platRows = PLATFORMS.map(function (p) {
    return '<tr><td>' + esc(p.name) + '</td><td>' + count(function (c) { return c.platform === p.name; }) + '</td></tr>';
  }).join('');
  var catRows = CATEGORIES.map(function (g) {
    return '<tr><td>' + esc(loc(g)) + '</td><td>' + count(function (c) { return c.category === g.key; }) + '</td></tr>';
  }).join('');
  var months = [];
  var base = new Date(); base.setDate(1);
  for (var i = 5; i >= 0; i--) {
    var d = new Date(base.getFullYear(), base.getMonth() - i, 1);
    months.push({ key: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), label: d.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { month: 'short', year: 'numeric' }), n: 0 });
  }
  cs.forEach(function (c) {
    if (!c.submissionDate) return;
    var k = c.submissionDate.slice(0, 7);
    for (var j = 0; j < months.length; j++) if (months[j].key === k) months[j].n++;
  });
  var maxN = Math.max.apply(null, months.map(function (m) { return m.n; }).concat([1]));
  var bars = months.map(function (m) {
    return '<div class="bar-row"><span>' + esc(m.label) + '</span><div class="bar-track"><div class="bar-fill" style="width:' + Math.round(m.n / maxN * 100) + '%"></div></div><b>' + m.n + '</b></div>';
  }).join('');
  /* Average resolution time: Resolved cases with submissionDate + Resolved timeline event. */
  var durations = [];
  cs.forEach(function (c) {
    if (c.status !== 'Resolved' || !c.submissionDate) return;
    var evs = timelineFor(c.id).filter(function (x) { return x.newStatus === 'Resolved'; });
    if (!evs.length) return;
    var resolvedDate = evs[evs.length - 1].createdAt.slice(0, 10);
    var days = (new Date(resolvedDate) - new Date(c.submissionDate)) / 86400000;
    if (days >= 0) durations.push(days);
  });
  var avg = durations.length ? (durations.reduce(function (a, b) { return a + b; }, 0) / durations.length).toFixed(1) : null;
  var ack = count(function (c) { return ['Submission Confirmation Recorded', 'Under Review', 'Additional Information Requested', 'Resolved', 'Rejected', 'Appealed', 'Closed'].indexOf(c.status) !== -1; });
  var restricted = count(function (c) { return c.verification && c.verification.outcome === 'suspended'; });
  var removed = count(function (c) { return c.verification && (c.verification.outcome === 'removed' || c.verification.outcome === 'content-removed'); });
  view.innerHTML = '<h1>' + esc(t('an_title')) + '</h1><p class="muted">' + esc(t('an_sub')) + '</p>' +
    '<div class="grid stats">' +
    '<div class="stat"><small>' + esc(t('an_submitted')) + '</small><b>' + submitted + '</b></div>' +
    '<div class="stat"><small>' + esc(t('an_review')) + '</small><b>' + underReview + '</b></div>' +
    '<div class="stat"><small>' + esc(t('an_resolved')) + '</small><b>' + resolved + '</b></div>' +
    '<div class="stat"><small>' + esc(t('an_rejected')) + '</small><b>' + rejected + '</b></div>' +
    '<div class="stat"><small>' + esc(t('an_awaiting')) + '</small><b>' + awaiting + '</b></div>' +
    '<div class="stat"><small>' + esc(t('an_avg_resolution')) + '</small><b>' + (avg === null ? esc(t('an_not_enough')) : avg) + '</b></div>' +
    '</div>' +
    '<section class="card"><h2>' + esc(t('an_outcomes')) + '</h2>' +
    '<p><b>' + esc(t('an_out_submitted')) + ':</b> ' + submitted + '</p>' +
    '<p><b>' + esc(t('an_out_ack')) + ':</b> ' + ack + '</p>' +
    '<p><b>' + esc(t('an_out_restricted')) + ':</b> ' + restricted + '</p>' +
    '<p><b>' + esc(t('an_out_removed')) + ':</b> ' + removed + '</p>' +
    '<p><b>' + esc(t('an_out_rejected')) + ':</b> ' + rejected + '</p>' +
    '<p class="help">' + esc(t('an_outcomes_note')) + '</p></section>' +
    '<div class="grid two">' +
    '<section class="card"><h2>' + esc(t('an_platform')) + '</h2><div class="table-wrap"><table><tbody>' + platRows + '</tbody></table></div></section>' +
    '<section class="card"><h2>' + esc(t('an_category')) + '</h2><div class="table-wrap"><table><tbody>' + catRows + '</tbody></table></div></section>' +
    '</div>' +
    '<section class="card"><h2>' + esc(t('an_monthly')) + '</h2>' + bars + '</section>';
}

/* ---------------- 21. BACKUP & RESTORE ---------------- */

function backupPayload(caseIds) {
  var ids = caseIds || null;
  var cases = ids ? state.cases.filter(function (c) { return ids.indexOf(c.id) !== -1; }) : state.cases;
  var idSet = {};
  cases.forEach(function (c) { idSet[c.id] = true; });
  return {
    app: 'ReportPilot', version: 1, exportedAt: nowISO(),
    cases: cases,
    evidence: state.evidence.filter(function (e) { return idSet[e.caseId]; }).map(function (e) {
      var x = JSON.parse(JSON.stringify(e)); return x;
    }),
    submissions: state.submissions.filter(function (s) { return idSet[s.caseId]; }),
    timeline: state.timeline.filter(function (x) { return idSet[x.caseId]; }),
    followups: state.followups.filter(function (f) { return idSet[f.caseId]; })
  };
}
function exportAllJson() {
  if (!state.cases.length) { toast(t('b_no_cases')); return; }
  downloadFile('reportpilot-backup-' + todayISO() + '.json', JSON.stringify(backupPayload(null), null, 2));
  toast(t('toast_exported'));
}
function exportCsv() {
  if (!state.cases.length) { toast(t('b_no_cases')); return; }
  var head = ['id', 'platform', 'category', 'status', 'priority', 'incidentDate', 'submissionDate', 'confirmationNumber', 'qualityScore', 'createdAt', 'updatedAt'];
  var lines = [head.join(',')];
  state.cases.forEach(function (c) {
    lines.push(head.map(function (k) { return csvEscape(k === 'qualityScore' ? (c.qualityScore || 0) : c[k]); }).join(','));
  });
  downloadFile('reportpilot-summary-' + todayISO() + '.csv', '\uFEFF' + lines.join('\r\n'), 'text/csv');
  toast(t('toast_exported'));
}
function exportEvidenceListJson() {
  var meta = state.evidence.map(function (e) {
    return { id: e.id, caseId: e.caseId, filename: e.filename, mime: e.mime, size: e.size, addedAt: e.addedAt, description: e.description, kind: e.kind, sha256: e.sha256, hashAlgo: e.hashAlgo, url: e.url || '' };
  });
  downloadFile('reportpilot-evidence-list-' + todayISO() + '.json', JSON.stringify({ app: 'ReportPilot', version: 1, exportedAt: nowISO(), evidence: meta }, null, 2));
  toast(t('toast_exported'));
}
function validateBackup(obj) {
  if (!obj || typeof obj !== 'object') return false;
  if (obj.app !== 'ReportPilot') return false;
  if (!Array.isArray(obj.cases)) return false;
  return obj.cases.every(function (c) { return c && typeof c.id === 'string' && typeof c.platform === 'string'; });
}
var pendingImport = null;
function renderBackup(view) {
  var boxes = state.cases.map(function (c) {
    return '<label style="font-weight:400"><input type="checkbox" class="bSel" value="' + esc(c.id) + '"> ' + esc(c.id) + ' — ' + esc(c.targetUsername || c.platform) + ' (' + esc(statusLabel(c.status)) + ')</label><br>';
  }).join('');
  view.innerHTML = '<h1>' + esc(t('b_title')) + '</h1><p class="muted">' + esc(t('b_sub')) + '</p>' +
    '<div class="notice">' + esc(t('b_warn_bytes')) + '</div>' +
    '<section class="card"><h2>' + esc(t('b_export_all')) + '</h2>' +
    '<div class="btn-row"><button type="button" class="btn" data-action="export-all">' + esc(t('b_export_all')) + '</button>' +
    '<button type="button" class="btn secondary" data-action="export-csv">' + esc(t('b_export_csv')) + '</button>' +
    '<button type="button" class="btn secondary" data-action="export-ev-list">' + esc(t('b_download_ev_list')) + '</button></div></section>' +
    '<section class="card"><h2>' + esc(t('b_export_selected')) + '</h2>' +
    (state.cases.length ? boxes + '<div class="btn-row"><button type="button" class="btn" data-action="export-selected">' + esc(t('b_export_selected')) + '</button></div>'
      : '<p class="muted">' + esc(t('b_no_cases')) + '</p>') + '</section>' +
    '<section class="card"><h2>' + esc(t('b_import')) + '</h2>' +
    '<label>' + esc(t('b_import_file')) + '<input type="file" id="importFile" accept="application/json,.json"></label>' +
    '<div id="importPreview"></div></section>';
  $('importFile').addEventListener('change', function () {
    var file = this.files && this.files[0];
    if (!file) return;
    file.text().then(function (text) {
      var obj;
      try { obj = JSON.parse(text); } catch (e) { obj = null; }
      var prev = $('importPreview');
      if (!validateBackup(obj)) {
        pendingImport = null;
        prev.innerHTML = '<div class="notice danger">' + esc(t('b_invalid')) + '</div>';
        return;
      }
      pendingImport = obj;
      var existing = [], fresh = [];
      obj.cases.forEach(function (c) {
        if (findCase(c.id)) existing.push(c.id); else fresh.push(c.id);
      });
      prev.innerHTML = '<h3>' + esc(t('b_import_preview')) + '</h3>' +
        '<p>' + esc(t('b_validation')) + ': OK — ' + esc(obj.cases.length) + ' ' + esc(t('stat_total')) + ', ' +
        (obj.evidence || []).length + ' evidence, ' + (obj.submissions || []).length + ' submissions, ' +
        (obj.timeline || []).length + ' timeline, ' + (obj.followups || []).length + ' follow-ups.</p>' +
        '<p><b>' + esc(t('b_preview_new')) + ' (' + fresh.length + '):</b> ' + esc(fresh.join(', ') || '—') + '</p>' +
        '<p><b>' + esc(t('b_preview_existing')) + ' (' + existing.length + '):</b> ' + esc(existing.join(', ') || '—') + '</p>' +
        '<label><input type="checkbox" id="importReplace"> ' + esc(t('b_replace')) + '</label>' +
        '<div class="btn-row"><button type="button" class="btn" data-action="import-confirm">' + esc(t('b_import_confirm')) + '</button></div>';
    }).catch(function () {
      $('importPreview').innerHTML = '<div class="notice danger">' + esc(t('b_invalid')) + '</div>';
    });
  });
}
function confirmImport() {
  var obj = pendingImport;
  if (!obj) return;
  var replace = !!($('importReplace') && $('importReplace').checked);
  var imported = 0, skipped = 0;
  obj.cases.forEach(function (c) {
    var exists = !!findCase(c.id);
    if (exists && !replace) { skipped++; return; }
    if (exists && replace) {
      state.cases = state.cases.filter(function (x) { return x.id !== c.id; });
      state.evidence = state.evidence.filter(function (e) { return e.caseId !== c.id; });
      state.submissions = state.submissions.filter(function (s) { return s.caseId !== c.id; });
      state.timeline = state.timeline.filter(function (x) { return x.caseId !== c.id; });
      state.followups = state.followups.filter(function (f) { return f.caseId !== c.id; });
    }
    state.cases.push(c);
    imported++;
  });
  ['evidence', 'submissions', 'timeline', 'followups'].forEach(function (key) {
    (obj[key] || []).forEach(function (rec) {
      if (!rec || !rec.caseId) return;
      if (!findCase(rec.caseId)) return;
      var arr = state[key];
      var dup = arr.some(function (x) { return x.id === rec.id; });
      if (dup) { if (!replace) return; arr = arr.filter(function (x) { return x.id !== rec.id; }); state[key] = arr; }
      /* Evidence file bytes are never in JSON: strip dataId so no dangling blob refs remain. */
      if (key === 'evidence' && rec.dataId) { rec = JSON.parse(JSON.stringify(rec)); rec.dataId = null; }
      state[key].push(rec);
    });
  });
  saveState();
  pendingImport = null;
  toast(t('toast_imported') + ' ' + imported + ' · ' + t('b_skipped') + ': ' + skipped);
  route();
}

/* ---------------- 22. SETTINGS ---------------- */

function renderSettings(view) {
  var guides = PLATFORM_GUIDES.map(function (g) {
    return '<li><b>' + esc(g.platform) + '</b> — ' + esc(g.lastVerifiedAt) +
      (g.officialUrl ? ' · <a href="' + esc(g.officialUrl) + '" target="_blank" rel="noopener noreferrer">' + esc(t('plat_official')) + ' ↗</a>' : '') + '</li>';
  }).join('');
  view.innerHTML = '<h1>' + esc(t('s_title')) + '</h1>' +
    '<section class="card"><h2>' + esc(t('s_language')) + '</h2>' +
    '<div class="btn-row"><button type="button" class="btn secondary" data-action="set-lang" data-lang="bn">বাংলা</button>' +
    '<button type="button" class="btn secondary" data-action="set-lang" data-lang="en">English</button></div>' +
    '<h2>' + esc(t('s_theme')) + '</h2>' +
    '<div class="btn-row"><button type="button" class="btn secondary" data-action="set-theme" data-theme="light">' + esc(t('s_theme_light')) + '</button>' +
    '<button type="button" class="btn secondary" data-action="set-theme" data-theme="dark">' + esc(t('s_theme_dark')) + '</button></div></section>' +
    '<section class="card"><h2>' + esc(t('s_storage')) + '</h2><p id="storageInfo" class="muted">…</p></section>' +
    '<section class="card"><h2>' + esc(t('s_about')) + '</h2><p>' + esc(t('s_about_text')) + '</p>' +
    '<p>' + esc(t('disclaimer_action')) + '</p></section>' +
    '<section class="card"><h2>' + esc(t('s_guides')) + '</h2><ul class="checklist">' + guides + '</ul></section>' +
    '<section class="card"><h2>' + esc(t('s_delete_all')) + '</h2>' +
    '<div class="btn-row"><button type="button" class="btn danger" data-action="delete-all">' + esc(t('s_delete_all')) + '</button></div></section>';
  var lsSize = 0;
  try { lsSize = (localStorage.getItem(LS_KEY) || '').length; } catch (e) {}
  var info = esc(t('s_storage_local')) + ': ' + fmtSize(lsSize);
  if (navigator.storage && navigator.storage.estimate) {
    navigator.storage.estimate().then(function (est) {
      var el = $('storageInfo');
      if (el) el.textContent = info + ' · ' + t('s_storage_idb') + ': ' + fmtSize(est.usage || 0) + ' / ' + fmtSize(est.quota || 0);
    }).catch(function () {
      var el = $('storageInfo');
      if (el) el.textContent = info;
    });
  } else {
    var el2 = $('storageInfo');
    if (el2) el2.textContent = info;
  }
}
function deleteAllData() {
  confirmDialog(t('s_delete_all'), t('s_delete_confirm1'), t('delete'), function () {
    confirmDialog(t('s_delete_all'), t('s_delete_confirm2'), t('delete'), function () {
      idbClearAll().then(function () {
        try { localStorage.removeItem(LS_KEY); } catch (e) {}
        state = defaultState();
        saveState();
        toast(t('s_deleted'));
        location.hash = '#/dashboard';
        route();
      });
    });
  });
}

/* ---------------- 23. GLOBAL EVENT DELEGATION ---------------- */

document.addEventListener('click', function (e) {
  var el = e.target.closest('[data-action]');
  if (!el) return;
  var action = el.getAttribute('data-action');
  var id = el.getAttribute('data-id') || '';
  if (action === 'toggle-lang') { lang = lang === 'bn' ? 'en' : 'bn'; applyI18n(); route(); }
  else if (action === 'toggle-theme') { theme = theme === 'dark' ? 'light' : 'dark'; applyI18n(); }
  else if (action === 'set-lang') { lang = el.getAttribute('data-lang') || 'bn'; applyI18n(); route(); }
  else if (action === 'set-theme') { theme = el.getAttribute('data-theme') || 'light'; applyI18n(); }
  else if (action === 'close-dialog') { closeDialog(); }
  else if (action === 'close-preview') { closePreview(); }
  else if (action === 'dash-search') {
    historyFilter.q = $('dashSearch').value.trim();
    historyFilter.platform = $('dashPlatform').value;
    historyFilter.status = $('dashStatus').value;
    location.hash = '#/history';
  }
  else if (action === 'h-apply') { applyHistoryToolbar(); }
  else if (action === 'preview-ev') { previewEvidence(id); }
  else if (action === 'download-ev') {
    var ev = null;
    for (var i = 0; i < state.evidence.length; i++) if (state.evidence[i].id === id) ev = state.evidence[i];
    if (ev && ev.dataId) idbGet(ev.dataId).then(function (blob) { if (blob) downloadFile(ev.filename, blob); });
  }
  else if (action === 'remove-ev') {
    confirmDialog(t('ev_remove'), t('ev_confirm_remove'), t('delete'), function () {
      var ev2 = null;
      for (var j = 0; j < state.evidence.length; j++) if (state.evidence[j].id === id) ev2 = state.evidence[j];
      state.evidence = state.evidence.filter(function (x) { return x.id !== id; });
      saveState();
      if (ev2 && ev2.dataId) idbDelete(ev2.dataId);
      var c2 = ev2 ? findCase(ev2.caseId) : null;
      if (c2) recomputeQuality(c2);
      saveState();
      toast(t('toast_deleted')); route();
    });
  }
  else if (action === 'upload-ev') {
    var caseId = $('evCase').value;
    if (!caseId || caseId === 'all') { toast(t('ev_no_case')); return; }
    var files = $('evFiles').files;
    if (!files || !files.length) { toast(t('ev_no_case')); return; }
    var desc = $('evDesc').value.trim();
    handleEvidenceFiles(caseId, files, $('evKind').value).then(function (msgs) {
      var c3 = findCase(caseId);
      if (c3) recomputeQuality(c3);
      if (desc) {
        /* Attach the description to the newly added records (matched by recency). */
        var fresh = state.evidence.filter(function (x) { return x.caseId === caseId && !x.description; }).slice(-files.length);
        fresh.forEach(function (x) { x.description = desc; });
      }
      saveState();
      toast(msgs.length ? msgs.join(' ') : t('toast_saved'));
      route();
    });
  }
  else if (action === 'add-url-ev') {
    var cid = $('evCase').value;
    if (!cid || cid === 'all') { toast(t('ev_no_case')); return; }
    var url = $('evUrl').value.trim();
    if (!url || !isValidHttpUrl(url)) { toast(t('val_url_bad')); return; }
    state.evidence.push({
      id: uid('ev_'), caseId: cid, filename: url, mime: '', size: null, addedAt: nowISO(),
      description: $('evUrlDesc').value.trim(), kind: 'original', sha256: null, hashAlgo: '', url: url, dataId: null, list: 'extra'
    });
    var c4 = findCase(cid);
    if (c4) recomputeQuality(c4);
    saveState(); toast(t('toast_saved')); route();
  }
  else if (action === 'ev-filter') {
    evidenceFilter.caseId = $('evFilterCase').value;
    evidenceFilter.q = $('evSearch').value.trim();
    route();
  }
  else if (action === 'export-ev-list') { exportEvidenceListJson(); }
  else if (action === 'gen-run') { var gs = $('genCase'); if (gs) gs.dispatchEvent(new Event('change')); }
  else if (action === 'gen-copy') {
    var out = $('genOutput');
    if (!out || !out.value) return;
    copyText(out.value, function () { toast(t('gen_copied')); });
  }
  else if (action === 'gen-official') {
    var gid = $('genCase').value;
    var gc = gid ? findCase(gid) : null;
    var g = guideFor(gc ? gc.platform : 'Other');
    if (g.officialUrl) window.open(g.officialUrl, '_blank', 'noopener,noreferrer');
    else toast(t('plat_find_help'));
  }
  else if (action === 'record-sub') { openRecordSubmission(id); }
  else if (action === 'change-status') { openChangeStatus(id); }
  else if (action === 'fu-done') {
    var fu = null;
    for (var k = 0; k < state.followups.length; k++) if (state.followups[k].id === id) fu = state.followups[k];
    if (fu) { fu.completed = true; fu.completedAt = nowISO(); saveState(); toast(t('toast_updated')); route(); }
  }
  else if (action === 'fu-response') {
    var fu2 = null;
    for (var m = 0; m < state.followups.length; m++) if (state.followups[m].id === id) fu2 = state.followups[m];
    if (!fu2) return;
    openDialog(t('fu_response'),
      '<form id="fuRespForm"><label>' + esc(t('tr_response')) + '<textarea id="fuRespText" rows="3">' + esc(fu2.response || '') + '</textarea></label>' +
      '<div class="btn-row"><button type="submit" class="btn">' + esc(t('save')) + '</button>' +
      '<button type="button" class="btn secondary" data-action="close-dialog">' + esc(t('cancel')) + '</button></div></form>');
    $('fuRespForm').addEventListener('submit', function (ev2) {
      ev2.preventDefault();
      fu2.response = $('fuRespText').value.trim();
      saveState(); closeDialog(); toast(t('fu_response_saved')); route();
    });
  }
  else if (action === 'dup-case') { duplicateCase(id); }
  else if (action === 'archive-case') {
    var ac = findCase(id);
    if (ac) { ac.archived = !ac.archived; ac.updatedAt = nowISO(); saveState(); toast(t('toast_updated')); route(); }
  }
  else if (action === 'export-case') { exportCaseJson(id); }
  else if (action === 'delete-case') {
    confirmDialog(t('delete'), t('h_confirm_delete'), t('delete'), function () { deleteCase(id); });
  }
  else if (action === 'export-all') { exportAllJson(); }
  else if (action === 'export-csv') { exportCsv(); }
  else if (action === 'export-selected') {
    var sel = Array.prototype.map.call(document.querySelectorAll('.bSel:checked'), function (cb) { return cb.value; });
    if (!sel.length) { toast(t('b_select_cases')); return; }
    downloadFile('reportpilot-backup-selected-' + todayISO() + '.json', JSON.stringify(backupPayload(sel), null, 2));
    toast(t('toast_exported'));
  }
  else if (action === 'import-confirm') { confirmImport(); }
  else if (action === 'delete-all') { deleteAllData(); }
});

document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') { closePreview(); }
});

/* ---------------- 24. INIT ---------------- */

loadState();
applyI18n();
window.addEventListener('hashchange', route);
if (!location.hash) location.hash = '#/dashboard';
route();
