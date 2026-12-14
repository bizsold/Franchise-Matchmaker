const ADMIN_CODE = "528491";
const SUPABASE_URL = "https://ohiholwyaagawjqyocpq.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9oaWhvbHd5YWFnYXdqcXlvY3BxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgyMzkyNzMsImV4cCI6MjA5MzgxNTI3M30.qqQmNslJASRxGuR_kpGv6-x05_erZWq52o4yUTL6qDk";
const BROKER_STORAGE_KEY = "brokers-master-db-v1";
const BROKER_WINDOW_NAME_PREFIX = "BROKER_DB_SYNC::";
const SCRIPT_STORAGE_KEY = "matchmaker-script-config-v1";
const SCRIPT_WINDOW_NAME_PREFIX = "SCRIPT_CFG_SYNC::";
const ADMIN_NAME_STORAGE_KEY = "broker-admin-name-v1";

function normalizeFocusAvailability(value, focusToday = false) {
  if (value === "morning" || value === "afternoon") return value;
  return focusToday === true ? "morning" : "";
}

function createSupabaseClient() {
  if (SUPABASE_URL && SUPABASE_ANON_KEY && window.supabase?.createClient) {
    return window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return null;
}

const REGISTRATION_STATES = ["CA","HI","IL","IN","MD","MI","MN","NY","ND","RI","VA","WA","WI"];
const NON_REGISTRATION_STATES = ["AL","AK","AZ","AR","CO","CT","DE","DC","FL","GA","ID","IA","KS","KY","LA","ME","MA","MS","MO","MT","NE","NV","NH","NJ","NM","NC","OH","OK","OR","PA","SC","SD","TN","TX","UT","VT","WV","WY"];
const ALL_CANADIAN_PROVINCES = ["AB","BC","MB","NB","NL","NS","NT","NU","ON","PE","QC","SK","YT"];
const CANADIAN_PROVINCE_NAMES = {
  AB: "Alberta", BC: "British Columbia", MB: "Manitoba", NB: "New Brunswick",
  NL: "Newfoundland and Labrador", NS: "Nova Scotia", NT: "Northwest Territories",
  NU: "Nunavut", ON: "Ontario", PE: "Prince Edward Island",
  QC: "Quebec", SK: "Saskatchewan", YT: "Yukon"
};
const ALL_US_STATES = ["AL","AK","AZ","AR","CA","CO","CT","DE","DC","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY"];

const STATE_MAP = {
  alabama: "AL", alaska: "AK", arizona: "AZ", arkansas: "AR", california: "CA",
  colorado: "CO", connecticut: "CT", delaware: "DE", florida: "FL", georgia: "GA", hawaii: "HI",
  idaho: "ID", illinois: "IL", indiana: "IN", iowa: "IA", kansas: "KS",
  kentucky: "KY", louisiana: "LA", maine: "ME", maryland: "MD", massachusetts: "MA",
  michigan: "MI", minnesota: "MN", mississippi: "MS", missouri: "MO", montana: "MT",
  nebraska: "NE", nevada: "NV", "new hampshire": "NH", "new jersey": "NJ", "new mexico": "NM",
  "new york": "NY", "north carolina": "NC", "north dakota": "ND", ohio: "OH", oklahoma: "OK",
  oregon: "OR", pennsylvania: "PA", "rhode island": "RI", "south carolina": "SC", "south dakota": "SD",
  tennessee: "TN", texas: "TX", utah: "UT", vermont: "VT", virginia: "VA",
  washington: "WA", "west virginia": "WV", wisconsin: "WI", wyoming: "WY", "district of columbia": "DC"
};

const CANADIAN_PROVINCE_MAP = {
  alberta: "AB", "british columbia": "BC", manitoba: "MB", "new brunswick": "NB",
  "newfoundland and labrador": "NL", "nova scotia": "NS", "northwest territories": "NT",
  nunavut: "NU", ontario: "ON", "prince edward island": "PE", quebec: "QC",
  saskatchewan: "SK", yukon: "YT"
};

const DEFAULT_BROKERS = [
  { name: "Heather Rosen", minLiquid: 200000, minNetWorth: 500000, minCredit: 700, locations: "us_wide", exclude: ["TX", "TN", "CA"], booking: "https://calendly.com/vafranchise/30min" },
  { name: "Kim Boike", minLiquid: 100000, minNetWorth: 300000, minCredit: 725, locations: "us_wide", exclude: ["NY", "CA", "WA"], booking: "https://kboike.esourcecoach.com/schedule-a-call/" },
  { name: "Dan Collins", minLiquid: 100000, minNetWorth: 1000000, minCredit: 680, locations: "us_wide", exclude: ["CA", "WA"], booking: "https://connect.franchisee1stadvisors.com/meetings/dan-collins/bizsold-initial-call?uuid=7eff0b2c-0131-4568-9243-607f27a6cdd1" },
  { name: "Greg Mccartney", minLiquid: 100000, minNetWorth: 350000, minCredit: 700, requiresStatus: ["US Citizen"], locations: "us_wide", exclude: ["NY", "HI", "AK"], booking: "https://meetings.hubspot.com/afb/intro-bizsold" },
  { name: "Mike Chiodo", minLiquid: 100000, minNetWorth: 500000, minCredit: 700, locations: "us_wide", exclude: ["OR", "WA"], booking: "https://calendly.com/mike-theperfectfranchise/bz-franchise-business?month=2026-02" },
  { name: "Michael Head", minLiquid: 100000, minNetWorth: 250000, minCredit: 680, locations: "specific", include: ["FL", "GA", "NC", "VA", "SC", "PA", "TN", "CO", "AL", "TX", "AZ", "IN"], booking: "https://meetings.hubspot.com/brokenladderadvisors/clone?uuid=45477e45-aac9-4be7-898d-3dffa6ae891a" },
  { name: "Eric Little", minLiquid: 100000, minNetWorth: 200000, minCredit: 680, locations: "us_wide", exclude: ["CA", "WA", "NY"], booking: "https://calendly.com/eric-little-franchoice/15-minutes-franchise-landscape2?month=2026-02" },
  { name: "Daniel Purim", minLiquid: 75000, minNetWorth: 300000, minCredit: 700, locations: "us_wide", assessmentOnly: true, booking: "https://api.leadconnectorhq.com/widget/bookings/ss30mins" },
  { name: "Bill Krassner", minLiquid: 75000, minNetWorth: 300000, minCredit: 680, locations: "us_wide", exclude: ["WA", "OR", "TX"], booking: "https://calendly.com/bkrassner-frannet/15-minute-meeting-discovery-call-clone?back=1&month=2025-07" },
  { name: "Brad Zink", minLiquid: 75000, minNetWorth: 250000, minCredit: 700, locations: "us_wide", exclude: ["NY"], booking: "https://bzink.esourcecoach.com/schedule-a-call/" },
  { name: "David Whalen", minLiquid: 100000, minNetWorth: 250000, minCredit: 700, locations: "non_registration", booking: "https://meetings.hubspot.com/dwhalen/bizsold?uuid=d1b818cd-9015-46e8-9eba-9d997f4d50fc" },
  { name: "Michael Davis", minLiquid: 100000, minNetWorth: 250000, minCredit: 680, requiresStatus: ["US Citizen"], locations: "us_wide", exclude: ["NY"], booking: "https://meetings.hubspot.com/mikedavis337/michaels-bizsold-calendar?uuid=053724c3-829a-4ef2-b459-794a956eeaaa" },
  { name: "Emily Romero", minLiquid: 50000, minNetWorth: 500000, minCredit: 700, locations: "us_wide", exclude: ["WA", "NY"], booking: "https://calendly.com/emilyr-theperfectfranchise/15-minute-meeting-bizsold" },
  { name: "Mark Johnson", minLiquid: 75000, minNetWorth: 250000, minCredit: 700, locations: "us_wide", exclude: ["CA", "NY", "ND", "SD", "HI", "AK", "WA", "MD"], booking: "https://calendly.com/markjohnson322/30min" },
  { name: "John Jobson", minLiquid: 75000, minNetWorth: 250000, minCredit: 680, locations: "us_wide", booking: "https://calendar.app.google/JMo8GXQpYmpaUoKaA" },
  { name: "Shawn Gurn", minLiquid: 100000, minNetWorth: 250000, minCredit: 700, locations: "us_wide", exclude: ["MD", "VA", "AK", "HI", "CA"], booking: "https://calendly.com/shawn-franchiseconsulting/introduction" },
  { name: "Liz Lewis", minLiquid: 100000, minNetWorth: 300000, minCredit: 680, locations: "us_wide", exclude: ["TX", "TN"], booking: "https://calendly.com/llewis1/15min?back=1&month=2025-09" },
  { name: "TJ Corey", minLiquid: 100000, minNetWorth: 200000, minCredit: 720, requiresStatus: ["US Citizen"], locations: "us_wide", exclude: ["AK", "CA", "HI", "IL", "MD", "MN", "MT", "NY", "OR", "VT", "VA", "WA"], booking: "https://meetings.hubspot.com/tcorey/bizsold" },
  { name: "Marshall Bowden", minLiquid: 50000, minNetWorth: 250000, minCredit: 700, locations: "us_wide", exclude: ["CA", "WA"], booking: "https://marshallbowden.youcanbook.me" },
  { name: "Chris Cameron", minLiquid: 75000, minNetWorth: 250000, minCredit: 700, locations: "non_registration", booking: "https://ccameron.esourcecoach.com/schedule-a-call/" },
  { name: "Liam Hanley", minLiquid: 100000, minNetWorth: 500000, minCredit: 700, locations: "us_wide", exclude: ["WA", "CA"], booking: "https://lhanley-4.youcanbook.me/" },
  { name: "Craig Wells", minLiquid: 100000, minNetWorth: 500000, minCredit: 725, locations: "us_wide", exclude: ["HI", "AK", "MD", "ND", "SD"], booking: "https://calendly.com/craig-spectrum/30min" },
  { name: "Doug Yntema", minLiquid: 100000, minNetWorth: 500000, minCredit: 680, locations: "us_wide", exclude: ["CA"], booking: "https://meetings.hubspot.com/douglas-yntema/dougs-bizsold-calendar" },
  { name: "Marc Cayle", minLiquid: 100000, minNetWorth: 500000, minCredit: 680, locations: "us_wide", booking: "https://calendly.com/mcayle/30-min-call-with-marc" },
  { name: "Sean Caldwell", minLiquid: 75000, minNetWorth: 500000, minCredit: 725, locations: "us_wide", exclude: ["MD"], booking: "https://scaldwell-expo.youcanbook.me/" },
  { name: "Tim Stiff", minLiquid: 75000, minNetWorth: 500000, minCredit: 680, locations: "us_wide", exclude: ["WA", "CA", "MD", "NY"], booking: "https://tstiff-coaching.youcanbook.me/" },
  { name: "Linda Cayle", minLiquid: 100000, minNetWorth: 500000, minCredit: 680, locations: "us_wide", exclude: ["WA", "CA", "NY"], booking: "https://calendly.com/lcayle/30min?month=2026-04" },
  { name: "Matt May", minLiquid: 100000, minNetWorth: 250000, minCredit: 700, requiresStatus: ["US Citizen"], locations: "us_wide", exclude: ["MD", "CA", "MN", "NY", "WA", "IL", "HI"], booking: "https://mmay-7.youcanbook.me/" },
  { name: "Shawn Eudy", minLiquid: 75000, minNetWorth: 500000, minCredit: 700, locations: "us_wide", exclude: ["WA", "NY", "VA"], booking: "https://seudy-coach.youcanbook.me/" },
  { name: "John Senich", minLiquid: 100000, minNetWorth: 250000, minCredit: 700, locations: "us_wide", exclude: ["NY", "WA", "CA", "MD"], booking: "https://jsenich-biz.youcanbook.me/" },
  { name: "James Hilovsky", minLiquid: 100000, minNetWorth: 500000, minCredit: 700, locations: "us_wide", exclude: ["WA", "CA", "NY", "WI", "MI", "MN"], booking: "https://calendly.com/james-1014/60min" },
  { name: "Lance Graulich", minLiquid: 100000, minNetWorth: 250000, minCredit: 700, locations: "us_wide", exclude: ["WA"], booking: "https://link.franflow.io/widget/bookings/lance-graulich" },
  { name: "Peter Leung", minLiquid: 100000, minNetWorth: 150000, minCredit: 680, locations: "specific", include: ["NY", "WA"], booking: "https://link.franflow.io/widget/bookings/lance-graulich" },
  { name: "John Boland", minLiquid: 100000, minNetWorth: 250000, minCredit: 700, requiresStatus: ["US Citizen", "Green Card"], locations: "us_wide", booking: "https://jboland.esourcecoach.com/schedule-a-call/" }
];

const SCRIPT_LEAD_TYPES = {
  franchise_show: "franchise_show",
  assessment_leads: "assessment_leads",
  online_search_leads: "online_search_leads",
  targeted_leads: "targeted_leads",
  directory_leads: "directory_leads",
  targeted_directory_leads: "targeted_directory_leads"
};

function isTargetedDirectoryGroup(leadType) {
  return leadType === SCRIPT_LEAD_TYPES.targeted_directory_leads;
}

function isOnlineSearchLeads(leadType) {
  return leadType === SCRIPT_LEAD_TYPES.online_search_leads;
}

function isAssessmentLeads(leadType) {
  return leadType === SCRIPT_LEAD_TYPES.assessment_leads;
}

const ASSESSMENT_BROKER_NAME = "Daniel Purim";

function isAssessmentOnlyBroker(broker) {
  if (!broker) return false;
  return broker.assessmentOnly === true || broker.name === ASSESSMENT_BROKER_NAME;
}

function getOpeningLeadTypeLabel(leadType) {
  const labels = {
    [SCRIPT_LEAD_TYPES.franchise_show]: "Franchise Show",
    [SCRIPT_LEAD_TYPES.assessment_leads]: "Assessment Leads",
    [SCRIPT_LEAD_TYPES.online_search_leads]: "Online Search Leads",
    [SCRIPT_LEAD_TYPES.targeted_leads]: "Targeted Leads",
    [SCRIPT_LEAD_TYPES.directory_leads]: "Directory Leads",
    [SCRIPT_LEAD_TYPES.targeted_directory_leads]: "Targeted / Directory Leads"
  };
  return labels[leadType] || leadType;
}

const MULTI_UNIT_MIN_LIQUID = 250_000;
const MULTI_UNIT_MIN_NET_WORTH = 1_000_000;

const LIQUIDITY_PASS_MIN = 75_000;
const NET_WORTH_PASS_MIN = 200_000;

const UNQUALIFIED_STATUS_LABELS = {
  liquidity_under_25k: "Liquid capital under $25K",
  liquidity_under_50k: "Liquid capital under $50K",
  liquidity_under_75k: "Liquid capital under $75K",
  net_worth_under_100k: "Net worth under $100K",
  net_worth_under_200k: "Net worth under $200K"
};
const MULTI_UNIT_ANSWER_ID = "multiUnitInterested";
const INDUSTRY_INTEREST_KEY = "industryInterest";
const INDUSTRY_OPTIONS = [
  { id: "food_restaurant", label: "Food/Restaurant" },
  { id: "health_senior_care", label: "Health & Senior Care" },
  { id: "vending", label: "Vending" }
];

/** Maps matching roles to question ids used in script config (supports renames in Script admin). */
const QUESTION_ROLE_ALIASES = {
  liquidity: ["liquidity", "liquid_capital", "liquidCapital"],
  netWorth: ["netWorth", "networth", "net_worth"],
  status: ["status", "sba", "citizenship", "citizenship_status"],
  creditScore: ["creditScore", "credit", "credit_score"],
  timeline: ["timeline"]
};

function questionIdMatchesRole(questionId, role) {
  const aliases = QUESTION_ROLE_ALIASES[role];
  if (!aliases) return questionId === role;
  return aliases.includes(questionId);
}

function getConfiguredQuestions() {
  return state.scriptConfig?.questions || DEFAULT_SCRIPT_CONFIG.questions || [];
}

function getQuestionIdForRole(role) {
  const aliases = QUESTION_ROLE_ALIASES[role] || [role];
  for (const q of getConfiguredQuestions()) {
    if (aliases.includes(q.id)) return q.id;
  }
  return aliases[0];
}

function getRoleAnswer(role) {
  return state.answers[getQuestionIdForRole(role)];
}

function parseCreditScore(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const trimmed = value.trim();
    const range = trimmed.match(/^(\d+)\s*-\s*\d+/);
    if (range) return Number(range[1]);
    const plus = trimmed.match(/^(\d+)\s*\+/);
    if (plus) return Number(plus[1]);
    const parsed = Number(trimmed);
    if (Number.isFinite(parsed)) return parsed;
  }
  return NaN;
}

function normalizeCreditScoreOptionValue(value, label) {
  const parsed = parseCreditScore(value);
  if (Number.isFinite(parsed)) return parsed;
  const fromLabel = parseCreditScore(label);
  if (Number.isFinite(fromLabel)) return fromLabel;
  return value;
}

function getLeadCreditScore() {
  return parseCreditScore(getRoleAnswer("creditScore"));
}

function formatCreditScoreDisplay(value) {
  if (value === undefined || value === null || value === "") return "—";
  const parsed = parseCreditScore(value);
  if (Number.isFinite(parsed)) return `${parsed}+`;
  return String(value);
}

function getRoleAnswerDollars(role) {
  return parseNumericDollars(getRoleAnswer(role));
}

function getNumberKFieldLabel(questionId) {
  if (questionIdMatchesRole(questionId, "liquidity")) return "Liquid Capital";
  if (questionIdMatchesRole(questionId, "netWorth")) return "Net Worth";
  return "Amount";
}

const DEFAULT_MULTI_UNIT_QUESTION = {
  text: "Are you interested in multi-unit franchise ownership?",
  yesLabel: "Yes",
  noLabel: "No"
};

function normalizeMultiUnitQuestion(multiUnitQuestion) {
  const source = multiUnitQuestion && typeof multiUnitQuestion === "object" ? multiUnitQuestion : {};
  return {
    text: (source.text || DEFAULT_MULTI_UNIT_QUESTION.text).trim() || DEFAULT_MULTI_UNIT_QUESTION.text,
    yesLabel: (source.yesLabel || DEFAULT_MULTI_UNIT_QUESTION.yesLabel).trim() || "Yes",
    noLabel: (source.noLabel || DEFAULT_MULTI_UNIT_QUESTION.noLabel).trim() || "No"
  };
}

function getMultiUnitQuestion(config) {
  const mq = normalizeMultiUnitQuestion(config?.multiUnitQuestion);
  return {
    id: MULTI_UNIT_ANSWER_ID,
    text: mq.text,
    type: "buttons",
    options: [
      { label: mq.yesLabel, value: true },
      { label: mq.noLabel, value: false }
    ]
  };
}

const DEFAULT_OPENING_FRANCHISE_SHOW = `Hey [Name], this is [Your Name].
You had registered for a ticket to the franchise show. Quick question: are you still exploring the idea of owning your own business?

The reason I'm calling is I can connect you with a franchise advisor who can match you with opportunities that fit your goals, save you time, and help avoid costly mistakes. I have a few quick questions to make sure it's a good fit.

What drew you to the franchise show?

Are you looking to leave your current job, add income alongside it, or is this more of a longer-term plan?

Do you have any experience in franchising?

Have you looked at specific industries yet, or are you exploring?

Is there a particular reason why now feels like the right time to look at this?`;

const DEFAULT_OPENING_TARGETED_LEADS = `Hey [Name], this is [Your Name].
I'm reaching out because you had inquired about owning a _______(industry) franchise. Quick question: are you still interested in learning more about owning your own business?`;

const DEFAULT_OPENING_DIRECTORY_LEADS = `Hey [Name], this is [Your Name].
I'm reaching out because you inquired on getting a copy of our franchise directory. Quick question: are you still interested in learning more about owning your own business?`;

const DEFAULT_OPENING_TARGETED_DIRECTORY_SHARED = `The reason I'm calling is I can connect you with a franchise advisor who can match you with opportunities that fit your goals, save you time, and help avoid costly mistakes. I have a few quick questions to make sure it's a good fit.

What got you interested in looking at franchises?

Are you looking to leave your current job, add income alongside it, or is this more of a longer-term plan?

Do you have any experience in franchising?

Have you looked at specific industries yet, or are you exploring?

Is there a particular reason why now feels like the right time to look at this?`;

const DEFAULT_OPENING_ONLINE_SEARCH_LEADS = `Hey [Name], this is [Your Name] with BizSold. [pause] You had shown interest online in learning about franchise opportunities, so I wanted to give you a quick call to see what kind of businesses you were looking into. Quick question: are you still exploring the idea of owning your own business?`;

const DEFAULT_SCRIPT_CONFIG = {
  openingScripts: {
    franchise_show: DEFAULT_OPENING_FRANCHISE_SHOW,
    online_search_leads: DEFAULT_OPENING_ONLINE_SEARCH_LEADS,
    targeted_leads: DEFAULT_OPENING_TARGETED_LEADS,
    directory_leads: DEFAULT_OPENING_DIRECTORY_LEADS,
    targeted_directory_shared: DEFAULT_OPENING_TARGETED_DIRECTORY_SHARED
  },
  closingScript: "Great news - you would be a perfect fit for a conversation with one of our franchise advisors. Their role is to help you identify 2-3 brands that match your goals, budget and lifestyle. Just to confirm, you are in [Timezone] time? Let's get you booked in for a quick 15-30 minute call. There's no cost to you. I have [Day] at [Time] or [Day] at [Time], which works better for you? Is there anyone else who you'd like to bring on the call with you?",
  submissionLink: "https://api.leadconnectorhq.com/widget/survey/84dPjYE2rtzUulOqrxRQ",
  handoffScript: `Great! I just want to make sure you received the calendar invite from [Advisor Name] and it's on your schedule. [Advisor Name] has limited availability, and I want to make sure you get a spot that works for you.

Is there any reason you won't be able to make this call with [Franchise Consultant]?

If yes -> reinforce value:
Perfect! Looking forward to you getting a clearer picture of your options and which franchises fit your goals.

If no -> guide them gently:
No problem. Sometimes invites end up in spam or another folder. Could you check there? I want to make sure you have it so [Advisor Name]'s 15-minute call is on your calendar. It's a quick chat that will give you clarity and show the options that best fit your goals.`,
  questions: [
    { id: "liquidity", text: "Question 1: How much liquid capital do you have to invest?\nAre we talking under $50K, $50-$100K, $100-$250K, $500K or more?\nAre you open to using financing, things like SBA loans, 401K loans, home equity line of credit or are you looking to invest cash only?", type: "number_k" },
    { id: "status", text: "Question 2: There are lots of available funding options for US citizens, green card holders and visa holders. Are you a citizen, green card holder or visa holder? If so, which one do you have?", type: "buttons", options: [{ label: "US Citizen", value: "US Citizen" }, { label: "Green Card", value: "Green Card" }, { label: "Visa Holder", value: "Visa Holder" }, { label: "None of the above", value: "None of the above" }] },
    { id: "netWorth", text: "Question 3: Would you happen to know your approximate net worth, including assets like real estate and retirement accounts?", type: "number_k" },
    { id: "creditScore", text: "Question 4: Would you happen to know what your credit score is?", type: "buttons", options: [{ label: "680-699", value: 680 }, { label: "700-724", value: 700 }, { label: "725+", value: 725 }] },
    { id: "timeline", text: "Question 5: If the right opportunity came up, is this something you'd want to invest now, or 1-3 months, or 3-6 months?", type: "buttons", options: [{ label: "Now", value: "Now" }, { label: "1-3 months", value: "1-3 months" }, { label: "3-6 months", value: "3-6 months" }] },
    { id: "location", text: "Question 6: Where are you located currently, and are you thinking about opening a franchise there or somewhere else?", type: "location" }
  ],
  multiUnitQuestion: { ...DEFAULT_MULTI_UNIT_QUESTION }
};

function normalizeIndustryExclusions(values) {
  if (!Array.isArray(values)) return [];
  const allowed = new Set(INDUSTRY_OPTIONS.map((opt) => opt.id));
  return values.filter((id) => allowed.has(id));
}

function getIndustryInterestLabel(value) {
  if (!value || value === "none") return "None";
  return INDUSTRY_OPTIONS.find((opt) => opt.id === value)?.label || value;
}

const CITIZENSHIP_STATUS_CANONICAL = {
  "us citizen": "US Citizen",
  "citizen": "US Citizen",
  "u.s. citizen": "US Citizen",
  "green card": "Green Card",
  "green card holder": "Green Card",
  "permanent resident": "Green Card",
  "visa holder": "Visa Holder",
  "visa": "Visa Holder",
  "none of the above": "None of the above"
};

function normalizeCitizenshipStatus(value) {
  if (value === undefined || value === null) return "";
  const trimmed = String(value).trim();
  if (!trimmed) return "";
  return CITIZENSHIP_STATUS_CANONICAL[trimmed.toLowerCase()] || trimmed;
}

/** Broker accepts any listed status (OR). Returns null when broker accepts all statuses. */
function normalizeRequiresStatus(requiresStatus) {
  if (requiresStatus === undefined || requiresStatus === null) return null;
  let parts = [];
  if (Array.isArray(requiresStatus)) {
    parts = requiresStatus.flatMap((item) => {
      if (typeof item !== "string") return [];
      return item.split(",").map((x) => x.trim()).filter(Boolean);
    });
  } else if (typeof requiresStatus === "string") {
    const cleaned = requiresStatus.trim();
    if (!cleaned || cleaned.toLowerCase() === "any") return null;
    parts = cleaned.split(",").map((x) => x.trim()).filter(Boolean);
  }
  const normalized = parts.map(normalizeCitizenshipStatus).filter(Boolean);
  return normalized.length ? [...new Set(normalized)] : null;
}

function leadMatchesBrokerStatus(leadStatus, brokerRequiresStatus) {
  const allowed = normalizeRequiresStatus(brokerRequiresStatus);
  if (!allowed) return true;
  const normalizedLead = normalizeCitizenshipStatus(leadStatus);
  if (!normalizedLead || normalizedLead === "None of the above") return false;
  return allowed.includes(normalizedLead);
}

function normalizeNetWorthLimiter(broker) {
  const enabled = broker.net_worth_limiter_enabled === true;
  const raw = Number(broker.net_worth_limiter);
  const limit = Number.isFinite(raw) && raw > 0 ? raw : null;
  return {
    net_worth_limiter_enabled: enabled && limit !== null,
    net_worth_limiter: enabled && limit !== null ? limit : null
  };
}

function brokerMatchesNetWorthLimiter(broker, lead) {
  const limiter = normalizeNetWorthLimiter(broker);
  if (!limiter.net_worth_limiter_enabled) return true;
  return Number(lead.netWorth) <= limiter.net_worth_limiter;
}

function normalizeBrokerLocation(broker) {
  const limiter = normalizeNetWorthLimiter(broker);
  const flags = {
    focus_for_date: broker.focus_for_date || null,
    focus_today: broker.focus_today === true,
    focus_availability: normalizeFocusAvailability(broker.focus_availability, broker.focus_today === true),
    hard_locked: broker.hard_locked === true,
    multi_unit_router: broker.multi_unit_router === true,
    bypass_daily_limit: broker.bypass_daily_limit === true,
    top_priority: broker.top_priority === true,
    assessmentOnly: isAssessmentOnlyBroker(broker),
    industry_exclusions: normalizeIndustryExclusions(broker.industry_exclusions),
    requiresStatus: normalizeRequiresStatus(broker.requiresStatus) || undefined,
    net_worth_limiter_enabled: limiter.net_worth_limiter_enabled,
    net_worth_limiter: limiter.net_worth_limiter
  };
  if (broker.location_mode && Array.isArray(broker.location_states)) {
    return { ...broker, ...flags };
  }
  let locationMode = "us_wide";
  let locationStates = [];
  if (broker.locations === "non_registration") {
    locationMode = "non_registration_only";
  } else if (broker.locations === "specific") {
    locationMode = "include_only";
    locationStates = Array.isArray(broker.include) ? broker.include : [];
  } else if (broker.locations === "us_wide" && Array.isArray(broker.exclude) && broker.exclude.length) {
    locationMode = "us_wide_exclude";
    locationStates = broker.exclude;
  }
  return {
    ...broker,
    location_mode: locationMode,
    location_states: locationStates,
    ...flags
  };
}

function mergeFocusTodayFromStorage(incomingBrokers) {
  let existing = [];
  try {
    const raw = localStorage.getItem(BROKER_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) existing = parsed;
  } catch (err) {
    existing = [];
  }
  const existingByName = new Map(existing.map((b) => [b.name, b]));
  return incomingBrokers.map((broker) => {
    const existingBroker = existingByName.get(broker.name);
    return {
      ...broker,
      focus_today: existingBroker ? existingBroker.focus_today === true : broker.focus_today === true,
      focus_availability: existingBroker
        ? normalizeFocusAvailability(existingBroker.focus_availability, existingBroker.focus_today === true)
        : normalizeFocusAvailability(broker.focus_availability, broker.focus_today === true)
    };
  });
}

function getMasterBrokers() {
  // Sync from brokers page when navigating back in same tab.
  if (typeof window.name === "string" && window.name.startsWith(BROKER_WINDOW_NAME_PREFIX)) {
    try {
      const payload = window.name.slice(BROKER_WINDOW_NAME_PREFIX.length);
      const parsed = JSON.parse(payload);
      if (Array.isArray(parsed) && parsed.length) {
        // Read current focus_today values from localStorage BEFORE overwriting
        const currentRaw = localStorage.getItem(BROKER_STORAGE_KEY);
        const currentBrokers = currentRaw ? JSON.parse(currentRaw) : [];
        const focusMap = new Map(currentBrokers.map(b => [b.name, b.focus_today === true]));

        // Merge window.name payload but preserve focus_today from localStorage
        const merged = parsed.map(normalizeBrokerLocation).map(b => ({
          ...b,
          focus_today: focusMap.has(b.name) ? focusMap.get(b.name) : b.focus_today === true
        }));
        localStorage.setItem(BROKER_STORAGE_KEY, JSON.stringify(merged));
      }
    } catch (err) {
      // Ignore malformed sync payload and continue with storage/defaults.
    }
  }

  const stored = localStorage.getItem(BROKER_STORAGE_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length) {
        const normalized = mergeFocusTodayFromStorage(parsed.map(normalizeBrokerLocation));
        localStorage.setItem(BROKER_STORAGE_KEY, JSON.stringify(normalized));
        return normalized;
      }
    } catch (err) {
      // Fall through to defaults on malformed JSON.
    }
  }
  const normalizedDefaults = mergeFocusTodayFromStorage(DEFAULT_BROKERS.map(normalizeBrokerLocation));
  localStorage.setItem(BROKER_STORAGE_KEY, JSON.stringify(normalizedDefaults));
  return normalizedDefaults;
}

function splitLegacyTargetedDirectoryScripts(openingScripts) {
  if (!openingScripts || typeof openingScripts !== "object") return openingScripts;
  const sharedMarker = "The reason I'm calling is";
  const next = { ...openingScripts };

  if (!next.targeted_directory_shared) {
    for (const key of ["targeted_leads", "directory_leads"]) {
      const text = next[key] || "";
      const idx = text.indexOf(sharedMarker);
      if (idx > 0) {
        next.targeted_directory_shared = text.slice(idx).trim();
        break;
      }
    }
  }

  for (const key of ["targeted_leads", "directory_leads"]) {
    const text = next[key] || "";
    const idx = text.indexOf(sharedMarker);
    if (idx > 0) {
      next[key] = text.slice(0, idx).trim();
    }
  }

  return next;
}

function applyUpdatedTargetedDirectoryIntros(openingScripts) {
  const next = { ...openingScripts };
  const targeted = next.targeted_leads || "";
  const directory = next.directory_leads || "";
  if (targeted.includes("had shown interest in exploring franchise ownership")) {
    next.targeted_leads = DEFAULT_OPENING_TARGETED_LEADS;
  }
  if (directory.includes("had shown interest through our franchise directory")) {
    next.directory_leads = DEFAULT_OPENING_DIRECTORY_LEADS;
  }
  return next;
}

function normalizeScriptConfig(parsed) {
  if (!parsed || !Array.isArray(parsed.questions)) return null;
  parsed.questions = parsed.questions.map((q) => {
    let next = { ...q };
    if (questionIdMatchesRole(q.id, "liquidity") || questionIdMatchesRole(q.id, "netWorth")) {
      next = { ...next, type: "number_k", options: undefined };
    }
    if (questionIdMatchesRole(q.id, "creditScore") && Array.isArray(q.options)) {
      next = {
        ...next,
        options: q.options.map((opt) => ({
          ...opt,
          value: normalizeCreditScoreOptionValue(opt.value, opt.label)
        }))
      };
    }
    return next;
  });
  if (!parsed.openingScripts || typeof parsed.openingScripts !== "object") {
    parsed.openingScripts = {};
  }
  parsed.openingScripts = splitLegacyTargetedDirectoryScripts(parsed.openingScripts);
  parsed.openingScripts = applyUpdatedTargetedDirectoryIntros(parsed.openingScripts);
  if (parsed.openingScript && !parsed.openingScripts.franchise_show) {
    parsed.openingScripts.franchise_show = parsed.openingScript;
  }
  if (!parsed.openingScripts.franchise_show) {
    parsed.openingScripts.franchise_show = DEFAULT_OPENING_FRANCHISE_SHOW;
  }
  if (!parsed.openingScripts.targeted_leads) {
    parsed.openingScripts.targeted_leads = DEFAULT_OPENING_TARGETED_LEADS;
  }
  if (!parsed.openingScripts.directory_leads) {
    parsed.openingScripts.directory_leads = DEFAULT_OPENING_DIRECTORY_LEADS;
  }
  if (!parsed.openingScripts.targeted_directory_shared) {
    parsed.openingScripts.targeted_directory_shared = DEFAULT_OPENING_TARGETED_DIRECTORY_SHARED;
  }
  if (!parsed.openingScripts.online_search_leads) {
    parsed.openingScripts.online_search_leads = DEFAULT_OPENING_ONLINE_SEARCH_LEADS;
  } else {
    // Older full Online Search scripts included the shared "reason I'm calling" block.
    const online = String(parsed.openingScripts.online_search_leads);
    if (/shown interest online/i.test(online) && /The reason I['’]m calling/i.test(online)) {
      parsed.openingScripts.online_search_leads = DEFAULT_OPENING_ONLINE_SEARCH_LEADS;
    }
  }
  parsed.multiUnitQuestion = normalizeMultiUnitQuestion(parsed.multiUnitQuestion);
  return parsed;
}

function getOpeningScriptText(config, leadType) {
  const resolvedLeadType = isAssessmentLeads(leadType)
    ? SCRIPT_LEAD_TYPES.franchise_show
    : leadType;
  const scripts = config?.openingScripts;
  if (scripts && scripts[resolvedLeadType]) return scripts[resolvedLeadType];
  if (resolvedLeadType === SCRIPT_LEAD_TYPES.franchise_show && config?.openingScript) {
    return config.openingScript;
  }
  return scripts?.franchise_show || config?.openingScript || "";
}

function getScriptConfig() {
  const tryParsedConfig = (raw) => {
    if (!raw) return null;
    try {
      return normalizeScriptConfig(JSON.parse(raw));
    } catch (err) {
      return null;
    }
  };

  // Sync from script page when navigating back in same tab.
  if (typeof window.name === "string" && window.name.startsWith(SCRIPT_WINDOW_NAME_PREFIX)) {
    const payload = window.name.slice(SCRIPT_WINDOW_NAME_PREFIX.length);
    const parsed = tryParsedConfig(payload);
    if (parsed) {
      localStorage.setItem(SCRIPT_STORAGE_KEY, JSON.stringify(parsed));
      try {
        sessionStorage.setItem(SCRIPT_STORAGE_KEY, JSON.stringify(parsed));
      } catch (err) {
        // Ignore session storage failure.
      }
      return parsed;
    }
  }

  try {
    const sessionRaw = sessionStorage.getItem(SCRIPT_STORAGE_KEY);
    const sessionParsed = tryParsedConfig(sessionRaw);
    if (sessionParsed) {
      localStorage.setItem(SCRIPT_STORAGE_KEY, JSON.stringify(sessionParsed));
      return sessionParsed;
    }
  } catch (err) {
    // Ignore sessionStorage errors.
  }

  const localParsed = tryParsedConfig(localStorage.getItem(SCRIPT_STORAGE_KEY));
  if (localParsed) {
    localStorage.setItem(SCRIPT_STORAGE_KEY, JSON.stringify(localParsed));
    return localParsed;
  }
  localStorage.setItem(SCRIPT_STORAGE_KEY, JSON.stringify(DEFAULT_SCRIPT_CONFIG));
  return DEFAULT_SCRIPT_CONFIG;
}

const state = {
  role: "setter",
  isAdmin: false,
  adminCodeVerified: false,
  leadType: SCRIPT_LEAD_TYPES.franchise_show,
  answers: {},
  step: 0,
  bookingsToday: [],
  brokers: [],
  scriptConfig: DEFAULT_SCRIPT_CONFIG,
  db: null,
  lastBooking: null,
  unqualifiedStatus: null,
  unqualifiedExportText: "",
  unqualifiedReturnStep: 0
};

const el = {
  role: document.getElementById("role"),
  adminCodeRow: document.getElementById("admin-code-row"),
  setterNameRow: document.getElementById("setter-name-row"),
  setterNameLabel: document.getElementById("setter-name-label"),
  adminCode: document.getElementById("admin-code"),
  setterName: document.getElementById("setter-name"),
  leadTypeRow: document.getElementById("lead-type-row"),
  leadType: document.getElementById("lead-type"),
  startSession: document.getElementById("start-session"),
  scriptPanel: document.getElementById("script-panel"),
  adminPanel: document.getElementById("admin-panel"),
  questionsPanel: document.getElementById("questions-panel"),
  questionsPanelTitle: document.getElementById("questions-panel-title"),
  resultsPanel: document.getElementById("results-panel"),
  openingScriptSingle: document.getElementById("opening-script-single"),
  openingScriptDual: document.getElementById("opening-script-dual"),
  openingScript: document.getElementById("opening-script"),
  openingScriptSingleShared: document.getElementById("opening-script-single-shared"),
  openingScriptTargeted: document.getElementById("opening-script-targeted"),
  openingScriptDirectory: document.getElementById("opening-script-directory"),
  openingScriptShared: document.getElementById("opening-script-shared"),
  scriptLeadTypeLabel: document.getElementById("script-lead-type-label"),
  industryInterestButtons: document.getElementById("industry-interest-buttons"),
  industryInterestError: document.getElementById("industry-interest-error"),
  nextToQualifying: document.getElementById("next-to-qualifying"),
  questionContainer: document.getElementById("question-container"),
  prevQuestion: document.getElementById("prev-question"),
  nextQuestion: document.getElementById("next-question"),
  candidateSummary: document.getElementById("candidate-summary"),
  matchFallbackBanner: document.getElementById("match-fallback-banner"),
  tierTop: document.getElementById("tier-top"),
  tierTopHeading: document.getElementById("tier-top-heading"),
  tierMorning: document.getElementById("tier-morning"),
  tierMorningHeading: document.getElementById("tier-morning-heading"),
  tierAfternoon: document.getElementById("tier-afternoon"),
  tierAfternoonHeading: document.getElementById("tier-afternoon-heading"),
  tier2: document.getElementById("tier2"),
  tier2Heading: document.getElementById("tier2-heading"),
  alreadyBookedToday: document.getElementById("already-booked-today"),
  postMatchContent: document.getElementById("post-match-content"),
  restartSession: document.getElementById("restart-session"),
  confirmationPanel: document.getElementById("confirmation-panel"),
  confirmationBrokerInfo: document.getElementById("confirmation-broker-info"),
  confirmationCandidateInfo: document.getElementById("confirmation-candidate-info"),
  confirmationClosingScript: document.getElementById("confirmation-closing-script"),
  confirmationSubmissionLink: document.getElementById("confirmation-submission-link"),
  confirmationHandoffScript: document.getElementById("confirmation-handoff-script"),
  confirmationGoBack: document.getElementById("confirmation-go-back"),
  startNewSession: document.getElementById("start-new-session"),
  unqualifiedPanel: document.getElementById("unqualified-panel"),
  unqualifiedReason: document.getElementById("unqualified-reason"),
  unqualifiedForm: document.getElementById("unqualified-form"),
  unqualifiedNotes: document.getElementById("unqualified-notes"),
  unqualifiedSubmit: document.getElementById("unqualified-submit"),
  unqualifiedExport: document.getElementById("unqualified-export"),
  unqualifiedMarkerPreview: document.getElementById("unqualified-marker-preview"),
  unqualifiedCopy: document.getElementById("unqualified-copy"),
  unqualifiedBack: document.getElementById("unqualified-back"),
  unqualifiedBackExport: document.getElementById("unqualified-back-export"),
  unqualifiedRestart: document.getElementById("unqualified-restart"),
  unqualifiedCopyMessage: document.getElementById("unqualified-copy-message")
};

// Establish "setter" as the initial history entry so back from confirmation lands here.
try { history.replaceState({ view: "setter" }, ""); } catch (err) { /* ignore */ }

// Prevent persisted password dots from showing in admin mode.
el.adminCode.value = "";

class BookingStore {
  constructor() {
    this.client = createSupabaseClient();
  }

  ensureClient() {
    if (!this.client) {
      this.client = createSupabaseClient();
    }
    return this.client;
  }

  currentDateEST() {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/New_York",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(new Date());
  }

  async fetchTodayBookings() {
    const today = this.currentDateEST();
    const client = this.ensureClient();
    if (!client) return [];
    const { data, error } = await client.from("bookings").select("*").eq("date_est", today);
    if (error) return [];
    return data || [];
  }

  async logBookingEvent(event) {
    const client = this.ensureClient();
    if (!client) return false;
    const row = {
      event_type: event.event_type,
      broker_name: event.broker_name,
      setter_name: event.setter_name || "Unknown",
      date_est: event.date_est,
      lead_city: event.lead_city || null,
      lead_state: event.lead_state || null,
      booking_created_at: event.booking_created_at || null,
      success: event.success !== false,
      error_message: event.error_message || null,
      source: event.source || null
    };
    const { error } = await client.from("booking_events").insert(row);
    return !error;
  }

  async saveBooking(entry, source = "setter_app") {
    const today = this.currentDateEST();
    let payload = { ...entry, date_est: today, created_at: new Date().toISOString() };
    const client = this.ensureClient();
    if (!client) {
      await this.logBookingEvent({
        event_type: "booked",
        broker_name: payload.broker_name,
        setter_name: payload.setter_name,
        date_est: payload.date_est,
        lead_city: payload.lead_city,
        lead_state: payload.lead_state,
        booking_created_at: payload.created_at,
        success: false,
        error_message: "Supabase client unavailable",
        source
      });
      return { ok: false, error: { message: "Supabase unavailable. Check your connection and refresh." }, booking: payload };
    }
    let { data: saved, error } = await client.from("bookings").insert(payload).select().single();
    // A retry after an uncertain response reuses its request ID.
    if (error?.code === "23505" && payload.request_id) {
      const previous = await client.from("bookings").select("*").eq("request_id", payload.request_id).single();
      if (!previous.error && previous.data?.broker_name === payload.broker_name && previous.data?.setter_name === payload.setter_name) {
        return { ok: true, booking: previous.data };
      }
    }
    if (!error && saved) payload = saved;
    await this.logBookingEvent({
      event_type: "booked",
      broker_name: payload.broker_name,
      setter_name: payload.setter_name,
      date_est: payload.date_est,
      lead_city: payload.lead_city,
      lead_state: payload.lead_state,
      booking_created_at: payload.created_at,
      success: !error,
      error_message: error?.message || null,
      source
    });
    if (error) {
      return { ok: false, error, booking: payload };
    }
    return { ok: true, booking: payload };
  }

  async unbookBooking(booking, source = "go_back") {
    if (!booking) return false;
    const client = this.ensureClient();
    if (!client) {
      await this.logBookingEvent({
        event_type: "unbooked",
        broker_name: booking.broker_name,
        setter_name: booking.setter_name,
        date_est: booking.date_est,
        lead_city: booking.lead_city || null,
        lead_state: booking.lead_state || null,
        booking_created_at: booking.created_at,
        success: false,
        error_message: "Supabase client unavailable",
        source
      });
      return false;
    }
    const { error } = await client
      .from("bookings")
      .delete()
      .eq("id", booking.id);
    await this.logBookingEvent({
      event_type: "unbooked",
      broker_name: booking.broker_name,
      setter_name: booking.setter_name,
      date_est: booking.date_est,
      lead_city: booking.lead_city || null,
      lead_state: booking.lead_state || null,
      booking_created_at: booking.created_at,
      success: !error,
      error_message: error?.message || null,
      source
    });
    return !error;
  }

  async fetchBrokerFocusMap() {
    if (!this.client) return null;
    try {
      const { data, error } = await this.client.from("broker_focus").select("broker_name, focus_today");
      if (error || !Array.isArray(data)) return null;
      const map = new Map();
      data.forEach((row) => map.set(row.broker_name, row.focus_today === true));
      return map;
    } catch (e) {
      return null;
    }
  }

  async fetchBrokerLocksMap() {
    if (!this.client) return null;
    try {
      const { data, error } = await this.client.from("broker_locks").select("broker_name, hard_locked");
      if (error || !Array.isArray(data)) return null;
      const map = new Map();
      data.forEach((row) => map.set(row.broker_name, row.hard_locked === true));
      return map;
    } catch (e) {
      return null;
    }
  }

  async fetchBrokersFromSupabase() {
    if (!this.client) return null;
    try {
      const { data, error } = await this.client
        .from("brokers")
        .select("broker_name, data")
        .order("broker_name");
      if (error || !Array.isArray(data)) return null;
      return data
        .map((row) => (row && row.data ? normalizeBrokerLocation({ ...row.data, name: row.broker_name }) : null))
        .filter(Boolean);
    } catch (e) {
      return null;
    }
  }

  async fetchScriptConfigFromSupabase() {
    if (!this.client) return null;
    try {
      const { data, error } = await this.client
        .from("app_script")
        .select("config")
        .eq("id", 1)
        .maybeSingle();
      if (error || !data || !data.config) return null;
      return normalizeScriptConfig(data.config);
    } catch (e) {
      return null;
    }
  }
}

function normalizeState(input) {
  if (!input) return "";
  const raw = input.trim().toLowerCase();
  if (raw.length === 2) return raw.toUpperCase();
  return STATE_MAP[raw] || CANADIAN_PROVINCE_MAP[raw] || "";
}

function getUsStateName(code) {
  const name = Object.keys(STATE_MAP).find((key) => STATE_MAP[key] === code);
  return name ? name.replace(/\b\w/g, (letter) => letter.toUpperCase()) : code;
}

function getLocationRegionOptions(country, selectedValue = "") {
  const selectedCode = normalizeState(selectedValue);
  const regions = country === "Canada" ? ALL_CANADIAN_PROVINCES : ALL_US_STATES;
  const placeholder = country === "Canada" ? "Select a province or territory" : "Select a state";
  const options = regions.map((code) => {
    const label = country === "Canada" ? CANADIAN_PROVINCE_NAMES[code] : getUsStateName(code);
    return `<option value="${code}" ${selectedCode === code ? "selected" : ""}>${label} (${code})</option>`;
  }).join("");
  return `<option value="">${placeholder}</option>${options}`;
}

function getTimezone() {
  return Intl.DateTimeFormat().resolvedOptions().timeZone;
}

function currentDateEST() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());
  const year = parts.find((p) => p.type === "year")?.value || "0000";
  const month = parts.find((p) => p.type === "month")?.value || "00";
  const day = parts.find((p) => p.type === "day")?.value || "00";
  return `${year}-${month}-${day}`;
}

function isNorthAmericaLocationMode(mode) {
  return mode === "north_america_wide" || mode === "north_america_wide_exclude";
}

function isBrokerEligibleForState(broker, candidateStateCode) {
  const state = (candidateStateCode || "").toUpperCase();
  switch (broker.location_mode) {
    case "us_wide":
      return true;
    case "us_wide_exclude":
      return !(broker.location_states || []).includes(state);
    case "non_registration_only":
      return NON_REGISTRATION_STATES.includes(state);
    case "include_only":
      return (broker.location_states || []).includes(state);
    case "canada_wide":
      return true;
    case "canada_wide_exclude":
      return !(broker.location_states || []).includes(state);
    case "north_america_wide":
      return true;
    case "north_america_wide_exclude":
      return !(broker.location_states || []).includes(state);
    default:
      return false;
  }
}

function matchesLocation(broker, leadState, country) {
  if (isNorthAmericaLocationMode(broker.location_mode)) {
    if (country !== "USA" && country !== "Canada") return false;
    return isBrokerEligibleForState(broker, leadState);
  }
  const isCanadaBroker = broker.location_mode === "canada_wide" || broker.location_mode === "canada_wide_exclude";
  if (country === "Canada" && !isCanadaBroker) return false;
  if (country === "USA" && isCanadaBroker) return false;
  return isBrokerEligibleForState(broker, leadState);
}

function parseNumericDollars(value) {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value !== "string") return NaN;
  const trimmed = value.trim();
  if (!trimmed) return NaN;
  const lower = trimmed.toLowerCase();
  const hasKSuffix = /\bk\b/.test(lower) || lower.endsWith("k");
  const cleaned = lower.replace(/[$,\s]/g, "").replace(/k/g, "");
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed)) return NaN;
  if (hasKSuffix && parsed < 1000) return parsed * 1000;
  return parsed;
}

function getLiquidityDisqualifyStatus(dollars) {
  if (!Number.isFinite(dollars) || dollars >= LIQUIDITY_PASS_MIN) return null;
  if (dollars < 25_000) return "liquidity_under_25k";
  if (dollars < 50_000) return "liquidity_under_50k";
  return "liquidity_under_75k";
}

function getNetWorthDisqualifyStatus(dollars) {
  if (!Number.isFinite(dollars) || dollars >= NET_WORTH_PASS_MIN) return null;
  if (dollars < 100_000) return "net_worth_under_100k";
  return "net_worth_under_200k";
}

function getDisqualifyStatusAfterQuestion(questionId) {
  if (questionIdMatchesRole(questionId, "liquidity")) {
    return getLiquidityDisqualifyStatus(getRoleAnswerDollars("liquidity"));
  }
  if (questionIdMatchesRole(questionId, "netWorth")) {
    return getNetWorthDisqualifyStatus(getRoleAnswerDollars("netWorth"));
  }
  return null;
}

function getUnqualifiedFinancialValues() {
  const liquidity = getRoleAnswerDollars("liquidity");
  const netWorth = getRoleAnswerDollars("netWorth");
  return {
    liquidity: Number.isFinite(liquidity) ? liquidity : null,
    netWorth: Number.isFinite(netWorth) ? netWorth : null
  };
}

function buildUnqualifiedMarkerBlock(status, notes) {
  const { liquidity, netWorth } = getUnqualifiedFinancialValues();
  const date = currentDateEST();
  const liquidityLine = liquidity !== null ? String(liquidity) : "";
  const netWorthLine = netWorth !== null ? String(netWorth) : "";
  const notesForLine = notes.replace(/\r?\n/g, " ").trim();
  return `status: ${status}\nliquidity: ${liquidityLine}\nnetWorth: ${netWorthLine}\nnotes: ${notesForLine}\ndate: ${date}`;
}

function hideSetterFlowPanels() {
  const sessionPanel = document.getElementById("session-panel");
  if (sessionPanel) sessionPanel.classList.add("hidden");
  el.scriptPanel.classList.add("hidden");
  el.adminPanel.classList.add("hidden");
  el.questionsPanel.classList.add("hidden");
  el.resultsPanel.classList.add("hidden");
  if (el.confirmationPanel) el.confirmationPanel.classList.add("hidden");
  if (el.unqualifiedPanel) el.unqualifiedPanel.classList.add("hidden");
}

function returnFromUnqualifiedToQuestions() {
  state.unqualifiedStatus = null;
  state.unqualifiedExportText = "";
  hideSetterFlowPanels();
  el.questionsPanel.classList.remove("hidden");
  updateQuestionsPanelTitle(false);
  renderQuestion();
  window.scrollTo({ top: 0, behavior: "auto" });
}

function returnFromUnqualifiedExportToForm() {
  if (el.unqualifiedForm) el.unqualifiedForm.classList.remove("hidden");
  if (el.unqualifiedExport) el.unqualifiedExport.classList.add("hidden");
  if (el.unqualifiedCopyMessage) el.unqualifiedCopyMessage.textContent = "";
  window.scrollTo({ top: 0, behavior: "auto" });
}

function showUnqualifiedPanel(status) {
  state.unqualifiedReturnStep = state.step;
  state.unqualifiedStatus = status;
  state.unqualifiedExportText = "";
  hideSetterFlowPanels();
  if (!el.unqualifiedPanel) return;
  el.unqualifiedPanel.classList.remove("hidden");
  if (el.unqualifiedReason) {
    const label = UNQUALIFIED_STATUS_LABELS[status] || status;
    el.unqualifiedReason.textContent = `Reason: ${label}. Add call notes, then submit.`;
  }
  if (el.unqualifiedForm) el.unqualifiedForm.classList.remove("hidden");
  if (el.unqualifiedExport) el.unqualifiedExport.classList.add("hidden");
  if (el.unqualifiedNotes) el.unqualifiedNotes.value = "";
  if (el.unqualifiedCopyMessage) el.unqualifiedCopyMessage.textContent = "";
  if (el.unqualifiedMarkerPreview) el.unqualifiedMarkerPreview.textContent = "";
  window.scrollTo({ top: 0, behavior: "auto" });
}

function finalizeUnqualifiedExport(notes) {
  const status = state.unqualifiedStatus;
  if (!status) return;
  const markerBlock = buildUnqualifiedMarkerBlock(status, notes);
  state.unqualifiedExportText = markerBlock;
  if (el.unqualifiedForm) el.unqualifiedForm.classList.add("hidden");
  if (el.unqualifiedExport) el.unqualifiedExport.classList.remove("hidden");
  if (el.unqualifiedMarkerPreview) el.unqualifiedMarkerPreview.textContent = markerBlock;
  if (el.unqualifiedCopyMessage) el.unqualifiedCopyMessage.textContent = "";
  window.scrollTo({ top: 0, behavior: "auto" });
}

async function copyUnqualifiedExportBlock() {
  const text = state.unqualifiedExportText;
  if (!text) return false;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    return false;
  }
}

function showUnqualifiedCopyFeedback(ok) {
  const btn = el.unqualifiedCopy;
  if (!btn) return;
  const original = btn.dataset.defaultLabel || btn.textContent;
  btn.dataset.defaultLabel = original;
  btn.textContent = ok ? "Copied!" : "Copy";
  btn.classList.toggle("is-copied", ok);
  if (ok) {
    setTimeout(() => {
      btn.textContent = btn.dataset.defaultLabel || "Copy";
      btn.classList.remove("is-copied");
    }, 2000);
  }
  if (el.unqualifiedCopyMessage) {
    el.unqualifiedCopyMessage.textContent = ok
      ? ""
      : "Could not copy automatically. Select the text in the box and copy manually.";
  }
}

function meetsMultiUnitThresholds() {
  const liquidity = getRoleAnswerDollars("liquidity");
  const netWorth = getRoleAnswerDollars("netWorth");
  return (
    Number.isFinite(liquidity) &&
    Number.isFinite(netWorth) &&
    liquidity >= MULTI_UNIT_MIN_LIQUID &&
    netWorth >= MULTI_UNIT_MIN_NET_WORTH
  );
}

function syncMultiUnitAnswerState() {
  if (isAssessmentLeads(state.leadType) || !meetsMultiUnitThresholds()) {
    delete state.answers[MULTI_UNIT_ANSWER_ID];
  }
}

function wantsMultiUnitMatching() {
  return meetsMultiUnitThresholds() && state.answers[MULTI_UNIT_ANSWER_ID] === true;
}

function getAssessmentOnlyBrokers(brokers) {
  return (brokers || []).filter(isAssessmentOnlyBroker);
}

function excludeAssessmentOnlyBrokers(brokers) {
  return (brokers || []).filter((b) => !isAssessmentOnlyBroker(b));
}

function runStandardMatching(brokers, candidate, options = {}) {
  const { allowMultiUnit = true } = options;
  const regularPool = excludeAssessmentOnlyBrokers(brokers);
  const brokerPool = regularPool;
  const multiUnitInterested = allowMultiUnit && wantsMultiUnitMatching();

  let eligibleBrokers = filterBrokers(brokerPool, candidate, false);
  const multiUnitGroupingActive = multiUnitInterested && eligibleBrokers.some((broker) => broker.multi_unit_router === true);
  let bookingFallbackActive = false;
  if (!eligibleBrokers.length) {
    eligibleBrokers = filterBrokers(brokerPool, candidate, true);
    bookingFallbackActive = eligibleBrokers.length > 0;
  }

  return { eligibleBrokers, bookingFallbackActive, multiUnitInterested, multiUnitGroupingActive };
}

/** @returns {{ type: "script", index: number } | { type: "multi_unit" }[]} */
function getQuestionFlow() {
  const questions = state.scriptConfig?.questions || [];
  const flow = [];
  const skipMultiUnit = isAssessmentLeads(state.leadType);
  questions.forEach((q, index) => {
    flow.push({ type: "script", index });
    if (!skipMultiUnit && questionIdMatchesRole(q.id, "netWorth") && meetsMultiUnitThresholds()) {
      flow.push({ type: "multi_unit" });
    }
  });
  return flow;
}

function isFinancialMatch(broker, lead) {
  return lead.liquidity >= broker.minLiquid &&
    lead.netWorth >= broker.minNetWorth &&
    lead.creditScore >= broker.minCredit &&
    leadMatchesBrokerStatus(lead.status, broker.requiresStatus) &&
    brokerMatchesNetWorthLimiter(broker, lead);
}

function brokerMatchesIndustry(broker, lead) {
  const interest = lead.industryInterest;
  if (!interest || interest === "none") return true;
  const exclusions = normalizeIndustryExclusions(broker.industry_exclusions);
  return !exclusions.includes(interest);
}

function getScore(broker, lead) {
  return Math.abs(lead.liquidity - broker.minLiquid) + Math.abs(lead.netWorth - broker.minNetWorth) + Math.abs(lead.creditScore - broker.minCredit) * 1000;
}

/**
 * @param {object[]} brokers - master roster (with focus_today already merged).
 * @param {{ lead: object, bookedNames: Set|Iterable }} candidate - lead includes normalized state code on `state`, plus financial fields; bookedNames is today's booked broker names.
 * @param {boolean} ignoreBookingExclusion - when false, exclude brokers booked today; when true, keep them (fallback pass).
 * @param {{ includeAssessmentBrokers?: boolean }} [options] - when true, allow assessment-only brokers (Assessment Leads routing).
 */
function filterBrokers(brokers, candidate, ignoreBookingExclusion, options = {}) {
  const { includeAssessmentBrokers = false } = options;
  const { lead, bookedNames } = candidate;
  const bookedSet = bookedNames instanceof Set ? bookedNames : new Set(bookedNames || []);
  let pool = brokers.filter((b) => b.hard_locked !== true && b.weekly_available === true);
  if (!includeAssessmentBrokers) {
    pool = pool.filter((b) => !isAssessmentOnlyBroker(b));
  }
  pool = pool.filter((b) => isFinancialMatch(b, lead) && matchesLocation(b, lead.state, lead.country) && brokerMatchesIndustry(b, lead));
  pool.sort((a, b) => getScore(a, lead) - getScore(b, lead));
  if (!ignoreBookingExclusion) {
    pool = pool.filter((b) => b.bypass_daily_limit === true || !bookedSet.has(b.name));
  }
  return pool;
}

function updateQuestionsPanelTitle(isMultiUnitStep) {
  if (!el.questionsPanelTitle) return;
  if (isMultiUnitStep) {
    el.questionsPanelTitle.textContent = "Special Question";
    el.questionsPanelTitle.classList.add("questions-panel-title-special");
  } else {
    el.questionsPanelTitle.textContent = "Qualifying Questions";
    el.questionsPanelTitle.classList.remove("questions-panel-title-special");
  }
}

function renderQuestion() {
  syncMultiUnitAnswerState();
  const flow = getQuestionFlow();
  if (state.step >= flow.length) {
    state.step = Math.max(0, flow.length - 1);
  }
  const current = flow[state.step];
  if (!current) {
    el.questionContainer.innerHTML = "<p>Unable to load question.</p>";
    return;
  }

  if (current.type === "multi_unit") {
    updateQuestionsPanelTitle(true);
    const q = getMultiUnitQuestion(state.scriptConfig);
    let html = `<p class="question-text"><strong>${q.text}</strong></p>`;
    html += `<div class="option-grid">` + q.options.map((opt) => {
      const active = state.answers[q.id] === opt.value ? "active" : "";
      const valueAttr = opt.value === true ? "true" : "false";
      return `<button class="option ${active}" data-qid="${q.id}" data-value="${valueAttr}" type="button">${opt.label}</button>`;
    }).join("") + `</div>`;
    el.questionContainer.innerHTML = html;
    el.prevQuestion.disabled = state.step === 0;
    el.nextQuestion.textContent = state.step === flow.length - 1 ? "Run Matching" : "Continue";
    document.querySelectorAll(".option").forEach((btn) => {
      btn.addEventListener("click", (evt) => {
        const target = evt.currentTarget;
        state.answers[target.dataset.qid] = target.dataset.value === "true";
        renderQuestion();
      });
    });
    return;
  }

  updateQuestionsPanelTitle(false);
  const q = state.scriptConfig.questions[current.index];
  let html = `<p class="question-text"><strong>${q.text}</strong></p>`;
  if (q.type === "buttons") {
    html += `<div class="option-grid">` + q.options.map((opt) => {
      const active = state.answers[q.id] === opt.value ? "active" : "";
      return `<button class="option ${active}" data-qid="${q.id}" data-value="${opt.value}" type="button">${opt.label}</button>`;
    }).join("") + `</div>`;
  } else if (q.type === "number_k") {
    const rawValue = state.answers[q.id] !== undefined ? String(Math.floor(Number(state.answers[q.id]) / 1000)) : "";
    html += `
      <div class="row">
        <label>${getNumberKFieldLabel(q.id)}</label>
        <input id="number-k-input" type="number" min="0" step="1" value="${rawValue}" placeholder="Enter amount in K" />
        <span>K</span>
      </div>`;
  } else {
    const selectedCountry = state.answers.country === "Canada" ? "Canada" : "USA";
    html += `
      <div class="row"><label>City</label><input id="city" value="${state.answers.city || ""}" placeholder="City" /></div>
      <div class="row"><label>Country</label>
        <select id="country">
          <option ${selectedCountry === "USA" ? "selected" : ""}>USA</option>
          <option ${selectedCountry === "Canada" ? "selected" : ""}>Canada</option>
        </select>
      </div>
      <div class="row"><label id="lead-region-label">${selectedCountry === "Canada" ? "Province/Territory" : "State"}</label>
        <select id="lead-state">${getLocationRegionOptions(selectedCountry, state.answers.stateInput || "")}</select>
      </div>`;
  }
  el.questionContainer.innerHTML = html;
  el.prevQuestion.disabled = state.step === 0;
  el.nextQuestion.textContent = state.step === flow.length - 1 ? "Run Matching" : "Continue";
  document.querySelectorAll(".option").forEach((btn) => {
    btn.addEventListener("click", (evt) => {
      const target = evt.currentTarget;
      const value = target.dataset.value;
      const qid = target.dataset.qid;
      const numericValue = Number(value);
      const val = Number.isFinite(numericValue) && value !== "" ? numericValue : value;
      state.answers[qid] = val;
      renderQuestion();
    });
  });
  const countrySelect = document.getElementById("country");
  const regionSelect = document.getElementById("lead-state");
  if (countrySelect && regionSelect) {
    countrySelect.addEventListener("change", () => {
      const country = countrySelect.value;
      regionSelect.innerHTML = getLocationRegionOptions(country);
      const regionLabel = document.getElementById("lead-region-label");
      if (regionLabel) regionLabel.textContent = country === "Canada" ? "Province/Territory" : "State";
    });
  }
}

function renderTable(matches, options = {}) {
  if (!matches.length) return "<p>No matches.</p>";
  const { backup = false } = options;
  // Shuffle each table independently without changing the matching results.
  const displayOrder = [...matches];
  for (let i = displayOrder.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [displayOrder[i], displayOrder[j]] = [displayOrder[j], displayOrder[i]];
  }
  const rows = displayOrder.map((b) => `
    <tr>
      <td>${escapeHTML(b.name)}${b.booked_today ? '<span class="match-booked-today-badge">Previously booked today</span>' : ''}</td>
      <td>$${b.minLiquid.toLocaleString()}</td>
      <td>$${b.minNetWorth.toLocaleString()}</td>
      <td>${b.minCredit}+</td>
      <td>${b.specialRequests ? escapeHTML(b.specialRequests) : "—"}</td>
      <td><button class="book-btn" data-name="${b.name}"${backup ? ' data-booked-backup="true"' : ""}>${backup ? "Use Backup Broker" : "Select for Booking"}</button></td>
    </tr>`).join("");
  return `<table><thead><tr><th>Broker</th><th>Min Liquid</th><th>Min Net Worth</th><th>Credit</th><th>Special Requests</th><th>Action</th></tr></thead><tbody>${rows}</tbody></table>`;
}

async function refreshLiveState() {
  // Brokers: Supabase is source of truth; fall back to localStorage cache if unreachable.
  const supabaseBrokers = state.db ? await state.db.fetchBrokersFromSupabase() : null;
  if (supabaseBrokers && supabaseBrokers.length) {
    state.brokers = supabaseBrokers;
    // Mirror to localStorage cache so offline / older code paths see the latest data.
    try { localStorage.setItem(BROKER_STORAGE_KEY, JSON.stringify(supabaseBrokers)); } catch (err) { /* ignore */ }
  } else {
    state.brokers = getMasterBrokers();
  }

  // Overlay focus + hard-lock state from their dedicated tables.
  const focusMap = state.db ? await state.db.fetchBrokerFocusMap() : null;
  if (focusMap) {
    state.brokers = state.brokers.map((b) => {
      const focusToday = focusMap.get(b.name) === true;
      return {
        ...b,
        focus_today: focusToday,
        focus_availability: normalizeFocusAvailability(b.focus_availability, focusToday)
      };
    });
  }
  const lockMap = state.db ? await state.db.fetchBrokerLocksMap() : null;
  if (lockMap) {
    state.brokers = state.brokers.map((b) => ({ ...b, hard_locked: lockMap.get(b.name) === true }));
  }

  // Script: Supabase is source of truth; fall back to localStorage cache if unreachable.
  const supabaseScript = state.db ? await state.db.fetchScriptConfigFromSupabase() : null;
  if (supabaseScript) {
    state.scriptConfig = supabaseScript;
    try { localStorage.setItem(SCRIPT_STORAGE_KEY, JSON.stringify(supabaseScript)); } catch (err) { /* ignore */ }
  } else {
    state.scriptConfig = getScriptConfig();
  }
}

async function runMatching() {
  await refreshLiveState();
  const { data: weeklyUsage, error: weeklyError } = state.db?.ensureClient()
    ? await state.db.client.rpc("get_broker_weekly_usage")
    : { data: null, error: new Error("No connection") };
  if (weeklyError || !Array.isArray(weeklyUsage)) {
    if (el.alreadyBookedToday) el.alreadyBookedToday.innerHTML = "";
    document.querySelectorAll(".book-btn").forEach((button) => { button.disabled = true; });
    alert("Cannot verify weekly capacity. Please reconnect and run matching again.");
    return;
  }
  const weeklyByName = new Map(weeklyUsage.map((row) => [row.broker_name, row]));
  state.brokers = state.brokers.map((broker) => {
    const usage = weeklyByName.get(broker.name);
    return { ...broker, weekly_available: !!usage &&
      (!usage.weekly_caps_enabled || usage.weekly_cap === null || Number(usage.weekly_used) < usage.weekly_cap) };
  });
  syncMultiUnitAnswerState();
  const leadState = normalizeState(state.answers.stateInput);
  const liquidity = getRoleAnswerDollars("liquidity");
  const netWorth = getRoleAnswerDollars("netWorth");
  const creditScore = getLeadCreditScore();
  const lead = {
    liquidity: Number.isFinite(liquidity) ? liquidity : NaN,
    status: getRoleAnswer("status"),
    netWorth: Number.isFinite(netWorth) ? netWorth : NaN,
    creditScore: Number.isFinite(creditScore) ? creditScore : NaN,
    timeline: getRoleAnswer("timeline"),
    city: state.answers.city,
    state: leadState,
    country: state.answers.country,
    industryInterest: state.answers[INDUSTRY_INTEREST_KEY] || "none",
    timezone: getTimezone()
  };
  if (state.db) {
    state.bookingsToday = await state.db.fetchTodayBookings();
  }
  const bookedNames = new Set((state.bookingsToday || []).map((row) => row.broker_name));
  const candidate = { lead, bookedNames };

  const assessmentLead = isAssessmentLeads(state.leadType);
  let eligibleBrokers = [];
  let bookingFallbackActive = false;
  let multiUnitInterested = false;
  let multiUnitGroupingActive = false;
  let assessmentRouted = false;
  let assessmentFallback = false;

  if (assessmentLead) {
    const assessmentBrokers = getAssessmentOnlyBrokers(state.brokers);
    let assessmentMatches = filterBrokers(assessmentBrokers, candidate, false, { includeAssessmentBrokers: true });
    if (!assessmentMatches.length) {
      assessmentMatches = filterBrokers(assessmentBrokers, candidate, true, { includeAssessmentBrokers: true });
      if (assessmentMatches.length) bookingFallbackActive = true;
    }
    if (assessmentMatches.length) {
      eligibleBrokers = assessmentMatches;
      assessmentRouted = true;
      assessmentFallback = false;
    } else {
      assessmentFallback = true;
      const standard = runStandardMatching(state.brokers, candidate, { allowMultiUnit: false });
      eligibleBrokers = standard.eligibleBrokers;
      bookingFallbackActive = standard.bookingFallbackActive;
    }
  } else {
    const standard = runStandardMatching(state.brokers, candidate, { allowMultiUnit: true });
    eligibleBrokers = standard.eligibleBrokers;
    bookingFallbackActive = standard.bookingFallbackActive;
    multiUnitInterested = standard.multiUnitInterested;
    multiUnitGroupingActive = standard.multiUnitGroupingActive;
  }

  const bookedBackupPool = assessmentRouted
    ? getAssessmentOnlyBrokers(state.brokers)
    : excludeAssessmentOnlyBrokers(state.brokers);
  const alreadyBookedBrokers = filterBrokers(
    bookedBackupPool,
    candidate,
    true,
    { includeAssessmentBrokers: assessmentRouted }
  ).filter((broker) => bookedNames.has(broker.name));

  // Booked brokers always belong in the dedicated backup table, including
  // brokers configured to bypass the daily limit.
  eligibleBrokers = eligibleBrokers.filter((broker) => !bookedNames.has(broker.name));
  bookingFallbackActive = eligibleBrokers.length === 0 && alreadyBookedBrokers.length > 0;
  multiUnitGroupingActive = multiUnitInterested && eligibleBrokers.some((broker) => broker.multi_unit_router === true);

  if (el.matchFallbackBanner) {
    if (assessmentRouted) {
      el.matchFallbackBanner.textContent = bookingFallbackActive
        ? "Assessment lead — Daniel Purim is already booked today and is shown only in the backup table below."
        : "Assessment lead — routed to Daniel Purim.";
      el.matchFallbackBanner.classList.remove("hidden");
    } else if (assessmentFallback) {
      if (!eligibleBrokers.length) {
        el.matchFallbackBanner.textContent = alreadyBookedBrokers.length
          ? "Lead did not meet Daniel Purim's criteria — no unbooked standard matches are available. See the Already Booked Today backup table below."
          : "Lead did not meet Daniel Purim's criteria — no standard matches found.";
        el.matchFallbackBanner.classList.remove("hidden");
      } else {
        el.matchFallbackBanner.textContent = "Lead did not meet Daniel Purim's criteria — showing standard matches.";
        el.matchFallbackBanner.classList.remove("hidden");
      }
    } else if (multiUnitInterested && !eligibleBrokers.length) {
      el.matchFallbackBanner.textContent = alreadyBookedBrokers.length
        ? "No unbooked broker matches are available. Use the Already Booked Today table below only as a backup."
        : "No eligible broker matches were found for this lead (location, credit, etc.).";
      el.matchFallbackBanner.classList.remove("hidden");
    } else if (multiUnitInterested && !multiUnitGroupingActive) {
      el.matchFallbackBanner.textContent = "No unbooked Multi Unit brokers are currently available — showing the normal Urgent, Morning, and Afternoon focus list.";
      el.matchFallbackBanner.classList.remove("hidden");
    } else if (bookingFallbackActive) {
      el.matchFallbackBanner.textContent = "No unbooked brokers are available — use the Already Booked Today table below only as a backup.";
      el.matchFallbackBanner.classList.remove("hidden");
    } else {
      el.matchFallbackBanner.textContent = "";
      el.matchFallbackBanner.classList.add("hidden");
    }
  }

  const TOP_PRIORITY_LIST = state.brokers.filter(b => b.top_priority === true).map(b => b.name);
  eligibleBrokers = eligibleBrokers.map((broker) => ({
    ...broker,
    booked_today: bookedNames.has(broker.name)
  }));
  const tierTop = multiUnitGroupingActive
    ? eligibleBrokers.filter(b => b.multi_unit_router === true)
    : eligibleBrokers.filter(b => TOP_PRIORITY_LIST.includes(b.name));
  const tierMorning = multiUnitGroupingActive
    ? []
    : eligibleBrokers.filter(b => b.focus_today === true && b.focus_availability === "morning" && !TOP_PRIORITY_LIST.includes(b.name));
  const tierAfternoon = multiUnitGroupingActive
    ? []
    : eligibleBrokers.filter(b => b.focus_today === true && b.focus_availability === "afternoon" && !TOP_PRIORITY_LIST.includes(b.name));
  const tier2 = multiUnitGroupingActive
    ? eligibleBrokers.filter(b => b.multi_unit_router !== true)
    : eligibleBrokers.filter(b => b.focus_today !== true && !TOP_PRIORITY_LIST.includes(b.name));

  const multiUnitRow = !assessmentLead && meetsMultiUnitThresholds()
    ? `<tr><th>Multi-Unit Interest</th><td>${state.answers[MULTI_UNIT_ANSWER_ID] === true ? "Yes" : state.answers[MULTI_UNIT_ANSWER_ID] === false ? "No" : "—"}</td></tr>`
    : "";
  el.candidateSummary.innerHTML = `
    <table><tbody>
      <tr><th>Liquidity</th><td>$${lead.liquidity.toLocaleString()}</td></tr>
      <tr><th>Net Worth</th><td>$${lead.netWorth.toLocaleString()}</td></tr>
      ${multiUnitRow}
      <tr><th>Credit</th><td>${lead.creditScore}+</td></tr>
      <tr><th>Status</th><td>${lead.status}</td></tr>
      <tr><th>Timeline</th><td>${lead.timeline}</td></tr>
      <tr><th>Industry Interest</th><td>${getIndustryInterestLabel(lead.industryInterest)}</td></tr>
      <tr><th>Location</th><td>${lead.city}, ${lead.state || state.answers.stateInput} (${lead.country})</td></tr>
      <tr><th>Timezone</th><td>${lead.timezone}</td></tr>
    </tbody></table>
  `;
  if (el.tierTopHeading) {
    el.tierTopHeading.textContent = multiUnitGroupingActive ? "Best Matches" : "Urgent";
    el.tierTopHeading.classList.toggle("hidden", !multiUnitGroupingActive && !tierTop.length);
  }
  if (el.tierMorningHeading) el.tierMorningHeading.classList.toggle("hidden", multiUnitGroupingActive);
  if (el.tierAfternoonHeading) el.tierAfternoonHeading.classList.toggle("hidden", multiUnitGroupingActive);
  if (el.tier2Heading) el.tier2Heading.textContent = multiUnitGroupingActive ? "Other Matches (Non Multi-Unit)" : "All Other Suitable Matches";
  if (el.tierTop) el.tierTop.innerHTML = multiUnitGroupingActive ? renderTable(tierTop) : (tierTop.length ? renderTable(tierTop) : "");
  el.tierMorning.innerHTML = tierMorning.length ? renderTable(tierMorning) : "";
  el.tierAfternoon.innerHTML = tierAfternoon.length ? renderTable(tierAfternoon) : "";
  el.tier2.innerHTML = multiUnitGroupingActive ? renderTable(tier2) : (tier2.length ? renderTable(tier2) : "");
  if (el.alreadyBookedToday) {
    el.alreadyBookedToday.innerHTML = alreadyBookedBrokers.length
      ? renderTable(alreadyBookedBrokers.map((broker) => ({ ...broker, booked_today: true })), { backup: true })
      : "<p>No matching brokers have already been booked today.</p>";
  }
  el.postMatchContent.innerHTML = `
    ${!eligibleBrokers.length && !alreadyBookedBrokers.length ? `<p><strong>No matches found.</strong></p>` : ""}
    <h3>Closing Script</h3>
    <pre class="script-text">${state.scriptConfig.closingScript.replace("[Timezone]", lead.timezone)}</pre>
    <h3>Submission Form</h3>
    <p><a href="${state.scriptConfig.submissionLink}" target="_blank" rel="noopener noreferrer">${state.scriptConfig.submissionLink}</a></p>
    <h3>Hand Off Script</h3>
    <pre class="script-text">${state.scriptConfig.handoffScript}</pre>
  `;
  el.resultsPanel.classList.remove("hidden");

  document.querySelectorAll(".book-btn").forEach((btn) => {
    btn.addEventListener("click", async (evt) => {
      const button = evt.currentTarget;
      const brokerName = button.dataset.name;
      const isBookedBackup = button.dataset.bookedBackup === "true";
      const confirmed = window.confirm(isBookedBackup
        ? `${brokerName} has already been booked today. Only continue if no unbooked broker is available. Book them again?`
        : `Confirm booking with ${brokerName}? This will mark them as booked for the day.`);
      if (!confirmed) return;
      button.disabled = true;
      const originalLabel = button.textContent;
      button.textContent = "Saving...";
      try {
        const result = await state.db.saveBooking({
          request_id: button.dataset.bookingRequestId ||= crypto.randomUUID(),
          broker_name: brokerName,
          setter_name: el.setterName.value || "Unknown",
          lead_city: state.answers.city || "",
          lead_state: state.answers.stateInput || ""
        }, "setter_app");
        if (!result.ok) {
          button.disabled = false;
          button.textContent = originalLabel;
          alert(result.error?.message || "Booking did not save to the server. Please try again.");
          return;
        }
        state.lastBooking = result.booking;
        state.bookingsToday = await state.db.fetchTodayBookings();
        showConfirmation(brokerName);
      } catch (err) {
        button.disabled = false;
        button.textContent = originalLabel;
        alert("Booking did not save. Please try again.");
      }
    });
  });
}

function renderCandidateInfoTable() {
  const a = state.answers || {};
  const stateDisplay = normalizeState(a.stateInput || "") || a.stateInput || "—";
  const liquidity = getRoleAnswerDollars("liquidity");
  const netWorth = getRoleAnswerDollars("netWorth");
  const creditRaw = getRoleAnswer("creditScore");
  const rows = [
    ["Setter Name", el.setterName.value ? escapeHTML(el.setterName.value) : "—"],
    ["Liquid Capital", Number.isFinite(liquidity) ? `$${liquidity.toLocaleString()}` : "—"],
    ["Net Worth", Number.isFinite(netWorth) ? `$${netWorth.toLocaleString()}` : "—"],
    ...(meetsMultiUnitThresholds() && !isAssessmentLeads(state.leadType)
      ? [["Multi-Unit Interest", a[MULTI_UNIT_ANSWER_ID] === true ? "Yes" : a[MULTI_UNIT_ANSWER_ID] === false ? "No" : "—"]]
      : []),
    ["Credit Score", formatCreditScoreDisplay(creditRaw)],
    ["Timeline", getRoleAnswer("timeline") ? escapeHTML(String(getRoleAnswer("timeline"))) : "—"],
    ["City", a.city ? escapeHTML(a.city) : "—"],
    ["State/Province", escapeHTML(stateDisplay)],
    ["Country", a.country ? escapeHTML(a.country) : "—"],
    ["Citizenship Status", getRoleAnswer("status") ? escapeHTML(String(getRoleAnswer("status"))) : "—"]
  ];
  return `<table><tbody>${rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join("")}</tbody></table>`;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[ch]));
}

function renderBookedBrokerTable(brokerName) {
  const broker = (state.brokers || []).find((b) => b.name === brokerName);
  if (!broker) {
    return `<p>${escapeHTML(brokerName)} (broker details unavailable).</p>`;
  }
  const minLiquid = `$${Number(broker.minLiquid || 0).toLocaleString()}`;
  const minNetWorth = `$${Number(broker.minNetWorth || 0).toLocaleString()}`;
  const minCredit = `${broker.minCredit || 0}+`;
  const booking = broker.booking || "";
  const calendarButton = booking
    ? `<p style="margin-top:8px;"><a class="submission-btn" href="${escapeHTML(booking)}" target="_blank" rel="noopener noreferrer">Open Calendar Link</a></p>`
    : "";
  const specialRow = broker.specialRequests
    ? `<tr><th>Special Requests</th><td>${escapeHTML(broker.specialRequests)}</td></tr>`
    : "";
  return `
    <table>
      <thead>
        <tr><th>Broker</th><th>Min Liquid</th><th>Min Net Worth</th><th>Credit</th></tr>
      </thead>
      <tbody>
        <tr>
          <td>${escapeHTML(broker.name)}</td>
          <td>${minLiquid}</td>
          <td>${minNetWorth}</td>
          <td>${minCredit}</td>
        </tr>
      </tbody>
    </table>
    ${specialRow ? `<table style="margin-top:8px;"><tbody>${specialRow}</tbody></table>` : ""}
    ${calendarButton}
  `;
}

function showConfirmation(brokerName) {
  if (!el.confirmationPanel) return;
  el.confirmationBrokerInfo.innerHTML = renderBookedBrokerTable(brokerName);
  el.confirmationCandidateInfo.innerHTML = renderCandidateInfoTable();
  const cfg = state.scriptConfig || DEFAULT_SCRIPT_CONFIG;
  const tz = getTimezone();
  if (el.confirmationClosingScript) {
    el.confirmationClosingScript.textContent = (cfg.closingScript || "").replace("[Timezone]", tz);
  }
  if (el.confirmationHandoffScript) {
    el.confirmationHandoffScript.textContent = cfg.handoffScript || "";
  }
  if (el.confirmationSubmissionLink) {
    el.confirmationSubmissionLink.href = cfg.submissionLink || "#";
  }
  // Hide every other panel so the confirmation is the only thing visible.
  const sessionPanel = document.getElementById("session-panel");
  if (sessionPanel) sessionPanel.classList.add("hidden");
  el.scriptPanel.classList.add("hidden");
  el.adminPanel.classList.add("hidden");
  el.questionsPanel.classList.add("hidden");
  el.resultsPanel.classList.add("hidden");
  el.confirmationPanel.classList.remove("hidden");
  // Replace (not push) so browser back skips the results page where the Booked button lives.
  try { history.replaceState({ view: "confirmation", brokerName }, ""); } catch (err) { /* ignore */ }
  window.scrollTo({ top: 0, behavior: "auto" });
}

function applySetterNameToScript(setterName, raw) {
  const base = (raw || "").replace("[Your Name]", setterName || "[Your Name]");
  return base.replace(/(\[Your Name\]\.?)(\n)(?!\n)/, "$1\n\n");
}

function openingText(setterName, leadType) {
  const raw = getOpeningScriptText(state.scriptConfig, leadType);
  return applySetterNameToScript(setterName, raw);
}

function refreshIndustryInterestButtons() {
  if (!el.industryInterestButtons) return;
  const selected = state.answers[INDUSTRY_INTEREST_KEY];
  const options = [
    ...INDUSTRY_OPTIONS,
    { id: "none", label: "None" }
  ];
  el.industryInterestButtons.innerHTML = options.map((opt) => {
    const active = selected === opt.id ? "active" : "";
    return `<button type="button" class="option industry-interest-option ${active}" data-industry-id="${opt.id}">${opt.label}</button>`;
  }).join("");
  el.industryInterestButtons.querySelectorAll(".industry-interest-option").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.answers[INDUSTRY_INTEREST_KEY] = btn.dataset.industryId;
      refreshIndustryInterestButtons();
      updateNextToQualifyingState();
    });
  });
  updateNextToQualifyingState();
}

function updateNextToQualifyingState() {
  if (!el.nextToQualifying) return;
  const hasSelection = state.answers[INDUSTRY_INTEREST_KEY] !== undefined;
  el.nextToQualifying.disabled = !hasSelection;
  if (el.industryInterestError) {
    el.industryInterestError.classList.toggle("hidden", hasSelection);
  }
}

function refreshOpeningScriptDisplay() {
  const setterName = el.setterName.value;
  const showDual = isTargetedDirectoryGroup(state.leadType);
  const showOnlineShared = isOnlineSearchLeads(state.leadType);
  const sharedRaw = getOpeningScriptText(state.scriptConfig, "targeted_directory_shared");
  const sharedText = applySetterNameToScript(setterName, sharedRaw);

  if (el.scriptLeadTypeLabel) {
    if (showDual) {
      el.scriptLeadTypeLabel.textContent = "Pick the opening that matches this lead, then continue with the shared script below:";
    } else if (showOnlineShared) {
      el.scriptLeadTypeLabel.textContent = "Opening — Online Search Leads (shared script continues below):";
    } else {
      el.scriptLeadTypeLabel.textContent = `Opening — ${getOpeningLeadTypeLabel(state.leadType)}`;
    }
  }

  if (el.openingScriptSingle) el.openingScriptSingle.classList.toggle("hidden", showDual);
  if (el.openingScriptDual) el.openingScriptDual.classList.toggle("hidden", !showDual);

  if (showDual) {
    if (el.openingScriptTargeted) {
      el.openingScriptTargeted.textContent = openingText(setterName, SCRIPT_LEAD_TYPES.targeted_leads);
    }
    if (el.openingScriptDirectory) {
      el.openingScriptDirectory.textContent = openingText(setterName, SCRIPT_LEAD_TYPES.directory_leads);
    }
    if (el.openingScriptShared) {
      el.openingScriptShared.textContent = sharedText;
    }
    if (el.openingScriptSingleShared) {
      el.openingScriptSingleShared.textContent = "";
      el.openingScriptSingleShared.classList.add("hidden");
    }
  } else if (el.openingScript) {
    el.openingScript.textContent = openingText(setterName, state.leadType);
    if (el.openingScriptSingleShared) {
      if (showOnlineShared) {
        el.openingScriptSingleShared.textContent = sharedText;
        el.openingScriptSingleShared.classList.remove("hidden");
      } else {
        el.openingScriptSingleShared.textContent = "";
        el.openingScriptSingleShared.classList.add("hidden");
      }
    }
  }
  refreshIndustryInterestButtons();
}

function resetSession() {
  state.answers = {};
  state.step = 0;
  state.bookingsToday = [];
  state.db = null;
  state.lastBooking = null;
  state.unqualifiedStatus = null;
  state.unqualifiedExportText = "";
  state.unqualifiedReturnStep = 0;
  state.leadType = SCRIPT_LEAD_TYPES.franchise_show;
  state.adminCodeVerified = false;
  el.setterName.value = "";
  el.adminCode.value = "";
  el.role.value = "setter";
  if (el.leadType) el.leadType.value = SCRIPT_LEAD_TYPES.franchise_show;
  el.adminCodeRow.classList.add("hidden");
  el.setterNameRow.classList.remove("hidden");
  if (el.setterNameLabel) el.setterNameLabel.textContent = "Your Name";
  el.setterName.placeholder = "Setter first name";
  el.startSession.textContent = "Start";
  if (el.leadTypeRow) el.leadTypeRow.classList.remove("hidden");
  el.scriptPanel.classList.add("hidden");
  el.adminPanel.classList.add("hidden");
  el.questionsPanel.classList.add("hidden");
  updateQuestionsPanelTitle(false);
  el.resultsPanel.classList.add("hidden");
  el.questionContainer.innerHTML = "";
  el.candidateSummary.innerHTML = "";
  if (el.matchFallbackBanner) {
    el.matchFallbackBanner.textContent = "";
    el.matchFallbackBanner.classList.add("hidden");
  }
  if (el.tierTop) el.tierTop.innerHTML = "";
  if (el.tierTopHeading) {
    el.tierTopHeading.textContent = "Urgent";
    el.tierTopHeading.classList.add("hidden");
  }
  if (el.tierMorningHeading) el.tierMorningHeading.classList.remove("hidden");
  if (el.tierAfternoonHeading) el.tierAfternoonHeading.classList.remove("hidden");
  if (el.tier2Heading) el.tier2Heading.textContent = "All Other Suitable Matches";
  el.tierMorning.innerHTML = "";
  el.tierAfternoon.innerHTML = "";
  el.tier2.innerHTML = "";
  if (el.alreadyBookedToday) el.alreadyBookedToday.innerHTML = "";
  el.postMatchContent.innerHTML = "";
  if (el.confirmationPanel) {
    el.confirmationPanel.classList.add("hidden");
    el.confirmationBrokerInfo.innerHTML = "";
    el.confirmationCandidateInfo.innerHTML = "";
  }
  if (el.unqualifiedPanel) {
    el.unqualifiedPanel.classList.add("hidden");
    if (el.unqualifiedForm) el.unqualifiedForm.classList.remove("hidden");
    if (el.unqualifiedExport) el.unqualifiedExport.classList.add("hidden");
    if (el.unqualifiedNotes) el.unqualifiedNotes.value = "";
    if (el.unqualifiedCopyMessage) el.unqualifiedCopyMessage.textContent = "";
  }
  const sessionPanel = document.getElementById("session-panel");
  if (sessionPanel) sessionPanel.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "auto" });
}

el.role.addEventListener("change", () => {
  const isAdmin = el.role.value === "admin";
  state.isAdmin = false;
  state.adminCodeVerified = false;
  el.adminCodeRow.classList.toggle("hidden", !isAdmin);
  el.setterNameRow.classList.toggle("hidden", isAdmin);
  if (el.setterNameLabel) el.setterNameLabel.textContent = "Your Name";
  el.setterName.placeholder = "Setter first name";
  el.setterName.value = "";
  el.startSession.textContent = "Start";
  if (el.leadTypeRow) el.leadTypeRow.classList.toggle("hidden", isAdmin);
  if (isAdmin) {
    el.adminCode.value = "";
    setTimeout(() => {
      el.adminCode.value = "";
    }, 0);
  }
});

el.startSession.addEventListener("click", async () => {
  state.role = el.role.value;
  if (state.role === "admin" && !state.adminCodeVerified) {
    state.isAdmin = false;
    if (el.adminCode.value !== ADMIN_CODE) {
      alert("Admin code invalid.");
      return;
    }
    state.adminCodeVerified = true;
    el.adminCodeRow.classList.add("hidden");
    el.setterNameRow.classList.remove("hidden");
    if (el.setterNameLabel) el.setterNameLabel.textContent = "Admin Name";
    el.setterName.placeholder = "Enter your name";
    el.setterName.value = "";
    el.startSession.textContent = "Open Admin";
    el.setterName.focus();
    return;
  }
  state.isAdmin = state.role === "admin" && state.adminCodeVerified;
  const operatorName = el.setterName?.value.trim() || "";
  if (!operatorName) {
    if (state.isAdmin) {
      alert("Please enter your name before opening the admin panel.");
    } else {
      alert("Please enter your name before starting.");
    }
    el.setterName?.focus();
    return;
  }
  if (state.isAdmin) {
    try { sessionStorage.setItem(ADMIN_NAME_STORAGE_KEY, operatorName); } catch (err) { /* ignore */ }
  }
  state.leadType = el.leadType?.value || SCRIPT_LEAD_TYPES.franchise_show;
  state.db = new BookingStore();
  await refreshLiveState();
  state.bookingsToday = await state.db.fetchTodayBookings();
  if (state.isAdmin) {
    el.adminPanel.classList.remove("hidden");
    el.scriptPanel.classList.add("hidden");
    el.questionsPanel.classList.add("hidden");
    el.resultsPanel.classList.add("hidden");
    return;
  }
  refreshOpeningScriptDisplay();
  el.scriptPanel.classList.remove("hidden");
  // Push a "session" entry so confirmation's replaceState leaves a "setter" entry to go back to.
  try {
    if (!history.state || history.state.view !== "session") {
      history.pushState({ view: "session" }, "");
    }
  } catch (err) { /* ignore */ }
});

el.nextToQualifying.addEventListener("click", () => {
  if (state.answers[INDUSTRY_INTEREST_KEY] === undefined) {
    if (el.industryInterestError) el.industryInterestError.classList.remove("hidden");
    return;
  }
  el.questionsPanel.classList.remove("hidden");
  renderQuestion();
});

el.prevQuestion.addEventListener("click", () => {
  if (state.step > 0) {
    state.step -= 1;
    renderQuestion();
  }
});

el.nextQuestion.addEventListener("click", () => {
  const flow = getQuestionFlow();
  const current = flow[state.step];
  if (!current) return;

  if (current.type === "multi_unit") {
    if (state.answers[MULTI_UNIT_ANSWER_ID] === undefined) {
      alert("Please select Yes or No to continue.");
      return;
    }
  } else {
    const q = state.scriptConfig.questions[current.index];
    if (q.type === "buttons" && state.answers[q.id] === undefined) {
      alert("Please select an option to continue.");
      return;
    }
    if (q.type === "number_k") {
      const numberInput = document.getElementById("number-k-input");
      const raw = numberInput ? Number(numberInput.value) : NaN;
      if (!Number.isFinite(raw) || raw < 0) {
        alert("Please enter a valid number.");
        return;
      }
      state.answers[q.id] = raw * 1000;
    }
    if (q.type === "location") {
      const city = document.getElementById("city").value.trim();
      const stateInput = document.getElementById("lead-state").value.trim();
      const country = document.getElementById("country").value;
      if (!city || !stateInput) {
        alert("Please enter city and state/province.");
        return;
      }
      state.answers.city = city;
      state.answers.stateInput = stateInput;
      state.answers.country = country;
    }

    const disqualifyStatus = getDisqualifyStatusAfterQuestion(q.id);
    if (disqualifyStatus) {
      showUnqualifiedPanel(disqualifyStatus);
      return;
    }
  }

  syncMultiUnitAnswerState();

  if (state.step < flow.length - 1) {
    state.step += 1;
    renderQuestion();
  } else {
    runMatching();
  }
});

el.restartSession.addEventListener("click", () => {
  resetSession();
});

if (el.unqualifiedBack) {
  el.unqualifiedBack.addEventListener("click", () => {
    returnFromUnqualifiedToQuestions();
  });
}

if (el.unqualifiedBackExport) {
  el.unqualifiedBackExport.addEventListener("click", () => {
    returnFromUnqualifiedExportToForm();
  });
}

if (el.unqualifiedSubmit) {
  el.unqualifiedSubmit.addEventListener("click", () => {
    const notes = el.unqualifiedNotes?.value.trim() || "";
    if (!notes) {
      alert("Please enter call notes before submitting.");
      return;
    }
    finalizeUnqualifiedExport(notes);
  });
}

if (el.unqualifiedCopy) {
  el.unqualifiedCopy.addEventListener("click", async () => {
    const ok = await copyUnqualifiedExportBlock();
    showUnqualifiedCopyFeedback(ok);
  });
}

if (el.unqualifiedRestart) {
  el.unqualifiedRestart.addEventListener("click", () => {
    resetSession();
    try { history.replaceState({ view: "setter" }, ""); } catch (err) { /* ignore */ }
  });
}

if (el.startNewSession) {
  el.startNewSession.addEventListener("click", () => {
    resetSession();
    try { history.replaceState({ view: "setter" }, ""); } catch (err) { /* ignore */ }
  });
}

if (el.confirmationGoBack) {
  el.confirmationGoBack.addEventListener("click", async () => {
    const btn = el.confirmationGoBack;
    const revertedBrokerName = state.lastBooking?.broker_name || "";
    btn.disabled = true;
    const originalLabel = btn.textContent;
    btn.textContent = "Reverting...";
    try {
      if (state.lastBooking && state.db) {
        const ok = await state.db.unbookBooking(state.lastBooking, "go_back");
        if (!ok) {
          alert("Could not revert booking in Supabase. Please refresh and try again.");
          return;
        }
        state.bookingsToday = await state.db.fetchTodayBookings();
      }
      state.lastBooking = null;
      document.querySelectorAll(".book-btn").forEach((bookButton) => {
        if (bookButton.dataset.name !== revertedBrokerName) return;
        bookButton.disabled = false;
        bookButton.textContent = bookButton.dataset.bookedBackup === "true"
          ? "Use Backup Broker"
          : "Select for Booking";
      });
      await runMatching();
      el.confirmationPanel.classList.add("hidden");
      el.confirmationBrokerInfo.innerHTML = "";
      el.confirmationCandidateInfo.innerHTML = "";
      el.resultsPanel.classList.remove("hidden");
      try { history.replaceState({ view: "session" }, ""); } catch (err) { /* ignore */ }
      window.scrollTo({ top: 0, behavior: "auto" });
    } catch (err) {
      alert("Something went wrong reverting the booking. Please try again.");
    } finally {
      btn.disabled = false;
      btn.textContent = originalLabel;
    }
  });
}

// Browser back from confirmation: return to setter name screen (never the results page).
window.addEventListener("popstate", (event) => {
  const view = event.state && event.state.view;
  if (view === "setter" || !view) {
    resetSession();
  }
});
