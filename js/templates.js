// ============================================================
// TEMPLATE CONFIGS — edit brand assets here.
// Brand entry schema is documented in README.md's "Templates" section;
// every key on any entry must appear there (enforced by the harness's
// Documentation anchor drift guard, Section 16). Do not duplicate the
// key list here — it drifts.
// ============================================================
export const DEFAULT_UNSUBSCRIBE = `<a href="{{{unsubscribe}}}" style="color:#6b6b6b;text-decoration:underline;">Unsubscribe</a>`;

// Microcopy style — the optional supporting sentence under the CTA button.
// Deliberately a third step on the size scale: body 16px, microcopy 13px,
// unsubscribe 12px, disclosure 11px. #6b6b6b is the app's single muted token
// and gives 5.3:1 against the white content card (passes WCAG AA).
export const DEFAULT_CTA_MICROCOPY_FONT_SIZE = '13px';
export const DEFAULT_CTA_MICROCOPY_COLOR = '#6b6b6b';

// The `turndown` object every 'turndown' entry shares, so the panel and default copy read
// the same for every firm. `firm` is trusted HTML (write & as &amp;); `phone` is the display
// string for the closing's "call us" paragraph, which is left out when it is empty; `caseType`
// is the tenant's case-type merge token (the one its promotional disclosure uses) for the opening
// copy. The panel's Case type row is {{Case.CaseType}} for every tenant.
// Optional panel keys: barColor, background, labelColor, valueColor, ruleColor, labelFont,
// valueFont. They fall back to letterhead.colors accent / canvas / muted / text-or-ink / ink,
// DEFAULT_FONT and LETTERHEAD_SERIF (declared in js/compile.js and js/layouts/letterhead.js, not in this module, so they are not named here).
export function turndownConfig({ firm, phone = '', caseType = '{{CaseType.FriendlyName}}' }) {
  const callUs = phone ? `<p>If you have questions about this message, call us at ${phone}.</p>` : '';
  const thanks = `<p>Thank you again for considering ${firm}.</p><p><em>This message is general information and is not legal advice about your situation.</em></p>`;
  return {
    panel: { labelWidth: 104 },
    rows: [
      { label: "Case type", value: "{{Case.CaseType}}" },
      { label: "Injured party", value: "{{InjuredParty.First}}" },
      { label: "Relationship", value: "{{Matter.IPRelationship}}", onBehalfOnly: true }
    ],
    status: { label: "Status", text: "We are unable to assist with this case" },
    preheader: "This applies only to this case. Any other case or consultation with us is not affected.",
    defaults: {
      self: {
        openingHtml: `<p>Dear {{Client.FirstName}},</p><p>Thank you for contacting ${firm} about your ${caseType} case. After reviewing the information you provided, we are not able to take on this case.</p>`,
        scopeHtml: `<p><strong>This decision applies only to the case above.</strong> If you have another case with ${firm}, or have requested a consultation about a different matter, those are not affected.</p>`,
        closingHtml: `<p>This does not mean you don't have a valid claim. Every firm uses its own criteria to decide which cases it can take, and we encourage you to speak with another attorney for a second opinion.</p><p>Please be aware that legal claims are subject to strict time limits, and depending on your situation, those deadlines may be short. If you want to pursue this matter, we encourage you to contact another attorney as soon as possible so you do not lose any rights you may have.</p>${callUs}${thanks}`
      },
      onBehalf: {
        openingHtml: `<p>Dear {{Client.FirstName}},</p><p>Thank you for contacting ${firm} about the ${caseType} case for {{InjuredParty.First}}. After reviewing the information provided, we are not able to take on this case.</p>`,
        scopeHtml: `<p><strong>This decision applies only to the case above.</strong> If you or {{InjuredParty.First}} have another case with ${firm}, or have requested a consultation about a different matter, those are not affected.</p>`,
        closingHtml: `<p>This does not mean {{InjuredParty.First}} doesn't have a valid claim. Every firm uses its own criteria to decide which cases it can take, and we encourage you to speak with another attorney for a second opinion.</p><p>Please be aware that legal claims are subject to strict time limits, and depending on the situation, those deadlines may be short. If you want to pursue this matter, we encourage you to contact another attorney as soon as possible so that no rights are lost.</p>${callUs}${thanks}`
      }
    }
  };
}

// Spanish counterpart of turndownConfig: same shape and arguments. Labels are 2-3 words longer
// than the English ones, so the label column is wider ("Parte lesionada" fits on one line).
export function turndownConfigEs({ firm, phone = '', caseType = '{{CaseType.FriendlyName}}' }) {
  const callUs = phone ? `<p>Si tiene preguntas sobre este mensaje, llámenos al ${phone}.</p>` : '';
  const thanks = `<p>Gracias nuevamente por considerar a ${firm}.</p><p><em>Este mensaje contiene información general y no constituye asesoramiento legal sobre su situación.</em></p>`;
  return {
    panel: { labelWidth: 124 },
    rows: [
      { label: "Tipo de caso", value: "{{Case.CaseType}}" },
      { label: "Parte lesionada", value: "{{InjuredParty.First}}" },
      { label: "Relación", value: "{{Matter.IPRelationship}}", onBehalfOnly: true }
    ],
    status: { label: "Estado", text: "No podemos ayudar con este caso" },
    preheader: "Esto se aplica únicamente a este caso. No afecta ningún otro caso ni consulta con nosotros.",
    defaults: {
      self: {
        openingHtml: `<p>Estimado/a {{Client.FirstName}},</p><p>Gracias por comunicarse con ${firm} en relación con su caso de ${caseType}. Después de revisar la información que nos proporcionó, no podemos aceptar este caso.</p>`,
        scopeHtml: `<p><strong>Esta decisión se aplica únicamente al caso indicado anteriormente.</strong> Si tiene otro caso con ${firm} o ha solicitado una consulta sobre otro asunto, estos no se verán afectados.</p>`,
        closingHtml: `<p>Esto no significa que usted no tenga una reclamación válida. Cada firma utiliza sus propios criterios para decidir qué casos puede aceptar, y le recomendamos que consulte con otro abogado para obtener una segunda opinión.</p><p>Tenga en cuenta que las reclamaciones legales están sujetas a plazos estrictos y que, dependiendo de su situación, dichos plazos pueden ser breves. Si desea continuar con este asunto, le recomendamos que se comunique con otro abogado lo antes posible para no perder ninguno de los derechos que pudiera tener.</p>${callUs}${thanks}`
      },
      onBehalf: {
        openingHtml: `<p>Estimado/a {{Client.FirstName}},</p><p>Gracias por comunicarse con ${firm} en relación con el caso de ${caseType} de {{InjuredParty.First}}. Después de revisar la información proporcionada, no podemos aceptar este caso.</p>`,
        scopeHtml: `<p><strong>Esta decisión se aplica únicamente al caso indicado anteriormente.</strong> Si usted o {{InjuredParty.First}} tienen otro caso con ${firm} o han solicitado una consulta sobre otro asunto, estos no se verán afectados.</p>`,
        closingHtml: `<p>Esto no significa que {{InjuredParty.First}} no tenga una reclamación válida. Cada firma utiliza sus propios criterios para decidir qué casos puede aceptar, y le recomendamos que consulte con otro abogado para obtener una segunda opinión.</p><p>Tenga en cuenta que las reclamaciones legales están sujetas a plazos estrictos y que, dependiendo de la situación, dichos plazos pueden ser breves. Si desea continuar con este asunto, le recomendamos que se comunique con otro abogado lo antes posible para no perder ningún derecho.</p>${callUs}${thanks}`
      }
    }
  };
}

// One entry per tenant (firm). Keys are the ids used by each template's tenant key.
// color is the monogram background, textColor the monogram letter colour (white when omitted),
// spanishLine the tenant's Spanish phone line, or null when Spanish templates use the main line
// (see README "Spanish phone lines"). ND is a WK subsidiary, so the ND WK referral is filed under WK.
export const tenants = {
  KLG: { name: "Keches Law Group",        abbr: "KLG", color: "#245280", spanishLine: "(508) 715-8819" },
  KP:  { name: "Keller Postman",          abbr: "KP",  color: "#0A1D40", spanishLine: null },
  LR:  { name: "Lerner & Rowe",           abbr: "LR",  color: "#FFF200", textColor: "#000000", spanishLine: "(520) 357-9776" },
  ND:  { name: "National Disability",     abbr: "ND",  color: "#1B2A47", spanishLine: null },
  NJC: { name: "National Justice Center", abbr: "NJC", color: "#61203e", spanishLine: null },
  PDV: { name: "Parrish DeVaughn",        abbr: "PDV", color: "#ED1C24", spanishLine: "(405) 877-5533" },
  PL:  { name: "Postman Law",             abbr: "PL",  color: "#000000", spanishLine: null },
  SJ:  { name: "Sweet James",             abbr: "SJ",  color: "#0A1254", textColor: "#F9E800", spanishLine: null },
  SM:  { name: "Sweeney Merrigan",        abbr: "SM",  color: "#1A1818", spanishLine: null },
  WK:  { name: "Wettermark Keith",        abbr: "WK",  color: "#040707", textColor: "#DDC35E", spanishLine: null }
};

export const templates = {
  postmanLaw: {
    name: "Postman Law (PL) - ENG - Promotional",
    tenant: "PL", lang: "ENG", type: "Promotional",
    bannerImageUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/92844aec-254b-4cfb-94fb-f35d4a47c76c/1875x469.png",
    bannerAlt: "Postman Law",
    bannerWidth: "600px",
    bannerHref: "https://www.postmanlaw.com",
    ctaBackgroundColor: "#000000",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    unsubscribeHtml: DEFAULT_UNSUBSCRIBE,
    disclosureHtml: `
      <p style="font-size:12px;margin:0 0 8px 0;">***</p>
      <p style="font-size:16px;margin:0 0 6px 0;"><strong>The Postman Promise</strong></p>
      <p style="font-size:13px;margin:0 0 14px 0;">Ease, Speed, Results</p>
      <p style="font-size:12px;margin:0 0 16px 0;">Postman Law is a results-driven personal injury law firm that brings a passionate, experienced, and caring approach to helping injured clients. Our promise is simple: to fight tirelessly to get our clients the justice and compensation they deserve—fast and with as little stress as possible.</p>
      <p style="margin:0 0 10px 0;">You have received this email because you contacted Postman Law to represent you in a potential {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
      <p style="margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">This message was sent by: Postman Law</p>
      <p style="margin:0;">150 N. Riverside Plaza, Suite 4100, Chicago, IL 60606</p>
    `
  },
  postmanLawTransactional: {
    name: "Postman Law (PL) - ENG - Transactional",
    tenant: "PL", lang: "ENG", type: "Transactional",
    // Transactional clone of postmanLaw for signed clients: same banner and CTA colours, no
    // unsubscribeHtml, and the disclosure drops "The Postman Promise" block.
    bannerImageUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/92844aec-254b-4cfb-94fb-f35d4a47c76c/1875x469.png",
    bannerAlt: "Postman Law",
    bannerWidth: "600px",
    bannerHref: "https://www.postmanlaw.com",
    ctaBackgroundColor: "#000000",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">You have received this email because you hired Postman Law to represent you in a {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
      <p style="margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">This message was sent by: Postman Law</p>
      <p style="margin:0;">150 N. Riverside Plaza, Suite 4100, Chicago, IL 60606</p>
    `
  },
  nationalDisabilityCenter: {
    name: "National Disability (ND) - ENG - Promotional",
    tenant: "ND", lang: "ENG", type: "Promotional",
    bannerImageUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/9e0b2f4d-4afb-4e1b-9963-fcdb65c3dccb/587x185.png",
    bannerAlt: "National Disability",
    bannerWidth: "600px",
    ctaBackgroundColor: "#333333",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    unsubscribeHtml: DEFAULT_UNSUBSCRIBE,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">You are receiving this email because you contacted National Disability about a potential {{Case.CaseType}} claim. Use the unsubscribe link above to opt out at any time.</p>
      <p style="margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">This message was sent by: National Disability</p>
      <p style="margin:0;">100 Grandview Pl, Suite 530, Birmingham, AL 35243</p>
    `
  },
  nationalDisabilityCenterV2: {
    name: "National Disability (ND) - ENG - Promotional v2",
    tenant: "ND", lang: "ENG", type: "Promotional",
    layout: 'letterheadSM',
    // letterheadSM format like lernerRoweV2: white header with the 2px ink + 1px accent double
    // rule (no headerBand, the DBC lockup is dark on white), no badge row (the site's award
    // images are placeholders, so there are no real badge files). Proof line from the
    // nationdisability.com home page stat blocks; reviews link is its Reviews & Results page.
    ctaBackgroundColor: "#1B2A47",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    // No unsubscribeHtml / disclosureHtml (letterheadSM contract: legal copy lives in footer.legalHtml).
    letterhead: {
      // nationalDisabilityCenterTurnDown / ndcWkReferral palette.
      colors: { ink: "#1B2A47", accent: "#E3B437", muted: "#4A5872", canvas: "#EEF1F5" },
      // The DBC lockup (1907x612), rendered at 240x77 (its own aspect ratio).
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/bdc8acc3-4739-4c4d-bda8-8ab6c7f2e9d1/1907x612.png",
      logoAlt: "Disability Benefit Center",
      logoWidth: 240,
      logoHeight: 77,
      logoPlaceholder: "DBC logo",
      logoHref: "https://nationdisability.com",
      contactLabel: "Call Now",
      phone: "(833) 922-2799",   // the 24/7 line on nationdisability.com
      signoff: "Sincerely,",
      // Fixed config, not a form field (same shape as wettermarkKeithV2's Steven block).
      signature: "Steven",
      signatureLines: [
        "Client Care Manager",
        "National Disability",
        "(833) 922-2799"
      ],
      footer: {
        ruleColor: "#DCE1E8",
        badges: [],
        // nationdisability.com home page: "$1.5B+ Recovered for Clients", "100K+ Cases Won",
        // "50+ Years Combined Experience".
        proofLine: "Over $1.5 billion recovered for clients. More than 100,000 cases won. 50+ years of combined experience.",
        linkLabel: "Read client reviews",
        linkUrl: "https://nationdisability.com/contact/results/",
        // Trusted config HTML. Line 2 is the site footer's wording (confirm with legal).
        // The unsubscribe link is last and uses colors.ink.
        legalHtml: `
          <p style="margin:0 0 6px 0;">You are receiving this email because you contacted National Disability about a potential {{Case.CaseType}} claim. If you no longer wish to receive these messages, use the unsubscribe link below.</p>
          <p style="margin:0 0 6px 0;">Attorney Advertising. Case results vary. Prior results do not guarantee a similar outcome.</p>
          <p style="margin:0 0 6px 0;">This message was sent to: {{Client.Email}}<br>This message was sent by: National Disability, 100 Grandview Pl, Suite 530, Birmingham, AL 35243</p>
          <p style="margin:0;"><a href="{{{unsubscribe}}}" style="color:#1B2A47;text-decoration:underline;">Unsubscribe</a></p>
        `
      }
    }
  },
  nationalDisabilityCenterTransactional: {
    name: "National Disability (ND) - ENG - Transactional",
    tenant: "ND", lang: "ENG", type: "Transactional",
    // Transactional clone of nationalDisabilityCenter: no unsubscribeHtml; the opt-out
    // sentence points to the firm instead of an unsubscribe link.
    bannerImageUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/9e0b2f4d-4afb-4e1b-9963-fcdb65c3dccb/587x185.png",
    bannerAlt: "National Disability",
    bannerWidth: "600px",
    ctaBackgroundColor: "#333333",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">You have received this email because you hired National Disability to represent you in a {{Case.CaseType}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
      <p style="margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">This message was sent by: National Disability</p>
      <p style="margin:0;">100 Grandview Pl, Suite 530, Birmingham, AL 35243</p>
    `
  },
  ndcWkReferral: {
    name: "ND WK - ENG - Referral",
    tenant: "WK", lang: "ENG", type: "Referral", // filed under WK because ND is a WK subsidiary
    layout: 'referral',
    // No CTA button in this layout. ctaBackgroundColor is unused here and
    // kept so every brand entry carries the same keys.
    ctaBackgroundColor: "#1B2A47",
    ctaTextColor: "#ffffff",
    // No unsubscribeHtml: referrals go to signed clients and carry no unsubscribe link.
    // Referral footer, laid out per the mockup. Deliberately no {{CaseType.*}}
    // merge field and no "you contacted us about a potential claim" line —
    // the recipient has already signed (harness Section 18 guards this).
    disclosureHtml: `
      <p style="font-size:14px;color:#1B2A47;margin:0 0 2px 0;"><strong>National Disability</strong></p>
      <p style="margin:0 0 12px 0;">100 Grandview Pl, Suite 530, Birmingham, AL 35243</p>
      <p style="margin:0 0 12px 0;">Our partner firm: Wettermark Keith Law Firm, LLC</p>
      <p style="font-size:12px;margin:0;">This message was sent to: {{Client.Email}}</p>
    `,
    referral: {
      colors: {
        ink: "#1B2A47",        // stripe, headings, body text, footer rule
        accent: "#E3B437",     // gold rule beside the stripe + header divider
        alert: "#B3261E",      // callout eyebrow + callout left bar
        calloutBackground: "#FBEFEC",
        muted: "#4A5872"
      },
      // REPLACE_ URLs render as dashed placeholders in the preview and
      // raise a warning banner until real hosted images are dropped in.
      // The dashed slots are labelled by logoPlaceholder / partnerLogoPlaceholder.
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/bdc8acc3-4739-4c4d-bda8-8ab6c7f2e9d1/1907x612.png",
      logoAlt: "Disability Benefit Center",
      logoPlaceholder: "DBC logo",
      partnerLabel: "In partnership with",
      // Color (dark-lettering) WK logo — the reversed white-lettering file
      // (d619d3c1…) disappears on this white header.
      partnerLogoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/3550bb97-b472-4771-be35-717d0632f07c/2285x561.png",
      partnerLogoAlt: "Wettermark Keith Personal Injury Lawyers",
      partnerLogoPlaceholder: "WK logo",
      calloutEyebrow: "Important",
      stepsHeading: "What happens next",
      stepIcons: [
        { url: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/9a05ba05-5541-4b11-853f-176bee239df8/560x558.png", placeholder: "PHONE" },
        { url: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/b85ea99a-0579-4eb3-93b9-85c961efc179/559x557.png", placeholder: "ID ✓" },
        { url: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/3b23fba4-b10d-4363-b37d-0c10cce89c4c/559x557.png", placeholder: "CHAT" },
        { url: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/178b06e6-e22c-4cc3-80d4-6643b88cbc68/558x559.png", placeholder: "CAL" }
      ],
      signoff: "Sincerely,",
      signature: "The National Disability Team",
      // Seeded into the empty callout/step fields when this template is picked.
      defaults: {
        calloutHeadline: "Expect a call from a (205) area code.",
        calloutBody: "Wettermark Keith will call you within 24 business hours. Please answer the call, or return it as soon as possible.",
        calloutNote: "",
        steps: [
          "Wettermark Keith calls you within 24 business hours",
          "They verify your information",
          "They discuss your case and explain next steps",
          "You schedule your appointment"
        ]
      }
    }
  },
  nationalDisabilityCenterTurnDown: {
    name: "National Disability (ND) - ENG - Turn Down",
    tenant: "ND", lang: "ENG", type: "Turn Down",
    layout: 'turndown',
    // Same format as lernerRoweTurnDown. The copy names National Disability (the name on
    // nationdisability.com), keeps the ndcWkReferral DBC lockup and uses the NDC promotional
    // disclosure's {{Case.CaseType}} token. Phone is the 24/7 line on nationdisability.com.
    ctaBackgroundColor: "#1B2A47",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">You are receiving this email because you contacted National Disability about a potential {{Case.CaseType}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
      <p style="margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">This message was sent by: National Disability</p>
      <p style="margin:0;">100 Grandview Pl, Suite 530, Birmingham, AL 35243</p>
    `,
    letterhead: {
      // ndcWkReferral palette; canvas is the navy at ~7% over white.
      colors: {
        ink: "#1B2A47",
        accent: "#E3B437",
        muted: "#4A5872",
        canvas: "#EEF1F5"
      },
      // ndcWkReferral's 1907x612 DBC lockup, rendered at 240x77 (its own aspect ratio).
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/bdc8acc3-4739-4c4d-bda8-8ab6c7f2e9d1/1907x612.png",
      logoAlt: "Disability Benefit Center",
      logoWidth: 240,
      logoHeight: 77,
      logoPlaceholder: "DBC logo",
      contactLabel: "Call Now",
      phone: "(833) 922-2799",   // the 24/7 line on nationdisability.com
      signoff: "Take care,",
      signature: "The National Disability Team",
      signatureLines: [
        "National Disability",
        "(833) 922-2799"
      ]
    },
    turndown: turndownConfig({ firm: "National Disability", phone: "(833) 922-2799", caseType: "{{Case.CaseType}}" })
  },
  nationalDisabilityCenterTurnDownEs: {
    name: "National Disability (ND) - ESP - Turn Down",
    tenant: "ND", lang: "ESP", type: "Turn Down",
    layout: 'turndown',
    // Spanish clone of nationalDisabilityCenterTurnDown. ND has no Spanish line, so the phone
    // is the main line (README "Spanish phone lines"). ND has no ESP promotional entry, so the disclosure is the English
    // turn-down's, worded like the other ESP disclosures (lernerRoweEs, parrishDevaughnEs).
    ctaBackgroundColor: "#1B2A47",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">Usted ha recibido este correo electr&oacute;nico porque se comunic&oacute; con National Disability sobre un posible caso de {{Case.CaseType}}. Si ya no desea recibir estos mensajes, comun&iacute;quese con nosotros de inmediato.</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado a: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado por: National Disability</p>
      <p style="margin:0;">100 Grandview Pl, Suite 530, Birmingham, AL 35243</p>
    `,
    letterhead: {
      colors: {
        ink: "#1B2A47",
        accent: "#E3B437",
        muted: "#4A5872",
        canvas: "#EEF1F5"
      },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/bdc8acc3-4739-4c4d-bda8-8ab6c7f2e9d1/1907x612.png",
      logoAlt: "Disability Benefit Center",
      logoWidth: 240,
      logoHeight: 77,
      logoPlaceholder: "DBC logo",
      contactLabel: "Llame ahora",
      phone: "(833) 922-2799",   // main line; ND has no Spanish line (README "Spanish phone lines")
      signoff: "Atentamente,",
      signature: "El equipo de National Disability",
      signatureLines: [
        "National Disability",
        "(833) 922-2799"
      ]
    },
    turndown: turndownConfigEs({ firm: "National Disability", phone: "(833) 922-2799", caseType: "{{Case.CaseType}}" })
  },
  kellerPostman: {
    name: "Keller Postman (KP) - ENG - Transactional",
    tenant: "KP", lang: "ENG", type: "Transactional",
    bannerImageUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/04d89848-a010-4269-aa0b-446fc30c3748/1875x469.png",
    bannerAlt: "Keller Postman",
    bannerWidth: "600px",
    bannerHref: "https://www.kellerpostman.com",
    ctaBackgroundColor: "#00b18b",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    // Transactional (case mail to signed clients): no unsubscribeHtml and no firm
    // marketing blurb; the disclosure is the legal lines only. Same contract as every
    // other Transactional entry (README "Transactional entries").
    disclosureHtml: `
      <p style="font-size:10px;color:#acacac;margin:0 0 10px 0;">You have received this email because you hired Keller Postman to represent you in a potential {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
      <p style="font-size:10px;color:#acacac;margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="font-size:10px;color:#acacac;margin:0 0 4px 0;">This message was sent by: Keller Postman LLC</p>
      <p style="font-size:10px;color:#acacac;margin:0;">150 North Riverside Plaza, Suite 4100, Chicago, IL 60606</p>
    `
  },
  kellerPostmanLead: {
    name: "Keller Postman (KP) - ENG - Promotional",
    tenant: "KP", lang: "ENG", type: "Promotional",
    bannerHtml: `<div style="text-align:center;font-family:'Times New Roman',Times,serif;font-size:48px;line-height:1.2;color:#ffffff;padding:32px 0;"><span style="color:#ffffff;">Keller </span><span style="color:#20ce9c;">|</span><span style="color:#ffffff;"> Postman</span></div>`,
    bannerBackgroundColor: "#00183e",
    bannerHref: "https://www.kellerpostman.com",
    ctaBackgroundColor: "#00183e",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    unsubscribeHtml: DEFAULT_UNSUBSCRIBE,
    disclosureHtml: `
      <p style="font-size:10px;text-align:center;margin:0 0 6px 0;">* * *</p>
      <p style="font-size:10px;color:#00b18b;margin:0 0 6px 0;">Keller Postman is an award-winning plaintiffs' law firm.</p>
      <p style="font-size:10px;color:#445369;margin:0 0 6px 0;">We represent consumers, workers, and veterans harmed by the government and by large corporations. Our expert team of lawyers will fight for our clients to get the maximum recovery owed to them in every case.</p>
      <p style="font-size:10px;text-align:center;margin:0 0 14px 0;"><a href="https://www.kellerpostman.com" style="color:#00b18b;text-decoration:none;">kellerpostman.com</a></p>
      <p style="font-size:10px;color:#acacac;margin:0 0 10px 0;">You are receiving this email because you contacted Keller Postman about a potential {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please use the unsubscribe link above.</p>
      <p style="font-size:10px;color:#acacac;margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="font-size:10px;color:#acacac;margin:0 0 4px 0;">This message was sent by: Keller Postman LLC</p>
      <p style="font-size:10px;color:#acacac;margin:0;">150 North Riverside Plaza, Suite 4100, Chicago, IL 60606</p>
    `
  },
  kpSweetJamesReferral: {
    name: "Keller Postman (KP) - ENG - Referral",
    tenant: "KP", lang: "ENG", type: "Referral",
    layout: 'referral',
    // Body-only referral: no callout and no steps config, so those sections
    // and their form segments are unavailable for this template. No CTA
    // button in this layout; ctaBackgroundColor is unused and kept so every
    // brand entry carries the same keys.
    ctaBackgroundColor: "#0A1D40",
    ctaTextColor: "#ffffff",
    // No unsubscribeHtml: referrals go to signed clients and carry no unsubscribe link.
    // Retained-client referral footer: deliberately no {{CaseType.*}} merge
    // field (harness guards this).
    disclosureHtml: `
      <p style="font-size:14px;color:#0A1D40;margin:0 0 2px 0;"><strong>Keller Postman LLC</strong></p>
      <p style="margin:0 0 12px 0;">150 North Riverside Plaza, Suite 4100, Chicago, IL 60606</p>
      <p style="margin:0 0 12px 0;">Our partner firm: Sweet James Accident Attorneys</p>
      <p style="font-size:12px;margin:0;">This message was sent to: {{Client.Email}}</p>
    `,
    referral: {
      colors: {
        // From kellerpostman.com's theme stylesheet (assets/css/style.css).
        ink: "#0A1D40",     // KP site navy (heroes, section headings) — stripe, headings, body text, footer rule
        accent: "#20CE9C",  // KP site green (--bs-secondary, heading underlines) — rule beside the stripe + header divider
        muted: "#49545F"    // KP site slate — partner label, footer text
      },
      // Heights follow each file's own aspect ratio at the slot width
      // (KP 307x56 -> 260x47, Sweet James 2126x655 -> 198x61) so Outlook
      // desktop, which honours the height attribute, doesn't stretch them.
      // The Sweet James file is hotlinked from sweetjames.com, not the
      // SendGrid CDN.
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/81677f52-aaa5-4147-b219-7b3cdee9a029/307x56.png",
      logoHeight: 47,
      logoAlt: "Keller Postman",
      logoPlaceholder: "KP logo",
      partnerLabel: "In partnership with",
      partnerLogoUrl: "https://sweetjames.com/sjcoms/sj-logo-aa-blue.png",
      partnerLogoHeight: 61,
      partnerLogoAlt: "Sweet James Accident Attorneys",
      partnerLogoPlaceholder: "Sweet James logo",
      signoff: "Sincerely,",
      signature: "John Taylor",
      // Optional lines under the signature.
      signatureLines: [
        "Chief Operating Officer, Client Services",
        "Keller Postman LLC",
        "(833) 633-0118"
      ]
    }
  },
  kellerPostmanTurnDown: {
    name: "Keller Postman (KP) - ENG - Turn Down",
    tenant: "KP", lang: "ENG", type: "Turn Down",
    layout: 'turndown',
    // Same format as lernerRoweTurnDown with the kpSweetJamesReferral palette and logo.
    // The disclosure is kellerPostmanLead's lead-stage legal lines without the firm blurb.
    ctaBackgroundColor: "#0A1D40",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">You are receiving this email because you contacted Keller Postman about a potential {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
      <p style="margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">This message was sent by: Keller Postman LLC</p>
      <p style="margin:0;">150 North Riverside Plaza, Suite 4100, Chicago, IL 60606</p>
    `,
    letterhead: {
      // KP site navy / green / slate; canvas is the partner-header note tint.
      colors: {
        ink: "#0A1D40",
        accent: "#20CE9C",
        muted: "#49545F",
        canvas: "#EEF2F7"
      },
      // kpSweetJamesReferral's 307x56 logo, rendered at 240x44 (its own aspect ratio).
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/81677f52-aaa5-4147-b219-7b3cdee9a029/307x56.png",
      logoAlt: "Keller Postman",
      logoWidth: 240,
      logoHeight: 44,
      logoPlaceholder: "KP logo",
      logoHref: "https://www.kellerpostman.com",
      contactLabel: "Call Now",
      phone: "(833) 633-0118",   // the number on kellerpostman.com
      signoff: "Take care,",
      signature: "The Keller Postman Team",
      signatureLines: [
        "Keller Postman LLC",
        "(833) 633-0118"
      ]
    },
    turndown: turndownConfig({ firm: "Keller Postman", phone: "(833) 633-0118" })
  },
  kellerPostmanTurnDownEs: {
    name: "Keller Postman (KP) - ESP - Turn Down",
    tenant: "KP", lang: "ESP", type: "Turn Down",
    layout: 'turndown',
    // Spanish clone of kellerPostmanTurnDown. KP has no ESP promotional entry, so the disclosure
    // is the English turn-down's, worded like nationalDisabilityCenterTurnDownEs (same "contacted
    // X about" sentence). No Spanish line: the phone is the main line.
    ctaBackgroundColor: "#0A1D40",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">Usted ha recibido este correo electr&oacute;nico porque se comunic&oacute; con Keller Postman sobre un posible caso de {{CaseType.FriendlyName}}. Si ya no desea recibir estos mensajes, comun&iacute;quese con nosotros de inmediato.</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado a: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado por: Keller Postman LLC</p>
      <p style="margin:0;">150 North Riverside Plaza, Suite 4100, Chicago, IL 60606</p>
    `,
    letterhead: {
      colors: {
        ink: "#0A1D40",
        accent: "#20CE9C",
        muted: "#49545F",
        canvas: "#EEF2F7"
      },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/81677f52-aaa5-4147-b219-7b3cdee9a029/307x56.png",
      logoAlt: "Keller Postman",
      logoWidth: 240,
      logoHeight: 44,
      logoPlaceholder: "KP logo",
      logoHref: "https://www.kellerpostman.com",
      contactLabel: "Llame ahora",
      phone: "(833) 633-0118",   // main line; KP has no Spanish line (README "Spanish phone lines")
      signoff: "Atentamente,",
      signature: "El equipo de Keller Postman",
      signatureLines: [
        "Keller Postman LLC",
        "(833) 633-0118"
      ]
    },
    turndown: turndownConfigEs({ firm: "Keller Postman", phone: "(833) 633-0118" })
  },
  wettermarkKeith: {
    name: "Wettermark Keith (WK) - ENG - Promotional",
    tenant: "WK", lang: "ENG", type: "Promotional",
    bannerImageUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/e7e3bc1e-0aa2-4716-9f6c-94dc32b0072b/3750x938.png",
    bannerAlt: "Wettermark Keith",
    bannerWidth: "600px",
    bannerHref: "https://wkfirm.com",
    ctaBackgroundColor: "#000000",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    unsubscribeHtml: DEFAULT_UNSUBSCRIBE,
    disclosureHtml: `
      <p style="font-size:12px;margin:0 0 6px 0;">* * *</p>
      <p style="font-size:12px;margin:0 0 14px 0;">At Wettermark Keith, we represent individuals and families across the Southeast in personal injury, Social Security Disability, and VA disability claims. When you hire us, you get a team committed to justice, recovery, and results. You owe nothing unless we win for you.</p>
      <p style="margin:0 0 10px 0;">You have received this email because you contacted Wettermark Keith to represent you in a potential {{Case.CaseType}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
      <p style="margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">This message was sent by: Wettermark Keith</p>
      <p style="margin:0;">100 Grandview Pl, Suite 530, Birmingham AL 35243</p>
    `
  },
  wettermarkKeithV2: {
    name: "Wettermark Keith (WK) - ENG - Promotional v2",
    tenant: "WK", lang: "ENG", type: "Promotional",
    layout: 'letterheadSM',
    // Same letterheadSM format as sweetJames: the header row on a black headerBand (for the
    // reversed, white-lettering logo), one 4px gold bar, no badge row, proof line and results
    // link from wkfirm.com/results (confirm the legal block with legal). The CTA takes the
    // logo gold with black text, as sweetJames takes its brand yellow.
    ctaBackgroundColor: "#DDC35E",
    ctaTextColor: "#040707",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    // No unsubscribeHtml / disclosureHtml (letterheadSM contract: legal copy lives in footer.legalHtml).
    letterhead: {
      // wettermarkKeithTurnDown's palette: lettering black, logo-rule gold, canvas the gold at
      // ~10% over white. Ink is already near-black, so no colors.text.
      colors: { ink: "#040707", accent: "#DDC35E", muted: "#6b6b6b", canvas: "#F8F5EA" },
      headerBand: { background: "#040707", labelColor: "#FFFFFF", phoneColor: "#DDC35E" },
      // The reversed WK logo (white lettering on transparent, 1200x290), rendered at 220x53
      // (its own aspect ratio) so Outlook desktop doesn't stretch it.
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/d98f6c72-27ed-45e1-afbe-226039d98e92/1200x290.png",
      logoAlt: "Wettermark Keith Personal Injury Lawyers",
      logoWidth: 220,
      logoHeight: 53,
      logoPlaceholder: "WK logo",
      logoHref: "https://wkfirm.com",
      contactLabel: "Call Now",
      phone: "(833) 588-9009",   // the number on wkfirm.com
      signoff: "Sincerely,",
      // Fixed config, not a form field (same shape as sweetJames' Marvin block).
      signature: "Steven",
      signatureLines: [
        "Client Care Manager",
        "Wettermark Keith Personal Injury Lawyers",
        "(833) 588-9009"
      ],
      footer: {
        ruleColor: "#E6DFC8",
        badges: [],
        // wkfirm.com/results: "recovered over $1.5 billion in verdicts and settlements"; the
        // $34.5M Ward v. CSX verdict is "the largest recorded verdict ever obtained on behalf
        // of an injured Railroad worker".
        proofLine: "Over $1.5 billion recovered in verdicts and settlements, including a $34.5 million verdict for an injured railroad worker.",
        linkLabel: "See case results",
        linkUrl: "https://wkfirm.com/results/",
        // Trusted config HTML. Line 2 is the results page's disclaimer plus the Alabama Rule
        // 7.2(e) statement (confirm with legal). The unsubscribe link is last and uses colors.ink.
        legalHtml: `
          <p style="margin:0 0 6px 0;">You have received this email because you contacted Wettermark Keith to represent you in a potential {{Case.CaseType}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
          <p style="margin:0 0 6px 0;">Attorney Advertising. No representation is made that the quality of the legal services to be performed is greater than the quality of legal services performed by other lawyers. Past results do not guarantee future outcomes.</p>
          <p style="margin:0 0 6px 0;">This message was sent to: {{Client.Email}}<br>This message was sent by: Wettermark Keith, 100 Grandview Pl, Suite 530, Birmingham, AL 35243</p>
          <p style="margin:0;"><a href="{{{unsubscribe}}}" style="color:#040707;text-decoration:underline;">Unsubscribe</a></p>
        `
      }
    }
  },
  wettermarkKeithV2Es: {
    name: "Wettermark Keith (WK) - ESP - Promotional v2",
    tenant: "WK", lang: "ESP", type: "Promotional",
    layout: 'letterheadSM',
    // Spanish clone of wettermarkKeithV2 (same builder, palette, band, logo and links), translated
    // like sweetJamesEs. Firm name stays English in the signature lines. No Spanish line: the phone
    // is the main line. The disclosure sentence is wettermarkKeithTurnDownEs's, so it keeps
    // {{Case.CaseType}}. proofLine / linkLabel / signatureLines are escaped (literal UTF-8); only
    // legalHtml is trusted HTML and uses entities.
    ctaBackgroundColor: "#DDC35E",
    ctaTextColor: "#040707",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    letterhead: {
      colors: { ink: "#040707", accent: "#DDC35E", muted: "#6b6b6b", canvas: "#F8F5EA" },
      headerBand: { background: "#040707", labelColor: "#FFFFFF", phoneColor: "#DDC35E" },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/d98f6c72-27ed-45e1-afbe-226039d98e92/1200x290.png",
      logoAlt: "Wettermark Keith Personal Injury Lawyers",
      logoWidth: 220,
      logoHeight: 53,
      logoPlaceholder: "WK logo",
      logoHref: "https://wkfirm.com",
      contactLabel: "Llame ahora",
      phone: "(833) 588-9009",   // main line; WK has no Spanish line (README "Spanish phone lines")
      signoff: "Atentamente,",
      signature: "Steven",
      signatureLines: [
        "Gerente de Atención al Cliente",
        "Wettermark Keith Personal Injury Lawyers",
        "(833) 588-9009"
      ],
      footer: {
        ruleColor: "#E6DFC8",
        badges: [],
        proofLine: "Más de $1.5 mil millones recuperados en veredictos y acuerdos, incluido un veredicto de $34.5 millones para un trabajador ferroviario lesionado.",
        linkLabel: "Ver resultados de casos",
        linkUrl: "https://wkfirm.com/results/",
        // Line 2 translates wettermarkKeithV2's disclaimer and Alabama Rule 7.2(e) statement
        // (confirm the Spanish wording with legal).
        legalHtml: `
          <p style="margin:0 0 6px 0;">Usted ha recibido este correo electr&oacute;nico porque se comunic&oacute; con Wettermark Keith para que lo represente en un posible caso de {{Case.CaseType}}. Si ya no desea recibir estos mensajes, comun&iacute;quese con nosotros de inmediato.</p>
          <p style="margin:0 0 6px 0;">Publicidad de abogados. No se afirma que la calidad de los servicios legales que se prestar&aacute;n sea superior a la calidad de los servicios legales prestados por otros abogados. Los resultados anteriores no garantizan resultados futuros.</p>
          <p style="margin:0 0 6px 0;">Este mensaje fue enviado a: {{Client.Email}}<br>Este mensaje fue enviado por: Wettermark Keith, 100 Grandview Pl, Suite 530, Birmingham, AL 35243</p>
          <p style="margin:0;"><a href="{{{unsubscribe}}}" style="color:#040707;text-decoration:underline;">Cancelar suscripci&oacute;n</a></p>
        `
      }
    }
  },
  wettermarkKeithTransactional: {
    name: "Wettermark Keith (WK) - ENG - Transactional",
    tenant: "WK", lang: "ENG", type: "Transactional",
    // Transactional clone of wettermarkKeith: no unsubscribeHtml, and the disclosure drops
    // the firm blurb ("You owe nothing unless we win").
    bannerImageUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/e7e3bc1e-0aa2-4716-9f6c-94dc32b0072b/3750x938.png",
    bannerAlt: "Wettermark Keith",
    bannerWidth: "600px",
    bannerHref: "https://wkfirm.com",
    ctaBackgroundColor: "#000000",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">You have received this email because you hired Wettermark Keith to represent you in a {{Case.CaseType}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
      <p style="margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">This message was sent by: Wettermark Keith</p>
      <p style="margin:0;">100 Grandview Pl, Suite 530, Birmingham AL 35243</p>
    `
  },
  wettermarkKeithTurnDown: {
    name: "Wettermark Keith (WK) - ENG - Turn Down",
    tenant: "WK", lang: "ENG", type: "Turn Down",
    layout: 'turndown',
    // Same format as lernerRoweTurnDown. The disclosure is wettermarkKeith's legal lines
    // without the firm blurb; its {{Case.CaseType}} token is used in the copy too.
    ctaBackgroundColor: "#000000",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">You have received this email because you contacted Wettermark Keith to represent you in a potential {{Case.CaseType}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
      <p style="margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">This message was sent by: Wettermark Keith</p>
      <p style="margin:0;">100 Grandview Pl, Suite 530, Birmingham AL 35243</p>
    `,
    letterhead: {
      // Sampled from the colour logo file: lettering black, rule gold. Canvas is the gold
      // at ~10% over white.
      colors: {
        ink: "#040707",
        accent: "#DDC35E",
        muted: "#6b6b6b",
        canvas: "#F8F5EA"
      },
      // ndcWkReferral's 2285x561 colour (dark-lettering) logo, rendered at 220x54.
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/3550bb97-b472-4771-be35-717d0632f07c/2285x561.png",
      logoAlt: "Wettermark Keith Personal Injury Lawyers",
      logoWidth: 220,
      logoHeight: 54,
      logoPlaceholder: "WK logo",
      logoHref: "https://wkfirm.com",
      contactLabel: "Call Now",
      phone: "(833) 588-9009",   // the number on wkfirm.com
      signoff: "Take care,",
      signature: "The Wettermark Keith Team",
      signatureLines: [
        "Wettermark Keith Personal Injury Lawyers",
        "(833) 588-9009"
      ]
    },
    turndown: turndownConfig({ firm: "Wettermark Keith", phone: "(833) 588-9009", caseType: "{{Case.CaseType}}" })
  },
  wettermarkKeithTurnDownEs: {
    name: "Wettermark Keith (WK) - ESP - Turn Down",
    tenant: "WK", lang: "ESP", type: "Turn Down",
    layout: 'turndown',
    // Spanish clone of wettermarkKeithTurnDown. The disclosure is wettermarkKeithTurnDown's,
    // worded like the other ESP disclosures (lernerRoweEs, parrishDevaughnEs); wettermarkKeithV2Es
    // reuses its first sentence. No Spanish line: the phone is the main line.
    ctaBackgroundColor: "#000000",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">Usted ha recibido este correo electr&oacute;nico porque se comunic&oacute; con Wettermark Keith para que lo represente en un posible caso de {{Case.CaseType}}. Si ya no desea recibir estos mensajes, comun&iacute;quese con nosotros de inmediato.</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado a: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado por: Wettermark Keith</p>
      <p style="margin:0;">100 Grandview Pl, Suite 530, Birmingham AL 35243</p>
    `,
    letterhead: {
      colors: {
        ink: "#040707",
        accent: "#DDC35E",
        muted: "#6b6b6b",
        canvas: "#F8F5EA"
      },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/3550bb97-b472-4771-be35-717d0632f07c/2285x561.png",
      logoAlt: "Wettermark Keith Personal Injury Lawyers",
      logoWidth: 220,
      logoHeight: 54,
      logoPlaceholder: "WK logo",
      logoHref: "https://wkfirm.com",
      contactLabel: "Llame ahora",
      phone: "(833) 588-9009",   // main line; WK has no Spanish line (README "Spanish phone lines")
      signoff: "Atentamente,",
      signature: "El equipo de Wettermark Keith",
      signatureLines: [
        "Wettermark Keith Personal Injury Lawyers",
        "(833) 588-9009"
      ]
    },
    turndown: turndownConfigEs({ firm: "Wettermark Keith", phone: "(833) 588-9009", caseType: "{{Case.CaseType}}" })
  },
  nationalJusticeCenter: {
    name: "National Justice Center (NJC) - ENG - Promotional",
    tenant: "NJC", lang: "ENG", type: "Promotional",
    bannerHtml: `<div style="padding: 24px 20px;"><div style="font-family: inherit; padding-right: 10px; border-left-width: 1px; border-bottom-color: rgb(255, 255, 255); padding-left: 10px; border-bottom-right-radius: 5px; border-bottom-width: 1px; border-image-outset: initial; padding-bottom: 10px; border-top-color: rgb(255, 255, 255); border-left-style: solid; border-top-width: 1px; border-image-source: initial; border-image-repeat: initial; border-bottom-style: solid; border-right-color: rgb(255, 255, 255); border-image-width: initial; border-right-width: 1px; border-bottom-left-radius: 5px; text-align: center; border-top-style: solid; padding-top: 10px; border-top-right-radius: 5px; border-left-color: rgb(255, 255, 255); border-top-left-radius: 5px; border-image-slice: initial; border-right-style: solid"><span style="font-size: 24px; color: #ffffff">NATIONAL JUSTICE CENTER</span></div></div>`,
    bannerBackgroundColor: "#61203e",
    ctaBackgroundColor: "#61203e",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    unsubscribeHtml: DEFAULT_UNSUBSCRIBE,
    disclosureHtml: `
      <p style="font-size:14px;margin:0 0 14px 0;"><strong>National Justice Center.</strong> Fighting for the Injured.</p>
      <p style="margin:0 0 10px 0;">You are receiving this email because you contacted National Justice Center about a potential {{CaseType.FriendlyName}} claim. Use the unsubscribe link above to opt out at any time.</p>
      <p style="margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">This message was sent by: National Justice Center</p>
      <p style="margin:0;">200 W. Madison Ave, Suite 2000, Chicago, IL 60606</p>
    `
  },
  nationalJusticeCenterTransactional: {
    name: "National Justice Center (NJC) - ENG - Transactional",
    tenant: "NJC", lang: "ENG", type: "Transactional",
    // Transactional clone of nationalJusticeCenter: no unsubscribeHtml, and the disclosure
    // drops the "Fighting for the Injured." tagline.
    bannerHtml: `<div style="padding: 24px 20px;"><div style="font-family: inherit; padding-right: 10px; border-left-width: 1px; border-bottom-color: rgb(255, 255, 255); padding-left: 10px; border-bottom-right-radius: 5px; border-bottom-width: 1px; border-image-outset: initial; padding-bottom: 10px; border-top-color: rgb(255, 255, 255); border-left-style: solid; border-top-width: 1px; border-image-source: initial; border-image-repeat: initial; border-bottom-style: solid; border-right-color: rgb(255, 255, 255); border-image-width: initial; border-right-width: 1px; border-bottom-left-radius: 5px; text-align: center; border-top-style: solid; padding-top: 10px; border-top-right-radius: 5px; border-left-color: rgb(255, 255, 255); border-top-left-radius: 5px; border-image-slice: initial; border-right-style: solid"><span style="font-size: 24px; color: #ffffff">NATIONAL JUSTICE CENTER</span></div></div>`,
    bannerBackgroundColor: "#61203e",
    ctaBackgroundColor: "#61203e",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">You have received this email because you hired National Justice Center to represent you in a {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
      <p style="margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">This message was sent by: National Justice Center</p>
      <p style="margin:0;">200 W. Madison Ave, Suite 2000, Chicago, IL 60606</p>
    `
  },
  parrishDevaughn: {
    name: "Parrish DeVaughn (PDV) - ENG - Promotional",
    tenant: "PDV", lang: "ENG", type: "Promotional",
    bannerHtml: `<div style="padding:28px 0;"><a href="https://parrishdevaughn.com" target="_blank" style="text-decoration:none;"><img src="https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/49e64f09-08fe-42b8-9b9b-c795188fd424/697x193.png" alt="Parrish DeVaughn Injury Lawyers" width="380" style="display:block;margin:0 auto;width:380px;max-width:70%;height:auto;border:0;" /></a></div>`,
    ctaBackgroundColor: "#ED1C24",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    unsubscribeHtml: DEFAULT_UNSUBSCRIBE,
    disclosureHtml: `
      <p style="font-size:12px;margin:0 0 6px 0;">* * *</p>
      <p style="font-size:16px;margin:0 0 6px 0;"><strong>Parrish DeVaughn Injury Lawyers</strong></p>
      <p style="font-size:13px;margin:0 0 14px 0;">Let us fight to get you what you truly deserve.</p>
      <p style="font-size:12px;margin:0 0 16px 0;">Parrish DeVaughn is an Oklahoma personal injury law firm fighting for the injured across the state. We stand behind our work with our No Fee Guarantee&reg;&mdash;you owe nothing unless we win for you&mdash;and we are available to you 24/7.</p>
      <p style="margin:0 0 10px 0;">You have received this email because you contacted Parrish DeVaughn to represent you in a potential {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
      <p style="margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">This message was sent by: Parrish DeVaughn Injury Lawyers</p>
      <p style="margin:0;">2761 E. Skelly Drive, Suite 300, Tulsa, OK 74105</p>
    `
  },
  parrishDevaughnEs: {
    name: "Parrish DeVaughn (PDV) - ESP - Promotional",
    tenant: "PDV", lang: "ESP", type: "Promotional",
    bannerHtml: `<div style="padding:28px 0;"><a href="https://parrishdevaughn.com" target="_blank" style="text-decoration:none;"><img src="https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/49e64f09-08fe-42b8-9b9b-c795188fd424/697x193.png" alt="Parrish DeVaughn Injury Lawyers" width="380" style="display:block;margin:0 auto;width:380px;max-width:70%;height:auto;border:0;" /></a></div>`,
    ctaBackgroundColor: "#ED1C24",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    unsubscribeHtml: DEFAULT_UNSUBSCRIBE,
    disclosureHtml: `
      <p style="font-size:12px;margin:0 0 6px 0;">* * *</p>
      <p style="font-size:16px;margin:0 0 6px 0;"><strong>Parrish DeVaughn Injury Lawyers</strong></p>
      <p style="font-size:13px;margin:0 0 14px 0;">Perm&iacute;tanos luchar para conseguir lo que usted realmente merece.</p>
      <p style="font-size:12px;margin:0 0 16px 0;">Parrish DeVaughn es un bufete de abogados de lesiones personales en Oklahoma que lucha por las personas lesionadas en todo el estado. Respaldamos nuestro trabajo con nuestra No Fee Guarantee&reg;&mdash;usted no paga nada a menos que ganemos su caso&mdash;y estamos disponibles para usted 24/7.</p>
      <p style="margin:0 0 10px 0;">Usted ha recibido este correo electr&oacute;nico porque se comunic&oacute; con Parrish DeVaughn para que lo represente en un posible caso de {{CaseType.FriendlyName}}. Si ya no desea recibir estos mensajes, comun&iacute;quese con nosotros de inmediato.</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado a: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado por: Parrish DeVaughn Injury Lawyers</p>
      <p style="margin:0;">2761 E. Skelly Drive, Suite 300, Tulsa, OK 74105</p>
    `
  },
  parrishDevaughnTransactional: {
    name: "Parrish DeVaughn (PDV) - ENG - Transactional",
    tenant: "PDV", lang: "ENG", type: "Transactional",
    // Transactional clone of parrishDevaughn: no unsubscribeHtml, and the disclosure drops
    // the firm name / tagline / No Fee Guarantee blurb.
    bannerHtml: `<div style="padding:28px 0;"><a href="https://parrishdevaughn.com" target="_blank" style="text-decoration:none;"><img src="https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/49e64f09-08fe-42b8-9b9b-c795188fd424/697x193.png" alt="Parrish DeVaughn Injury Lawyers" width="380" style="display:block;margin:0 auto;width:380px;max-width:70%;height:auto;border:0;" /></a></div>`,
    ctaBackgroundColor: "#ED1C24",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">You have received this email because you hired Parrish DeVaughn to represent you in a {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
      <p style="margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">This message was sent by: Parrish DeVaughn Injury Lawyers</p>
      <p style="margin:0;">2761 E. Skelly Drive, Suite 300, Tulsa, OK 74105</p>
    `
  },
  parrishDevaughnTransactionalEs: {
    name: "Parrish DeVaughn (PDV) - ESP - Transactional",
    tenant: "PDV", lang: "ESP", type: "Transactional",
    // Spanish clone of parrishDevaughnTransactional (from parrishDevaughnEs).
    bannerHtml: `<div style="padding:28px 0;"><a href="https://parrishdevaughn.com" target="_blank" style="text-decoration:none;"><img src="https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/49e64f09-08fe-42b8-9b9b-c795188fd424/697x193.png" alt="Parrish DeVaughn Injury Lawyers" width="380" style="display:block;margin:0 auto;width:380px;max-width:70%;height:auto;border:0;" /></a></div>`,
    ctaBackgroundColor: "#ED1C24",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">Usted ha recibido este correo electr&oacute;nico porque contrat&oacute; a Parrish DeVaughn para que lo represente en su caso de {{CaseType.FriendlyName}}. Si ya no desea recibir estos mensajes, comun&iacute;quese con nosotros de inmediato.</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado a: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado por: Parrish DeVaughn Injury Lawyers</p>
      <p style="margin:0;">2761 E. Skelly Drive, Suite 300, Tulsa, OK 74105</p>
    `
  },
  parrishDevaughnTurnDown: {
    name: "Parrish DeVaughn (PDV) - ENG - Turn Down",
    tenant: "PDV", lang: "ENG", type: "Turn Down",
    layout: 'turndown',
    // Same format as lernerRoweTurnDown. The disclosure is parrishDevaughn's legal lines
    // without the firm blurb.
    ctaBackgroundColor: "#ED1C24",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">You have received this email because you contacted Parrish DeVaughn to represent you in a potential {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
      <p style="margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">This message was sent by: Parrish DeVaughn Injury Lawyers</p>
      <p style="margin:0;">2761 E. Skelly Drive, Suite 300, Tulsa, OK 74105</p>
    `,
    letterhead: {
      // Ink is the logo's "Injury Lawyers" band grey, accent the brand red (CTA colour).
      colors: {
        ink: "#383A35",
        accent: "#ED1C24",
        muted: "#6b6b6b",
        canvas: "#F4F3F1"
      },
      // The same tight-cropped, transparent logo as the promotional banners.
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/49e64f09-08fe-42b8-9b9b-c795188fd424/697x193.png",
      logoAlt: "Parrish DeVaughn Injury Lawyers",
      logoWidth: 260,
      logoHeight: 72,
      logoPlaceholder: "PDV logo",
      logoHref: "https://parrishdevaughn.com",
      contactLabel: "Call 24/7",
      phone: "(405) 232-1985",   // the header number on parrishdevaughn.com
      signoff: "Take care,",
      signature: "The Parrish DeVaughn Team",
      signatureLines: [
        "Parrish DeVaughn Injury Lawyers",
        "(405) 232-1985"
      ]
    },
    turndown: turndownConfig({ firm: "Parrish DeVaughn", phone: "(405) 232-1985" })
  },
  parrishDevaughnTurnDownEs: {
    name: "Parrish DeVaughn (PDV) - ESP - Turn Down",
    tenant: "PDV", lang: "ESP", type: "Turn Down",
    layout: 'turndown',
    // Spanish clone of parrishDevaughnTurnDown. The disclosure is parrishDevaughnEs's legal
    // lines without the firm blurb.
    ctaBackgroundColor: "#ED1C24",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">Usted ha recibido este correo electr&oacute;nico porque se comunic&oacute; con Parrish DeVaughn para que lo represente en un posible caso de {{CaseType.FriendlyName}}. Si ya no desea recibir estos mensajes, comun&iacute;quese con nosotros de inmediato.</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado a: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado por: Parrish DeVaughn Injury Lawyers</p>
      <p style="margin:0;">2761 E. Skelly Drive, Suite 300, Tulsa, OK 74105</p>
    `,
    letterhead: {
      colors: {
        ink: "#383A35",
        accent: "#ED1C24",
        muted: "#6b6b6b",
        canvas: "#F4F3F1"
      },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/49e64f09-08fe-42b8-9b9b-c795188fd424/697x193.png",
      logoAlt: "Parrish DeVaughn Injury Lawyers",
      logoWidth: 260,
      logoHeight: 72,
      logoPlaceholder: "PDV logo",
      logoHref: "https://parrishdevaughn.com",
      contactLabel: "Llame 24/7",
      phone: "(405) 877-5533",   // the firm's Spanish line (README "Spanish phone lines")
      signoff: "Atentamente,",
      signature: "El equipo de Parrish DeVaughn",
      signatureLines: [
        "Parrish DeVaughn Injury Lawyers",
        "(405) 877-5533"
      ]
    },
    turndown: turndownConfigEs({ firm: "Parrish DeVaughn", phone: "(405) 877-5533" })
  },
  kechesLead: {
    name: "Keches Law Group (KLG) - ENG - Promotional",
    tenant: "KLG", lang: "ENG", type: "Promotional",
    bannerHtml: `<div style="padding:28px 0;"><a href="https://kecheslaw.com" target="_blank" style="text-decoration:none;"><img src="https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/1b228a4f-9664-4913-bc4d-03fc799814dd/600x149.png" alt="Keches Law Group" width="300" style="display:block;margin:0 auto;width:300px;max-width:70%;height:auto;border:0;" /></a></div>`,
    bannerBackgroundColor: "#245280",
    ctaBackgroundColor: "#245280",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    unsubscribeHtml: DEFAULT_UNSUBSCRIBE,
    disclosureHtml: `
      <p style="font-size:12px;margin:0 0 6px 0;">* * *</p>
      <p style="font-size:16px;margin:0 0 6px 0;"><strong>Keches Law Group</strong></p>
      <p style="font-size:13px;margin:0 0 14px 0;">Workers' Compensation and Injury Lawyers</p>
      <p style="font-size:12px;margin:0 0 16px 0;">Keches Law Group is one of New England's largest personal injury and workers' compensation law firms, recovering over $3 billion for injured clients since 1986.</p>
      <p style="margin:0 0 10px 0;">You are receiving this email because you contacted Keches Law Group about a potential {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please use the unsubscribe link above.</p>
      <p style="margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">This message was sent by: Keches Law Group</p>
      <p style="margin:0;">2 Lakeshore Center, Suite 3, Bridgewater, MA 02324</p>
    `
  },
  kechesLeadEs: {
    name: "Keches Law Group (KLG) - ESP - Promotional",
    tenant: "KLG", lang: "ESP", type: "Promotional",
    bannerHtml: `<div style="padding:28px 0;"><a href="https://kecheslaw.com" target="_blank" style="text-decoration:none;"><img src="https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/1b228a4f-9664-4913-bc4d-03fc799814dd/600x149.png" alt="Keches Law Group" width="300" style="display:block;margin:0 auto;width:300px;max-width:70%;height:auto;border:0;" /></a></div>`,
    bannerBackgroundColor: "#245280",
    ctaBackgroundColor: "#245280",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    unsubscribeHtml: DEFAULT_UNSUBSCRIBE,
    disclosureHtml: `
      <p style="font-size:12px;margin:0 0 6px 0;">* * *</p>
      <p style="font-size:16px;margin:0 0 6px 0;"><strong>Keches Law Group</strong></p>
      <p style="font-size:13px;margin:0 0 14px 0;">Abogados de Compensaci&oacute;n al Trabajador y Lesiones Personales</p>
      <p style="font-size:12px;margin:0 0 16px 0;">Keches Law Group es uno de los bufetes de abogados de lesiones personales y compensaci&oacute;n al trabajador m&aacute;s grandes de Nueva Inglaterra, y ha recuperado m&aacute;s de $3 mil millones para clientes lesionados desde 1986.</p>
      <p style="margin:0 0 10px 0;">Usted est&aacute; recibiendo este correo electr&oacute;nico porque se comunic&oacute; con Keches Law Group sobre un posible caso de {{CaseType.FriendlyName}}. Si ya no desea recibir estos mensajes, utilice el enlace para cancelar la suscripci&oacute;n que aparece arriba.</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado a: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado por: Keches Law Group</p>
      <p style="margin:0;">2 Lakeshore Center, Suite 3, Bridgewater, MA 02324</p>
    `
  },
  kechesLeadEsV2: {
    name: "Keches Law Group (KLG) - ESP - Promotional v2",
    tenant: "KLG", lang: "ESP", type: "Promotional",
    layout: 'letterheadSM',
    // Spanish-language clone of the Sweeney Merrigan letterhead format (same
    // builder, buildLetterheadSMMjml, footer inside the card) with the Keches
    // "Injury Attorneys" lockup and brand palette. The kechesLeadEs banner entry
    // above is untouched. The CTA keeps the brand dark blue with white text.
    ctaBackgroundColor: "#245280",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    // No unsubscribeHtml / disclosureHtml on purpose (same contract as
    // sweeneyMerrigan): the legal copy and the {{{unsubscribe}}} link come from
    // letterhead.footer.legalHtml, rendered inside the card.
    letterhead: {
      // Brand guideline palette: PMS 541C dark blue, PMS 179-15C black, PMS 106-7C
      // light blue, PMS 179-4C grey (footer.ruleColor). Brand green #3B8269 has no
      // slot in this format. The logo file samples as #235280, one unit off the
      // spec value used here.
      colors: {
        ink: "#245280",     // dark blue — card top/bottom border, 2px rule, headline, header phone, results link
        text: "#333132",    // brand black — body copy, sign-off line, signature, proof line (letterheadSM-only token; defaults to ink)
        accent: "#3279BB",  // light blue — 1px rule under the 2px one, footer dash, results-link underline
        muted: "#6b6b6b",   // contact label, signature lines, legal block (brand grey #C3C4C6 is too light for 11px text)
        canvas: "#EDF1F5"   // page background outside the white card: dark blue at ~8% over white
      },
      // 680x155 file (artwork 642x117, padding baked in); rendered at 240x55
      // (its own aspect ratio) so Outlook desktop doesn't stretch it. Wider than
      // SM's 200 because the lockup is short and wide. Served over https (the
      // handed-over link was http://, same normalisation as the LR logo).
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/eec4956e-ae86-43f3-94ae-ee6742ba046d/680x155.png",
      logoAlt: "Keches Law Injury Attorneys",
      logoWidth: 240,
      logoHeight: 55,
      logoPlaceholder: "KLG logo",
      logoHref: "https://kecheslaw.com/es/",
      contactLabel: "Llame ahora",
      phone: "(508) 715-8819",   // the firm's Spanish line (README "Spanish phone lines")
      signoff: "Atentamente,",
      signature: "El equipo de Keches Law",
      // Lines under the signature; phone numbers auto-link. No logo here by design.
      signatureLines: [
        "Keches Law Injury Attorneys",
        "(508) 715-8819"
      ],
      // The in-card footer (buildLetterheadSMMjml). Fixed brand copy: no form fields.
      // proofLine, linkLabel, recognizedLabel, signature and signatureLines pass
      // through escapeHtml, so they hold literal UTF-8 characters, never &aacute;
      // entities; only legalHtml is trusted HTML and keeps the entity convention.
      footer: {
        ruleColor: "#C3C4C6",   // brand grey — 1px rule between the signature and the footer
        recognizedLabel: "Reconocido por",
        // Hotlinked from kecheslaw.com for now (same stopgap as sweeneyMerrigan);
        // swapping each url for a SendGrid CDN copy is a config-only edit. Every
        // Keches award file carries a year (2024, 2023): refresh them when the firm
        // supplies current badges. The Super Lawyers file is square (180x150), so it
        // renders taller (43x36) than the two wide badges (30px tall); the row is
        // vertically centred. width / height = each file's own aspect ratio.
        badges: [
          { url: "https://kecheslaw.com/wp-content/uploads/2023/09/keches-law-best-lawyers2024.png", alt: "Best Lawyers", width: 98, height: 30 },
          { url: "https://kecheslaw.com/wp-content/uploads/2019/01/aaj.png", alt: "American Association for Justice", width: 92, height: 30 },
          { url: "https://kecheslaw.com/wp-content/uploads/2023/05/boston-super-lawyers.png", alt: "Super Lawyers", width: 43, height: 36 }
        ],
        // Three sentences from kecheslaw.com/es/: dollars since 1986, 50 attorneys, no-fee promise.
        proofLine: "Más de $3 mil millones ganados para nuestros clientes desde 1986. 50 abogados con experiencia. Sin honorarios a menos que ganemos.",
        linkLabel: "Ver resultados",
        linkUrl: "https://kecheslaw.com/es/verdicts-settlements/",
        // Trusted config HTML (same contract as disclosureHtml). The kechesLeadEs
        // lead-stage copy minus the firm blurb (its facts moved to proofLine); the
        // unsubscribe link is last, uses colors.ink and is labelled in Spanish.
        legalHtml: `
          <p style="margin:0 0 6px 0;">Usted est&aacute; recibiendo este correo electr&oacute;nico porque se comunic&oacute; con Keches Law Group sobre un posible caso de {{CaseType.FriendlyName}}. Si ya no desea recibir estos mensajes, utilice el enlace para cancelar la suscripci&oacute;n que aparece a continuaci&oacute;n.</p>
          <p style="margin:0 0 6px 0;">Este mensaje fue enviado a: {{Client.Email}}<br>Este mensaje fue enviado por: Keches Law Group, 2 Lakeshore Center, Suite 3, Bridgewater, MA 02324</p>
          <p style="margin:0;"><a href="{{{unsubscribe}}}" style="color:#245280;text-decoration:underline;">Cancelar suscripci&oacute;n</a></p>
        `
      }
    }
  },
  kechesTransactional: {
    name: "Keches Law Group (KLG) - ENG - Transactional",
    tenant: "KLG", lang: "ENG", type: "Transactional",
    // Transactional clone of kechesLead: no unsubscribeHtml, and the disclosure drops the
    // firm name / tagline / "$3 billion" blurb.
    bannerHtml: `<div style="padding:28px 0;"><a href="https://kecheslaw.com" target="_blank" style="text-decoration:none;"><img src="https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/1b228a4f-9664-4913-bc4d-03fc799814dd/600x149.png" alt="Keches Law Group" width="300" style="display:block;margin:0 auto;width:300px;max-width:70%;height:auto;border:0;" /></a></div>`,
    bannerBackgroundColor: "#245280",
    ctaBackgroundColor: "#245280",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">You have received this email because you hired Keches Law Group to represent you in a {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
      <p style="margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">This message was sent by: Keches Law Group</p>
      <p style="margin:0;">2 Lakeshore Center, Suite 3, Bridgewater, MA 02324</p>
    `
  },
  kechesTransactionalEs: {
    name: "Keches Law Group (KLG) - ESP - Transactional",
    tenant: "KLG", lang: "ESP", type: "Transactional",
    layout: 'letterheadSM',
    // Transactional clone of kechesLeadEsV2 (same palette, logo, phone and signature). No
    // promotional content: no award badges, proof line or results link, no unsubscribe
    // link, and the header label is neutral instead of "Llame ahora".
    ctaBackgroundColor: "#245280",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    letterhead: {
      colors: { ink: "#245280", text: "#333132", accent: "#3279BB", muted: "#6b6b6b", canvas: "#EDF1F5" },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/eec4956e-ae86-43f3-94ae-ee6742ba046d/680x155.png",
      logoAlt: "Keches Law Injury Attorneys",
      logoWidth: 240,
      logoHeight: 55,
      logoPlaceholder: "KLG logo",
      logoHref: "https://kecheslaw.com/es/",
      contactLabel: "¿Preguntas sobre su caso?",
      phone: "(508) 715-8819",
      signoff: "Atentamente,",
      signature: "El equipo de Keches Law",
      signatureLines: [
        "Keches Law Injury Attorneys",
        "(508) 715-8819"
      ],
      footer: {
        ruleColor: "#C3C4C6",
        badges: [],
        legalHtml: `
          <p style="margin:0 0 6px 0;">Usted ha recibido este correo electr&oacute;nico porque contrat&oacute; a Keches Law Group para que lo represente en su caso de {{CaseType.FriendlyName}}. Si ya no desea recibir estos mensajes, comun&iacute;quese con nosotros de inmediato.</p>
          <p style="margin:0;">Este mensaje fue enviado a: {{Client.Email}}<br>Este mensaje fue enviado por: Keches Law Group, 2 Lakeshore Center, Suite 3, Bridgewater, MA 02324</p>
        `
      }
    }
  },
  kechesTurnDown: {
    name: "Keches Law Group (KLG) - ENG - Turn Down",
    tenant: "KLG", lang: "ENG", type: "Turn Down",
    layout: 'turndown',
    // Same format as lernerRoweTurnDown with kechesLeadEsV2's palette and lockup. The
    // disclosure is kechesLead's legal lines without the firm blurb.
    ctaBackgroundColor: "#245280",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">You are receiving this email because you contacted Keches Law Group about a potential {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
      <p style="margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">This message was sent by: Keches Law Group</p>
      <p style="margin:0;">2 Lakeshore Center, Suite 3, Bridgewater, MA 02324</p>
    `,
    letterhead: {
      // kechesLeadEsV2 palette: dark blue on the bars, rules and phone; brand black on the
      // running text (colors.text) so the letter does not read in blue.
      colors: {
        ink: "#245280",
        text: "#333132",
        accent: "#3279BB",
        muted: "#6b6b6b",
        canvas: "#EDF1F5"
      },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/eec4956e-ae86-43f3-94ae-ee6742ba046d/680x155.png",
      logoAlt: "Keches Law Injury Attorneys",
      logoWidth: 240,
      logoHeight: 55,
      logoPlaceholder: "KLG logo",
      logoHref: "https://kecheslaw.com",
      contactLabel: "Call Now",
      phone: "(617) 898-0808",   // the main 24/7 number on kecheslaw.com
      signoff: "Take care,",
      signature: "The Keches Law Team",
      signatureLines: [
        "Keches Law Group",
        "(617) 898-0808"
      ]
    },
    turndown: turndownConfig({ firm: "Keches Law Group", phone: "(617) 898-0808" })
  },
  kechesTurnDownEs: {
    name: "Keches Law Group (KLG) - ESP - Turn Down",
    tenant: "KLG", lang: "ESP", type: "Turn Down",
    layout: 'turndown',
    // Spanish clone of kechesTurnDown. The disclosure is kechesLeadEs's legal lines without
    // the firm blurb, ending in the LR ESP "comuníquese con nosotros" line (no unsubscribe link).
    ctaBackgroundColor: "#245280",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">Usted est&aacute; recibiendo este correo electr&oacute;nico porque se comunic&oacute; con Keches Law Group sobre un posible caso de {{CaseType.FriendlyName}}. Si ya no desea recibir estos mensajes, comun&iacute;quese con nosotros de inmediato.</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado a: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado por: Keches Law Group</p>
      <p style="margin:0;">2 Lakeshore Center, Suite 3, Bridgewater, MA 02324</p>
    `,
    letterhead: {
      colors: {
        ink: "#245280",
        text: "#333132",
        accent: "#3279BB",
        muted: "#6b6b6b",
        canvas: "#EDF1F5"
      },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/eec4956e-ae86-43f3-94ae-ee6742ba046d/680x155.png",
      logoAlt: "Keches Law Injury Attorneys",
      logoWidth: 240,
      logoHeight: 55,
      logoPlaceholder: "KLG logo",
      logoHref: "https://kecheslaw.com/es/",
      contactLabel: "Llame ahora",
      phone: "(508) 715-8819",   // the firm's Spanish line (README "Spanish phone lines")
      signoff: "Atentamente,",
      signature: "El equipo de Keches Law",
      signatureLines: [
        "Keches Law Group",
        "(508) 715-8819"
      ]
    },
    turndown: turndownConfigEs({ firm: "Keches Law Group", phone: "(508) 715-8819" })
  },
  lernerRowe: {
    name: "Lerner & Rowe (LR) - ENG - Promotional",
    tenant: "LR", lang: "ENG", type: "Promotional",
    bannerHtml: `<div style="padding:28px 0;"><img src="https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/699e1bba-1db6-4852-9378-b6664f350b89/536x193.png" alt="Lerner and Rowe Injury Attorneys" width="322" style="display:block;margin:0 auto;width:322px;max-width:70%;height:auto;border:0;" /></div>`,
    ctaBackgroundColor: "#FFF200",
    ctaTextColor: "#000000",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    unsubscribeHtml: DEFAULT_UNSUBSCRIBE,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">You have received this email because you contacted Lerner and Rowe to represent you in a potential {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
      <p style="margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">This message was sent by: Lerner and Rowe</p>
      <p style="margin:0;">11811 N. Tatum Blvd., Suite 1030, Phoenix, AZ 85028</p>
    `
  },
  lernerRoweEs: {
    name: "Lerner & Rowe (LR) - ESP - Promotional",
    tenant: "LR", lang: "ESP", type: "Promotional",
    bannerHtml: `<div style="padding:28px 0;"><img src="https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/699e1bba-1db6-4852-9378-b6664f350b89/536x193.png" alt="Lerner and Rowe Injury Attorneys" width="322" style="display:block;margin:0 auto;width:322px;max-width:70%;height:auto;border:0;" /></div>`,
    ctaBackgroundColor: "#FFF200",
    ctaTextColor: "#000000",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    unsubscribeHtml: DEFAULT_UNSUBSCRIBE,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">Usted ha recibido este correo electr&oacute;nico porque se comunic&oacute; con Lerner and Rowe para que lo represente en un posible caso de {{CaseType.FriendlyName}}. Si ya no desea recibir estos mensajes, comun&iacute;quese con nosotros de inmediato.</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado a: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado por: Lerner and Rowe</p>
      <p style="margin:0;">11811 N. Tatum Blvd., Suite 1030, Phoenix, AZ 85028</p>
    `
  },
  lernerRoweV2: {
    name: "Lerner & Rowe (LR) - ENG - Promotional v2",
    tenant: "LR", lang: "ENG", type: "Promotional",
    layout: 'letterheadSM',
    // Same letterheadSM format as sweeneyMerrigan / sweetJames (in-card footer with badge
    // row, proof line and results link) with Lerner & Rowe's assets. The CTA keeps the
    // brand's yellow button, black text.
    ctaBackgroundColor: "#FFF200",
    ctaTextColor: "#000000",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    // No unsubscribeHtml / disclosureHtml (letterheadSM contract: legal copy lives in footer.legalHtml).
    letterhead: {
      colors: {
        ink: "#000000",     // logo black — card top border, 2px rule, headline, body, phone
        accent: "#FFF200",  // logo yellow (also the CTA fill) — 1px rule under the 2px one
        muted: "#6b6b6b",   // "Call Now" label, signature lines, footer
        canvas: "#F4F2EE"   // page background outside the white card
      },
      // Same 536x193 file as the standard LR banner, cropped tight; rendered
      // at 200x72 (its own aspect ratio) so Outlook desktop doesn't stretch it.
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/699e1bba-1db6-4852-9378-b6664f350b89/536x193.png",
      logoAlt: "Lerner and Rowe Injury Attorneys",
      logoWidth: 200,
      logoHeight: 72,
      logoPlaceholder: "LR logo",
      logoHref: "https://lernerandrowe.com",
      contactLabel: "Call Now",
      phone: "844-977-1900",
      signoff: "Sincerely,",
      // The signature is fixed config, not a form field. Same block on every LR entry with a
      // signature (Spanish entries translate the title). Phone numbers auto-link; no logo by design.
      signature: "Brendan",
      signatureLines: [
        "Client Care Manager",
        "Lerner and Rowe Injury Attorneys",
        "844-977-1900"
      ],
      // In-card footer (buildLetterheadSMFooter). Fixed brand copy: no form fields.
      footer: {
        ruleColor: "#E6E2DC",   // same 1px rule as sweeneyMerrigan (same #F4F2EE canvas)
        recognizedLabel: "Recognized by",
        // SendGrid CDN copies of the lernerandrowe.com award files (that site sits behind
        // Cloudflare bot protection, so no hotlinking). Wide badge 30px tall, the shield and
        // seal 36px tall (Keches' square-badge rule), each at its file's own aspect ratio
        // (600x206, 300x351, 1000x732) so Outlook desktop doesn't render them at natural size.
        badges: [
          { url: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/4291773b-ef41-44e7-877e-658808e1c6ad/600x206.png", alt: "Best Lawyers 2027", width: 87, height: 30 },
          { url: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/1f0f829e-7bc4-4934-a8b7-9075e50ac8d8/300x351.png", alt: "Best Law Firms 2027", width: 31, height: 36 },
          { url: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/c604ca24-bacb-4b3d-a561-e2cd5a3820b6/1000x732.png", alt: "American Academy of Attorneys 1 Billion Dollar Club", width: 49, height: 36 }
        ],
        // Claims from lernerandrowe.com (homepage), keeping its "(multi-state recoveries)" qualifier.
        proofLine: "Billions of dollars recovered for more than 150,000 clients (multi-state recoveries).",
        linkLabel: "See case results",
        linkUrl: "https://lernerandrowe.com/billion-dollar-results/",
        // Trusted config HTML. The results sentence is the site's own wording from the
        // case-results page. The unsubscribe link is last and uses colors.ink.
        legalHtml: `
          <p style="margin:0 0 6px 0;">You have received this email because you contacted Lerner and Rowe to represent you in a potential {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
          <p style="margin:0 0 6px 0;">Results may reflect work performed by Lerner and Rowe Injury Attorneys, or other associated firms.</p>
          <p style="margin:0 0 6px 0;">This message was sent to: {{Client.Email}}<br>This message was sent by: Lerner and Rowe, 11811 N. Tatum Blvd., Suite 1030, Phoenix, AZ 85028</p>
          <p style="margin:0;"><a href="{{{unsubscribe}}}" style="color:#000000;text-decoration:underline;">Unsubscribe</a></p>
        `
      }
    }
  },
  lernerRoweTransactional: {
    name: "Lerner & Rowe (LR) - ENG - Transactional",
    tenant: "LR", lang: "ENG", type: "Transactional",
    layout: 'letterheadSM',
    // Transactional clone of lernerRoweV2 (same letterheadSM format, palette, logo, phone and
    // signature). No promotional content: no award badges, proof line or results link, no
    // unsubscribe link, and the header label is neutral instead of "Call Now".
    ctaBackgroundColor: "#FFF200",
    ctaTextColor: "#000000",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    letterhead: {
      colors: { ink: "#000000", accent: "#FFF200", muted: "#6b6b6b", canvas: "#F4F2EE" },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/699e1bba-1db6-4852-9378-b6664f350b89/536x193.png",
      logoAlt: "Lerner and Rowe Injury Attorneys",
      logoWidth: 200,
      logoHeight: 72,
      logoPlaceholder: "LR logo",
      logoHref: "https://lernerandrowe.com",
      contactLabel: "Questions about your case?",
      phone: "844-977-1900",
      signoff: "Sincerely,",
      signature: "Brendan",
      signatureLines: [
        "Client Care Manager",
        "Lerner and Rowe Injury Attorneys",
        "844-977-1900"
      ],
      footer: {
        ruleColor: "#E6E2DC",
        badges: [],
        legalHtml: `
          <p style="margin:0 0 6px 0;">You have received this email because you hired Lerner and Rowe to represent you in a {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
          <p style="margin:0;">This message was sent to: {{Client.Email}}<br>This message was sent by: Lerner and Rowe, 11811 N. Tatum Blvd., Suite 1030, Phoenix, AZ 85028</p>
        `
      }
    }
  },
  lernerRoweTransactionalEs: {
    name: "Lerner & Rowe (LR) - ESP - Transactional",
    tenant: "LR", lang: "ESP", type: "Transactional",
    // Transactional clone of lernerRoweEs (LR's only ESP promotional entry): no unsubscribeHtml.
    bannerHtml: `<div style="padding:28px 0;"><img src="https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/699e1bba-1db6-4852-9378-b6664f350b89/536x193.png" alt="Lerner and Rowe Injury Attorneys" width="322" style="display:block;margin:0 auto;width:322px;max-width:70%;height:auto;border:0;" /></div>`,
    ctaBackgroundColor: "#FFF200",
    ctaTextColor: "#000000",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">Usted ha recibido este correo electr&oacute;nico porque contrat&oacute; a Lerner and Rowe para que lo represente en su caso de {{CaseType.FriendlyName}}. Si ya no desea recibir estos mensajes, comun&iacute;quese con nosotros de inmediato.</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado a: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado por: Lerner and Rowe</p>
      <p style="margin:0;">11811 N. Tatum Blvd., Suite 1030, Phoenix, AZ 85028</p>
    `
  },
  lernerRoweTurnDown: {
    name: "Lerner & Rowe (LR) - ENG - Turn Down",
    tenant: "LR", lang: "ENG", type: "Turn Down",
    layout: 'turndown',
    // Header, rules and sign-off are shared with the LR v2 letterhead through the
    // buildLetterhead* helpers; the disclosure-only footer, summary panel and default copy
    // are turn-down's own (from `turndown`). No CTA renders; the cta* keys keep shape parity.
    ctaBackgroundColor: "#FFF200",
    ctaTextColor: "#000000",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">You have received this email because you contacted Lerner and Rowe to represent you in a potential {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
      <p style="margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">This message was sent by: Lerner and Rowe</p>
      <p style="margin:0;">11811 N. Tatum Blvd., Suite 1030, Phoenix, AZ 85028</p>
    `,
    letterhead: {
      colors: {
        ink: "#000000",
        accent: "#FFF200",
        muted: "#6b6b6b",
        canvas: "#F4F2EE"
      },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/699e1bba-1db6-4852-9378-b6664f350b89/536x193.png",
      logoAlt: "Lerner and Rowe Injury Attorneys",
      logoWidth: 200,
      logoHeight: 72,
      logoPlaceholder: "LR logo",
      logoHref: "https://lernerandrowe.com",
      contactLabel: "Call Now",
      phone: "844-977-1900",
      signoff: "Take care,",
      signature: "Brendan",
      signatureLines: [
        "Client Care Manager",
        "Lerner and Rowe Injury Attorneys",
        "844-977-1900"
      ]
    },
    turndown: turndownConfig({ firm: "Lerner and Rowe", phone: "(844) 977-1900" })
  },
  lernerRoweTurnDownEs: {
    name: "Lerner & Rowe (LR) - ESP - Turn Down",
    tenant: "LR", lang: "ESP", type: "Turn Down",
    layout: 'turndown',
    // Spanish clone of lernerRoweTurnDown: the footer is lernerRoweEs's disclosure, and the
    // phone everywhere is the firm's Spanish line (README "Spanish phone lines").
    ctaBackgroundColor: "#FFF200",
    ctaTextColor: "#000000",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">Usted ha recibido este correo electr&oacute;nico porque se comunic&oacute; con Lerner and Rowe para que lo represente en un posible caso de {{CaseType.FriendlyName}}. Si ya no desea recibir estos mensajes, comun&iacute;quese con nosotros de inmediato.</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado a: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado por: Lerner and Rowe</p>
      <p style="margin:0;">11811 N. Tatum Blvd., Suite 1030, Phoenix, AZ 85028</p>
    `,
    letterhead: {
      colors: {
        ink: "#000000",
        accent: "#FFF200",
        muted: "#6b6b6b",
        canvas: "#F4F2EE"
      },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/699e1bba-1db6-4852-9378-b6664f350b89/536x193.png",
      logoAlt: "Lerner and Rowe Injury Attorneys",
      logoWidth: 200,
      logoHeight: 72,
      logoPlaceholder: "LR logo",
      logoHref: "https://lernerandrowe.com",
      contactLabel: "Llame ahora",
      phone: "520-357-9776",
      signoff: "Atentamente,",
      signature: "Brendan",
      signatureLines: [
        "Gerente de Atención al Cliente",
        "Lerner and Rowe Injury Attorneys",
        "520-357-9776"
      ]
    },
    turndown: turndownConfigEs({ firm: "Lerner and Rowe", phone: "(520) 357-9776" })
  },
  lrNationalAdvocatesReferral: {
    name: "LR NA - ENG - Referral",
    tenant: "LR", lang: "ENG", type: "Referral",
    layout: 'referral',
    // Modelled on ndcWkReferral with the LR palette, minus the "Expect a call from…" callout:
    // no calloutEyebrow (or alert / calloutBackground colours), so the callout section and its
    // form segment are unavailable; the steps section stays. No CTA button in this layout;
    // ctaBackgroundColor is unused and kept so every brand entry carries the same keys.
    ctaBackgroundColor: "#FFF200",
    ctaTextColor: "#000000",
    // No unsubscribeHtml: referrals go to signed clients and carry no unsubscribe link.
    // Retained-client referral footer: deliberately no {{CaseType.*}} merge
    // field (harness guards this). Partner name is the working name; confirm the legal entity.
    disclosureHtml: `
      <p style="font-size:14px;color:#000000;margin:0 0 2px 0;"><strong>Lerner and Rowe</strong></p>
      <p style="margin:0 0 12px 0;">11811 N. Tatum Blvd., Suite 1030, Phoenix, AZ 85028</p>
      <p style="margin:0 0 12px 0;">Our partner firm: National Advocates</p>
      <p style="font-size:12px;margin:0;">This message was sent to: {{Client.Email}}</p>
    `,
    referral: {
      colors: {
        ink: "#000000",     // logo black — stripe, headings, body text, footer rule
        accent: "#FFF200",  // logo yellow — rule beside the stripe, header divider, steps rule
        muted: "#6b6b6b"    // partner label, signature lines, footer text
      },
      // The standard 536x193 LR file at the 260px slot: 94px tall (its own aspect ratio).
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/699e1bba-1db6-4852-9378-b6664f350b89/536x193.png",
      logoHeight: 94,
      logoAlt: "Lerner and Rowe Injury Attorneys",
      logoPlaceholder: "LR logo",
      partnerLabel: "In partnership with",
      // nationaladvocates.com/logo-dark.svg rendered to PNG (1200x90), at the 198px slot:
      // 15px tall (its own aspect ratio) so Outlook desktop doesn't stretch it.
      partnerLogoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/3b8389cd-f01c-46e7-94b5-8f65426368ec/1200x90.png",
      partnerLogoHeight: 15,
      partnerLogoAlt: "National Advocates",
      partnerLogoPlaceholder: "National Advocates logo",
      stepsHeading: "What happens next",
      // ndcWkReferral's step icons, reused: at 48px their navy reads near-black beside the LR ink.
      stepIcons: [
        { url: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/9a05ba05-5541-4b11-853f-176bee239df8/560x558.png", placeholder: "PHONE" },
        { url: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/b85ea99a-0579-4eb3-93b9-85c961efc179/559x557.png", placeholder: "ID ✓" },
        { url: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/3b23fba4-b10d-4363-b37d-0c10cce89c4c/559x557.png", placeholder: "CHAT" },
        { url: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/178b06e6-e22c-4cc3-80d4-6643b88cbc68/558x559.png", placeholder: "CAL" }
      ],
      signoff: "Sincerely,",
      signature: "Brendan",
      signatureLines: [
        "Client Care Manager",
        "Lerner and Rowe Injury Attorneys",
        "844-977-1900"
      ],
      // Seeded into the empty step fields when this template is picked.
      defaults: {
        steps: [
          "National Advocates contacts you",
          "They verify your information",
          "They discuss your case and explain next steps",
          "You schedule your appointment"
        ]
      }
    }
  },
  lernerRoweNewsletter: {
    name: "Lerner & Rowe (LR) - ENG - Newsletter",
    tenant: "LR", lang: "ENG", type: "Newsletter",
    layout: 'newsletter',
    // The issue is pasted into Moosend, whose merge tags are *|TAG|*. SendGrid
    // {{...}} tokens must not be used in this template.
    destination: 'moosend',
    // In-block buttons: yellow fill, black text.
    ctaBackgroundColor: "#FFF200",
    ctaTextColor: "#000000",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    // No unsubscribeHtml / disclosureHtml on purpose: the legal footer and the
    // Moosend *|UNSUB|* link come from the newsletter object below, and
    // DEFAULT_UNSUBSCRIBE's SendGrid unsubscribe token must never reach Moosend output.
    newsletter: {
      colors: {
        canvas: "#F4F2EE",     // page background outside the white cards
        card: "#ffffff",       // state nav card fill
        cardBorder: "#E5E5E5", // state nav card border
        band: "#000306",       // masthead band
        accent: "#FFF200",     // logo yellow (placeholder outline, button fill)
        ink: "#000000",        // body text, office links
        muted: "#6b6b6b"       // utility row, issue label, legal footer
      },
      // Social row icons: fixed and in this order. Replace each url with the
      // confirmed profile URL (the Website entry stays the site) and each
      // iconUrl with a hosted round icon PNG; until then the row shows black
      // round placeholders and the profile links land on lernerandrowe.com.
      social: [
        { label: "Facebook", url: "https://lernerandrowe.com", iconUrl: "REPLACE_LR_ICON_FACEBOOK", placeholder: "f" },
        { label: "YouTube", url: "https://lernerandrowe.com", iconUrl: "REPLACE_LR_ICON_YOUTUBE", placeholder: "yt" },
        { label: "Instagram", url: "https://lernerandrowe.com", iconUrl: "REPLACE_LR_ICON_INSTAGRAM", placeholder: "ig" },
        { label: "TikTok", url: "https://lernerandrowe.com", iconUrl: "REPLACE_LR_ICON_TIKTOK", placeholder: "tt" },
        { label: "LinkedIn", url: "https://lernerandrowe.com", iconUrl: "REPLACE_LR_ICON_LINKEDIN", placeholder: "in" },
        { label: "X", url: "https://lernerandrowe.com", iconUrl: "REPLACE_LR_ICON_X", placeholder: "X" },
        { label: "Website", url: "https://lernerandrowe.com", iconUrl: "REPLACE_LR_ICON_WEBSITE", placeholder: "www" }
      ],
      // Needs the yellow-on-black artwork: the existing LR logo is dark
      // artwork made for white backgrounds.
      logoUrl: "REPLACE_LR_NEWSLETTER_LOGO",
      logoAlt: "Lerner and Rowe Injury Attorneys",
      logoWidth: 180,
      logoHeight: 54,
      logoPlaceholder: "LR logo (yellow on black)",
      logoHref: "https://lernerandrowe.com",
      firmName: "Lerner and Rowe Injury Attorneys",
      siteUrl: "https://lernerandrowe.com",
      siteLabel: "lernerandrowe.com",
      phone: "844-977-1900",
      // Per-state URLs are filled in here (settled: they live in config and
      // default to lernerandrowe.com until the state pages are confirmed).
      states: [
        { label: "Arizona", url: "https://lernerandrowe.com" },
        { label: "Nevada", url: "https://lernerandrowe.com" },
        { label: "California", url: "https://lernerandrowe.com" },
        { label: "Colorado", url: "https://lernerandrowe.com" },
        { label: "Florida", url: "https://lernerandrowe.com" },
        { label: "Illinois", url: "https://lernerandrowe.com" },
        { label: "Indiana", url: "https://lernerandrowe.com" },
        { label: "New Mexico", url: "https://lernerandrowe.com" },
        { label: "Tennessee", url: "https://lernerandrowe.com" },
        { label: "Washington", url: "https://lernerandrowe.com" },
        { label: "Oregon", url: "https://lernerandrowe.com" }
      ],
      offices: [
        { label: "Phoenix, AZ office", url: "https://lernerandrowe.com" },
        { label: "Las Vegas, NV office", url: "https://lernerandrowe.com" },
        { label: "Albuquerque, NM office", url: "https://lernerandrowe.com" },
        { label: "Chicago, IL office", url: "https://lernerandrowe.com" },
        { label: "Nashville, TN office", url: "https://lernerandrowe.com" }
      ],
      // Copy taken from the Direction C design; confirm with legal.
      disclaimer: "Lerner and Rowe Injury Attorneys practices in Arizona, Nevada, California, Colorado, Florida, Illinois, Indiana, New Mexico, Tennessee, Washington and Oregon. Individual attorneys are licensed only in the states listed on their profiles and do not practice outside those states. Prior results do not guarantee a similar outcome. This email is not legal advice and does not create an attorney-client relationship."
    }
  },
  sweeneyMerrigan: {
    name: "Sweeney Merrigan (SM) - ENG - Promotional",
    tenant: "SM", lang: "ENG", type: "Promotional",
    layout: 'letterheadSM',
    // Letterhead form and header with its own builder (buildLetterheadSMMjml),
    // whose footer sits inside the card. No banner image: the logo sits in the
    // header row (letterhead.logoUrl) beside a "Call Now" phone. The CTA module stays.
    ctaBackgroundColor: "#1A1818",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    // No unsubscribeHtml / disclosureHtml on purpose: the legal copy and the
    // {{{unsubscribe}}} link come from letterhead.footer.legalHtml, rendered
    // inside the card by buildLetterheadSMMjml.
    letterhead: {
      colors: {
        ink: "#1A1818",     // logo black — card top border, 2px rule, headline, body, phone
        accent: "#EB150D",  // logo red — 1px rule under the 2px one
        muted: "#6b6b6b",   // "Call Now" label, signature lines, legal block
        canvas: "#F4F2EE"   // page background outside the white card
      },
      // 1561x552 file, cropped tight to the artwork; rendered at 200x71
      // (its own aspect ratio) so Outlook desktop doesn't stretch it.
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/b23e9e7c-2d32-42dc-8e32-84fbabb697d6/1561x552.png",
      logoAlt: "Sweeney Merrigan",
      logoWidth: 200,
      logoHeight: 71,
      logoPlaceholder: "SM logo",
      logoHref: "https://www.sweeneymerrigan.com",
      contactLabel: "Call Now",
      phone: "(617) 391-9001",
      signoff: "Sincerely,",
      // Fixed config, not a form field. Same block on all four Sweeney Merrigan entries
      // (Spanish title on the ESP Turn Down only; the ESP Promotional keeps firm branding English).
      signature: "Marvin",
      // Lines under the signature; phone numbers auto-link. No logo here by design.
      signatureLines: [
        "Client Care Manager",
        "Sweeney Merrigan Personal Injury Lawyers",
        "(617) 391-9001"
      ],
      // The "2c" footer, rendered inside the card under the signature (buildLetterheadSMMjml).
      // Fixed brand copy: no form fields.
      footer: {
        ruleColor: "#E6E2DC",   // 1px rule between the signature and the footer
        recognizedLabel: "Recognized by",
        // Hotlinked from sweeneymerrigan.com for now; swapping each url for a SendGrid
        // CDN copy is a config-only edit. width / height = 30px tall at each file's own
        // aspect ratio (300x91, 300x119, 300x92) so Outlook desktop doesn't render them
        // at natural size. Plain URLs: no REPLACE_ placeholder handling (IDEA-013 Q4).
        badges: [
          { url: "https://www.sweeneymerrigan.com/wp-content/uploads/2025/09/Best-Lawyers-Firm-Logos-300x91.jpg", alt: "Best Lawyers", width: 99, height: 30 },
          { url: "https://www.sweeneymerrigan.com/wp-content/uploads/2025/09/big-Super-Lawyers-Mobile_1588086942-300x119.gif", alt: "Super Lawyers", width: 76, height: 30 },
          { url: "https://www.sweeneymerrigan.com/wp-content/uploads/2025/09/BBB-A-Accreditted-Logo-copy-scaleds-300x92.jpg", alt: "BBB A+ Accredited", width: 98, height: 30 }
        ],
        proofLine: "Over $84 million recovered in a single case. 100+ years of combined experience. 250+ Google reviews.",
        linkLabel: "See case results",
        linkUrl: "https://www.sweeneymerrigan.com/about-our-law-firm/case-results/",
        // Trusted config HTML (same contract as disclosureHtml). The unsubscribe link is last and uses colors.ink.
        legalHtml: `
          <p style="margin:0 0 6px 0;">You have received this email because you contacted Sweeney Merrigan to represent you in a potential {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
          <p style="margin:0 0 6px 0;">This message was sent to: {{Client.Email}}<br>This message was sent by: Sweeney Merrigan Personal Injury Lawyers, 268 Summer Street, LL, Boston, MA 02210</p>
          <p style="margin:0;"><a href="{{{unsubscribe}}}" style="color:#1A1818;text-decoration:underline;">Unsubscribe</a></p>
        `
      }
    }
  },
  sweeneyMerriganEs: {
    name: "Sweeney Merrigan (SM) - ESP - Promotional",
    tenant: "SM", lang: "ESP", type: "Promotional",
    layout: 'letterheadSM',
    // Spanish-language clone of sweeneyMerrigan (same builder, palette, logo, badges and
    // links). Copy from the firm's "Email Template - Traducción Spanish (MX)" doc. Firm
    // branding stays English: the sign-off seed, signature block, "Personal Injury
    // Lawyers" in the sent-by line and the badge alts. Only the header label, footer
    // label / proof line / link label and legal block are translated.
    ctaBackgroundColor: "#1A1818",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    // No unsubscribeHtml / disclosureHtml on purpose (same contract as sweeneyMerrigan).
    letterhead: {
      colors: {
        ink: "#1A1818",
        accent: "#EB150D",
        muted: "#6b6b6b",
        canvas: "#F4F2EE"
      },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/b23e9e7c-2d32-42dc-8e32-84fbabb697d6/1561x552.png",
      logoAlt: "Sweeney Merrigan",
      logoWidth: 200,
      logoHeight: 71,
      logoPlaceholder: "SM logo",
      logoHref: "https://www.sweeneymerrigan.com",
      contactLabel: "Llame ahora",
      phone: "(617) 391-9001",
      signoff: "Sincerely,",
      signature: "Marvin",
      signatureLines: [
        "Client Care Manager",
        "Sweeney Merrigan Personal Injury Lawyers",
        "(617) 391-9001"
      ],
      // proofLine, linkLabel and recognizedLabel pass through escapeHtml, so they hold
      // literal UTF-8 characters; only legalHtml is trusted HTML and uses entities.
      footer: {
        ruleColor: "#E6E2DC",
        recognizedLabel: "Reconocidos por",
        badges: [
          { url: "https://www.sweeneymerrigan.com/wp-content/uploads/2025/09/Best-Lawyers-Firm-Logos-300x91.jpg", alt: "Best Lawyers", width: 99, height: 30 },
          { url: "https://www.sweeneymerrigan.com/wp-content/uploads/2025/09/big-Super-Lawyers-Mobile_1588086942-300x119.gif", alt: "Super Lawyers", width: 76, height: 30 },
          { url: "https://www.sweeneymerrigan.com/wp-content/uploads/2025/09/BBB-A-Accreditted-Logo-copy-scaleds-300x92.jpg", alt: "BBB A+ Accredited", width: 98, height: 30 }
        ],
        proofLine: "Más de $84 millones recuperados en un solo caso. Más de 100 años de experiencia combinada. Más de 250 opiniones en Google.",
        linkLabel: "Ver resultados de casos",
        linkUrl: "https://www.sweeneymerrigan.com/about-our-law-firm/case-results/",
        // No {{CaseType.FriendlyName}}: the case-type value is English and would land mid-sentence.
        legalHtml: `
          <p style="margin:0 0 6px 0;">Ud. ha recibido este correo electr&oacute;nico porque se puso en contacto con Sweeney Merrigan para que le represente en una posible reclamaci&oacute;n. Si ya no desea recibir estos mensajes, comun&iacute;quese con nosotros de inmediato.</p>
          <p style="margin:0 0 6px 0;">Este mensaje fue enviado a: {{Client.Email}}<br>Este mensaje fue enviado por: Sweeney Merrigan Personal Injury Lawyers, 268 Summer Street, LL, Boston, MA 02210</p>
          <p style="margin:0;"><a href="{{{unsubscribe}}}" style="color:#1A1818;text-decoration:underline;">Cancelar suscripci&oacute;n</a></p>
        `
      }
    }
  },
  sweeneyMerriganTransactional: {
    name: "Sweeney Merrigan (SM) - ENG - Transactional",
    tenant: "SM", lang: "ENG", type: "Transactional",
    layout: 'letterheadSM',
    // Transactional clone of sweeneyMerrigan (same palette, logo, phone and signature). No
    // promotional content: no award badges, proof line or results link, no unsubscribe
    // link, and the header label is neutral instead of "Call Now".
    ctaBackgroundColor: "#1A1818",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    letterhead: {
      colors: { ink: "#1A1818", accent: "#EB150D", muted: "#6b6b6b", canvas: "#F4F2EE" },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/b23e9e7c-2d32-42dc-8e32-84fbabb697d6/1561x552.png",
      logoAlt: "Sweeney Merrigan",
      logoWidth: 200,
      logoHeight: 71,
      logoPlaceholder: "SM logo",
      logoHref: "https://www.sweeneymerrigan.com",
      contactLabel: "Questions about your case?",
      phone: "(617) 391-9001",
      signoff: "Sincerely,",
      signature: "Marvin",
      signatureLines: [
        "Client Care Manager",
        "Sweeney Merrigan Personal Injury Lawyers",
        "(617) 391-9001"
      ],
      footer: {
        ruleColor: "#E6E2DC",
        badges: [],
        legalHtml: `
          <p style="margin:0 0 6px 0;">You have received this email because you hired Sweeney Merrigan to represent you in a {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
          <p style="margin:0;">This message was sent to: {{Client.Email}}<br>This message was sent by: Sweeney Merrigan Personal Injury Lawyers, 268 Summer Street, LL, Boston, MA 02210</p>
        `
      }
    }
  },
  sweeneyMerriganTransactionalEs: {
    name: "Sweeney Merrigan (SM) - ESP - Transactional",
    tenant: "SM", lang: "ESP", type: "Transactional",
    layout: 'letterheadSM',
    // Spanish clone of sweeneyMerriganTransactional (from sweeneyMerriganEs). Firm branding
    // stays English as in sweeneyMerriganEs; no {{CaseType.FriendlyName}} (the value is English).
    ctaBackgroundColor: "#1A1818",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    letterhead: {
      colors: { ink: "#1A1818", accent: "#EB150D", muted: "#6b6b6b", canvas: "#F4F2EE" },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/b23e9e7c-2d32-42dc-8e32-84fbabb697d6/1561x552.png",
      logoAlt: "Sweeney Merrigan",
      logoWidth: 200,
      logoHeight: 71,
      logoPlaceholder: "SM logo",
      logoHref: "https://www.sweeneymerrigan.com",
      contactLabel: "¿Preguntas sobre su caso?",
      phone: "(617) 391-9001",
      signoff: "Sincerely,",
      signature: "Marvin",
      signatureLines: [
        "Client Care Manager",
        "Sweeney Merrigan Personal Injury Lawyers",
        "(617) 391-9001"
      ],
      footer: {
        ruleColor: "#E6E2DC",
        badges: [],
        legalHtml: `
          <p style="margin:0 0 6px 0;">Ud. ha recibido este correo electr&oacute;nico porque contrat&oacute; a Sweeney Merrigan para que le represente en su reclamaci&oacute;n. Si ya no desea recibir estos mensajes, comun&iacute;quese con nosotros de inmediato.</p>
          <p style="margin:0;">Este mensaje fue enviado a: {{Client.Email}}<br>Este mensaje fue enviado por: Sweeney Merrigan Personal Injury Lawyers, 268 Summer Street, LL, Boston, MA 02210</p>
        `
      }
    }
  },
  sweeneyMerriganTurnDown: {
    name: "Sweeney Merrigan (SM) - ENG - Turn Down",
    tenant: "SM", lang: "ENG", type: "Turn Down",
    layout: 'turndown',
    // Same format as lernerRoweTurnDown (canvas footer, not the in-card letterheadSM footer)
    // with sweeneyMerrigan's header assets. The disclosure is that entry's legalHtml split
    // into the standard four lines. Turn-downs carry no unsubscribe link.
    ctaBackgroundColor: "#1A1818",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">You have received this email because you contacted Sweeney Merrigan to represent you in a potential {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
      <p style="margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">This message was sent by: Sweeney Merrigan Personal Injury Lawyers</p>
      <p style="margin:0;">268 Summer Street, LL, Boston, MA 02210</p>
    `,
    letterhead: {
      colors: {
        ink: "#1A1818",
        accent: "#EB150D",
        muted: "#6b6b6b",
        canvas: "#F4F2EE"
      },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/b23e9e7c-2d32-42dc-8e32-84fbabb697d6/1561x552.png",
      logoAlt: "Sweeney Merrigan",
      logoWidth: 200,
      logoHeight: 71,
      logoPlaceholder: "SM logo",
      logoHref: "https://www.sweeneymerrigan.com",
      contactLabel: "Call Now",
      phone: "(617) 391-9001",
      signoff: "Take care,",
      signature: "Marvin",
      signatureLines: [
        "Client Care Manager",
        "Sweeney Merrigan Personal Injury Lawyers",
        "(617) 391-9001"
      ]
    },
    turndown: turndownConfig({ firm: "Sweeney Merrigan", phone: "(617) 391-9001" })
  },
  sweeneyMerriganTurnDownEs: {
    name: "Sweeney Merrigan (SM) - ESP - Turn Down",
    tenant: "SM", lang: "ESP", type: "Turn Down",
    layout: 'turndown',
    // Spanish clone of sweeneyMerriganTurnDown. The disclosure is sweeneyMerriganEs's legal lines
    // split into the standard four lines, without the unsubscribe link. No Spanish line: the
    // header is the English entry's, with the label translated.
    ctaBackgroundColor: "#1A1818",
    ctaTextColor: "#ffffff",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">Ud. ha recibido este correo electr&oacute;nico porque se puso en contacto con Sweeney Merrigan para que le represente en una posible reclamaci&oacute;n. Si ya no desea recibir estos mensajes, comun&iacute;quese con nosotros de inmediato.</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado a: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado por: Sweeney Merrigan Personal Injury Lawyers</p>
      <p style="margin:0;">268 Summer Street, LL, Boston, MA 02210</p>
    `,
    letterhead: {
      colors: {
        ink: "#1A1818",
        accent: "#EB150D",
        muted: "#6b6b6b",
        canvas: "#F4F2EE"
      },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/b23e9e7c-2d32-42dc-8e32-84fbabb697d6/1561x552.png",
      logoAlt: "Sweeney Merrigan",
      logoWidth: 200,
      logoHeight: 71,
      logoPlaceholder: "SM logo",
      logoHref: "https://www.sweeneymerrigan.com",
      contactLabel: "Llame ahora",
      phone: "(617) 391-9001",   // main line; SM has no Spanish line (README "Spanish phone lines")
      signoff: "Atentamente,",
      signature: "Marvin",
      signatureLines: [
        "Gerente de Atención al Cliente",
        "Sweeney Merrigan Personal Injury Lawyers",
        "(617) 391-9001"
      ]
    },
    turndown: turndownConfigEs({ firm: "Sweeney Merrigan", phone: "(617) 391-9001" })
  },
  sweetJames: {
    name: "Sweet James (SJ) - ENG - Promotional",
    tenant: "SJ", lang: "ENG", type: "Promotional",
    layout: 'letterheadSM',
    // Based on sweeneyMerrigan's letterheadSM format. Body copy, sign-off, signature and proof
    // line are near-black (colors.text); navy ink stays on the bars, headline and links.
    // Navy headerBand because the logo is
    // white artwork on transparent; no badge row (no awards on the results page); proof
    // line and disclaimer from sweetjames.com/results (confirm with legal).
    ctaBackgroundColor: "#F9E800",
    ctaTextColor: "#000000",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    // No unsubscribeHtml / disclosureHtml (letterheadSM contract: legal copy lives in footer.legalHtml).
    letterhead: {
      colors: { ink: "#0A1254", text: "#222222", accent: "#F9E800", muted: "#6b6b6b", canvas: "#F0F2FA" },
      headerBand: { background: "#0A1254", labelColor: "#FFFFFF", phoneColor: "#F9E800" },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/eec3e1a5-bc06-4b91-9b6a-622439db496e/1200x370.png",
      logoAlt: "Sweet James Accident Attorneys",
      logoWidth: 200,
      logoHeight: 62,
      logoPlaceholder: "SJ logo",
      logoHref: "https://sweetjames.com",
      contactLabel: "Get Help Now. Open 24/7",
      phone: "(800) 900-0000",
      signoff: "Sincerely,",
      // The signature is fixed config, not a form field. Same block on every Sweet James entry.
      signature: "Marvin",
      signatureLines: [
        "Client Care Manager",
        "Sweet James Accident Attorneys",
        "(800) 900-0000"
      ],
      footer: {
        ruleColor: "#D0D5E8",
        badges: [],
        proofLine: "Over $1 billion recovered for clients, including a $22.75 million jury verdict in a wrongful death case.",
        linkLabel: "See case results",
        linkUrl: "https://sweetjames.com/results/",
        legalHtml: `
          <p style="margin:0 0 6px 0;">You have received this email because you contacted Sweet James to represent you in a potential {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
          <p style="margin:0 0 6px 0;">Attorney Advertising. Past results do not guarantee future outcomes; each case is unique and results depend on the specific facts and legal claims. Not all cases result in a recovery. Offices throughout the country including Los Angeles (B. Taghavi); Las Vegas (N. Hagen); Phoenix (D. Catanese); Atlanta (A. McCumber).</p>
          <p style="margin:0 0 6px 0;">This message was sent to: {{Client.Email}}<br>This message was sent by: Sweet James Accident Attorneys, 4220 Von Karman Ave, Suite 200, Newport Beach, CA 92660</p>
          <p style="margin:0;"><a href="{{{unsubscribe}}}" style="color:#0A1254;text-decoration:underline;">Unsubscribe</a></p>
        `
      }
    }
  },
  sweetJamesEs: {
    name: "Sweet James (SJ) - ESP - Promotional",
    tenant: "SJ", lang: "ESP", type: "Promotional",
    layout: 'letterheadSM',
    // Spanish clone of sweetJames (same builder, palette, logo and band). Firm name stays
    // English in the signature lines. proofLine / linkLabel are escaped (literal UTF-8);
    // only legalHtml is trusted HTML and uses entities.
    ctaBackgroundColor: "#F9E800",
    ctaTextColor: "#000000",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    letterhead: {
      colors: { ink: "#0A1254", text: "#222222", accent: "#F9E800", muted: "#6b6b6b", canvas: "#F0F2FA" },
      headerBand: { background: "#0A1254", labelColor: "#FFFFFF", phoneColor: "#F9E800" },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/eec3e1a5-bc06-4b91-9b6a-622439db496e/1200x370.png",
      logoAlt: "Sweet James Accident Attorneys",
      logoWidth: 200,
      logoHeight: 62,
      logoPlaceholder: "SJ logo",
      logoHref: "https://abogado.sweetjames.com/",
      contactLabel: "Obtenga ayuda ahora. Abierto las 24 horas",
      phone: "(800) 900-0000",
      signoff: "Atentamente,",
      signature: "Marvin",
      signatureLines: [
        "Gerente de Atención al Cliente",
        "Sweet James Accident Attorneys",
        "(800) 900-0000"
      ],
      footer: {
        ruleColor: "#D0D5E8",
        badges: [],
        proofLine: "Más de $1 mil millones recuperados para nuestros clientes, incluido un veredicto del jurado de $22.75 millones en un caso de muerte por negligencia.",
        linkLabel: "Ver resultados de casos",
        linkUrl: "https://abogado.sweetjames.com/resultados/",
        // No {{CaseType.FriendlyName}}: the case-type value is English and would land mid-sentence.
        legalHtml: `
          <p style="margin:0 0 6px 0;">Ud. ha recibido este correo electr&oacute;nico porque se puso en contacto con Sweet James para que le represente en una posible reclamaci&oacute;n. Si ya no desea recibir estos mensajes, comun&iacute;quese con nosotros de inmediato.</p>
          <p style="margin:0 0 6px 0;">Publicidad de abogados. Los resultados anteriores no garantizan resultados futuros; cada caso es &uacute;nico y los resultados dependen de los hechos espec&iacute;ficos y las reclamaciones legales. No todos los casos resultan en una compensaci&oacute;n. Oficinas en todo el pa&iacute;s, incluidas Los &Aacute;ngeles (B. Taghavi); Las Vegas (N. Hagen); Phoenix (D. Catanese); Atlanta (A. McCumber).</p>
          <p style="margin:0 0 6px 0;">Este mensaje fue enviado a: {{Client.Email}}<br>Este mensaje fue enviado por: Sweet James Accident Attorneys, 4220 Von Karman Ave, Suite 200, Newport Beach, CA 92660</p>
          <p style="margin:0;"><a href="{{{unsubscribe}}}" style="color:#0A1254;text-decoration:underline;">Cancelar suscripci&oacute;n</a></p>
        `
      }
    }
  },
  sweetJamesTransactional: {
    name: "Sweet James (SJ) - ENG - Transactional",
    tenant: "SJ", lang: "ENG", type: "Transactional",
    layout: 'letterheadSM',
    // Transactional variant of sweetJames for signed clients (case updates, document
    // requests). Same palette, logo and band. No promotional content: the footer has no
    // proofLine / link, no "Attorney Advertising" disclaimer and no unsubscribe link (an
    // unsubscribe would suppress later case mail). Header label is neutral, not "Get Help Now".
    ctaBackgroundColor: "#F9E800",
    ctaTextColor: "#000000",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    letterhead: {
      colors: { ink: "#0A1254", text: "#222222", accent: "#F9E800", muted: "#6b6b6b", canvas: "#F0F2FA" },
      headerBand: { background: "#0A1254", labelColor: "#FFFFFF", phoneColor: "#F9E800" },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/eec3e1a5-bc06-4b91-9b6a-622439db496e/1200x370.png",
      logoAlt: "Sweet James Accident Attorneys",
      logoWidth: 200,
      logoHeight: 62,
      logoPlaceholder: "SJ logo",
      logoHref: "https://sweetjames.com",
      contactLabel: "Questions about your case?",
      phone: "(800) 900-0000",
      signoff: "Sincerely,",
      signature: "Marvin",
      signatureLines: [
        "Client Care Manager",
        "Sweet James Accident Attorneys",
        "(800) 900-0000"
      ],
      footer: {
        ruleColor: "#D0D5E8",
        badges: [],
        legalHtml: `
          <p style="margin:0 0 6px 0;">You have received this email because you hired Sweet James to represent you in a {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
          <p style="margin:0;">This message was sent to: {{Client.Email}}<br>This message was sent by: Sweet James Accident Attorneys, 4220 Von Karman Ave, Suite 200, Newport Beach, CA 92660</p>
        `
      }
    }
  },
  sweetJamesTransactionalEs: {
    name: "Sweet James (SJ) - ESP - Transactional",
    tenant: "SJ", lang: "ESP", type: "Transactional",
    layout: 'letterheadSM',
    // Spanish clone of sweetJamesTransactional. Firm name stays English in the signature
    // lines; legalHtml is trusted HTML and uses entities; no {{CaseType.FriendlyName}}
    // (the value is English).
    ctaBackgroundColor: "#F9E800",
    ctaTextColor: "#000000",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    letterhead: {
      colors: { ink: "#0A1254", text: "#222222", accent: "#F9E800", muted: "#6b6b6b", canvas: "#F0F2FA" },
      headerBand: { background: "#0A1254", labelColor: "#FFFFFF", phoneColor: "#F9E800" },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/eec3e1a5-bc06-4b91-9b6a-622439db496e/1200x370.png",
      logoAlt: "Sweet James Accident Attorneys",
      logoWidth: 200,
      logoHeight: 62,
      logoPlaceholder: "SJ logo",
      logoHref: "https://abogado.sweetjames.com/",
      contactLabel: "¿Preguntas sobre su caso?",
      phone: "(800) 900-0000",
      signoff: "Atentamente,",
      signature: "Marvin",
      signatureLines: [
        "Gerente de Atención al Cliente",
        "Sweet James Accident Attorneys",
        "(800) 900-0000"
      ],
      footer: {
        ruleColor: "#D0D5E8",
        badges: [],
        legalHtml: `
          <p style="margin:0 0 6px 0;">Ud. ha recibido este correo electr&oacute;nico porque contrat&oacute; a Sweet James para que le represente en su reclamaci&oacute;n. Si ya no desea recibir estos mensajes, comun&iacute;quese con nosotros de inmediato.</p>
          <p style="margin:0;">Este mensaje fue enviado a: {{Client.Email}}<br>Este mensaje fue enviado por: Sweet James Accident Attorneys, 4220 Von Karman Ave, Suite 200, Newport Beach, CA 92660</p>
        `
      }
    }
  },
  sweetJamesTurnDown: {
    name: "Sweet James (SJ) - ENG - Turn Down",
    tenant: "SJ", lang: "ENG", type: "Turn Down",
    layout: 'turndown',
    // Same format as lernerRoweTurnDown / parrishDevaughnTurnDown with sweetJames' header assets:
    // the navy headerBand (the logo is white artwork) and colors.text for the running text. The
    // disclosure is sweetJames' first legal line plus the sent-to / sent-by lines, split into the
    // standard four lines, without the advertising disclaimer or unsubscribe link.
    ctaBackgroundColor: "#F9E800",
    ctaTextColor: "#000000",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">You have received this email because you contacted Sweet James to represent you in a potential {{CaseType.FriendlyName}} claim. If you no longer wish to receive these messages, please contact us immediately.</p>
      <p style="margin:0 0 4px 0;">This message was sent to: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">This message was sent by: Sweet James Accident Attorneys</p>
      <p style="margin:0;">4220 Von Karman Ave, Suite 200, Newport Beach, CA 92660</p>
    `,
    letterhead: {
      colors: { ink: "#0A1254", text: "#222222", accent: "#F9E800", muted: "#6b6b6b", canvas: "#F0F2FA" },
      headerBand: { background: "#0A1254", labelColor: "#FFFFFF", phoneColor: "#F9E800" },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/eec3e1a5-bc06-4b91-9b6a-622439db496e/1200x370.png",
      logoAlt: "Sweet James Accident Attorneys",
      logoWidth: 200,
      logoHeight: 62,
      logoPlaceholder: "SJ logo",
      logoHref: "https://sweetjames.com",
      contactLabel: "Call Now",
      phone: "(800) 900-0000",
      signoff: "Take care,",
      signature: "Marvin",
      signatureLines: [
        "Client Care Manager",
        "Sweet James Accident Attorneys",
        "(800) 900-0000"
      ]
    },
    turndown: turndownConfig({ firm: "Sweet James", phone: "(800) 900-0000" })
  },
  sweetJamesTurnDownEs: {
    name: "Sweet James (SJ) - ESP - Turn Down",
    tenant: "SJ", lang: "ESP", type: "Turn Down",
    layout: 'turndown',
    // Spanish clone of sweetJamesTurnDown. The disclosure is sweetJamesEs's first legal line plus
    // the sent-to / sent-by lines (no case-type token, as in sweetJamesEs). No Spanish line: the
    // phone is the main line. Logo links to the Spanish site, as in sweetJamesEs.
    ctaBackgroundColor: "#F9E800",
    ctaTextColor: "#000000",
    ctaMicrocopyFontSize: DEFAULT_CTA_MICROCOPY_FONT_SIZE,
    ctaMicrocopyColor: DEFAULT_CTA_MICROCOPY_COLOR,
    disclosureHtml: `
      <p style="margin:0 0 10px 0;">Ud. ha recibido este correo electr&oacute;nico porque se puso en contacto con Sweet James para que le represente en una posible reclamaci&oacute;n. Si ya no desea recibir estos mensajes, comun&iacute;quese con nosotros de inmediato.</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado a: {{Client.Email}}</p>
      <p style="margin:0 0 4px 0;">Este mensaje fue enviado por: Sweet James Accident Attorneys</p>
      <p style="margin:0;">4220 Von Karman Ave, Suite 200, Newport Beach, CA 92660</p>
    `,
    letterhead: {
      colors: { ink: "#0A1254", text: "#222222", accent: "#F9E800", muted: "#6b6b6b", canvas: "#F0F2FA" },
      headerBand: { background: "#0A1254", labelColor: "#FFFFFF", phoneColor: "#F9E800" },
      logoUrl: "https://cdn.mcauto-images-production.sendgrid.net/53a6f228e7d10c92/eec3e1a5-bc06-4b91-9b6a-622439db496e/1200x370.png",
      logoAlt: "Sweet James Accident Attorneys",
      logoWidth: 200,
      logoHeight: 62,
      logoPlaceholder: "SJ logo",
      logoHref: "https://abogado.sweetjames.com/",
      contactLabel: "Llame ahora",
      phone: "(800) 900-0000",   // main line; SJ has no Spanish line (README "Spanish phone lines")
      signoff: "Atentamente,",
      signature: "Marvin",
      signatureLines: [
        "Gerente de Atención al Cliente",
        "Sweet James Accident Attorneys",
        "(800) 900-0000"
      ]
    },
    turndown: turndownConfigEs({ firm: "Sweet James", phone: "(800) 900-0000" })
  }
};
// ============================================================
