import type { LoanTypeId } from "@/lib/finance";

export interface LoanProductCopy {
  id: LoanTypeId;
  name: string;
  tagline: string;
  description: string;
  highlights: string[];
  eligibility: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  loanCategory: string;
  quote: string;
  image: string;
  alt: string;
}

export interface PartnerBankItem {
  id: string;
  name: string;
  image: string;
  alt: string;
}

export interface Dictionary {
  brand: {
    name: string;
    shortTagline: string;
    logoAlt: string;
    creditWarning: string;
  };
  nav: {
    home: string;
    solutions: string;
    simulator: string;
    apply: string;
    about: string;
    contact: string;
    languageLabel: string;
    ctaApply: string;
    skipToContent: string;
    menuOpen: string;
    menuClose: string;
  };
  seo: {
    home: { title: string; description: string };
    solutions: { title: string; description: string };
    simulator: { title: string; description: string };
    apply: { title: string; description: string };
    about: { title: string; description: string };
    contact: { title: string; description: string };
  };
  home: {
    eyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    heroImageAlt: string;
    trustBadges: string[];
    metrics: Array<{ value: string; label: string }>;
    platformEyebrow: string;
    platformTitle: string;
    platformDescription: string;
    platformBullets: string[];
    platformImageAlt: string;
    solutionsEyebrow: string;
    solutionsTitle: string;
    solutionsSubtitle: string;
    solutionsViewAll: string;
    ceoEyebrow: string;
    ceoTitle: string;
    ceoMessage: string;
    ceoCta: string;
    testimonialsEyebrow: string;
    testimonialsTitle: string;
    testimonialsSubtitle: string;
    partnersEyebrow: string;
    partnersTitle: string;
    partnersSubtitle: string;
    pillarsEyebrow: string;
    pillarsTitle: string;
    pillars: Array<{ title: string; description: string }>;
    finalCtaTitle: string;
    finalCtaSubtitle: string;
    finalCtaButton: string;
  };
  products: Record<LoanTypeId, LoanProductCopy>;
  solutionsPage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    amountLabel: string;
    durationLabel: string;
    aprLabel: string;
    eligibilityLabel: string;
    simulateBtn: string;
    applyBtn: string;
    monthsUnit: string;
    comparisonTitle: string;
    comparisonSubtitle: string;
  };
  simulator: {
    eyebrow: string;
    title: string;
    subtitle: string;
    loanTypeLabel: string;
    amountLabel: string;
    durationLabel: string;
    rateLabel: string;
    monthsUnit: string;
    yearsUnit: string;
    monthlyPaymentLabel: string;
    totalInterestLabel: string;
    totalAmountLabel: string;
    indicativeNote: string;
    applyWithParams: string;
    scheduleTitle: string;
    scheduleToggleShow: string;
    scheduleToggleHide: string;
    colMonth: string;
    colPayment: string;
    colPrincipal: string;
    colInterest: string;
    colBalance: string;
  };
  applyPage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    steps: [string, string];
    fields: {
      loanType: string;
      amount: string;
      months: string;
      purpose: string;
      purposePlaceholder: string;
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      country: string;
      employmentStatus: string;
      monthlyIncome: string;
      monthlyExpenses: string;
      shortMessage: string;
      shortMessagePlaceholder: string;
      consentPrivacy: string;
      consentCreditNotice: string;
    };
    employmentOptions: {
      employed: string;
      self_employed: string;
      executive: string;
      retired: string;
      other: string;
    };
    buttons: {
      previous: string;
      next: string;
      submit: string;
      submitting: string;
      newRequest: string;
    };
    summaryTitle: string;
    estimatedMonthly: string;
    debtRatioLabel: string;
    successTitle: string;
    successSubtitle: string;
    referenceLabel: string;
    errorGeneric: string;
    errorRateLimit: string;
    errorValidation: string;
    errorDelivery: string;
    fieldErrors: {
      amount: string;
      months: string;
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      monthlyIncome: string;
      consentPrivacy: string;
      consentCreditNotice: string;
    };
  };
  aboutPage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    storyTitle: string;
    storyParagraphs: string[];
    valuesTitle: string;
    values: Array<{ title: string; description: string }>;
    languagesTitle: string;
    languagesSubtitle: string;
  };
  contactPage: {
    eyebrow: string;
    title: string;
    subtitle: string;
    formTitle: string;
    fullName: string;
    email: string;
    subject: string;
    message: string;
    consentPrivacy: string;
    submit: string;
    submitting: string;
    successMessage: string;
    errorMessage: string;
  };
  testimonials: TestimonialItem[];
  partners: PartnerBankItem[];
  footer: {
    description: string;
    navigationTitle: string;
    solutionsTitle: string;
    rights: string;
  };
}
