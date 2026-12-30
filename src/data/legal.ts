/**
 * Facts the legal pages need from the owner.
 * An empty string means "not confirmed yet": the page then shows a highlighted
 * "To be confirmed" note and stays out of search results. Fill in a value and the note goes away.
 * Do not merge or deploy the legal pages while anything here is empty.
 */
export const legal = {
  /** Registered legal name of the business, e.g. the proprietor, LLP or company name. */
  entity: '',
  /** Full registered or principal business address. */
  address: '',
  /** Name of the person who handles complaints and data requests. */
  grievanceOfficer: '',
  /** City whose courts handle disputes. */
  courts: '',
  /** Date the policies take effect, e.g. "1 January 2027". */
  effectiveDate: '',
  /** Full sentences: when a live, classroom or recorded course or a test series can be cancelled, and how much is refunded. */
  courseRefund: '',
  /** Full sentences: when a handbook order can be cancelled or returned. */
  handbookRefund: '',
  /** Full sentences: how handbooks are delivered, and how long delivery takes. */
  handbookDelivery: '',
  /** Full sentence: how soon an approved refund is sent. */
  refundTimeline: '',
};

export const legalPending = Object.values(legal).some((v) => !v);

export const legalPages = [
  { label: 'Terms and Conditions', href: '/terms-and-conditions/' },
  { label: 'Privacy Policy', href: '/privacy-policy/' },
  { label: 'Refund Policy', href: '/refund-policy/' },
];
