/* LAW MADE SIMPLE - CONTENT UPGRADE */
(function () {
  "use strict";

  const installedKey = "LMS_CONTENT_UPGRADE_INSTALLED";

  if (localStorage.getItem(installedKey) === "yes") {
    console.log("Content upgrade already installed.");
    return;
  }

  function getData(key) {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      return Array.isArray(data) ? data : [];
    } catch (error) {
      return [];
    }
  }

  const units = getData("lexkenyaUnits");
  const notes = getData("lexkenyaNotes");
  const cases = getData("lexkenyaCases");
  const laws = getData("lexkenyaLegislation");

  const timestamp = Date.now();

  function findUnit(unitName) {
    return units.find(unit =>
      String(unit.name || unit.title || "").toLowerCase() ===
      unitName.toLowerCase()
    );
  }

  /* =========================
     LAW NOTES
  ========================= */

  const chapterNotes = [
    {
      unit: "Law of Contract",
      title: "Contract Formation and Practical Examples",
      content: `
LAW OF CONTRACT - REVISION NOTES

1. OFFER
An offer is a clear proposal made by one party to another.

Example:
A offers to sell a laptop to B for KSh 50,000.
B must accept the offer for an agreement to arise.

2. ACCEPTANCE
Acceptance must generally correspond with the offer and be communicated according to applicable law.

3. CONSIDERATION
Consideration is something of legal value exchanged between parties.

Example:
A agrees to repair B's fence.
B agrees to pay A KSh 10,000.

4. INVITATION TO TREAT
A shop display is generally an invitation to customers to make offers.

5. BREACH OF CONTRACT
A breach occurs when a party fails to perform a contractual obligation.

6. REMEDIES
Possible remedies include damages, specific performance, rescission or injunctions, depending on the facts and law.

REVISION QUESTIONS
- Define a contract.
- Explain offer and acceptance.
- What is consideration?
- Explain breach of contract.
- Discuss remedies for breach.
`
    },

    {
      unit: "Law of Tort",
      title: "Negligence and Practical Examples",
      content: `
LAW OF TORT - NEGLIGENCE

Negligence generally involves:
1. Duty of care
2. Breach of duty
3. Causation
4. Damage

EXAMPLE 1: ROAD ACCIDENT
A driver speeds and hits a pedestrian.
Consider duty, breach, causation and damage.

EXAMPLE 2: SHOP ACCIDENT
A supermarket leaves a slippery floor unattended.
A customer falls and is injured.

EXAMPLE 3: MEDICAL NEGLIGENCE
A patient alleges that a healthcare professional failed to meet the applicable standard of care.

EXAMPLE 4: DEFAMATION
A person publishes a false allegation that harms another person's reputation.

EXAMPLE 5: NUISANCE
A factory creates excessive noise that interferes with a neighbour's enjoyment of property.

REVISION QUESTIONS
- Define negligence.
- Explain duty of care.
- What is contributory negligence?
- Explain the tort of defamation.
`
    },

    {
      unit: "Constitutional Law",
      title: "The Constitution and Bill of Rights",
      content: `
CONSTITUTIONAL LAW - KENYA

The Constitution of Kenya, 2010 is the supreme law.

ARTICLE 2
Constitutional supremacy.

ARTICLE 10
National values and principles of governance.

ARTICLE 27
Equality and freedom from discrimination.

ARTICLE 35
Access to information.

ARTICLE 47
Fair administrative action.

ARTICLE 50
Fair hearing.

ARTICLE 24
Limitation of rights.

PRACTICAL EXAMPLE
A public authority cancels a person's licence without a fair process.
Consider Article 47 and the Fair Administrative Action Act.

REVISION QUESTIONS
- Explain constitutional supremacy.
- Discuss Article 27.
- Explain fair administrative action.
- What is the importance of Article 50?
`
    },

    {
      unit: "Criminal Law",
      title: "Criminal Responsibility",
      content: `
CRIMINAL LAW - REVISION NOTES

Criminal responsibility depends on the elements of the particular offence.

ACTUS REUS
The prohibited act or omission.

MENS REA
The required mental element.

PRESUMPTION OF INNOCENCE
Article 50(2)(a) of the Constitution protects the presumption of innocence.

BURDEN OF PROOF
The prosecution generally must prove guilt beyond reasonable doubt.

SELF-DEFENCE
Consider whether the force used was legally justified in the circumstances.

PRACTICAL EXAMPLE
A person intentionally damages another person's property.
Identify the offence, actus reus, mens rea and possible defences.

REVISION QUESTIONS
- Define actus reus.
- Define mens rea.
- Explain the presumption of innocence.
- What is self-defence?
`
    },

    {
      unit: "Evidence Law",
      title: "Evidence and Burden of Proof",
      content: `
EVIDENCE LAW - REVISION NOTES

RELEVANCE
Evidence must be relevant to the issue before the court.

HEARSAY
A statement made outside court may raise hearsay concerns when offered to prove its truth.

BURDEN OF PROOF
The party asserting a fact generally has responsibility to prove it, subject to applicable rules.

CIVIL STANDARD
Balance of probabilities.

CRIMINAL STANDARD
Beyond reasonable doubt.

DOCUMENTARY EVIDENCE
Documents must satisfy applicable admissibility and authenticity requirements.

REVISION QUESTIONS
- Define relevant evidence.
- Explain hearsay.
- Compare civil and criminal standards.
- Explain burden of proof.
`
    },

    {
      unit: "Land Law",
      title: "Land Ownership and Transactions",
      content: `
LAND LAW - REVISION NOTES

LAND REGISTRATION
Registration is important in establishing legal interests in land, subject to the applicable law.

LAND SALE
A land transaction may require formal written agreements, signatures and other legal requirements.

LEASE
A lease gives a tenant rights to use property under agreed terms.

ENCROACHMENT
A neighbour unlawfully occupies or builds on another person's land.

PRACTICAL EXAMPLE
A buyer intends to purchase land.
The buyer should undertake due diligence, including title searches, boundaries and relevant consents.

REVISION QUESTIONS
- Explain land registration.
- What is a lease?
- Explain encroachment.
- Discuss land sale formalities.
`
    },

    {
      unit: "Law of Succession",
      title: "Inheritance and Estate Administration",
      content: `
LAW OF SUCCESSION - REVISION NOTES

SUCCESSION
Succession concerns the transfer and administration of a deceased person's estate.

TESTATE SUCCESSION
The deceased leaves a valid will.

INTESTATE SUCCESSION
The deceased dies without a valid will.

DEPENDANTS
The Law of Succession Act provides rules relating to dependants.

ESTATE ADMINISTRATION
An administrator manages the estate in accordance with the law and grant.

PRACTICAL EXAMPLE
A person dies without a will.
The applicable statutory distribution rules must be determined from the family circumstances and estate.

REVISION QUESTIONS
- Define succession.
- Distinguish testate and intestate succession.
- Explain estate administration.
- Who may qualify as a dependant?
`
    },

    {
      unit: "Administrative Law",
      title: "Judicial Review and Administrative Action",
      content: `
ADMINISTRATIVE LAW - REVISION NOTES

Administrative law controls the exercise of public power.

JUDICIAL REVIEW
A court reviews the legality of administrative decisions.

ULTRA VIRES
An authority acts beyond its legal powers.

BIAS
A decision-maker may be disqualified where the applicable test for bias is met.

FAIR ADMINISTRATIVE ACTION
Article 47 protects lawful, reasonable and procedurally fair administrative action.

PRACTICAL EXAMPLE
A licensing authority revokes a licence without giving the affected person an opportunity to respond.
Consider legality, procedure and available remedies.

REVISION QUESTIONS
- Define judicial review.
- Explain ultra vires.
- What is administrative fairness?
- Explain the purpose of judicial review.
`
    }
  ];

  let notesAdded = 0;

  chapterNotes.forEach((chapter, index) => {
    const unit = findUnit(chapter.unit);

    if (!unit) {
      console.warn("Unit not found:", chapter.unit);
      return;
    }

    const alreadyExists = notes.some(note =>
      String(note.unitId) === String(unit.id) &&
      String(note.title || "").toLowerCase() ===
      chapter.title.toLowerCase()
    );

    if (alreadyExists) return;

    notes.push({
      id: "upgrade-note-" + index,
      unitId: unit.id,
      chapter: "Revision Notes",
      title: chapter.title,
      content: chapter.content,
      keyPrinciples: [
        "Identify the legal issue.",
        "State the applicable rule.",
        "Apply the rule to the facts.",
        "Reach a reasoned conclusion."
      ],
      legislation: [],
      cases: [],
      examples: chapter.content,
      revisionQuestions: [
        "Identify the legal issues.",
        "Explain the relevant legal principles.",
        "Apply the law to a practical example."
      ],
      createdAt: timestamp,
      updatedAt: timestamp
    });

    notesAdded++;
  });

  /* =========================
     CASE LAW
  ========================= */

  const casePack = [
    {
      name: "Giella v Cassman Brown [1973] EA 358",
      court: "East African Court of Appeal",
      issue: "Principles governing interlocutory injunctions.",
      principle:
        "The traditional test considers a prima facie case, irreparable injury and, where appropriate, the balance of convenience. Read alongside later Kenyan jurisprudence."
    },
    {
      name: "Mrao Ltd v First American Bank of Kenya Ltd [2003] eKLR",
      court: "Court of Appeal",
      issue: "Meaning of a prima facie case.",
      principle:
        "Explained the concept of a prima facie case in the context of interlocutory relief."
    },
    {
      name: "Mitu-Bell Welfare Society v Kenya Airports Authority [2021] KESC 34",
      court: "Supreme Court of Kenya",
      issue: "Evictions and constitutional remedies.",
      principle:
        "Discussed constitutional protections relating to forced evictions and remedies."
    },
    {
      name: "Raila Amolo Odinga v IEBC [2017] eKLR",
      court: "Supreme Court of Kenya",
      issue: "Presidential election petition.",
      principle:
        "A landmark judgment concerning electoral processes, constitutional compliance and election law."
    },
    {
      name: "Donoghue v Stevenson [1932] AC 562",
      court: "House of Lords",
      issue: "Duty of care in negligence.",
      principle:
        "Established the neighbour principle as a foundation of modern negligence law."
    }
  ];

  let casesAdded = 0;

  casePack.forEach((caseItem, index) => {
    const exists = cases.some(existing =>
      String(existing.name || "").toLowerCase() ===
      caseItem.name.toLowerCase()
    );

    if (exists) return;

    cases.push({
      id: "upgrade-case-" + index,
      ...caseItem,
      createdAt: timestamp
    });

    casesAdded++;
  });

  /* =========================
     LEGISLATION
  ========================= */

  const legislationPack = [
    {
      name: "Constitution of Kenya, 2010",
      section: "Article 2",
      provision: "Constitutional supremacy.",
      explanation:
        "The Constitution is the supreme law of Kenya."
    },
    {
      name: "Constitution of Kenya, 2010",
      section: "Article 10",
      provision: "National values and principles of governance.",
      explanation:
        "Includes rule of law, participation, human dignity, integrity and accountability."
    },
    {
      name: "Constitution of Kenya, 2010",
      section: "Article 27",
      provision: "Equality and freedom from discrimination.",
      explanation:
        "Guarantees equality before the law and protection against discrimination."
    },
    {
      name: "Constitution of Kenya, 2010",
      section: "Article 47",
      provision: "Fair administrative action.",
      explanation:
        "Administrative action must be lawful, reasonable and procedurally fair."
    },
    {
      name: "Constitution of Kenya, 2010",
      section: "Article 50",
      provision: "Right to a fair hearing.",
      explanation:
        "Provides protections relating to fair hearings and criminal proceedings."
    },
    {
      name: "Fair Administrative Action Act, 2015",
      section: "Section 4",
      provision: "Procedural fairness.",
      explanation:
        "Provides standards for fair administrative action. Check the exact applicable provisions."
    },
    {
      name: "Employment Act, 2007",
      section: "Sections 41, 43 and 45",
      provision: "Termination of employment.",
      explanation:
        "Study procedural fairness, reasons for termination and unfair termination."
    },
    {
      name: "Evidence Act, Cap. 80",
      section: "Sections 107-109",
      provision: "Burden of proof.",
      explanation:
        "Study the legal rules concerning proof of facts and applicable burdens."
    }
  ];

  let lawsAdded = 0;

  legislationPack.forEach((law, index) => {
    const exists = laws.some(existing =>
      String(existing.name || "").toLowerCase() ===
        law.name.toLowerCase() &&
      String(existing.section || "").toLowerCase() ===
        law.section.toLowerCase()
    );

    if (exists) return;

    laws.push({
      id: "upgrade-law-" + index,
      ...law,
      createdAt: timestamp
    });

    lawsAdded++;
  });

  /* =========================
     SAVE CONTENT
  ========================= */

  localStorage.setItem("lexkenyaNotes", JSON.stringify(notes));
  localStorage.setItem("lexkenyaCases", JSON.stringify(cases));
  localStorage.setItem(
    "lexkenyaLegislation",
    JSON.stringify(laws)
  );

  localStorage.setItem(installedKey, "yes");

  console.log("LAW MADE SIMPLE content upgrade complete.");
  console.log("Notes added:", notesAdded);
  console.log("Cases added:", casesAdded);
  console.log("Legislation added:", lawsAdded);

  alert(
    "LAW MADE SIMPLE upgraded!\n\n" +
    "Notes added: " + notesAdded + "\n" +
    "Cases added: " + casesAdded + "\n" +
    "Legislation added: " + lawsAdded
  );

  location.reload();

})();