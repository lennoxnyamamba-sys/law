/* ==========================================
   LAW MADE SIMPLE - SUPABASE CONNECTION
   ========================================== */

const SUPABASE_URL = "https://qshvkqbsedexrrihhsli.supabase.co";

const SUPABASE_KEY = "sb_publishable_9mw3cupQn8HwdaRRvvbRDg_FbxYbpe0";

const supabaseScript = document.createElement("script");
supabaseScript.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";

document.head.appendChild(supabaseScript);

let lawSupabase = null;

const lawSupabaseReady = new Promise((resolve, reject) => {
    const supabaseScript = document.createElement("script");

    supabaseScript.src =
        "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";

    supabaseScript.onload = function () {
        lawSupabase = window.supabase.createClient(
            SUPABASE_URL,
            SUPABASE_KEY
        );

        resolve(lawSupabase);
    };

    supabaseScript.onerror = function () {
        reject(new Error("Supabase failed to load."));
    };

    document.head.appendChild(supabaseScript);
});
"use strict";
/* ============================================================
   LAW MADE SIMPLE — COMPLETE REBUILD
   Kenyan Law Student Study Application
   PART 1 OF 4 — CORE, STORAGE, DESIGN AND CURRICULUM
   ============================================================ */

(function LAWMADEsimple() {
    if (window.LAW_MADE_SIMPLE_REBUILT) return;
    window.LAW_MADE_SIMPLE_REBUILT = true;
/* ==========================================
   LAW MADE SIMPLE - SUPABASE AUTHENTICATION
   ========================================== */

async function lawSupabaseLogin(email, password) {
    if (!lawSupabase) {
        throw new Error("Supabase is still loading. Please wait.");
    }

    const { data, error } = await lawSupabase.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) throw error;

    return data;
}

async function lawSupabaseLogout() {
    if (!lawSupabase) return;

    const { error } = await lawSupabase.auth.signOut();

    if (error) throw error;
}

async function lawSupabaseCurrentUser() {
    if (!lawSupabase) return null;

    const { data, error } = await lawSupabase.auth.getUser();

    if (error) return null;

    return data.user;
}
    /* ========================================================
       1. STORAGE — PRESERVE EXISTING APP DATA
       ======================================================== */

    const KEYS = {
        units: "lexkenyaUnits",
        notes: "lexkenyaNotes",
        cases: "lexkenyaCases",
        legislation: "lexkenyaLegislation",
        flashcards: "lexkenyaFlashcards",
        results: "lexkenyaResults",
        questions: "lexkenyaQuestions",
        completed: "lexkenyaCompletedTopics",
        pastPapers: "LMS_APP_PAST_PAPERS"
    };

    function readStore(key, fallback) {
        try {
            const value = JSON.parse(localStorage.getItem(key));
            return value === null ? fallback : value;
        } catch (error) {
            console.warn("Could not read:", key, error);
            return fallback;
        }
    }

    function saveStore(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error("Could not save:", key, error);
            toast("Storage error. Your browser may be full.", "error");
            return false;
        }
    }

    let units = readStore(KEYS.units, []);
    let notes = readStore(KEYS.notes, []);
    let cases = readStore(KEYS.cases, []);
    let legislation = readStore(KEYS.legislation, []);
    let flashcards = readStore(KEYS.flashcards, []);
    let results = readStore(KEYS.results, []);
    let questions = readStore(KEYS.questions, []);
    let completedTopics = readStore(KEYS.completed, []);
    let pastPapers = readStore(KEYS.pastPapers, []);

    if (!Array.isArray(units)) units = [];
    if (!Array.isArray(notes)) notes = [];
    if (!Array.isArray(cases)) cases = [];
    if (!Array.isArray(legislation)) legislation = [];
    if (!Array.isArray(flashcards)) flashcards = [];
    if (!Array.isArray(results)) results = [];
    if (!Array.isArray(questions)) questions = [];
    if (!Array.isArray(completedTopics)) completedTopics = [];
    if (!Array.isArray(pastPapers)) pastPapers = [];

    function saveAll() {
        saveStore(KEYS.units, units);
        saveStore(KEYS.notes, notes);
        saveStore(KEYS.cases, cases);
        saveStore(KEYS.legislation, legislation);
        saveStore(KEYS.flashcards, flashcards);
        saveStore(KEYS.results, results);
        saveStore(KEYS.questions, questions);
        saveStore(KEYS.completed, completedTopics);
        saveStore(KEYS.pastPapers, pastPapers);
    }

    /* ========================================================
       2. APPLICATION STATE
       ======================================================== */

    let currentPage = "dashboard";
    let activeUnitId = null;
    let activeTopicId = null;
    let activeQuiz = [];
    let quizIndex = 0;
    let quizAnswers = [];
    let quizSubmitted = false;
    let flashcardIndex = 0;
    let flashcardFlipped = false;
    let searchTerm = "";

    let editingNoteId = null;
    let editingCaseId = null;
    let editingLawId = null;
    let editingFlashcardId = null;

    let personalPDFDatabase = null;
    let activePDFUrl = null;

    /* ========================================================
       3. GENERAL HELPERS
       ======================================================== */

    function makeId(prefix = "lms") {
        return prefix + "-" + Date.now().toString(36) +
            "-" + Math.random().toString(36).slice(2, 9);
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    function formatDate(value) {
        if (!value) return "Date not recorded";
        return new Date(value).toLocaleDateString();
    }

    function toast(message, type = "success") {
        let element = document.getElementById("lmsToast");

        if (!element) {
            element = document.createElement("div");
            element.id = "lmsToast";
            document.body.appendChild(element);
        }

        element.className = "lms-toast " + type;
        element.textContent = message;
        element.style.display = "block";

        clearTimeout(element._timer);

        element._timer = setTimeout(() => {
            element.style.display = "none";
        }, 3500);
    }

    function setTitle(title) {
        const heading = document.getElementById("pageHeading");
        if (heading) heading.textContent = title;
    }

    function content() {
        return document.getElementById("appContent");
    }

    function setContent(html) {
        const host = content();
        if (host) host.innerHTML = html;
    }

    function markCompleted(topicId, checked) {
        const id = String(topicId);

        if (checked && !completedTopics.includes(id)) {
            completedTopics.push(id);
        }

        if (!checked) {
            completedTopics = completedTopics.filter(x => x !== id);
        }

        saveStore(KEYS.completed, completedTopics);
    }

    /* ========================================================
       4. APPLICATION DESIGN
       ======================================================== */

    function installStyles() {
        if (document.getElementById("lmsRebuiltStyles")) return;

        const style = document.createElement("style");
        style.id = "lmsRebuiltStyles";

        style.textContent = `
            :root {
                --lms-navy: #102b50;
                --lms-blue: #1d4770;
                --lms-gold: #c5a15a;
                --lms-bg: #f3f6fa;
                --lms-text: #1b2c42;
                --lms-muted: #718096;
                --lms-border: #e0e7ef;
                --lms-white: #ffffff;
                --lms-green: #287647;
                --lms-red: #a83232;
            }

            * {
                box-sizing: border-box;
            }

            body {
                margin: 0;
                background: var(--lms-bg);
                color: var(--lms-text);
                font-family: Inter, Arial, sans-serif;
            }

            .lms-layout {
                min-height: 100vh;
                display: flex;
            }

            .lms-sidebar {
                width: 255px;
                min-width: 255px;
                background: var(--lms-navy);
                color: white;
                min-height: 100vh;
                padding: 22px 14px;
                position: fixed;
                inset: 0 auto 0 0;
                overflow-y: auto;
                z-index: 1000;
            }

            .lms-brand {
                font-size: 19px;
                font-weight: 900;
                letter-spacing: 1px;
                padding: 12px 13px 25px;
                color: white;
            }

            .lms-brand small {
                display: block;
                font-size: 9px;
                color: #d5dfeb;
                margin-top: 7px;
                letter-spacing: 2px;
            }

            .lms-nav {
                display: grid;
                gap: 6px;
            }

            .lms-nav button {
                border: 0;
                background: transparent;
                color: #e3ebf5;
                text-align: left;
                padding: 13px 14px;
                border-radius: 9px;
                cursor: pointer;
                font-size: 14px;
                width: 100%;
                transition: .2s;
            }

            .lms-nav button:hover,
            .lms-nav button.active {
                background: var(--lms-gold);
                color: var(--lms-navy);
                font-weight: 800;
            }

            .lms-main {
                width: calc(100% - 255px);
                margin-left: 255px;
                min-width: 0;
            }

            .lms-topbar {
                min-height: 72px;
                background: white;
                border-bottom: 1px solid var(--lms-border);
                padding: 15px 25px;
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 15px;
                position: sticky;
                top: 0;
                z-index: 500;
            }

            .lms-topbar h2 {
                margin: 0;
                font-size: 21px;
                color: var(--lms-navy);
            }

            #lmsMobileMenu {
                display: none;
                border: 0;
                padding: 9px 12px;
                border-radius: 7px;
                background: var(--lms-navy);
                color: white;
                cursor: pointer;
            }

            #appContent {
                padding: 25px;
                max-width: 1500px;
                margin: auto;
            }

            .lms-hero {
                padding: 30px;
                border-radius: 17px;
                color: white;
                background: linear-gradient(130deg,#102b50,#28547e);
                margin-bottom: 22px;
            }

            .lms-hero h2 {
                color: white;
                margin: 0 0 10px;
                font-size: 27px;
            }

            .lms-hero p {
                color: #e2ebf5;
                line-height: 1.7;
                max-width: 800px;
            }

            .lms-grid {
                display: grid;
                grid-template-columns: repeat(auto-fit,minmax(210px,1fr));
                gap: 16px;
                margin: 18px 0;
            }

            .lms-card {
                background: white;
                border: 1px solid var(--lms-border);
                border-radius: 13px;
                padding: 20px;
                box-shadow: 0 3px 13px #102b5008;
                min-width: 0;
            }

            .lms-card h3 {
                margin: 0 0 10px;
                color: var(--lms-navy);
            }

            .lms-stat {
                font-size: 29px;
                font-weight: 900;
                color: var(--lms-navy);
            }

            .lms-muted {
                color: var(--lms-muted);
                font-size: 13px;
                line-height: 1.6;
            }

            .lms-button {
                border: 0;
                background: var(--lms-gold);
                color: var(--lms-navy);
                padding: 10px 15px;
                border-radius: 8px;
                font-weight: 800;
                cursor: pointer;
                margin: 3px;
            }

            .lms-button.secondary {
                background: #eaf0f6;
                color: var(--lms-navy);
            }

            .lms-button.danger {
                background: #fff0f0;
                color: var(--lms-red);
            }

            .lms-button.dark {
                background: var(--lms-navy);
                color: white;
            }

            .lms-field,
            .lms-select,
            .lms-textarea {
                width: 100%;
                border: 1px solid #cbd5e1;
                border-radius: 8px;
                padding: 12px;
                background: white;
                color: var(--lms-text);
                font: inherit;
                margin: 6px 0 13px;
            }

            .lms-textarea {
                min-height: 130px;
                resize: vertical;
                line-height: 1.6;
            }

            .lms-label {
                display: block;
                font-weight: 800;
                font-size: 13px;
                margin-top: 8px;
            }

            .lms-list {
                display: grid;
                gap: 12px;
                margin-top: 15px;
            }

            .lms-list-item {
                background: white;
                border: 1px solid var(--lms-border);
                border-radius: 11px;
                padding: 17px;
            }

            .lms-list-item h3 {
                color: var(--lms-navy);
                margin: 0 0 8px;
            }

            .lms-reading {
                background: white;
                border: 1px solid var(--lms-border);
                border-radius: 13px;
                padding: 25px;
                line-height: 1.8;
                margin: 15px 0;
            }

            .lms-reading h2,
            .lms-reading h3 {
                color: var(--lms-navy);
            }

            .lms-reading p {
                line-height: 1.85;
            }

            .lms-topic {
                background: white;
                border: 1px solid var(--lms-border);
                border-radius: 11px;
                margin: 12px 0;
                overflow: hidden;
            }

            .lms-topic summary {
                padding: 16px;
                cursor: pointer;
                color: var(--lms-navy);
                font-weight: 800;
                background: #f8fafc;
            }

            .lms-topic-body {
                padding: 18px;
                line-height: 1.8;
            }

            .lms-progress-track {
                height: 10px;
                background: #e6edf4;
                border-radius: 20px;
                overflow: hidden;
                margin: 12px 0;
            }

            .lms-progress-fill {
                height: 100%;
                background: var(--lms-gold);
                width: 0;
            }

            .lms-toast {
                display: none;
                position: fixed;
                right: 20px;
                bottom: 20px;
                z-index: 5000;
                background: var(--lms-navy);
                color: white;
                padding: 14px 19px;
                border-radius: 9px;
                max-width: calc(100vw - 40px);
                box-shadow: 0 5px 25px #0003;
            }

            .lms-toast.error {
                background: #922f2f;
            }

            .lms-empty {
                background: #f8fafc;
                padding: 30px;
                text-align: center;
                border-radius: 12px;
                color: var(--lms-muted);
                line-height: 1.7;
            }

            .lms-actions {
                display: flex;
                flex-wrap: wrap;
                gap: 7px;
                margin-top: 12px;
            }

            .lms-tag {
                display: inline-block;
                background: #edf2f7;
                color: var(--lms-navy);
                padding: 5px 9px;
                border-radius: 20px;
                font-size: 11px;
                font-weight: 800;
            }

            @media(max-width:850px) {
                .lms-sidebar {
                    transform: translateX(-100%);
                    transition: transform .25s;
                }

                .lms-sidebar.open {
                    transform: translateX(0);
                    box-shadow: 10px 0 30px #0003;
                }

                .lms-main {
                    width: 100%;
                    margin-left: 0;
                }

                #lmsMobileMenu {
                    display: inline-block;
                }

                #appContent {
                    padding: 15px;
                }

                .lms-topbar {
                    padding: 13px 15px;
                }

                .lms-topbar h2 {
                    font-size: 18px;
                }

                .lms-hero {
                    padding: 22px;
                }
            }

            @media(max-width:480px) {
                .lms-grid {
                    grid-template-columns: 1fr;
                }

                .lms-reading {
                    padding: 17px;
                }
            }
        `;

        document.head.appendChild(style);
    }

    /* ========================================================
       5. APPLICATION LAYOUT
       ======================================================== */

    function createLayout() {
        if (document.getElementById("lmsApplication")) return;

        document.body.innerHTML = `
            <div class="lms-layout" id="lmsApplication">

                <aside class="lms-sidebar" id="lmsSidebar">
                    <div class="lms-brand">
                        LAW MADE SIMPLE
                        <small>KENYAN LAW STUDENT LIBRARY</small>
                    </div>

                    <nav class="lms-nav">
                        <button data-page="dashboard">⌂ Dashboard</button>
                        <button data-page="units">▤ Study Units</button>
                        <button data-page="notes">✎ Study Notes</button>
                        <button data-page="cases">⚖ Case Law</button>
                        <button data-page="legislation">§ Legislation</button>
                        <button data-page="pastpapers">▧ App Past Papers</button>
                        <button data-page="library">▣ My Library</button>
                        <button data-page="quizzes">☑ Practice Quizzes</button>
                        <button data-page="flashcards">▤ Flashcards</button>
                        <button data-page="progress">◷ My Progress</button>
                    </nav>
                </aside>

                <main class="lms-main">
                    <header class="lms-topbar">
                        <div style="display:flex;align-items:center;gap:12px">
                            <button id="lmsMobileMenu">☰</button>
                            <h2 id="pageHeading">Dashboard</h2>
                        </div>
                        <span class="lms-muted">LAW MADE SIMPLE</span>
                    </header>

                    <div id="appContent"></div>
                </main>
            </div>
        `;
    }

    /* ========================================================
       6. CURRICULUM DATA — UNIVERSITY AND ATP
       Detailed explanations are expanded in Part 2.
       ======================================================== */

    const curriculum = [
        {
            id: "year1",
            name: "FIRST YEAR — FOUNDATIONS OF LAW",
            description: "The foundational subjects that introduce legal systems, legal reasoning, institutions and the basic branches of Kenyan law.",
            units: [
                {
                    id: "intro-law",
                    name: "Introduction to Law",
                    topics: [
                        {
                            id: "meaning-law",
                            title: "Meaning, Nature and Functions of Law",
                            content: `
                                <h3>Meaning of Law</h3>
                                <p>Law is a body of rules recognised and enforced by the state to regulate conduct, maintain order, protect rights, resolve disputes and promote justice. In Kenya, law derives its authority from the Constitution, legislation, judicial precedent, customary law where applicable, and other recognised sources.</p>
                                <h3>Nature of Law</h3>
                                <p>Law is normative because it prescribes standards of behaviour. It is institutional because recognised institutions make, interpret and enforce it. It is dynamic because it changes as society develops. It is also coercive because breach of legal rules may attract sanctions imposed through lawful procedures.</p>
                                <h3>Functions of Law</h3>
                                <ul>
                                    <li><b>Maintaining order:</b> establishes rules that regulate social conduct.</li>
                                    <li><b>Protecting rights:</b> safeguards liberty, equality, property and dignity.</li>
                                    <li><b>Resolving disputes:</b> provides courts and other mechanisms for settling disagreements.</li>
                                    <li><b>Promoting justice:</b> provides standards for fairness and accountability.</li>
                                    <li><b>Regulating power:</b> limits the exercise of public and private authority.</li>
                                </ul>
                                <h3>Kenyan Context</h3>
                                <p>Article 2 of the Constitution of Kenya, 2010 establishes the Constitution as the supreme law. Any law or conduct inconsistent with it is invalid to the extent of the inconsistency. Article 10 sets out national values and principles of governance, including the rule of law, democracy, participation, human dignity, equity and social justice.</p>
                            `
                        },
                        {
                            id: "sources-law",
                            title: "Sources of Law in Kenya",
                            content: `
                                <p>The sources of Kenyan law identify where legal rules originate and the authority under which they operate.</p>
                                <h3>1. The Constitution</h3>
                                <p>The Constitution of Kenya, 2010 is the supreme law. It establishes state organs, distributes governmental powers, protects fundamental rights and provides the framework within which all other laws must operate.</p>
                                <h3>2. Legislation</h3>
                                <p>Legislation consists of written laws enacted by Parliament or county assemblies within their constitutional authority. Acts of Parliament include the Penal Code, Law of Contract Act, Civil Procedure Act and Evidence Act.</p>
                                <h3>3. Delegated Legislation</h3>
                                <p>These are rules, regulations, orders and by-laws made by persons or bodies exercising powers delegated by an Act of Parliament. Delegated legislation must remain within the authority granted by the parent statute and comply with constitutional requirements.</p>
                                <h3>4. Judicial Precedent</h3>
                                <p>Judicial precedent refers to legal principles established in court decisions. Lower courts generally follow binding decisions of superior courts, subject to the doctrine of precedent and the hierarchy of courts.</p>
                                <h3>5. African Customary Law</h3>
                                <p>Customary law may apply where it is relevant and not inconsistent with written law, justice and morality, or the Constitution. Its application is subject to statutory limitations and constitutional rights.</p>
                                <h3>6. International Law</h3>
                                <p>Article 2(5) incorporates general rules of international law into Kenyan law, while Article 2(6) provides that treaties and conventions ratified by Kenya form part of Kenyan law under the Constitution.</p>
                            `
                        },
                        {
                            id: "classification-law",
                            title: "Classification of Law",
                            content: `
                                <p>Law may be classified in different ways to explain its purpose, operation and subject matter.</p>
                                <ul>
                                    <li><b>Public law:</b> regulates relationships between individuals and the state. Examples include constitutional, administrative and criminal law.</li>
                                    <li><b>Private law:</b> regulates relationships between private persons. Examples include contract, tort, property and family law.</li>
                                    <li><b>Criminal law:</b> defines offences and prescribes punishments.</li>
                                    <li><b>Civil law:</b> provides remedies for private wrongs and disputes.</li>
                                    <li><b>Substantive law:</b> creates rights, duties, offences and liabilities.</li>
                                    <li><b>Procedural law:</b> provides the methods through which legal rights and duties are enforced.</li>
                                    <li><b>Written law:</b> law expressed in formal written instruments.</li>
                                    <li><b>Unwritten law:</b> includes recognised principles developed through custom and judicial decisions.</li>
                                </ul>
                                <p>The classifications may overlap. For example, constitutional law is generally public law, while contract law is generally private law.</p>
                            `
                        }
                    ]
                },
                {
                    id: "constitutional-law",
                    name: "Constitutional Law",
                    topics: [
                        {
                            id: "constitution-concept",
                            title: "Meaning and Supremacy of the Constitution",
                            content: `
                                <p>A constitution is the fundamental legal framework that establishes the state, distributes public power, regulates institutions and protects the rights of individuals. Kenya's Constitution was promulgated on 27 August 2010.</p>
                                <p>Article 2 declares the Constitution to be the supreme law of the Republic. It binds all persons and all State organs at both levels of government. Any law or act inconsistent with the Constitution is void to the extent of the inconsistency.</p>
                                <h3>Key features</h3>
                                <ul>
                                    <li>Constitutional supremacy.</li>
                                    <li>Separation of powers.</li>
                                    <li>Devolution of governmental authority.</li>
                                    <li>Bill of Rights protection.</li>
                                    <li>Independent constitutional commissions and offices.</li>
                                    <li>Judicial authority and constitutional enforcement.</li>
                                </ul>
                            `
                        },
                        {
                            id: "bill-rights",
                            title: "The Bill of Rights",
                            content: `
                                <p>Chapter Four of the Constitution contains the Bill of Rights. Article 19 recognises rights and fundamental freedoms as an integral part of Kenya's democratic state and as the framework for social, economic and cultural policies.</p>
                                <p>Rights include equality and freedom from discrimination, human dignity, life, freedom and security, privacy, freedom of expression, access to information, association, assembly, political rights, property, labour rights, health, education, housing, food, water and fair administrative action.</p>
                                <h3>Limitation of rights</h3>
                                <p>Under Article 24, a right may only be limited by law and only to the extent that the limitation is reasonable and justifiable in an open and democratic society based on human dignity, equality and freedom. The nature of the right, purpose of the limitation, extent of limitation and availability of less restrictive means are relevant considerations.</p>
                                <h3>Enforcement</h3>
                                <p>Article 22 allows a person to institute court proceedings where a right or fundamental freedom has been denied, violated, infringed or threatened. Article 23 provides for appropriate relief, including declarations, injunctions, conservatory orders and compensation.</p>
                            `
                        }
                    ]
                },
                {
                    id: "criminal-law",
                    name: "Criminal Law",
                    topics: [
                        {
                            id: "criminal-liability",
                            title: "Principles of Criminal Liability",
                            content: `
                                <p>Criminal law defines conduct treated as an offence by the state and establishes the circumstances under which an accused person may be held criminally responsible.</p>
                                <h3>Actus reus</h3>
                                <p>Actus reus is the external or physical element of an offence. It may consist of a positive act, an omission where the law imposes a duty to act, specified circumstances or a prohibited consequence.</p>
                                <h3>Mens rea</h3>
                                <p>Mens rea is the mental element required for an offence. Depending on the offence, it may involve intention, knowledge, recklessness or another state of mind prescribed by law.</p>
                                <h3>Burden and standard of proof</h3>
                                <p>In criminal proceedings, the prosecution generally bears the burden of proving the accused person's guilt beyond reasonable doubt, subject to constitutional and statutory rules.</p>
                                <h3>Presumption of innocence</h3>
                                <p>Article 50(2)(a) of the Constitution guarantees every accused person the right to be presumed innocent until the contrary is proved.</p>
                            `
                        }
                    ]
                },
                {
                    id: "contract-law",
                    name: "Law of Contract",
                    topics: [
                        {
                            id: "contract-formation",
                            title: "Formation of a Contract",
                            content: `
                                <p>A contract is an agreement recognised by law as creating enforceable obligations between parties.</p>
                                <h3>Offer</h3>
                                <p>An offer is a clear expression of willingness to contract on definite terms, made with the intention that it will become binding upon acceptance.</p>
                                <h3>Acceptance</h3>
                                <p>Acceptance is an unqualified agreement to the terms of an offer. It must generally correspond with the offer and be communicated in accordance with applicable rules.</p>
                                <h3>Consideration</h3>
                                <p>Consideration is something of legal value exchanged between parties. It may consist of a promise, an act or forbearance, subject to the applicable rules.</p>
                                <h3>Intention to create legal relations</h3>
                                <p>The parties must intend their agreement to have legal consequences. Courts assess intention objectively from the circumstances.</p>
                                <h3>Capacity and legality</h3>
                                <p>Parties must have legal capacity to contract, and the agreement must have a lawful object and comply with any required formalities.</p>
                            `
                        }
                    ]
                },
                {
                    id: "tort-law",
                    name: "Law of Tort",
                    topics: [
                        {
                            id: "negligence",
                            title: "Negligence",
                            content: `
                                <p>Negligence is a civil wrong arising where a person fails to exercise the standard of care required by law and causes legally recognised damage to another.</p>
                                <h3>Elements</h3>
                                <ol>
                                    <li>A duty of care owed by the defendant to the claimant.</li>
                                    <li>Breach of that duty.</li>
                                    <li>Factual and legal causation.</li>
                                    <li>Damage that is not too remote.</li>
                                </ol>
                                <p>The standard of care is generally assessed objectively, taking account of the circumstances and the foreseeable risk of harm.</p>
                                <h3>Defences</h3>
                                <p>Depending on the facts, possible defences include contributory negligence, voluntary assumption of risk and illegality. Their availability and effect depend on the applicable law.</p>
                            `
                        }
                    ]
                },
                {
                    id: "legal-research",
                    name: "Legal Research and Writing",
                    topics: [
                        {
                            id: "legal-research-method",
                            title: "Legal Research Methods",
                            content: `
                                <p>Legal research is the systematic process of identifying, locating, interpreting and applying legal sources to answer a legal question.</p>
                                <h3>Primary sources</h3>
                                <p>Primary sources include the Constitution, statutes, subsidiary legislation, reported judgments and applicable treaties.</p>
                                <h3>Secondary sources</h3>
                                <p>Secondary sources include textbooks, journal articles, legal encyclopaedias, commentaries and research reports. They explain or analyse primary law but do not ordinarily replace binding legal authority.</p>
                                <h3>Research process</h3>
                                <ol>
                                    <li>Identify the legal issue.</li>
                                    <li>Formulate precise research questions.</li>
                                    <li>Locate relevant primary and secondary sources.</li>
                                    <li>Check whether the law is current and authoritative.</li>
                                    <li>Analyse the rules and apply them to the facts.</li>
                                    <li>Present the conclusion with proper citations.</li>
                                </ol>
                            `
                        }
                    ]
                }
            ]
        },
        {
            id: "year2",
            name: "SECOND YEAR — CORE LEGAL SUBJECTS",
            description: "Core private and public law subjects, procedural law, evidence, property and legal institutions.",
            units: [
                {
                    id: "civil-procedure",
                    name: "Civil Procedure",
                    topics: [
                        {
                            id: "civil-procedure-purpose",
                            title: "Nature and Purpose of Civil Procedure",
                            content: `
                                <p>Civil procedure is the body of rules governing the manner in which civil disputes are brought before courts, conducted and determined. In Kenya, the Civil Procedure Act and Civil Procedure Rules provide the principal framework for many civil proceedings.</p>
                                <p>Its objectives include fair determination of disputes, efficient use of judicial resources, access to justice, orderly presentation of evidence and enforcement of judgments.</p>
                                <h3>Key stages</h3>
                                <ol>
                                    <li>Institution of proceedings through the prescribed initiating process.</li>
                                    <li>Service of court documents and entry of appearance or response.</li>
                                    <li>Pleadings and identification of disputed issues.</li>
                                    <li>Pre-trial directions and case management.</li>
                                    <li>Hearing, evidence and submissions.</li>
                                    <li>Judgment, decree and enforcement where appropriate.</li>
                                </ol>
                            `
                        }
                    ]
                },
                {
                    id: "criminal-procedure",
                    name: "Criminal Procedure",
                    topics: [
                        {
                            id: "criminal-process",
                            title: "Stages of Criminal Proceedings",
                            content: `
                                <p>Criminal procedure regulates investigation, arrest, charging, plea taking, trial, sentencing and appeals. It is governed by the Constitution, the Criminal Procedure Code and other applicable legislation.</p>
                                <p>Article 49 protects the rights of arrested persons. Article 50 guarantees fair trial rights, including adequate time and facilities to prepare a defence, the right to legal representation and the right to challenge evidence.</p>
                                <h3>General stages</h3>
                                <ol>
                                    <li>Investigation of an alleged offence.</li>
                                    <li>Arrest or summons in accordance with law.</li>
                                    <li>Charging and presentation before court.</li>
                                    <li>Plea taking and pre-trial directions.</li>
                                    <li>Prosecution and defence cases.</li>
                                    <li>Judgment and, where applicable, sentencing.</li>
                                    <li>Appeal or review as provided by law.</li>
                                </ol>
                            `
                        }
                    ]
                },
                {
                    id: "law-evidence",
                    name: "Law of Evidence",
                    topics: [
                        {
                            id: "evidence-relevance",
                            title: "Relevance and Admissibility of Evidence",
                            content: `
                                <p>The law of evidence governs what information may be presented before a court and how facts in issue may be proved. The Evidence Act is a central statute in Kenya.</p>
                                <p>Evidence must generally be relevant to a fact in issue or a legally relevant fact. Relevance alone does not always guarantee admissibility because exclusionary rules may apply.</p>
                                <h3>Common categories</h3>
                                <ul>
                                    <li>Oral evidence.</li>
                                    <li>Documentary evidence.</li>
                                    <li>Real and physical evidence.</li>
                                    <li>Expert evidence.</li>
                                    <li>Direct and circumstantial evidence.</li>
                                    <li>Electronic records, subject to applicable legal requirements.</li>
                                </ul>
                                <p>The court assesses admissibility, credibility and weight. These are related but distinct questions.</p>
                            `
                        }
                    ]
                },
                {
                    id: "land-law",
                    name: "Land Law",
                    topics: [
                        {
                            id: "land-classification",
                            title: "Classification and Tenure of Land in Kenya",
                            content: `
                                <p>Land law concerns ownership, occupation, use, transfer and regulation of land. Article 60 of the Constitution establishes principles of land policy, including equitable access, security of land rights, sustainable management and elimination of gender discrimination in law, customs and practices related to land.</p>
                                <p>Article 61 classifies land in Kenya as public, community or private land. The Land Act, Land Registration Act and other statutes regulate land rights and transactions.</p>
                                <h3>Land interests</h3>
                                <p>Interests may include freehold ownership, leasehold interests, easements, charges and other registrable or legally recognised rights.</p>
                            `
                        }
                    ]
                },
                {
                    id: "administrative-law",
                    name: "Administrative Law",
                    topics: [
                        {
                            id: "judicial-review",
                            title: "Judicial Review and Fair Administrative Action",
                            content: `
                                <p>Administrative law regulates the exercise of public power by government bodies, public officers and other authorities performing public functions.</p>
                                <p>Article 47 guarantees every person the right to administrative action that is expeditious, efficient, lawful, reasonable and procedurally fair. The Fair Administrative Action Act gives effect to this right.</p>
                                <h3>Common grounds of review</h3>
                                <ul>
                                    <li>Illegality or acting outside legal authority.</li>
                                    <li>Procedural unfairness or denial of a hearing.</li>
                                    <li>Unreasonableness or irrationality.</li>
                                    <li>Failure to consider relevant matters.</li>
                                    <li>Taking account of irrelevant considerations.</li>
                                    <li>Bad faith or improper purpose.</li>
                                </ul>
                            `
                        }
                    ]
                }
            ]
        },
        {
            id: "year3",
            name: "THIRD YEAR — ADVANCED LEGAL STUDIES",
            description: "Advanced substantive law, commercial relations, family matters, succession and legal accountability.",
            units: [
                {
                    id: "family-law",
                    name: "Family Law",
                    topics: [
                        {
                            id: "marriage-law",
                            title: "Marriage and Family Relations",
                            content: `
                                <p>Family law regulates marriage, divorce, parental responsibility, child welfare and related domestic relationships. The Constitution protects the family under Article 45 and recognises equality of spouses during marriage and at its dissolution.</p>
                                <p>The Marriage Act, 2014 provides the statutory framework for marriage in Kenya. It recognises different forms of marriage subject to legal requirements.</p>
                                <h3>Key areas</h3>
                                <ul>
                                    <li>Capacity and consent to marry.</li>
                                    <li>Registration and proof of marriage.</li>
                                    <li>Matrimonial property.</li>
                                    <li>Divorce and separation.</li>
                                    <li>Parental responsibility and child welfare.</li>
                                </ul>
                            `
                        }
                    ]
                },
                {
                    id: "succession-law",
                    name: "Law of Succession",
                    topics: [
                        {
                            id: "estate-administration",
                            title: "Administration of Estates",
                            content: `
                                <p>Succession law regulates the transfer and administration of a deceased person's estate. In Kenya, the Law of Succession Act is the principal statute, subject to constitutional principles and applicable exceptions.</p>
                                <p>An estate may be testate where the deceased left a valid will, or intestate where the deceased died without a valid will disposing of the relevant property.</p>
                                <h3>Administration process</h3>
                                <ol>
                                    <li>Identify the deceased's assets and liabilities.</li>
                                    <li>Determine whether a valid will exists.</li>
                                    <li>Apply for the appropriate grant of representation.</li>
                                    <li>Notify interested persons and address objections.</li>
                                    <li>Obtain confirmation of grant where required.</li>
                                    <li>Collect assets, settle liabilities and distribute the estate according to law.</li>
                                </ol>
                            `
                        }
                    ]
                },
                {
                    id: "commercial-law",
                    name: "Commercial Law",
                    topics: [
                        {
                            id: "sale-goods",
                            title: "Sale of Goods",
                            content: `
                                <p>Commercial law governs transactions undertaken in trade and business. The Sale of Goods Act regulates contracts involving the sale of goods and addresses matters such as transfer of property, delivery, implied terms and remedies.</p>
                                <p>Issues commonly examined include the distinction between a sale and an agreement to sell, conditions and warranties, transfer of title, risk, delivery, acceptance and remedies for breach.</p>
                            `
                        }
                    ]
                },
                {
                    id: "company-law",
                    name: "Company Law",
                    topics: [
                        {
                            id: "company-personality",
                            title: "Separate Legal Personality",
                            content: `
                                <p>A registered company is generally recognised as a legal person separate from its members. It may own property, enter contracts, sue and be sued in its own name.</p>
                                <p>The doctrine of separate legal personality is associated with the principle in <i>Salomon v Salomon & Co Ltd</i>. Kenyan company law is principally governed by the Companies Act, 2015.</p>
                                <h3>Consequences</h3>
                                <ul>
                                    <li>Company property belongs to the company.</li>
                                    <li>Company debts are ordinarily the company's liabilities.</li>
                                    <li>Membership may change without ending the company's existence.</li>
                                    <li>Members' liability depends on the company's legal form and applicable law.</li>
                                </ul>
                            `
                        }
                    ]
                },
                {
                    id: "international-law",
                    name: "Public International Law",
                    topics: [
                        {
                            id: "international-law-sources",
                            title: "Sources of International Law",
                            content: `
                                <p>Public international law regulates relations between states and other recognised international legal persons. It also addresses individuals and international organisations in several fields.</p>
                                <p>Article 38(1) of the Statute of the International Court of Justice identifies treaties, international custom, general principles of law and, subject to the applicable qualification, judicial decisions and scholarly writings as subsidiary means for determining rules of law.</p>
                                <p>In Kenya, Article 2(5) and Article 2(6) of the Constitution are important to the domestic status of international law.</p>
                            `
                        }
                    ]
                }
            ]
        },
        {
            id: "year4",
            name: "FOURTH YEAR — PROFESSIONAL AND SPECIALISED LAW",
            description: "Advanced legal practice, professional responsibility, specialised fields and preparation for legal work.",
            units: [
                {
                    id: "jurisprudence",
                    name: "Jurisprudence",
                    topics: [
                        {
                            id: "schools-jurisprudence",
                            title: "Major Schools of Jurisprudence",
                            content: `
                                <p>Jurisprudence is the philosophical and theoretical study of law. It asks what law is, why it is binding, how it relates to morality and justice, and how legal rules should be interpreted.</p>
                                <ul>
                                    <li><b>Natural law:</b> examines the relationship between law, morality and principles of justice.</li>
                                    <li><b>Legal positivism:</b> focuses on law as rules recognised through social and institutional sources.</li>
                                    <li><b>Legal realism:</b> studies how law operates in practice and how judicial decisions are influenced by facts and institutions.</li>
                                    <li><b>Historical school:</b> emphasises the historical development of law and social customs.</li>
                                    <li><b>Sociological jurisprudence:</b> examines law in relation to society and social needs.</li>
                                </ul>
                            `
                        }
                    ]
                },
                {
                    id: "professional-ethics",
                    name: "Professional Ethics",
                    topics: [
                        {
                            id: "advocate-duties",
                            title: "Duties and Responsibilities of an Advocate",
                            content: `
                                <p>Legal professional ethics governs the conduct of advocates and protects the integrity of the administration of justice. Advocates owe duties to clients, courts, the profession and the public.</p>
                                <h3>Core duties</h3>
                                <ul>
                                    <li>Act with honesty and integrity.</li>
                                    <li>Protect client confidentiality and legal professional privilege.</li>
                                    <li>Avoid conflicts of interest.</li>
                                    <li>Provide competent and diligent representation.</li>
                                    <li>Respect the court and the administration of justice.</li>
                                    <li>Account properly for client money and property.</li>
                                    <li>Comply with the Advocates Act and professional conduct requirements.</li>
                                </ul>
                            `
                        }
                    ]
                },
                {
                    id: "conveyancing",
                    name: "Conveyancing",
                    topics: [
                        {
                            id: "conveyancing-process",
                            title: "The Conveyancing Process",
                            content: `
                                <p>Conveyancing is the legal process through which interests in land are transferred or created. It involves due diligence, preparation of documents, completion requirements, payment of applicable taxes and registration.</p>
                                <h3>Typical stages</h3>
                                <ol>
                                    <li>Taking instructions and conducting an official search.</li>
                                    <li>Investigating title and relevant restrictions.</li>
                                    <li>Negotiating and preparing the agreement for sale.</li>
                                    <li>Preparing completion documents.</li>
                                    <li>Addressing consent, clearance and tax requirements.</li>
                                    <li>Completing the transaction and registering the transfer.</li>
                                    <li>Reporting to the client and accounting for funds.</li>
                                </ol>
                            `
                        }
                    ]
                },
                {
                    id: "legal-practice",
                    name: "Legal Practice Management",
                    topics: [
                        {
                            id: "law-office-management",
                            title: "Management of a Law Firm",
                            content: `
                                <p>Legal practice management concerns the organisation and supervision of a legal practice to ensure professional, ethical and financially responsible service delivery.</p>
                                <p>Important areas include client intake, conflict checks, file management, trust accounting, billing, record keeping, supervision, confidentiality, data protection, risk management and compliance with professional obligations.</p>
                            `
                        }
                    ]
                }
            ]
        },
        {
            id: "atp",
            name: "KENYA SCHOOL OF LAW — ADVOCATES TRAINING PROGRAMME",
            description: "The nine core ATP units, organised separately from the university curriculum.",
            units: [
                {
                    id: "atp100",
                    name: "ATP 100 — Civil Litigation",
                    topics: [
                        {
                            id: "atp100-pleadings",
                            title: "Pleadings and Institution of Civil Proceedings",
                            content: `
                                <p>Civil litigation is the process of resolving civil disputes through the courts. It involves identifying the cause of action, selecting the appropriate court, preparing pleadings, serving process, conducting pre-trial procedures, presenting evidence and obtaining judgment.</p>
                                <p>A pleading sets out a party's material facts and the relief sought. Pleadings define the issues for determination and give the opposing party notice of the case it must answer.</p>
                                <h3>Practical considerations</h3>
                                <ul>
                                    <li>Confirm jurisdiction and limitation periods.</li>
                                    <li>Identify the correct parties and legal capacity.</li>
                                    <li>Establish the cause of action and remedies.</li>
                                    <li>Prepare the prescribed initiating documents.</li>
                                    <li>Ensure proper service and proof of service.</li>
                                    <li>Comply with court directions and timelines.</li>
                                </ul>
                            `
                        },
                        {
                            id: "atp100-trial",
                            title: "Pre-trial, Hearing and Enforcement",
                            content: `
                                <p>After pleadings close, the court may issue directions to prepare the matter for hearing. Parties identify disputed issues, exchange relevant documents, address interlocutory applications and comply with case-management requirements.</p>
                                <p>At trial, parties present evidence through witnesses and documents, subject to the applicable rules of evidence and procedure. The court evaluates the evidence and applicable law before delivering judgment.</p>
                                <p>Enforcement may involve execution processes authorised by law. The successful party must use lawful procedures to realise the benefit of the judgment or decree.</p>
                            `
                        }
                    ]
                },
                {
                    id: "atp101",
                    name: "ATP 101 — Criminal Litigation",
                    topics: [
                        {
                            id: "atp101-prosecution",
                            title: "Prosecution and Defence of Criminal Cases",
                            content: `
                                <p>Criminal litigation involves the conduct of criminal proceedings from the charging stage to trial, judgment and sentence. The Constitution protects the rights of arrested persons and accused persons, while the Criminal Procedure Code provides procedural rules.</p>
                                <p>The prosecution must prove each essential element of the offence beyond reasonable doubt. The defence may challenge the evidence, raise legal objections, test witnesses and present a lawful defence.</p>
                            `
                        },
                        {
                            id: "atp101-sentencing",
                            title: "Sentencing, Appeals and Revision",
                            content: `
                                <p>Sentencing follows conviction and must comply with the applicable statute, constitutional protections and judicial principles. Relevant considerations may include the seriousness of the offence, mitigation, aggravating circumstances, proportionality and the circumstances of the offender.</p>
                                <p>Appeals and revision provide mechanisms for challenging or reviewing decisions within the jurisdiction and time limits prescribed by law.</p>
                            `
                        }
                    ]
                },
                {
                    id: "atp102",
                    name: "ATP 102 — Probate and Administration",
                    topics: [
                        {
                            id: "atp102-grants",
                            title: "Grants of Representation",
                            content: `
                                <p>Probate and administration concerns the legal authority to collect, preserve and distribute a deceased person's estate. A grant of representation gives the personal representative authority to administer the estate in accordance with the Law of Succession Act and court orders.</p>
                                <p>The appropriate grant depends on whether the deceased left a valid will and on the circumstances of the estate. Administrators and executors must act in the interests of beneficiaries and comply with statutory duties.</p>
                            `
                        },
                        {
                            id: "atp102-confirmation",
                            title: "Confirmation and Distribution of Estates",
                            content: `
                                <p>Confirmation of grant enables the court to approve the proposed distribution of an estate in accordance with the law. Beneficiaries, dependants, liabilities, assets and any disputes must be properly addressed.</p>
                                <p>Personal representatives must collect assets, pay lawful debts and expenses, keep proper accounts and distribute the net estate according to the confirmed grant and applicable law.</p>
                            `
                        }
                    ]
                },
                {
                    id: "atp103",
                    name: "ATP 103 — Legal Writing and Drafting",
                    topics: [
                        {
                            id: "atp103-opinions",
                            title: "Legal Opinions and Research Memoranda",
                            content: `
                                <p>A legal opinion provides reasoned advice on a legal problem. It should identify the material facts, issues, applicable law, analysis, risks and practical conclusion.</p>
                                <p>A useful structure is: issue, brief answer, relevant facts, applicable law, analysis and conclusion. The writer should distinguish binding authority from persuasive authority and cite sources accurately.</p>
                            `
                        },
                        {
                            id: "atp103-drafting",
                            title: "Legislative and Legal Document Drafting",
                            content: `
                                <p>Legal drafting converts instructions into clear, precise and enforceable legal language. A drafter should understand the legal policy, identify the intended effect, organise provisions logically and avoid ambiguity.</p>
                                <p>Legislative drafting commonly involves preliminary provisions, interpretation, substantive provisions, enforcement provisions, miscellaneous provisions, transitional arrangements and schedules where necessary.</p>
                            `
                        }
                    ]
                },
                {
                    id: "atp104",
                    name: "ATP 104 — Trial Advocacy",
                    topics: [
                        {
                            id: "atp104-examination",
                            title: "Examination-in-chief and Cross-examination",
                            content: `
                                <p>Trial advocacy is the practical skill of presenting a client's case effectively and ethically in court. Examination-in-chief is used to obtain a witness's evidence in a coherent manner, generally without leading questions on disputed matters.</p>
                                <p>Cross-examination tests the reliability, accuracy and credibility of the opposing party's witness. Questions should be relevant, controlled and consistent with the advocate's theory of the case.</p>
                            `
                        },
                        {
                            id: "atp104-submissions",
                            title: "Opening Statements and Closing Submissions",
                            content: `
                                <p>An opening statement outlines the case the advocate intends to present. It should be clear, accurate and based on admissible evidence expected to be produced.</p>
                                <p>Closing submissions connect the evidence to the legal issues and explain why the court should grant the relief sought. Effective submissions identify the burden of proof, address weaknesses and apply the relevant law.</p>
                            `
                        }
                    ]
                },
                {
                    id: "atp105",
                    name: "ATP 105 — Professional Ethics",
                    topics: [
                        {
                            id: "atp105-client",
                            title: "Client Care, Confidentiality and Conflicts",
                            content: `
                                <p>An advocate must act in the client's lawful interests while maintaining independence, honesty and duties to the court. Client confidentiality is fundamental, subject to recognised legal exceptions.</p>
                                <p>A conflict of interest may arise where duties to one client conflict with duties to another client or the advocate's personal interests. Proper conflict checks and informed professional judgment are essential.</p>
                            `
                        },
                        {
                            id: "atp105-accountability",
                            title: "Professional Misconduct and Accountability",
                            content: `
                                <p>Professional misconduct involves conduct that breaches legal or professional obligations. Advocates are expected to comply with the Advocates Act, professional conduct rules, duties relating to client money and the standards of the legal profession.</p>
                                <p>Disciplinary processes protect clients, the public and confidence in the administration of justice.</p>
                            `
                        }
                    ]
                },
                {
                    id: "atp106",
                    name: "ATP 106 — Legal Practice Management",
                    topics: [
                        {
                            id: "atp106-firm",
                            title: "Administration of an Advocates' Firm",
                            content: `
                                <p>Managing an advocates' firm requires systems for client intake, file opening, supervision, billing, record keeping, confidentiality, conflict management and compliance.</p>
                                <p>Partners and supervisors should establish clear responsibilities, monitor professional standards and ensure that client matters are handled competently and within required timelines.</p>
                            `
                        },
                        {
                            id: "atp106-trust",
                            title: "Client Accounts and Risk Management",
                            content: `
                                <p>Client money must be handled with strict accountability and kept distinct from the firm's own funds in accordance with applicable professional and statutory requirements.</p>
                                <p>Risk management includes file reviews, secure records, professional indemnity considerations, data protection, deadline monitoring and procedures for handling complaints.</p>
                            `
                        }
                    ]
                },
                {
                    id: "atp107",
                    name: "ATP 107 — Conveyancing",
                    topics: [
                        {
                            id: "atp107-search",
                            title: "Title Investigation and Due Diligence",
                            content: `
                                <p>Before advising on a land transaction, an advocate should investigate the title, ownership, encumbrances, restrictions, tenure, rates and rent position, consents and any relevant planning or environmental issues.</p>
                                <p>Due diligence helps identify risks that may affect the validity, completion or commercial value of the transaction.</p>
                            `
                        },
                        {
                            id: "atp107-transfer",
                            title: "Completion and Registration of Transfers",
                            content: `
                                <p>Completion involves satisfying contractual requirements, preparing and exchanging completion documents, addressing taxes and statutory clearances, paying the purchase price and presenting the transfer for registration.</p>
                                <p>The advocate should ensure that the client understands the legal and financial consequences of the transaction and receives proper completion reporting.</p>
                            `
                        }
                    ]
                },
                {
                    id: "atp108",
                    name: "ATP 108 — Commercial Transactions",
                    topics: [
                        {
                            id: "atp108-contracts",
                            title: "Commercial Contract Drafting and Negotiation",
                            content: `
                                <p>Commercial transactions involve agreements for the supply of goods and services, financing, distribution, agency, investment and other business activities.</p>
                                <p>A commercial contract should clearly identify the parties, subject matter, price, payment, performance obligations, warranties, risk allocation, confidentiality, termination, dispute resolution and governing law.</p>
                            `
                        },
                        {
                            id: "atp108-transactions",
                            title: "Business Transactions and Due Diligence",
                            content: `
                                <p>Commercial due diligence examines the legal, financial and operational position of a proposed transaction. It may involve reviewing corporate records, contracts, licences, assets, liabilities, litigation, regulatory obligations and intellectual property.</p>
                                <p>The purpose is to identify material risks, support informed negotiation and ensure that transaction documents accurately reflect the parties' agreement.</p>
                            `
                        }
                    ]
                }
            ]
        }
    ];

    /* ========================================================
       PART 1 ENDS HERE
       PART 2 WILL ADD THE CURRICULUM VIEWER AND STUDY TOOLS.
       DO NOT CLOSE THE OUTER FUNCTION YET.
       ======================================================== */    /* ========================================================
       7. CONNECT CURRICULUM TO THE STUDY UNIT LIBRARY
       ======================================================== */

    function flattenCurriculum() {
        const output = [];

        curriculum.forEach(year => {
            year.units.forEach(unit => {
                output.push({
                    id: unit.id,
                    name: unit.name,
                    description: year.description,
                    year: year.name,
                    topics: unit.topics,
                    curriculum: true
                });
            });
        });

        return output;
    }

    const curriculumUnits = flattenCurriculum();

    function findUnit(id) {
        return curriculumUnits.find(unit => unit.id === id) ||
            units.find(unit => unit.id === id);
    }

    function getUnitTopics(unit) {
        if (!unit) return [];
        return Array.isArray(unit.topics) ? unit.topics : [];
    }

    function getAllTopics() {
        return curriculumUnits.flatMap(unit =>
            getUnitTopics(unit).map(topic => ({
                ...topic,
                unitId: unit.id,
                unitName: unit.name
            }))
        );
    }

    function getTotalTopics() {
        return getAllTopics().length;
    }

    function getCompletedCount() {
        return completedTopics.length;
    }

    function completionPercentage() {
        const total = getTotalTopics();
        if (!total) return 0;

        const completed = getAllTopics().filter(topic =>
            completedTopics.includes(String(topic.id))
        ).length;

        return Math.round(completed / total * 100);
    }

    /* ========================================================
       8. INITIALISE DEFAULT DATA WITHOUT OVERWRITING USER DATA
       ======================================================== */

    function initialiseData() {
        if (!Array.isArray(units)) units = [];

        // Add missing default university and ATP units without
        // deleting or replacing any units already saved by the user.
        curriculumUnits.forEach(unit => {
            const exists = units.some(saved =>
                String(saved.id) === String(unit.id)
            );

            if (!exists) {
                units.push({
                    id: unit.id,
                    name: unit.name,
                    description: unit.description,
                    year: unit.year,
                    createdAt: Date.now(),
                    curriculum: true
                });
            }
        });

        saveStore(KEYS.units, units);
    }

    /* ========================================================
       9. DASHBOARD
       ======================================================== */

    function renderDashboard() {
        currentPage = "dashboard";
        activeUnitId = null;
        setTitle("Dashboard");

        const totalUnits = curriculumUnits.length;
        const totalTopics = getTotalTopics();
        const completed = getAllTopics().filter(topic =>
            completedTopics.includes(String(topic.id))
        ).length;

        const percent = completionPercentage();

        const recentResults = results.slice(-5).reverse();

        setContent(`
            <section class="lms-hero">
                <h2>Welcome to LAW MADE SIMPLE</h2>
                <p>
                    Your Kenyan law study centre. Learn legal principles,
                    explore legislation, understand case law, practise
                    examination questions and organise your personal
                    reading materials in one place.
                </p>
                <div class="lms-actions">
                    <button class="lms-button" data-page="units">
                        Continue Studying
                    </button>
                    <button class="lms-button secondary" data-page="library">
                        Open My Library
                    </button>
                </div>
            </section>

            <div class="lms-grid">
                <div class="lms-card">
                    <div class="lms-muted">Study Units</div>
                    <div class="lms-stat">${totalUnits}</div>
                    <div class="lms-muted">University and ATP units</div>
                </div>

                <div class="lms-card">
                    <div class="lms-muted">Study Topics</div>
                    <div class="lms-stat">${totalTopics}</div>
                    <div class="lms-muted">Topics with learning material</div>
                </div>

                <div class="lms-card">
                    <div class="lms-muted">Completed Topics</div>
                    <div class="lms-stat">${completed}</div>
                    <div class="lms-muted">Topics marked as completed</div>
                </div>

                <div class="lms-card">
                    <div class="lms-muted">Overall Progress</div>
                    <div class="lms-stat">${percent}%</div>
                    <div class="lms-progress-track">
                        <div class="lms-progress-fill"
                             style="width:${percent}%"></div>
                    </div>
                </div>
            </div>

            <div class="lms-grid">
                <div class="lms-card">
                    <h3>📚 Study Units</h3>
                    <p class="lms-muted">
                        Read detailed topics from first year through
                        fourth year, plus the Kenya School of Law ATP.
                    </p>
                    <button class="lms-button"
                            data-page="units">Open Units</button>
                </div>

                <div class="lms-card">
                    <h3>📄 My Library</h3>
                    <p class="lms-muted">
                        Upload your own PDFs and read them inside
                        LAW MADE SIMPLE.
                    </p>
                    <button class="lms-button"
                            data-page="library">Open My Library</button>
                </div>

                <div class="lms-card">
                    <h3>⚖ Case Law</h3>
                    <p class="lms-muted">
                        Keep important Kenyan and international cases,
                        legal principles and notes.
                    </p>
                    <button class="lms-button"
                            data-page="cases">Open Cases</button>
                </div>

                <div class="lms-card">
                    <h3>☑ Practice Quizzes</h3>
                    <p class="lms-muted">
                        Test your understanding and review your
                        performance.
                    </p>
                    <button class="lms-button"
                            data-page="quizzes">Start Quiz</button>
                </div>
            </div>

            <div class="lms-card">
                <h3>Recent Quiz Results</h3>
                ${recentResults.length ? recentResults.map(result => `
                    <div class="lms-list-item">
                        <strong>${escapeHTML(result.title || "Practice Quiz")}</strong>
                        <p class="lms-muted">
                            Score: ${Number(result.score || 0)}%
                            · ${formatDate(result.date)}
                        </p>
                    </div>
                `).join("") : `
                    <div class="lms-empty">
                        You have not completed a quiz yet.
                        Your results will appear here.
                    </div>
                `}
            </div>
        `);
    }

    /* ========================================================
       10. STUDY UNITS INDEX
       ======================================================== */

    function renderUnits() {
        currentPage = "units";
        activeUnitId = null;
        setTitle("Study Units");

        const years = curriculum;

        setContent(`
            <section class="lms-hero">
                <h2>Law School Curriculum</h2>
                <p>
                    Explore your university law subjects from first
                    year to fourth year, followed by the Kenya School
                    of Law Advocates Training Programme.
                </p>
            </section>

            <div class="lms-card">
                <label class="lms-label" for="unitSearch">
                    Search study units
                </label>
                <input class="lms-field"
                       id="unitSearch"
                       placeholder="Search by unit or subject name...">
            </div>

            <div id="unitYearSections">
                ${years.map(year => `
                    <section class="lms-card" style="margin-top:18px">
                        <h2>${escapeHTML(year.name)}</h2>
                        <p class="lms-muted">
                            ${escapeHTML(year.description)}
                        </p>

                        <div class="lms-grid">
                            ${year.units.map(unit => `
                                <article class="lms-list-item"
                                         data-unit-search="${escapeHTML(
                                             (unit.name + " " + year.name).toLowerCase()
                                         )}">
                                    <h3>${escapeHTML(unit.name)}</h3>
                                    <p class="lms-muted">
                                        ${unit.topics.length} learning topics
                                    </p>
                                    <button class="lms-button"
                                            data-action="open-unit"
                                            data-id="${escapeHTML(unit.id)}">
                                        Open Unit
                                    </button>
                                </article>
                            `).join("")}
                        </div>
                    </section>
                `).join("")}
            </div>

            <div class="lms-card" style="margin-top:18px">
                <h3>Your Custom Units</h3>
                <p class="lms-muted">
                    Add a unit that is not already included in the
                    standard curriculum.
                </p>

                <form id="customUnitForm">
                    <label class="lms-label">Unit name</label>
                    <input class="lms-field"
                           id="customUnitName"
                           required
                           placeholder="Enter unit name">

                    <label class="lms-label">Description</label>
                    <textarea class="lms-textarea"
                              id="customUnitDescription"
                              placeholder="What does this unit cover?"></textarea>

                    <button class="lms-button" type="submit">
                        Add Custom Unit
                    </button>
                </form>

                <div class="lms-list">
                    ${units.filter(unit => !unit.curriculum).map(unit => `
                        <div class="lms-list-item">
                            <h3>${escapeHTML(unit.name)}</h3>
                            <p class="lms-muted">
                                ${escapeHTML(unit.description || "Custom study unit")}
                            </p>
                            <div class="lms-actions">
                                <button class="lms-button"
                                        data-action="open-unit"
                                        data-id="${escapeHTML(unit.id)}">
                                    Open
                                </button>
                                <button class="lms-button danger"
                                        data-action="delete-custom-unit"
                                        data-id="${escapeHTML(unit.id)}">
                                    Delete
                                </button>
                            </div>
                        </div>
                    `).join("") || `
                        <div class="lms-empty">
                            No custom units have been added.
                        </div>
                    `}
                </div>
            </div>
        `);
    }

    function renderUnitSearch(value) {
        const query = String(value || "").toLowerCase();

        document.querySelectorAll("[data-unit-search]").forEach(item => {
            item.style.display =
                item.dataset.unitSearch.includes(query) ? "" : "none";
        });
    }

    function addCustomUnit(name, description) {
        const unit = {
            id: makeId("custom-unit"),
            name: name.trim(),
            description: description.trim(),
            topics: [],
            curriculum: false,
            createdAt: Date.now()
        };

        units.push(unit);
        saveStore(KEYS.units, units);
        toast("Custom unit added.");
        renderUnits();
    }

    function deleteCustomUnit(id) {
        const unit = units.find(item => item.id === id);

        if (!unit || unit.curriculum) {
            toast("Standard curriculum units cannot be deleted.", "error");
            return;
        }

        if (!confirm("Delete this custom unit and its topics?")) return;

        units = units.filter(item => item.id !== id);
        saveStore(KEYS.units, units);
        toast("Custom unit deleted.");
        renderUnits();
    }

    /* ========================================================
       11. INDIVIDUAL UNIT AND TOPIC READER
       ======================================================== */

    function showUnit(unitId) {
        currentPage = "unit-reader";
        activeUnitId = unitId;

        const unit = findUnit(unitId);

        if (!unit) {
            toast("Study unit not found.", "error");
            renderUnits();
            return;
        }

        setTitle(unit.name);

        const topics = getUnitTopics(unit);

        setContent(`
            <div class="lms-actions">
                <button class="lms-button secondary"
                        data-page="units">← Back to Units</button>
            </div>

            <section class="lms-hero">
                <h2>${escapeHTML(unit.name)}</h2>
                <p>${escapeHTML(unit.description || unit.year || "Study unit")}</p>
                <span class="lms-tag">${topics.length} topics</span>
            </section>

            <div class="lms-card">
                <h3>Learning Topics</h3>
                <p class="lms-muted">
                    Expand a topic to read the lesson. Mark it complete
                    after studying it.
                </p>

                ${topics.map((topic, index) => {
                    const done = completedTopics.includes(String(topic.id));

                    return `
                        <details class="lms-topic">
                            <summary>
                                ${index + 1}. ${escapeHTML(topic.title)}
                                ${done ? " ✓" : ""}
                            </summary>

                            <div class="lms-topic-body">
                                <div class="lms-reading">
                                    ${topic.content || `
                                        <p>Learning material for this topic
                                        will be added here.</p>
                                    `}
                                </div>

                                <label>
                                    <input type="checkbox"
                                           data-topic-completion="${escapeHTML(topic.id)}"
                                           ${done ? "checked" : ""}>
                                    Mark topic as completed
                                </label>

                                <div class="lms-actions">
                                    <button class="lms-button secondary"
                                            data-action="make-note-from-topic"
                                            data-id="${escapeHTML(topic.id)}">
                                        Create Study Note
                                    </button>
                                </div>
                            </div>
                        </details>
                    `;
                }).join("")}

                ${!topics.length ? `
                    <div class="lms-empty">
                        This custom unit has no topics yet.
                        Add your first topic below.
                    </div>
                ` : ""}
            </div>

            ${!unit.curriculum ? `
                <div class="lms-card" style="margin-top:18px">
                    <h3>Add a Topic to This Unit</h3>

                    <form id="customTopicForm">
                        <label class="lms-label">Topic title</label>
                        <input class="lms-field"
                               id="customTopicTitle"
                               required>

                        <label class="lms-label">Learning content</label>
                        <textarea class="lms-textarea"
                                  id="customTopicContent"
                                  required
                                  placeholder="Write the lesson content here..."></textarea>

                        <button class="lms-button" type="submit">
                            Add Topic
                        </button>
                    </form>
                </div>
            ` : ""}
        `);
    }

    function addCustomTopic(unitId, title, body) {
        const unit = units.find(item => item.id === unitId);

        if (!unit || unit.curriculum) {
            toast("You can add topics to your custom units.", "error");
            return;
        }

        if (!Array.isArray(unit.topics)) unit.topics = [];

        unit.topics.push({
            id: makeId("topic"),
            title: title.trim(),
            content: `<p>${escapeHTML(body).replace(/\n/g, "<br>")}</p>`,
            createdAt: Date.now()
        });

        saveStore(KEYS.units, units);
        toast("Topic added.");
        showUnit(unitId);
    }

    /* ========================================================
       12. STUDY NOTES LIBRARY
       ======================================================== */

    function renderNotes() {
        currentPage = "notes";
        setTitle("Study Notes");

        setContent(`
            <section class="lms-hero">
                <h2>Study Notes Library</h2>
                <p>
                    Create, save, search, edit and organise your
                    personal revision notes.
                </p>
            </section>

            <div class="lms-card">
                <h3>${editingNoteId ? "Edit Note" : "Create a Study Note"}</h3>

                <form id="noteForm">
                    <label class="lms-label">Note title</label>
                    <input class="lms-field"
                           id="noteTitle"
                           required
                           placeholder="Enter note title">

                    <label class="lms-label">Subject</label>
                    <input class="lms-field"
                           id="noteSubject"
                           placeholder="e.g. Constitutional Law">

                    <label class="lms-label">Your notes</label>
                    <textarea class="lms-textarea"
                              id="noteBody"
                              required
                              placeholder="Write your notes here..."></textarea>

                    <button class="lms-button" type="submit">
                        ${editingNoteId ? "Update Note" : "Save Note"}
                    </button>

                    ${editingNoteId ? `
                        <button class="lms-button secondary"
                                type="button"
                                data-action="cancel-note-edit">
                            Cancel
                        </button>
                    ` : ""}
                </form>
            </div>

            <div class="lms-card" style="margin-top:18px">
                <h3>Saved Notes</h3>
                <input class="lms-field"
                       id="notesSearch"
                       placeholder="Search notes by title or subject...">

                <div id="notesList" class="lms-list">
                    ${notes.length ? notes.slice().reverse().map(note => `
                        <article class="lms-list-item">
                            <h3>${escapeHTML(note.title)}</h3>
                            <span class="lms-tag">
                                ${escapeHTML(note.subject || "General")}
                            </span>
                            <p class="lms-muted">
                                ${escapeHTML((note.body || "").slice(0, 260))}
                                ${(note.body || "").length > 260 ? "..." : ""}
                            </p>
                            <div class="lms-actions">
                                <button class="lms-button"
                                        data-action="view-note"
                                        data-id="${escapeHTML(note.id)}">
                                    Read
                                </button>
                                <button class="lms-button secondary"
                                        data-action="edit-note"
                                        data-id="${escapeHTML(note.id)}">
                                    Edit
                                </button>
                                <button class="lms-button danger"
                                        data-action="delete-note"
                                        data-id="${escapeHTML(note.id)}">
                                    Delete
                                </button>
                            </div>
                        </article>
                    `).join("") : `
                        <div class="lms-empty">
                            No saved notes yet. Create your first note above.
                        </div>
                    `}
                </div>
            </div>
        `);

        if (editingNoteId) {
            const note = notes.find(item => item.id === editingNoteId);

            if (note) {
                document.getElementById("noteTitle").value = note.title || "";
                document.getElementById("noteSubject").value = note.subject || "";
                document.getElementById("noteBody").value = note.body || "";
            }
        }
    }

    function saveNoteFromForm() {
        const title = document.getElementById("noteTitle").value.trim();
        const subject = document.getElementById("noteSubject").value.trim();
        const body = document.getElementById("noteBody").value.trim();

        if (!title || !body) {
            toast("Enter a title and note content.", "error");
            return;
        }

        if (editingNoteId) {
            const note = notes.find(item => item.id === editingNoteId);

            if (note) {
                note.title = title;
                note.subject = subject;
                note.body = body;
                note.updatedAt = Date.now();
            }

            editingNoteId = null;
            toast("Note updated.");
        } else {
            notes.push({
                id: makeId("note"),
                title,
                subject,
                body,
                createdAt: Date.now()
            });

            toast("Note saved.");
        }

        saveStore(KEYS.notes, notes);
        renderNotes();
    }

    function viewNote(id) {
        const note = notes.find(item => item.id === id);
        if (!note) return;

        setTitle(note.title);

        setContent(`
            <div class="lms-actions">
                <button class="lms-button secondary"
                        data-page="notes">← Back to Notes</button>
            </div>

            <article class="lms-reading">
                <h2>${escapeHTML(note.title)}</h2>
                <span class="lms-tag">${escapeHTML(note.subject || "General")}</span>
                <p class="lms-muted">Saved ${formatDate(note.createdAt)}</p>
                <div>${escapeHTML(note.body).replace(/\n/g, "<br>")}</div>
            </article>
        `);
    }

    function editNote(id) {
        editingNoteId = id;
        renderNotes();
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    function deleteNote(id) {
        if (!confirm("Delete this study note?")) return;

        notes = notes.filter(note => note.id !== id);
        saveStore(KEYS.notes, notes);
        toast("Note deleted.");
        renderNotes();
    }

    /* ========================================================
       13. CASE LAW LIBRARY
       ======================================================== */

/* ==========================================
   LEGAL CONTENT READER
========================================== */
function openLegalReader(type, id) {
    const data = type === "case" ? cases : legislation;

    const item = data.find(entry =>
        String(entry.id) === String(id)
    );

    if (!item) {
        toast("Content not found.", "error");
        return;
    }

    const isCase = type === "case";

    const title = item.name || "Untitled Legal Content";

    const subtitle = isCase
        ? (item.court || "Court and citation not specified")
        : (item.section || "General provision");

    const sections = isCase
        ? [
            ["Legal Issue", item.issue],
            ["Decision and Legal Principle", item.principle]
          ]
        : [
            ["Legal Provision", item.provision],
            ["Revision Explanation", item.explanation]
          ];

    const content = sections
        .filter(section => String(section[1] || "").trim())
        .map(section => `
            <section style="margin:20px 0;">
                <h3>${escapeHTML(section[0])}</h3>
                <div style="white-space:pre-wrap;line-height:1.8;">
                    ${escapeHTML(section[1])}
                </div>
            </section>
        `)
        .join("");

    const oldReader = document.getElementById("lmsLegalReaderOverlay");

    if (oldReader) {
        oldReader.remove();
    }

    const overlay = document.createElement("div");

    overlay.id = "lmsLegalReaderOverlay";

    overlay.style.cssText = `
        position:fixed;
        inset:0;
        z-index:99999;
        background:rgba(0,0,0,0.7);
        display:flex;
        align-items:center;
        justify-content:center;
        padding:15px;
    `;

    overlay.innerHTML = `
        <article style="
            background:white;
            color:#222;
            width:min(900px,100%);
            max-height:90vh;
            overflow:auto;
            border-radius:14px;
            padding:25px;
        ">

            <div style="
                display:flex;
                justify-content:space-between;
                gap:15px;
                align-items:center;
            ">
                <div>
                    <p>${isCase ? "CASE LAW" : "LEGISLATION"} — ${escapeHTML(subtitle)}</p>
                    <h2>${escapeHTML(title)}</h2>
                </div>

                <button type="button"
                    onclick="document.getElementById('lmsLegalReaderOverlay').remove()">
                    ✕ Close
                </button>
            </div>

            <hr>

            ${content || `
                <p>
                    No detailed content has been saved for this entry yet.
                    Click Edit to add the content.
                </p>
            `}

            <div style="text-align:right;margin-top:25px;">
                <button type="button"
                    onclick="document.getElementById('lmsLegalReaderOverlay').remove()">
                    Close Reader
                </button>
            </div>

        </article>
    `;

    overlay.addEventListener("click", function(event) {
        if (event.target === overlay) {
            overlay.remove();
        }
    });

    document.body.appendChild(overlay);
}
function renderCases() {
    currentPage = "cases";
    setTitle("Case Law");

    setContent(`
        <section class="lms-hero">
            <h2>Case Law Library</h2>
            <p>
                Build a personal collection of judgments,
                case summaries, legal principles and authorities.
            </p>
        </section>

        <div class="lms-card">
            <h3>${editingCaseId ? "Edit Case" : "Add a Case"}</h3>

            <form id="caseForm">
                <label class="lms-label">Case name</label>
                <input class="lms-field"
                       id="caseName"
                       required
                       placeholder="e.g. Republic v ...">

                <label class="lms-label">Court and year</label>
                <input class="lms-field"
                       id="caseCourt"
                       placeholder="Court, year or citation">

                <label class="lms-label">Legal issue</label>
                <textarea class="lms-textarea"
                          id="caseIssue"
                          placeholder="What legal issue did the court consider?"></textarea>

                <label class="lms-label">Decision and principle</label>
                <textarea class="lms-textarea"
                          id="casePrinciple"
                          required
                          placeholder="Summarise the decision and ratio decidendi..."></textarea>

                <button class="lms-button" type="submit">
                    ${editingCaseId ? "Update Case" : "Save Case"}
                </button>

                ${editingCaseId ? `
                    <button class="lms-button secondary"
                            type="button"
                            data-action="cancel-case-edit">
                        Cancel
                    </button>
                ` : ""}
            </form>
        </div>

        <div class="lms-card" style="margin-top:18px">
            <h3>Saved Cases</h3>

            <input class="lms-field"
                   id="caseSearch"
                   placeholder="Search cases...">

            <div id="casesList" class="lms-list">
                ${cases.length ? cases.slice().reverse().map(item => `
                    <article class="lms-list-item">
                        <h3>${escapeHTML(item.name || "Unnamed Case")}</h3>

                        <span class="lms-tag">
                            ${escapeHTML(item.court || "Court not specified")}
                        </span>

                        <p>
                            <b>Issue:</b>
                            ${escapeHTML(item.issue || "Not specified")}
                        </p>

                        <p class="lms-muted">
                            ${escapeHTML((item.principle || "").slice(0, 300))}
                        </p>

                        <div class="lms-actions">

                            <button class="lms-button"
                                    type="button"
                                    data-action="read-case"
                                    data-id="${escapeHTML(item.id)}">
                                📖 Read Full Case
                            </button>

                            <button class="lms-button secondary"
                                    type="button"
                                    data-action="edit-case"
                                    data-id="${escapeHTML(item.id)}">
                                Edit
                            </button>

                            <button class="lms-button danger"
                                    type="button"
                                    data-action="delete-case"
                                    data-id="${escapeHTML(item.id)}">
                                Delete
                            </button>

                        </div>
                    </article>
                `).join("") : `
                    <div class="lms-empty">
                        Your saved cases will appear here.
                    </div>
                `}
            </div>
        </div>
    `);

    if (editingCaseId) {
        const item = cases.find(x =>
            String(x.id) === String(editingCaseId)
        );

        if (item) {
            document.getElementById("caseName").value = item.name || "";
            document.getElementById("caseCourt").value = item.court || "";
            document.getElementById("caseIssue").value = item.issue || "";
            document.getElementById("casePrinciple").value = item.principle || "";
        }
    }
}

    /* ========================================================
       14. LEGISLATION LIBRARY
       ======================================================== */

    
       function renderLegislation() {
    currentPage = "legislation";
    setTitle("Legislation");

    setContent(`
        <section class="lms-hero">
            <h2>Kenyan Legislation Library</h2>
            <p>
                Record statutes, sections, legal requirements,
                amendments and your own revision explanations.
            </p>
        </section>

        <div class="lms-card">
            <h3>${editingLawId ? "Edit Legislation" : "Add Legislation"}</h3>

            <form id="lawForm">
                <label class="lms-label">Name of Act or law</label>
                <input class="lms-field"
                       id="lawName"
                       required
                       placeholder="e.g. Constitution of Kenya, 2010">

                <label class="lms-label">Section or Article</label>
                <input class="lms-field"
                       id="lawSection"
                       placeholder="e.g. Article 27">

                <label class="lms-label">Legal provision</label>
                <textarea class="lms-textarea"
                          id="lawProvision"
                          required
                          placeholder="Enter the provision or your summary..."></textarea>

                <label class="lms-label">Revision explanation</label>
                <textarea class="lms-textarea"
                          id="lawExplanation"
                          placeholder="Explain the legal effect in simple language..."></textarea>

                <button class="lms-button" type="submit">
                    ${editingLawId ? "Update Law" : "Save Law"}
                </button>

                ${editingLawId ? `
                    <button class="lms-button secondary"
                            type="button"
                            data-action="cancel-law-edit">
                        Cancel
                    </button>
                ` : ""}
            </form>
        </div>

        <div class="lms-card" style="margin-top:18px">
            <h3>Saved Legislation</h3>

            <input class="lms-field"
                   id="legislationSearch"
                   placeholder="Search legislation...">

            <div id="legislationList" class="lms-list">
                ${legislation.length ? legislation.slice().reverse().map(item => `
                    <article class="lms-list-item">
                        <h3>${escapeHTML(item.name || "Unnamed Legislation")}</h3>

                        <span class="lms-tag">
                            ${escapeHTML(item.section || "General provision")}
                        </span>

                        <p>
                            ${escapeHTML((item.provision || "").slice(0, 280))}
                        </p>

                        <p class="lms-muted">
                            ${escapeHTML(item.explanation || "")}
                        </p>

                        <div class="lms-actions">

                            <button class="lms-button"
                                    type="button"
                                    data-action="read-law"
                                    data-id="${escapeHTML(item.id)}">
                                📖 Read Full Legislation
                            </button>

                            <button class="lms-button secondary"
                                    type="button"
                                    data-action="edit-law"
                                    data-id="${escapeHTML(item.id)}">
                                Edit
                            </button>

                            <button class="lms-button danger"
                                    type="button"
                                    data-action="delete-law"
                                    data-id="${escapeHTML(item.id)}">
                                Delete
                            </button>

                        </div>
                    </article>
                `).join("") : `
                    <div class="lms-empty">
                        No legislation has been saved yet.
                    </div>
                `}
            </div>
        </div>
    `);

    if (editingLawId) {
        const item = legislation.find(x =>
            String(x.id) === String(editingLawId)
        );

        if (item) {
            document.getElementById("lawName").value = item.name || "";
            document.getElementById("lawSection").value = item.section || "";
            document.getElementById("lawProvision").value = item.provision || "";
            document.getElementById("lawExplanation").value = item.explanation || "";
        }
    }
}

    /* ========================================================
       PART 2 ENDS HERE
       PART 3 WILL ADD PERSONAL PDF LIBRARY, PAST PAPERS,
       QUIZZES AND FLASHCARDS.
       ======================================================== */    /* ========================================================
       15. MY PERSONAL PDF LIBRARY
       Uses the existing database to preserve saved PDFs.
       ======================================================== */

    const PERSONAL_PDF_DB = "LAW_MADE_SIMPLE_PDF_LIBRARY";
    const PERSONAL_PDF_STORE = "pdf_files";

    function openPersonalPDFDatabase() {
        if (personalPDFDatabase) {
            return Promise.resolve(personalPDFDatabase);
        }

        return new Promise((resolve, reject) => {
            if (!window.indexedDB) {
                reject(new Error("This browser does not support PDF storage."));
                return;
            }

            const request = indexedDB.open(PERSONAL_PDF_DB, 1);

            request.onupgradeneeded = function () {
                const db = request.result;

                if (!db.objectStoreNames.contains(PERSONAL_PDF_STORE)) {
                    db.createObjectStore(PERSONAL_PDF_STORE, {
                        keyPath: "id"
                    });
                }
            };

            request.onsuccess = function () {
                personalPDFDatabase = request.result;
                personalPDFDatabase.onversionchange = () => {
                    personalPDFDatabase.close();
                    personalPDFDatabase = null;
                };
                resolve(personalPDFDatabase);
            };

            request.onerror = function () {
                reject(request.error || new Error("Could not open PDF storage."));
            };

            request.onblocked = function () {
                reject(new Error("Close other LAW MADE SIMPLE tabs and try again."));
            };
        });
    }

    function personalPDFTransaction(mode, operation) {
        return openPersonalPDFDatabase().then(db => {
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(
                    PERSONAL_PDF_STORE,
                    mode
                );

                const store = transaction.objectStore(PERSONAL_PDF_STORE);

                operation(store, resolve, reject);

                transaction.onerror = () => {
                    reject(transaction.error || new Error("PDF storage error."));
                };

                transaction.onabort = () => {
                    reject(transaction.error || new Error("PDF operation cancelled."));
                };
            });
        });
    }

   async function savePersonalPDF(file) {
    await lawSupabaseReady;

    if (!lawSupabase) {
        throw new Error("Supabase connection is unavailable.");
    }

    // Check whether the user is signed in
    let { data: sessionData, error: sessionError } =
        await lawSupabase.auth.getSession();

    if (sessionError) throw sessionError;

    // Sign in if no session exists
    if (!sessionData.session) {
        const email = prompt("Enter your LAW MADE SIMPLE account email:");

        if (!email) {
            throw new Error("Login cancelled.");
        }

        const password = prompt("Enter your account password:");

        if (!password) {
            throw new Error("Login cancelled.");
        }

        const { data, error } =
            await lawSupabase.auth.signInWithPassword({
                email: email,
                password: password
            });

        if (error) throw error;

        sessionData = { session: data.session };
    }

    const user = sessionData.session.user;

    const id = makeId("pdf");

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");

    const filePath = user.id + "/" + id + "-" + safeName;

    // Upload PDF to Supabase Storage
    const { error: uploadError } =
        await lawSupabase.storage
            .from("law-pdfs")
            .upload(filePath, file, {
                contentType: "application/pdf",
                upsert: false
            });

    if (uploadError) throw uploadError;

    // Save PDF details in the database
    const { error: databaseError } =
    await lawSupabase
        .from("law_pdfs")
        .insert({
            user_id: user.id,
            file_name: file.name,
            file_path: filePath
        });


    if (databaseError) {
        await lawSupabase.storage
            .from("law-pdfs")
            .remove([filePath]);

        throw databaseError;
    }

    // Preserve the local copy for the existing reader
    const record = {
        id: id,
        name: file.name,
        size: file.size,
        type: "application/pdf",
        addedAt: Date.now(),
        dateAdded: Date.now(),
        blob: file,
        file: file,
        filePath: filePath
    };

    return personalPDFTransaction(
        "readwrite",
        (store, resolve, reject) => {
            const request = store.put(record);

            request.onsuccess = () => resolve(record);
            request.onerror = () => reject(request.error);
        }
    );
}

async function getPersonalPDFs() {
    await lawSupabaseReady;

    const { data: sessionData, error: sessionError } =
        await lawSupabase.auth.getSession();

    if (sessionError) throw sessionError;

    if (!sessionData.session) {
        return personalPDFTransaction(
            "readonly",
            (store, resolve, reject) => {
                const request = store.getAll();
                request.onsuccess = () => resolve(request.result || []);
                request.onerror = () => reject(request.error);
            }
        );
    }

    const { data: cloudPDFs, error } =
        await lawSupabase
            .from("law_pdfs")
            .select("*")
            .order("uploaded_at", { ascending: false });

    if (error) throw error;

    const records = [];

    for (const pdf of cloudPDFs || []) {
        const { data: fileData, error: downloadError } =
            await lawSupabase.storage
                .from("law-pdfs")
                .download(pdf.file_path);

        if (downloadError) {
            console.error("PDF download error:", downloadError);
            continue;
        }

        records.push({
            id: pdf.id,
            name: pdf.file_name,
            size: fileData.size,
            type: "application/pdf",
            addedAt: new Date(pdf.uploaded_at).getTime(),
            dateAdded: new Date(pdf.uploaded_at).getTime(),
            blob: fileData,
            file: fileData,
            filePath: pdf.file_path
        });
    }

    return records;
}

    function getPersonalPDF(id) {
        return personalPDFTransaction("readonly", (store, resolve, reject) => {
            const request = store.get(id);

            request.onsuccess = function () {
                if (request.result) resolve(request.result);
                else reject(new Error("PDF not found."));
            };

            request.onerror = () => reject(request.error);
        });
    }

    function deletePersonalPDF(id) {
        return personalPDFTransaction("readwrite", (store, resolve, reject) => {
            const request = store.delete(id);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    function getPDFBlob(record) {
        const stored = record.blob || record.file;

        if (stored instanceof Blob) return stored;

        if (stored) {
            return new Blob([stored], {
                type: "application/pdf"
            });
        }

        throw new Error("The stored PDF file could not be read.");
    }

    function formatFileSize(bytes) {
        const size = Number(bytes || 0);

        if (size < 1024) return size + " B";
        if (size < 1024 * 1024) {
            return (size / 1024).toFixed(1) + " KB";
        }

        return (size / (1024 * 1024)).toFixed(2) + " MB";
    }

    function renderPersonalLibrary() {
        currentPage = "library";
        setTitle("My Library");

        setContent(`
            <section class="lms-hero">
                <h2>My Personal PDF Library</h2>
                <p>
                    Upload your own university notes, lecture materials,
                    statutes, cases, handouts and textbooks. Your PDFs
                    are saved in this browser and can be read inside
                    LAW MADE SIMPLE.
                </p>
            </section>

            <div class="lms-card">
                <h3>＋ Add Your PDF Documents</h3>
                <p class="lms-muted">
                    Select one or more PDF files from your computer.
                    Your saved documents will remain in this browser
                    unless you clear the browser's site data.
                </p>

                <label class="lms-button"
                       for="lmsPersonalPDFPicker"
                       style="display:inline-block;padding:14px 20px">
                    Choose PDF Documents
                </label>

                <input type="file"
                       id="lmsPersonalPDFPicker"
                       accept=".pdf,application/pdf"
                       multiple
                       hidden>

                <div id="lmsPersonalPDFStatus"
                     class="lms-muted"
                     role="status"
                     style="margin-top:14px"></div>
            </div>

            <div class="lms-card" style="margin-top:18px">
                <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap">
                    <h3>My Saved Documents</h3>
                    <button class="lms-button secondary"
                            data-action="refresh-personal-pdfs">
                        Refresh
                    </button>
                </div>

                <input class="lms-field"
                       id="personalPDFSearch"
                       placeholder="Search your PDF documents...">

                <div id="personalPDFList" class="lms-list">
                    <div class="lms-empty">Loading your PDFs...</div>
                </div>
            </div>

            <div id="personalPDFReader"
                 class="lms-card"
                 style="margin-top:18px"
                 hidden>
            </div>
        `);

        const picker = document.getElementById("lmsPersonalPDFPicker");

        picker.addEventListener("change", uploadPersonalPDFs);

        refreshPersonalPDFs();
    }

    function setPersonalPDFStatus(message, isError = false) {
        const status = document.getElementById("lmsPersonalPDFStatus");
        if (!status) return;

        status.textContent = message;
        status.style.color = isError ? "#a83232" : "#287647";
    }

    async function uploadPersonalPDFs(event) {
        const selected = Array.from(event.target.files || []);
        event.target.value = "";

        if (!selected.length) return;

        const valid = selected.filter(file =>
            file.type === "application/pdf" ||
            file.name.toLowerCase().endsWith(".pdf")
        );

        if (valid.length !== selected.length) {
            setPersonalPDFStatus(
                "Some files were skipped because they are not PDFs.",
                true
            );
        }

        if (!valid.length) {
            setPersonalPDFStatus("Please select PDF documents only.", true);
            return;
        }

        let saved = 0;

        for (const file of valid) {
            if (!file.size) {
                setPersonalPDFStatus(file.name + " is empty and was skipped.", true);
                continue;
            }

            try {
                setPersonalPDFStatus("Saving " + file.name + "...");

                await savePersonalPDF(file);
                saved++;
            } catch (error) {
                const message = error.name === "QuotaExceededError"
                    ? "Browser storage is full. Remove some unused PDFs."
                    : (error.message || "Unknown storage error.");

                setPersonalPDFStatus(
                    "Could not save " + file.name + ". " + message,
                    true
                );
                break;
            }
        }

        if (saved) {
            setPersonalPDFStatus(
                saved + " PDF document(s) successfully saved."
            );
        }

        await refreshPersonalPDFs();
    }

    async function refreshPersonalPDFs() {
        const list = document.getElementById("personalPDFList");
        if (!list) return;

        try {
            const documents = await getPersonalPDFs();

            if (!documents.length) {
                list.innerHTML = `
                    <div class="lms-empty">
                        <h3>Your personal library is empty.</h3>
                        <p>
                            Click Choose PDF Documents to upload your
                            first lecture notes or reading material.
                        </p>
                    </div>
                `;
                return;
            }

            list.innerHTML = documents.map(pdf => `
                <article class="lms-list-item"
                         data-personal-pdf-name="${escapeHTML(pdf.name).toLowerCase()}">
                    <h3>📄 ${escapeHTML(pdf.name)}</h3>

                    <p class="lms-muted">
                        ${formatFileSize(pdf.size)}
                        · Added ${formatDate(pdf.addedAt || pdf.dateAdded)}
                    </p>

                    <div class="lms-actions">
                        <button class="lms-button"
                                data-action="read-personal-pdf"
                                data-id="${escapeHTML(pdf.id)}">
                            Read PDF
                        </button>

                        <button class="lms-button secondary"
                                data-action="download-personal-pdf"
                                data-id="${escapeHTML(pdf.id)}">
                            Download
                        </button>

                        <button class="lms-button danger"
                                data-action="delete-personal-pdf"
                                data-id="${escapeHTML(pdf.id)}">
                            Delete
                        </button>
                    </div>
                </article>
            `).join("");

        } catch (error) {
            list.innerHTML = `
                <div class="lms-empty">
                    Your PDF library could not be opened.
                    ${escapeHTML(error.message || "")}
                </div>
            `;
        }
    }

    async function handlePersonalPDFAction(action, id) {
        try {
            if (action === "delete-personal-pdf") {
                const record = await getPersonalPDF(id);

                if (!confirm(
                    'Delete "' + record.name + '" from My Library?'
                )) return;

                await deletePersonalPDF(id);

                const reader = document.getElementById("personalPDFReader");

                if (reader) {
                    reader.hidden = true;
                    reader.innerHTML = "";
                }

                if (activePDFUrl) {
                    URL.revokeObjectURL(activePDFUrl);
                    activePDFUrl = null;
                }

                toast("PDF deleted from My Library.");
                await refreshPersonalPDFs();
                return;
            }

            const record = await getPersonalPDF(id);
            const blob = getPDFBlob(record);

            if (activePDFUrl) {
                URL.revokeObjectURL(activePDFUrl);
            }

            activePDFUrl = URL.createObjectURL(blob);

            if (action === "download-personal-pdf") {
                const link = document.createElement("a");
                link.href = activePDFUrl;
                link.download = record.name || "document.pdf";
                document.body.appendChild(link);
                link.click();
                link.remove();

                toast("PDF download started.");
                return;
            }

            if (action === "read-personal-pdf") {
                const reader = document.getElementById("personalPDFReader");
                if (!reader) return;

                reader.hidden = false;

                reader.innerHTML = `
                    <h3>📖 ${escapeHTML(record.name)}</h3>
                    <p class="lms-muted">
                        Use the PDF viewer controls to read and navigate
                        through your document.
                    </p>
                    <iframe
                        title="Personal PDF reader"
                        src="${activePDFUrl}#toolbar=1"
                        style="width:100%;height:75vh;border:0;border-radius:9px;background:white">
                    </iframe>
                `;

                reader.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }

        } catch (error) {
            toast(error.message || "Could not complete PDF action.", "error");
        }
    }

    /* ========================================================
       16. APP PAST PAPERS — SEPARATE STORAGE
       ======================================================== */

    const PAST_PAPER_DB = "LAW_MADE_SIMPLE_APP_PAST_PAPERS";
    const PAST_PAPER_STORE = "papers";
    let pastPaperDatabase = null;

    function openPastPaperDatabase() {
        if (pastPaperDatabase) {
            return Promise.resolve(pastPaperDatabase);
        }

        return new Promise((resolve, reject) => {
            const request = indexedDB.open(PAST_PAPER_DB, 1);

            request.onupgradeneeded = function () {
                const db = request.result;

                if (!db.objectStoreNames.contains(PAST_PAPER_STORE)) {
                    db.createObjectStore(PAST_PAPER_STORE, {
                        keyPath: "id"
                    });
                }
            };

            request.onsuccess = function () {
                pastPaperDatabase = request.result;
                resolve(pastPaperDatabase);
            };

            request.onerror = () => reject(request.error);
        });
    }

    function pastPaperTransaction(mode, operation) {
        return openPastPaperDatabase().then(db => {
            return new Promise((resolve, reject) => {
                const tx = db.transaction(PAST_PAPER_STORE, mode);
                const store = tx.objectStore(PAST_PAPER_STORE);

                operation(store, resolve, reject);

                tx.onerror = () => reject(tx.error);
                tx.onabort = () => reject(tx.error);
            });
        });
    }

    function savePastPaper(file, details) {
        const record = {
            id: makeId("past-paper"),
            name: file.name,
            size: file.size,
            unit: details.unit,
            year: details.year,
            institution: details.institution,
            addedAt: Date.now(),
            blob: file
        };

        return pastPaperTransaction("readwrite", (store, resolve, reject) => {
            const request = store.put(record);
            request.onsuccess = () => resolve(record);
            request.onerror = () => reject(request.error);
        });
    }

    function getPastPapers() {
        return pastPaperTransaction("readonly", (store, resolve, reject) => {
            const request = store.getAll();

            request.onsuccess = () => {
                resolve((request.result || []).sort(
                    (a, b) => b.addedAt - a.addedAt
                ));
            };

            request.onerror = () => reject(request.error);
        });
    }

    function deletePastPaper(id) {
        return pastPaperTransaction("readwrite", (store, resolve, reject) => {
            const request = store.delete(id);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    function renderPastPapers() {
        currentPage = "pastpapers";
        setTitle("App Past Papers");

        setContent(`
            <section class="lms-hero">
                <h2>App Past Papers</h2>
                <p>
                    A dedicated area for examination papers and
                    revision questions. This section is separate
                    from your personal PDF library.
                </p>
            </section>

            <div class="lms-card">
                <h3>＋ Add Past Paper</h3>

                <form id="pastPaperForm">
                    <label class="lms-label">Past paper PDF</label>
                    <input class="lms-field"
                           type="file"
                           id="pastPaperFile"
                           accept=".pdf,application/pdf"
                           required>

                    <label class="lms-label">Unit / Subject</label>
                    <input class="lms-field"
                           id="pastPaperUnit"
                           placeholder="e.g. Criminal Law"
                           required>

                    <label class="lms-label">Examination year</label>
                    <input class="lms-field"
                           id="pastPaperYear"
                           placeholder="e.g. 2025">

                    <label class="lms-label">Institution</label>
                    <input class="lms-field"
                           id="pastPaperInstitution"
                           placeholder="e.g. Chuka University">

                    <button class="lms-button" type="submit">
                        Save Past Paper
                    </button>
                </form>

                <div id="pastPaperStatus"
                     class="lms-muted"
                     style="margin-top:10px"></div>
            </div>

            <div class="lms-card" style="margin-top:18px">
                <h3>Saved App Past Papers</h3>
                <input class="lms-field"
                       id="pastPaperSearch"
                       placeholder="Search by subject, year or institution">

                <div id="pastPaperList" class="lms-list">
                    <div class="lms-empty">Loading past papers...</div>
                </div>
            </div>
        `);

        document.getElementById("pastPaperForm")
            .addEventListener("submit", uploadPastPaper);

        refreshPastPapers();
    }

    async function uploadPastPaper(event) {
        event.preventDefault();

        const file = document.getElementById("pastPaperFile").files[0];
        const unit = document.getElementById("pastPaperUnit").value.trim();
        const year = document.getElementById("pastPaperYear").value.trim();
        const institution = document.getElementById("pastPaperInstitution").value.trim();

        const status = document.getElementById("pastPaperStatus");

        if (!file || !unit) {
            status.textContent = "Select a PDF and enter its subject.";
            return;
        }

        if (
            file.type !== "application/pdf" &&
            !file.name.toLowerCase().endsWith(".pdf")
        ) {
            status.textContent = "Only PDF files are accepted.";
            return;
        }

        try {
            status.textContent = "Saving past paper...";

            await savePastPaper(file, { unit, year, institution });

            toast("Past paper saved.");
            renderPastPapers();
        } catch (error) {
            status.textContent = error.message || "Could not save past paper.";
        }
    }

    async function refreshPastPapers() {
        const list = document.getElementById("pastPaperList");
        if (!list) return;

        try {
            const papers = await getPastPapers();

            if (!papers.length) {
                list.innerHTML = `
                    <div class="lms-empty">
                        No past papers have been added yet.
                    </div>
                `;
                return;
            }

            list.innerHTML = papers.map(paper => `
                <article class="lms-list-item">
                    <h3>📄 ${escapeHTML(paper.name)}</h3>
                    <p class="lms-muted">
                        ${escapeHTML(paper.unit || "General")}
                        · ${escapeHTML(paper.year || "Year not specified")}
                        · ${escapeHTML(paper.institution || "Institution not specified")}
                    </p>
                    <div class="lms-actions">
                        <button class="lms-button"
                                data-action="read-past-paper"
                                data-id="${escapeHTML(paper.id)}">
                            Read
                        </button>
                        <button class="lms-button secondary"
                                data-action="download-past-paper"
                                data-id="${escapeHTML(paper.id)}">
                            Download
                        </button>
                        <button class="lms-button danger"
                                data-action="delete-past-paper"
                                data-id="${escapeHTML(paper.id)}">
                            Delete
                        </button>
                    </div>
                </article>
            `).join("");

        } catch (error) {
            list.innerHTML = `
                <div class="lms-empty">
                    Could not load past papers.
                    ${escapeHTML(error.message || "")}
                </div>
            `;
        }
    }

    async function handlePastPaperAction(action, id) {
        try {
            if (action === "delete-past-paper") {
                if (!confirm("Delete this past paper?")) return;

                await deletePastPaper(id);
                toast("Past paper deleted.");
                refreshPastPapers();
                return;
            }

            const paper = (await getPastPapers()).find(item => item.id === id);

            if (!paper) throw new Error("Past paper not found.");

            const blob = paper.blob instanceof Blob
                ? paper.blob
                : new Blob([paper.blob], { type: "application/pdf" });

            const url = URL.createObjectURL(blob);

            if (action === "download-past-paper") {
                const link = document.createElement("a");
                link.href = url;
                link.download = paper.name;
                link.click();
                setTimeout(() => URL.revokeObjectURL(url), 3000);
                return;
            }

            if (action === "read-past-paper") {
                setTitle(paper.name);

                setContent(`
                    <div class="lms-actions">
                        <button class="lms-button secondary"
                                data-page="pastpapers">
                            ← Back to Past Papers
                        </button>
                    </div>

                    <div class="lms-card">
                        <h3>${escapeHTML(paper.name)}</h3>
                        <iframe
                            title="Past paper reader"
                            src="${url}#toolbar=1"
                            style="width:100%;height:78vh;border:0">
                        </iframe>
                    </div>
                `);
            }

        } catch (error) {
            toast(error.message || "Past paper action failed.", "error");
        }
    }

    /* ========================================================
       17. PRACTICE QUIZZES
       ======================================================== */

    const defaultQuestions = [
        {
            id: "q1",
            unit: "Constitutional Law",
            question: "Which Article declares the Constitution of Kenya to be the supreme law?",
            options: ["Article 1", "Article 2", "Article 10", "Article 19"],
            answer: 1,
            explanation: "Article 2 establishes the supremacy of the Constitution."
        },
        {
            id: "q2",
            unit: "Constitutional Law",
            question: "Which Article contains the national values and principles of governance?",
            options: ["Article 10", "Article 22", "Article 24", "Article 47"],
            answer: 0,
            explanation: "Article 10 includes values such as the rule of law, participation, human dignity and social justice."
        },
        {
            id: "q3",
            unit: "Constitutional Law",
            question: "Which Article guarantees the right to fair administrative action?",
            options: ["Article 27", "Article 40", "Article 47", "Article 50"],
            answer: 2,
            explanation: "Article 47 protects the right to administrative action that is lawful, reasonable and procedurally fair."
        },
        {
            id: "q4",
            unit: "Criminal Law",
            question: "What does actus reus generally refer to?",
            options: [
                "The mental element",
                "The physical element of an offence",
                "The punishment",
                "The court's judgment"
            ],
            answer: 1,
            explanation: "Actus reus refers to the external or physical element of an offence."
        },
        {
            id: "q5",
            unit: "Criminal Law",
            question: "What is the general standard of proof in criminal cases?",
            options: [
                "Balance of probabilities",
                "Beyond reasonable doubt",
                "Clear suspicion",
                "Reasonable possibility"
            ],
            answer: 1,
            explanation: "The prosecution generally has to prove guilt beyond reasonable doubt."
        },
        {
            id: "q6",
            unit: "Law of Contract",
            question: "Which of the following is commonly required for formation of a simple contract?",
            options: [
                "Offer and acceptance",
                "A criminal charge",
                "A court judgment",
                "A police report"
            ],
            answer: 0,
            explanation: "Offer and acceptance are central elements of agreement formation."
        },
        {
            id: "q7",
            unit: "Law of Evidence",
            question: "Which statute is a principal source of evidence law in Kenya?",
            options: [
                "Evidence Act",
                "Companies Act",
                "Marriage Act",
                "Land Act"
            ],
            answer: 0,
            explanation: "The Evidence Act governs many questions concerning proof and admissibility of evidence."
        },
        {
            id: "q8",
            unit: "Law of Succession",
            question: "Which statute is the principal succession law in Kenya?",
            options: [
                "Civil Procedure Act",
                "Law of Succession Act",
                "Penal Code",
                "Advocates Act"
            ],
            answer: 1,
            explanation: "The Law of Succession Act regulates succession and administration of estates."
        },
        {
            id: "q9",
            unit: "Land Law",
            question: "How does Article 61 of the Constitution classify land in Kenya?",
            options: [
                "Urban and rural",
                "Public, community and private",
                "Freehold and leasehold only",
                "Government and individual"
            ],
            answer: 1,
            explanation: "Article 61 classifies land as public, community or private."
        },
        {
            id: "q10",
            unit: "Professional Ethics",
            question: "Which duty requires an advocate to protect confidential client information?",
            options: [
                "Duty of confidentiality",
                "Duty to advertise",
                "Duty to prosecute",
                "Duty to legislate"
            ],
            answer: 0,
            explanation: "An advocate must protect client confidentiality subject to recognised legal exceptions."
        }
    ];

    function availableQuestions() {
        const saved = questions.filter(item =>
            item && item.question && Array.isArray(item.options)
        );

        return [...defaultQuestions, ...saved];
    }

    function renderQuizzes() {
        currentPage = "quizzes";
        setTitle("Practice Quizzes");

        const bank = availableQuestions();

        setContent(`
            <section class="lms-hero">
                <h2>Practice Quizzes</h2>
                <p>
                    Test your understanding of Kenyan law.
                    Review explanations after submitting your answers.
                </p>
            </section>

            <div class="lms-grid">
                <div class="lms-card">
                    <h3>${bank.length}</h3>
                    <p class="lms-muted">Available questions</p>
                </div>
                <div class="lms-card">
                    <h3>${results.length}</h3>
                    <p class="lms-muted">Completed quiz attempts</p>
                </div>
            </div>

            <div class="lms-card">
                <h3>Start a Practice Quiz</h3>
                <p class="lms-muted">
                    A quiz will select up to 10 questions from the
                    available question bank.
                </p>
                <button class="lms-button"
                        data-action="start-quiz">
                    Start Quiz
                </button>
            </div>

            <div class="lms-card" style="margin-top:18px">
                <h3>Add Your Own Question</h3>

                <form id="questionForm">
                    <label class="lms-label">Subject</label>
                    <input class="lms-field"
                           id="questionUnit"
                           placeholder="e.g. Criminal Law"
                           required>

                    <label class="lms-label">Question</label>
                    <textarea class="lms-textarea"
                              id="questionText"
                              required></textarea>

                    <label class="lms-label">Option A</label>
                    <input class="lms-field" id="optionA" required>

                    <label class="lms-label">Option B</label>
                    <input class="lms-field" id="optionB" required>

                    <label class="lms-label">Option C</label>
                    <input class="lms-field" id="optionC" required>

                    <label class="lms-label">Option D</label>
                    <input class="lms-field" id="optionD" required>

                    <label class="lms-label">Correct answer</label>
                    <select class="lms-select" id="correctOption">
                        <option value="0">Option A</option>
                        <option value="1">Option B</option>
                        <option value="2">Option C</option>
                        <option value="3">Option D</option>
                    </select>

                    <label class="lms-label">Explanation</label>
                    <textarea class="lms-textarea"
                              id="questionExplanation"></textarea>

                    <button class="lms-button" type="submit">
                        Save Question
                    </button>
                </form>
            </div>

            <div class="lms-card" style="margin-top:18px">
                <h3>Previous Results</h3>
                ${results.length ? results.slice().reverse().map(result => `
                    <div class="lms-list-item">
                        <strong>${escapeHTML(result.title || "Practice Quiz")}</strong>
                        <p class="lms-muted">
                            ${Number(result.score || 0)}%
                            · ${formatDate(result.date)}
                        </p>
                    </div>
                `).join("") : `
                    <div class="lms-empty">
                        Your quiz results will appear here.
                    </div>
                `}
            </div>
        `);
    }

    function startQuiz() {
        const bank = availableQuestions().slice();

        for (let i = bank.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [bank[i], bank[j]] = [bank[j], bank[i]];
        }

        activeQuiz = bank.slice(0, Math.min(10, bank.length));
        quizIndex = 0;
        quizAnswers = new Array(activeQuiz.length).fill(null);
        quizSubmitted = false;

        renderQuizQuestion();
    }

    function renderQuizQuestion() {
        currentPage = "quiz-active";

        if (!activeQuiz.length) {
            renderQuizzes();
            return;
        }

        const question = activeQuiz[quizIndex];

        setTitle("Practice Quiz");

        setContent(`
            <div class="lms-card">
                <div class="lms-muted">
                    Question ${quizIndex + 1} of ${activeQuiz.length}
                </div>

                <div class="lms-progress-track">
                    <div class="lms-progress-fill"
                         style="width:${((quizIndex + 1) / activeQuiz.length) * 100}%">
                    </div>
                </div>

                <h2>${escapeHTML(question.question)}</h2>
                <span class="lms-tag">${escapeHTML(question.unit || "General Law")}</span>

                <div style="margin-top:20px">
                    ${question.options.map((option, index) => `
                        <label class="lms-list-item"
                               style="display:block;cursor:pointer;margin-bottom:9px">
                            <input type="radio"
                                   name="quizAnswer"
                                   value="${index}"
                                   ${quizAnswers[quizIndex] === index ? "checked" : ""}
                                   ${quizSubmitted ? "disabled" : ""}>
                            ${String.fromCharCode(65 + index)}.
                            ${escapeHTML(option)}
                        </label>
                    `).join("")}
                </div>

                ${quizSubmitted ? `
                    <div class="lms-reading">
                        <h3>
                            ${quizAnswers[quizIndex] === question.answer
                                ? "Correct answer"
                                : "Incorrect answer"}
                        </h3>
                        <p>
                            <b>Correct option:</b>
                            ${escapeHTML(question.options[question.answer])}
                        </p>
                        <p>
                            ${escapeHTML(question.explanation || "Review this topic in your study notes.")}
                        </p>
                    </div>
                ` : ""}

                <div class="lms-actions">
                    ${quizIndex > 0 ? `
                        <button class="lms-button secondary"
                                data-action="quiz-previous">
                            Previous
                        </button>
                    ` : ""}

                    ${quizIndex < activeQuiz.length - 1 ? `
                        <button class="lms-button"
                                data-action="quiz-next">
                            Next
                        </button>
                    ` : ""}

                    ${quizIndex === activeQuiz.length - 1 && !quizSubmitted ? `
                        <button class="lms-button dark"
                                data-action="quiz-submit">
                            Submit Quiz
                        </button>
                    ` : ""}

                    ${quizSubmitted && quizIndex === activeQuiz.length - 1 ? `
                        <button class="lms-button"
                                data-action="quiz-finish">
                            View Final Result
                        </button>
                    ` : ""}
                </div>
            </div>
        `);
    }

    function moveQuiz(direction) {
        if (direction === "next" && quizIndex < activeQuiz.length - 1) {
            quizIndex++;
        }

        if (direction === "previous" && quizIndex > 0) {
            quizIndex--;
        }

        renderQuizQuestion();
    }

    function submitQuiz() {
        const unanswered = quizAnswers.filter(answer => answer === null).length;

        if (unanswered) {
            if (!confirm(
                "You have " + unanswered +
                " unanswered question(s). Submit anyway?"
            )) return;
        }

        quizSubmitted = true;
        renderQuizQuestion();
    }

    function finishQuiz() {
        let correct = 0;

        activeQuiz.forEach((question, index) => {
            if (quizAnswers[index] === question.answer) correct++;
        });

        const score = Math.round(correct / activeQuiz.length * 100);

        results.push({
            id: makeId("result"),
            title: "Practice Quiz",
            score,
            correct,
            total: activeQuiz.length,
            date: Date.now()
        });

        saveStore(KEYS.results, results);

        setTitle("Quiz Result");

        setContent(`
            <section class="lms-hero">
                <h2>Quiz Completed</h2>
                <p>You have completed your practice quiz.</p>
            </section>

            <div class="lms-card">
                <div class="lms-stat">${score}%</div>
                <h3>${correct} out of ${activeQuiz.length} correct</h3>
                <div class="lms-progress-track">
                    <div class="lms-progress-fill"
                         style="width:${score}%"></div>
                </div>
                <p class="lms-muted">
                    ${score >= 70
                        ? "Good work. Continue revising to strengthen your understanding."
                        : "Keep practising. Review the relevant topics and try again."}
                </p>
                <button class="lms-button"
                        data-page="quizzes">Back to Quizzes</button>
                <button class="lms-button secondary"
                        data-action="start-quiz">Try Again</button>
            </div>
        `);
    }

    function saveCustomQuestion() {
        const question = document.getElementById("questionText").value.trim();

        const options = [
            document.getElementById("optionA").value.trim(),
            document.getElementById("optionB").value.trim(),
            document.getElementById("optionC").value.trim(),
            document.getElementById("optionD").value.trim()
        ];

        if (!question || options.some(option => !option)) {
            toast("Complete the question and all four options.", "error");
            return;
        }

        questions.push({
            id: makeId("question"),
            unit: document.getElementById("questionUnit").value.trim(),
            question,
            options,
            answer: Number(document.getElementById("correctOption").value),
            explanation: document.getElementById("questionExplanation").value.trim()
        });

        saveStore(KEYS.questions, questions);
        toast("Your question has been added.");
        renderQuizzes();
    }

    /* ========================================================
       18. FLASHCARDS
       ======================================================== */

    const starterFlashcards = [
        {
            front: "What is constitutional supremacy?",
            back: "The principle that the Constitution is the highest law and all other laws and conduct must comply with it."
        },
        {
            front: "What is actus reus?",
            back: "The external or physical element of a criminal offence."
        },
        {
            front: "What is mens rea?",
            back: "The mental element required for a criminal offence, such as intention or knowledge where the law requires it."
        },
        {
            front: "What is judicial precedent?",
            back: "A legal principle established in a court decision that may bind or guide courts in later cases."
        },
        {
            front: "What is consideration in contract law?",
            back: "Something of legal value exchanged between parties to a contract."
        },
        {
            front: "What is negligence?",
            back: "A failure to exercise the legally required standard of care, causing legally recognised damage."
        },
        {
            front: "What is judicial review?",
            back: "Court supervision of the legality, fairness and lawfulness of the exercise of public power."
        },
        {
            front: "What is the doctrine of separate legal personality?",
            back: "The principle that a registered company has a legal identity separate from its members."
        }
    ];

    function allFlashcards() {
        return [...starterFlashcards, ...flashcards];
    }

    function renderFlashcards() {
        currentPage = "flashcards";
        setTitle("Flashcards");

        const deck = allFlashcards();

        if (!deck.length) {
            setContent(`<div class="lms-empty">No flashcards available.</div>`);
            return;
        }

        if (flashcardIndex >= deck.length) flashcardIndex = 0;

        const card = deck[flashcardIndex];

        setContent(`
            <section class="lms-hero">
                <h2>Flashcards</h2>
                <p>
                    Test your memory by reading the question,
                    thinking of the answer and flipping the card.
                </p>
            </section>

            <div class="lms-card" style="text-align:center">
                <div class="lms-muted">
                    Card ${flashcardIndex + 1} of ${deck.length}
                </div>

                <div class="lms-reading"
                     style="min-height:220px;display:flex;align-items:center;justify-content:center;flex-direction:column">
                    <span class="lms-tag">
                        ${flashcardFlipped ? "ANSWER" : "QUESTION"}
                    </span>
                    <h2 style="margin-top:20px">
                        ${escapeHTML(flashcardFlipped ? card.back : card.front)}
                    </h2>
                </div>

                <div class="lms-actions" style="justify-content:center">
                    <button class="lms-button"
                            data-action="flip-flashcard">
                        ${flashcardFlipped ? "Show Question" : "Reveal Answer"}
                    </button>

                    <button class="lms-button secondary"
                            data-action="previous-flashcard">
                        Previous
                    </button>

                    <button class="lms-button secondary"
                            data-action="next-flashcard">
                        Next
                    </button>
                </div>
            </div>

            <div class="lms-card" style="margin-top:18px">
                <h3>Create Your Own Flashcard</h3>

                <form id="flashcardForm">
                    <label class="lms-label">Question / Front</label>
                    <textarea class="lms-textarea"
                              id="flashcardFront"
                              required></textarea>

                    <label class="lms-label">Answer / Back</label>
                    <textarea class="lms-textarea"
                              id="flashcardBack"
                              required></textarea>

                    <button class="lms-button" type="submit">
                        Save Flashcard
                    </button>
                </form>
            </div>

            <div class="lms-card" style="margin-top:18px">
                <h3>Your Custom Flashcards</h3>

                ${flashcards.length ? flashcards.map(card => `
                    <div class="lms-list-item">
                        <strong>${escapeHTML(card.front)}</strong>
                        <p class="lms-muted">${escapeHTML(card.back)}</p>
                        <button class="lms-button danger"
                                data-action="delete-flashcard"
                                data-id="${escapeHTML(card.id)}">
                            Delete
                        </button>
                    </div>
                `).join("") : `
                    <div class="lms-empty">
                        You have not created any custom flashcards yet.
                    </div>
                `}
            </div>
        `);
    }

    function flipFlashcard() {
        flashcardFlipped = !flashcardFlipped;
        renderFlashcards();
    }

    function moveFlashcard(direction) {
        const length = allFlashcards().length;

        if (!length) return;

        flashcardIndex = (flashcardIndex + direction + length) % length;
        flashcardFlipped = false;

        renderFlashcards();
    }

    function saveFlashcard() {
        const front = document.getElementById("flashcardFront").value.trim();
        const back = document.getElementById("flashcardBack").value.trim();

        if (!front || !back) {
            toast("Enter both the question and answer.", "error");
            return;
        }

        flashcards.push({
            id: makeId("flashcard"),
            front,
            back,
            createdAt: Date.now()
        });

        saveStore(KEYS.flashcards, flashcards);
        toast("Flashcard saved.");
        renderFlashcards();
    }

    function deleteFlashcard(id) {
        if (!confirm("Delete this flashcard?")) return;

        flashcards = flashcards.filter(card => card.id !== id);
        saveStore(KEYS.flashcards, flashcards);
        toast("Flashcard deleted.");
        renderFlashcards();
    }

    /* ========================================================
       PART 3 ENDS HERE
       PART 4 WILL ADD PROGRESS, NAVIGATION, EVENTS AND STARTUP.
       ======================================================== */    /* ========================================================
       19. MY PROGRESS
       ======================================================== */

    function renderProgress() {
        currentPage = "progress";
        setTitle("My Progress");

        const topics = getAllTopics();
        const completed = topics.filter(topic =>
            completedTopics.includes(String(topic.id))
        );

        const percentage = topics.length
            ? Math.round(completed.length / topics.length * 100)
            : 0;

        const grouped = curriculum.map(year => {
            const yearTopics = year.units.flatMap(unit => unit.topics);
            const done = yearTopics.filter(topic =>
                completedTopics.includes(String(topic.id))
            ).length;

            return {
                name: year.name,
                total: yearTopics.length,
                completed: done,
                percentage: yearTopics.length
                    ? Math.round(done / yearTopics.length * 100)
                    : 0
            };
        });

        setContent(`
            <section class="lms-hero">
                <h2>My Learning Progress</h2>
                <p>
                    Track the topics you have completed and monitor
                    your progress across the university curriculum
                    and the Advocates Training Programme.
                </p>
            </section>

            <div class="lms-grid">
                <div class="lms-card">
                    <div class="lms-muted">Overall Completion</div>
                    <div class="lms-stat">${percentage}%</div>
                    <div class="lms-progress-track">
                        <div class="lms-progress-fill"
                             style="width:${percentage}%"></div>
                    </div>
                </div>

                <div class="lms-card">
                    <div class="lms-muted">Topics Completed</div>
                    <div class="lms-stat">${completed.length}</div>
                    <div class="lms-muted">Out of ${topics.length} curriculum topics</div>
                </div>

                <div class="lms-card">
                    <div class="lms-muted">Quiz Attempts</div>
                    <div class="lms-stat">${results.length}</div>
                    <div class="lms-muted">Saved practice results</div>
                </div>
            </div>

            <div class="lms-card">
                <h3>Progress by Study Level</h3>

                ${grouped.map(year => `
                    <div style="margin:20px 0">
                        <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">
                            <strong>${escapeHTML(year.name)}</strong>
                            <span class="lms-muted">
                                ${year.completed}/${year.total} topics · ${year.percentage}%
                            </span>
                        </div>

                        <div class="lms-progress-track">
                            <div class="lms-progress-fill"
                                 style="width:${year.percentage}%"></div>
                        </div>
                    </div>
                `).join("")}
            </div>

            <div class="lms-card" style="margin-top:18px">
                <h3>Recently Completed Topics</h3>

                ${completed.length ? completed.slice(-10).reverse().map(topic => `
                    <div class="lms-list-item">
                        <strong>${escapeHTML(topic.title)}</strong>
                        <p class="lms-muted">
                            ${escapeHTML(topic.unitName)}
                        </p>
                    </div>
                `).join("") : `
                    <div class="lms-empty">
                        You have not marked any topics as completed.
                        Open a study unit and tick the completion box
                        after studying a topic.
                    </div>
                `}
            </div>

            <div class="lms-card" style="margin-top:18px">
                <h3>Quiz Performance</h3>

                ${results.length ? results.slice().reverse().map(result => `
                    <div class="lms-list-item">
                        <strong>${escapeHTML(result.title || "Practice Quiz")}</strong>
                        <p class="lms-muted">
                            Score: ${Number(result.score || 0)}%
                            · ${Number(result.correct || 0)}/${Number(result.total || 0)}
                            · ${formatDate(result.date)}
                        </p>
                    </div>
                `).join("") : `
                    <div class="lms-empty">
                        Complete a practice quiz to see your performance.
                    </div>
                `}
            </div>
        `);
    }

    /* ========================================================
       20. PAGE NAVIGATION
       ======================================================== */

    function updateActiveNavigation(page) {
        document.querySelectorAll(".lms-nav [data-page]").forEach(button => {
            button.classList.toggle(
                "active",
                button.dataset.page === page
            );
        });
    }

    function openPage(page) {
        currentPage = page;
        activeUnitId = null;

        updateActiveNavigation(page);

        const sidebar = document.getElementById("lmsSidebar");
        if (sidebar) sidebar.classList.remove("open");

        switch (page) {
            case "dashboard":
                renderDashboard();
                break;

            case "units":
                renderUnits();
                break;

            case "notes":
                editingNoteId = null;
                renderNotes();
                break;

            case "cases":
                editingCaseId = null;
                renderCases();
                break;

            case "legislation":
                editingLawId = null;
                renderLegislation();
                break;

            case "library":
                renderPersonalLibrary();
                break;

            case "pastpapers":
                renderPastPapers();
                break;

            case "quizzes":
                renderQuizzes();
                break;

            case "flashcards":
                renderFlashcards();
                break;

            case "progress":
                renderProgress();
                break;

            default:
                renderDashboard();
        }

        updateActiveNavigation(page);
    }

    /* ========================================================
       21. ACTION HANDLER
       ======================================================== */

    function handleAction(action, id, button) {
        switch (action) {

case "read-case":
    openLegalReader("case", id);
    break;

case "read-law":
    openLegalReader("legislation", id);
    break;

            case "open-unit":
                showUnit(id);
                break;

            case "delete-custom-unit":
                deleteCustomUnit(id);
                break;

            case "view-note":
                viewNote(id);
                break;

            case "edit-note":
                editNote(id);
                break;

            case "delete-note":
                deleteNote(id);
                break;

            case "cancel-note-edit":
                editingNoteId = null;
                renderNotes();
                break;

            case "edit-case":
                editCase(id);
                break;

            case "delete-case":
                deleteCase(id);
                break;

            case "cancel-case-edit":
                editingCaseId = null;
                renderCases();
                break;

            case "edit-law":
                editLaw(id);
                break;

            case "delete-law":
                deleteLaw(id);
                break;

            case "cancel-law-edit":
                editingLawId = null;
                renderLegislation();
                break;

            case "make-note-from-topic": {
                const topic = getAllTopics().find(item =>
                    String(item.id) === String(id)
                );

                if (!topic) {
                    toast("Topic not found.", "error");
                    break;
                }

                notes.push({
                    id: makeId("note"),
                    title: topic.title,
                    subject: topic.unitName,
                    body: topic.content
                        .replace(/<[^>]*>/g, " ")
                        .replace(/\s+/g, " ")
                        .trim(),
                    createdAt: Date.now()
                });

                saveStore(KEYS.notes, notes);
                toast("Topic saved to Study Notes.");
                break;
            }

            case "refresh-personal-pdfs":
                refreshPersonalPDFs();
                break;

            case "read-personal-pdf":
            case "download-personal-pdf":
            case "delete-personal-pdf":
                handlePersonalPDFAction(action, id);
                break;

            case "read-past-paper":
            case "download-past-paper":
            case "delete-past-paper":
                handlePastPaperAction(action, id);
                break;

            case "start-quiz":
                startQuiz();
                break;

            case "quiz-next":
                moveQuiz("next");
                break;

            case "quiz-previous":
                moveQuiz("previous");
                break;

            case "quiz-submit":
                submitQuiz();
                break;

            case "quiz-finish":
                finishQuiz();
                break;

            case "flip-flashcard":
                flipFlashcard();
                break;

            case "next-flashcard":
                moveFlashcard(1);
                break;

            case "previous-flashcard":
                moveFlashcard(-1);
                break;

            case "delete-flashcard":
                deleteFlashcard(id);
                break;

            default:
                console.warn("Unknown LAW MADE SIMPLE action:", action);
        }
    }

    /* ========================================================
       22. FORM HANDLERS
       ======================================================== */

    function installFormHandlers() {
        document.addEventListener("submit", event => {
            const form = event.target;

            if (!(form instanceof HTMLFormElement)) return;

            switch (form.id) {
                case "customUnitForm":
                    event.preventDefault();

                    addCustomUnit(
                        document.getElementById("customUnitName").value,
                        document.getElementById("customUnitDescription").value
                    );
                    break;

                case "customTopicForm":
                    event.preventDefault();

                    addCustomTopic(
                        activeUnitId,
                        document.getElementById("customTopicTitle").value,
                        document.getElementById("customTopicContent").value
                    );
                    break;

                case "noteForm":
                    event.preventDefault();
                    saveNoteFromForm();
                    break;

                case "caseForm":
                    event.preventDefault();
                    saveCaseFromForm();
                    break;

                case "lawForm":
                    event.preventDefault();
                    saveLawFromForm();
                    break;

                case "questionForm":
                    event.preventDefault();
                    saveCustomQuestion();
                    break;

                case "flashcardForm":
                    event.preventDefault();
                    saveFlashcard();
                    break;
            }
        });
    }

    /* ========================================================
       23. CLICK EVENTS
       ======================================================== */

    function installClickHandlers() {
        document.addEventListener("click", event => {
            const target = event.target;

            if (!(target instanceof Element)) return;

            const pageButton = target.closest("[data-page]");

            if (pageButton) {
                event.preventDefault();
                openPage(pageButton.dataset.page);
                return;
            }

            const actionButton = target.closest("[data-action]");

            if (actionButton) {
                event.preventDefault();

                handleAction(
                    actionButton.dataset.action,
                    actionButton.dataset.id,
                    actionButton
                );

                return;
            }

            if (target.closest("#lmsMobileMenu")) {
                document.getElementById("lmsSidebar")
                    ?.classList.toggle("open");
            }
        });
    }

    /* ========================================================
       24. CHANGE EVENTS
       ======================================================== */

    function installChangeHandlers() {
        document.addEventListener("change", event => {
            const target = event.target;

            if (!(target instanceof Element)) return;

            if (target.matches("[data-topic-completion]")) {
                const topicId = target.dataset.topicCompletion;

                markCompleted(topicId, target.checked);

                const unitId = activeUnitId;

                if (unitId) {
                    showUnit(unitId);
                } else {
                    renderProgress();
                }

                return;
            }

            if (target.name === "quizAnswer") {
                quizAnswers[quizIndex] = Number(target.value);
            }
        });
    }

    /* ========================================================
       25. SEARCH EVENTS
       ======================================================== */

    function installSearchHandlers() {
        document.addEventListener("input", event => {
            const target = event.target;

            if (!(target instanceof HTMLInputElement)) return;

            if (target.id === "unitSearch") {
                renderUnitSearch(target.value);
                return;
            }

            if (target.id === "notesSearch") {
                const query = target.value.toLowerCase();

                document.querySelectorAll("#notesList .lms-list-item")
                    .forEach(item => {
                        item.style.display =
                            item.textContent.toLowerCase().includes(query)
                                ? ""
                                : "none";
                    });

                return;
            }

            if (target.id === "caseSearch") {
                const query = target.value.toLowerCase();

                document.querySelectorAll("#casesList .lms-list-item")
                    .forEach(item => {
                        item.style.display =
                            item.textContent.toLowerCase().includes(query)
                                ? ""
                                : "none";
                    });

                return;
            }

            if (target.id === "legislationSearch") {
                const query = target.value.toLowerCase();

                document.querySelectorAll("#legislationList .lms-list-item")
                    .forEach(item => {
                        item.style.display =
                            item.textContent.toLowerCase().includes(query)
                                ? ""
                                : "none";
                    });

                return;
            }

            if (target.id === "personalPDFSearch") {
                const query = target.value.toLowerCase();

                document.querySelectorAll("#personalPDFList [data-personal-pdf-name]")
                    .forEach(item => {
                        item.style.display =
                            item.dataset.personalPdfName.includes(query)
                                ? ""
                                : "none";
                    });

                return;
            }

            if (target.id === "pastPaperSearch") {
                const query = target.value.toLowerCase();

                document.querySelectorAll("#pastPaperList .lms-list-item")
                    .forEach(item => {
                        item.style.display =
                            item.textContent.toLowerCase().includes(query)
                                ? ""
                                : "none";
                    });
            }
        });
    }

    /* ========================================================
       26. START APPLICATION
       ======================================================== */

    function startApplication() {
        installStyles();
        createLayout();
        initialiseData();

        installClickHandlers();
        installFormHandlers();
        installChangeHandlers();
        installSearchHandlers();

        openPage("dashboard");

        console.log(
            "LAW MADE SIMPLE rebuilt successfully. " +
            "Personal PDF Library and App Past Papers are separate."
        );
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            startApplication,
            { once: true }
        );
    } else {
        startApplication();
    }

})();
/* =========================================================
   LAW MADE SIMPLE — EXPANDED CURRICULUM
   BATCH 1: 12 ADDITIONAL SUBSTANTIVE CHAPTERS
   Preserves existing units, notes and student progress.
   ========================================================= */

(function installExpandedCurriculumBatchOne() {
    "use strict";

    const expandedChapters = [

        /* 1. INTRODUCTION TO LAW */
        {
            unit: "Introduction to Law",
            title: "The Rule of Law, Constitutionalism and Separation of Powers",
            content: `
THE RULE OF LAW

The rule of law is a fundamental principle of constitutional government. It means that every person and institution, including the government, is subject to the law. Government officials cannot exercise public power arbitrarily or act outside the authority granted to them by the Constitution and legislation.

The rule of law requires laws to be publicly accessible, reasonably clear, consistently applied and enforced by independent courts. It also requires equality before the law and protection against arbitrary arrest, detention and punishment.

In Kenya, Article 10 of the Constitution identifies the rule of law as one of the national values and principles of governance. Article 27 guarantees equality before the law, while Article 48 protects access to justice.

CONSTITUTIONALISM

Constitutionalism means that government power is limited and controlled by the Constitution. It is not enough for a country merely to possess a written Constitution. Public institutions must actually respect constitutional restrictions.

The Kenyan Constitution distributes governmental authority among the Executive, Legislature and Judiciary. Each institution has defined responsibilities and must operate within constitutional limits.

Article 2 establishes constitutional supremacy. Any law or conduct inconsistent with the Constitution is invalid to the extent of the inconsistency.

SEPARATION OF POWERS

The doctrine of separation of powers involves distributing governmental functions among different institutions to prevent excessive concentration of power.

The Legislature makes laws and exercises oversight.
The Executive implements laws and administers government.
The Judiciary interprets laws and determines disputes.

Separation of powers does not mean that the three arms operate without interacting. The Constitution establishes checks and balances through which each institution may scrutinise or limit the exercise of power by another.

CHECKS AND BALANCES

Examples include parliamentary oversight of the Executive, judicial review of unlawful administrative action and constitutional procedures for appointing certain public officers.

The Judiciary must remain independent when deciding disputes. Article 160 protects judicial independence and prohibits interference with judicial officers in the exercise of judicial authority.

IMPORTANCE

The rule of law protects citizens against arbitrary government.
Constitutionalism prevents abuse of public power.
Separation of powers promotes institutional accountability.
Checks and balances protect democratic government.
Independent courts provide remedies for violations of rights.
`,
            principles: [
                "All persons and institutions are subject to the law.",
                "The Constitution is the supreme law of Kenya.",
                "Government power must be exercised within constitutional limits.",
                "Separation of powers prevents concentration of governmental authority.",
                "Judicial independence is essential to constitutional government."
            ],
            legislation: [
                "Constitution of Kenya, Articles 2, 10, 27, 48, 159 and 160.",
                "Constitution of Kenya, Chapters Eight, Nine and Ten."
            ],
            cases: [
                "Mumo Matemu v Trusted Society of Human Rights Alliance & 5 Others [2013] eKLR — constitutional values and public appointments.",
                "Speaker of the National Assembly v Karume [1992] KLR 21 — constitutional and statutory procedures must be followed."
            ],
            examples: [
                "A government department cannot lawfully refuse to obey a court order merely because it disagrees with the decision.",
                "A person whose constitutional rights have been violated may seek appropriate relief from a competent court.",
                "Parliament may summon public officials to answer questions concerning the exercise of public authority."
            ],
            questions: [
                "Define the rule of law and explain its essential elements.",
                "Distinguish constitutionalism from constitutional supremacy.",
                "Explain the doctrine of separation of powers.",
                "Discuss the importance of checks and balances in Kenya.",
                "Explain how the Constitution limits governmental authority."
            ]
        },

        /* 2. LAW OF TORT */
        {
            unit: "Law of Tort",
            title: "Occupiers' Liability, Product Liability and Professional Negligence",
            content: `
OCCUPIERS' LIABILITY

Occupiers' liability concerns the legal responsibility of persons who control or occupy premises for injuries suffered by visitors or other persons entering those premises.

An occupier is generally a person who exercises sufficient control over premises. Ownership alone does not necessarily determine who is an occupier.

The duty owed depends on the applicable law and circumstances, including the status of the entrant, the nature of the danger and any statutory requirements.

An occupier should take reasonable steps to prevent foreseeable injury arising from dangerous conditions on the premises.

Examples include unsafe staircases, slippery floors, defective railings and inadequately secured construction areas.

PRODUCT LIABILITY

Product liability concerns responsibility for injury or loss caused by defective products.

A product may be defective because of its design, manufacture, materials or inadequate warnings and instructions.

Manufacturers, distributors and suppliers may have legal responsibilities depending on the applicable statutory and common-law framework.

The claimant must establish the relevant elements of the claim, including the defect, legally recognised damage and the necessary causal connection.

Consumer protection is particularly important where products are supplied to the public.

PROFESSIONAL NEGLIGENCE

Professional negligence occurs where a professional fails to exercise the level of skill and care reasonably expected of a competent person in that profession.

Examples include negligent medical treatment, careless legal advice and professional failures in engineering or accounting.

The professional standard is assessed in light of the nature of the service, the circumstances and the applicable professional standards.

A claimant must establish duty, breach, causation and damage where the claim is based on negligence.

VICARIOUS LIABILITY

An organisation may, in appropriate circumstances, be held liable for a tort committed by an employee in the course of employment.

This principle helps ensure that injured persons can obtain remedies where wrongful conduct is sufficiently connected to the employment relationship.

REMEDIES

Possible remedies include compensatory damages, injunctions and other appropriate court orders.

The claimant must prove the loss claimed and comply with applicable procedural and limitation requirements.
`,
            principles: [
                "Occupiers may owe duties to persons entering premises.",
                "Product defects may create civil liability.",
                "Professionals must exercise reasonable professional skill and care.",
                "Vicarious liability depends on the relationship and connection to the wrongful act."
            ],
            legislation: [
                "Occupiers' Liability Act, Cap. 34.",
                "Consumer Protection Act, 2012.",
                "Constitution of Kenya, Articles 46 and 48.",
                "Limitation of Actions Act, Cap. 22."
            ],
            cases: [
                "Wheat v E Lacon & Co Ltd [1966] AC 552 — principles concerning occupiers' liability.",
                "Donoghue v Stevenson [1932] AC 562 — duty of care and defective products.",
                "Bolam v Friern Hospital Management Committee [1957] 1 WLR 582 — professional medical standard of care."
            ],
            examples: [
                "A supermarket may face a negligence claim where a customer is injured by an unreasonable and unaddressed spill.",
                "A manufacturer may face liability where a defective electrical appliance causes injury.",
                "A professional adviser may be liable where careless advice causes foreseeable financial loss."
            ],
            questions: [
                "Explain the principles of occupiers' liability.",
                "Discuss the legal basis of product liability.",
                "What amounts to professional negligence?",
                "Distinguish personal liability from vicarious liability."
            ]
        },

        /* 3. CRIMINAL PROCEDURE */
        {
            unit: "Criminal Procedure",
            title: "Plea Taking, Criminal Trials and the Rights of Accused Persons",
            content: `
PLEA TAKING

Plea taking is the stage at which an accused person is brought before a court and required to respond to the criminal charge.

The charge must be explained to the accused in a language they understand. The accused must be given an opportunity to respond.

A plea may be guilty or not guilty. Where the accused pleads not guilty, the matter ordinarily proceeds to trial.

Where a guilty plea is entered, the court must establish that the plea is unequivocal and that the accused understands the consequences.

The court must not accept a guilty plea that is ambiguous or improperly obtained.

THE CRIMINAL TRIAL

A criminal trial is the formal process through which a court determines whether the prosecution has proved the charge against an accused person.

The prosecution normally presents its evidence first. Witnesses may be examined, cross-examined and re-examined.

The defence is entitled to challenge the prosecution's evidence and present its own case in accordance with the law.

The accused person is presumed innocent until proved guilty.

BURDEN AND STANDARD OF PROOF

The prosecution generally bears the burden of proving the accused person's guilt.

The criminal standard of proof is beyond reasonable doubt.

This does not require proof beyond every imaginary or speculative doubt. It requires evidence sufficiently convincing to leave no reasonable doubt concerning the accused person's guilt.

NO CASE TO ANSWER

At the close of the prosecution case, the court considers whether sufficient evidence exists to require the accused person to answer the charge.

If no prima facie case has been established, the accused should be acquitted.

If a prima facie case exists, the accused may be placed on their defence.

DEFENCE RIGHTS

Article 50 of the Constitution guarantees the right to a fair hearing.

Important protections include the right to be informed of the charge, the right to legal representation, the right to challenge prosecution evidence and the right to remain silent.

SENTENCING

Where an accused person is convicted, the court considers the appropriate sentence within the law.

Relevant considerations may include the seriousness of the offence, the circumstances of its commission, mitigation, aggravating factors and applicable sentencing legislation.

APPEALS

A convicted person may appeal in accordance with the applicable constitutional and statutory framework.

An appeal allows a higher court to review the legality and correctness of the decision within its jurisdiction.
`,
            principles: [
                "A plea must be voluntary and unequivocal.",
                "An accused person is presumed innocent.",
                "The prosecution generally proves guilt beyond reasonable doubt.",
                "An accused person has a constitutional right to a fair trial.",
                "The court must consider the evidence before convicting."
            ],
            legislation: [
                "Constitution of Kenya, Articles 25, 49 and 50.",
                "Criminal Procedure Code, Cap. 75.",
                "Evidence Act, Cap. 80.",
                "Penal Code, Cap. 63."
            ],
            cases: [
                "Adan v Republic [1973] EA 445 — procedure for recording a guilty plea.",
                "Bhatt v Republic [1957] EA 332 — consideration of a prima facie case.",
                "Woolmington v DPP [1935] AC 462 — prosecution burden of proof."
            ],
            examples: [
                "Where an accused person does not understand the language used in court, interpretation should be provided.",
                "Where the prosecution fails to establish a prima facie case, the court should not require the accused to present a defence."
            ],
            questions: [
                "Explain the proper procedure for taking a guilty plea.",
                "Discuss the rights of an accused person during trial.",
                "Distinguish the burden of proof from the standard of proof.",
                "Explain the meaning of a prima facie case."
            ]
        },

        /* 4. CIVIL PROCEDURE */
        {
            unit: "Civil Procedure",
            title: "Pleadings, Pre-Trial Procedures and Settlement of Civil Claims",
            content: `
MEANING OF PLEADINGS

Pleadings are formal court documents through which parties state the material facts supporting their respective cases.

Their purpose is to identify the actual dispute, inform each party of the case they must meet and assist the court in determining the issues requiring resolution.

Common pleadings include a plaint, defence, counterclaim and reply.

THE PLAINT

A plaint is ordinarily the document through which a plaintiff commences a civil suit.

It identifies the parties, material facts, cause of action and relief sought.

A plaint should provide sufficient particulars to enable the defendant to understand the claim.

THE DEFENCE

A defence is the defendant's formal response to the allegations contained in the plaint.

The defendant should respond to the material allegations and clearly identify which allegations are admitted, denied or require proof.

A defendant may also raise appropriate legal objections or file a counterclaim where legally justified.

PRE-TRIAL PROCEDURES

Pre-trial procedures help prepare a matter for hearing.

They may involve exchange of documents, identification of witnesses, admissions, discovery and the framing of issues.

The court may give directions intended to ensure efficient and fair determination of the dispute.

ALTERNATIVE SETTLEMENT

Civil disputes do not always have to proceed to a full trial.

Negotiation, mediation and arbitration may provide appropriate methods of resolving disputes.

Article 159(2)(c) of the Constitution encourages alternative forms of dispute resolution, including reconciliation, mediation, arbitration and traditional dispute resolution mechanisms, subject to constitutional requirements.

DEFAULT AND SUMMARY JUDGMENT

Civil procedure recognises circumstances in which judgment may be entered without a full trial.

The applicable requirements must be satisfied, and the court must observe procedural fairness.

The availability of a particular procedure depends on the nature of the claim and the relevant rules.
`,
            principles: [
                "Pleadings identify the issues in dispute.",
                "Material facts should be clearly stated.",
                "Procedural fairness applies throughout litigation.",
                "Courts encourage efficient dispute resolution.",
                "Alternative dispute resolution is constitutionally recognised."
            ],
            legislation: [
                "Civil Procedure Act, Cap. 21.",
                "Civil Procedure Rules, 2010.",
                "Constitution of Kenya, Article 159."
            ],
            cases: [
                "D.T. Dobie & Company (Kenya) Ltd v Muchina [1982] KLR 1 — striking out pleadings is a remedy to be exercised cautiously.",
                "Galaxy Paints Co Ltd v Falcon Guards Ltd [2000] 2 EA 385 — determination of issues arising from pleadings."
            ],
            examples: [
                "A plaintiff claiming unpaid contractual money should state the agreement, breach and amount claimed.",
                "A defendant may deny liability and explain why the alleged debt is not payable.",
                "Parties may resolve a commercial dispute through mediation before trial."
            ],
            questions: [
                "Define pleadings and explain their importance.",
                "Distinguish a plaint from a defence.",
                "Explain the purpose of pre-trial directions.",
                "Discuss the constitutional basis of alternative dispute resolution."
            ]
        },

        /* 5. ADMINISTRATIVE LAW */
        {
            unit: "Administrative Law",
            title: "Judicial Review and the Right to Fair Administrative Action",
            content: `
MEANING OF JUDICIAL REVIEW

Judicial review is the process through which courts examine the legality, procedural fairness and rationality of decisions made by public bodies and persons exercising public power.

It ensures that public authorities act within the law and respect constitutional requirements.

Judicial review is concerned primarily with the legality of administrative action rather than simply substituting the court's preferred decision for that of the administrator.

GROUNDS OF JUDICIAL REVIEW

ILLEGALITY

A public authority acts illegally where it exceeds its legal powers, misunderstands the law governing its authority or exercises a power for an unauthorised purpose.

IRRATIONALITY

An administrative decision may be challenged where it is so unreasonable or irrational that it cannot be justified within the applicable legal framework.

PROCEDURAL IMPROPRIETY

This occurs where a public authority fails to follow required procedures or violates principles of natural justice.

NATURAL JUSTICE

The principle of audi alteram partem requires a person affected by a decision to be given a fair opportunity to be heard.

Nemo judex in causa sua requires decision-makers to avoid actual or apparent bias.

ARTICLE 47

Article 47 of the Constitution guarantees every person the right to administrative action that is expeditious, efficient, lawful, reasonable and procedurally fair.

Where a person's right or fundamental freedom is adversely affected by administrative action, the person has a right to written reasons.

FAIR ADMINISTRATIVE ACTION ACT

The Fair Administrative Action Act, 2015 gives effect to Article 47.

It establishes requirements governing administrative decisions, including notice, an opportunity to be heard and written reasons in appropriate circumstances.

REMEDIES

Depending on the case, a court may grant orders such as certiorari, prohibition and mandamus, together with other appropriate constitutional or statutory relief.

Certiorari may quash an unlawful decision.
Prohibition may restrain unlawful proceedings or action.
Mandamus may compel performance of a public duty where its legal requirements are satisfied.
`,
            principles: [
                "Administrative power must have a lawful basis.",
                "Public authorities must act fairly and reasonably.",
                "Affected persons should receive a fair hearing.",
                "Decision-makers must avoid bias.",
                "Judicial review protects legality and accountability."
            ],
            legislation: [
                "Constitution of Kenya, Articles 10, 47, 48 and 165.",
                "Fair Administrative Action Act, 2015.",
                "Judicial Service Act, 2011."
            ],
            cases: [
                "Dry Associates Ltd v Capital Markets Authority & Another [2012] eKLR — fair administrative action.",
                "Municipal Council of Mombasa v Republic & Umoja Consultants Ltd [2002] eKLR — scope of judicial review.",
                "Suchan Investment Ltd v Ministry of National Heritage & Culture & 3 Others [2016] eKLR — judicial review and administrative decision-making."
            ],
            examples: [
                "A licensing authority should not revoke a licence without following applicable procedural fairness requirements.",
                "A public authority that acts outside its statutory powers may be challenged through judicial review."
            ],
            questions: [
                "Define judicial review.",
                "Explain the main grounds for judicial review.",
                "Discuss Article 47 of the Constitution.",
                "Distinguish certiorari, prohibition and mandamus."
            ]
        },

        /* 6. LAND LAW */
        {
            unit: "Land Law",
            title: "Land Tenure, Registration and Protection of Land Rights",
            content: `
LAND TENURE

Land tenure refers to the legal system through which rights to land are held, exercised and transferred.

Article 61 of the Constitution classifies land in Kenya as public, community or private land.

Public land is held by the national or county government in trust for the people and administered in accordance with the Constitution and applicable legislation.

Community land is held by communities identified on the basis of ethnicity, culture or similar community interests, subject to constitutional and statutory requirements.

Private land includes registered freehold and leasehold interests and other interests recognised by law.

LAND REGISTRATION

Land registration provides an official record of interests in land.

Registration helps establish ownership, identify interests and provide certainty in land transactions.

The Land Registration Act, 2012 governs important aspects of land registration and dealings.

TITLE AND OWNERSHIP

A certificate of title is important evidence of registered ownership, but it is not immune from challenge where the law permits investigation into the legality of its acquisition.

Article 40 protects the right to property but does not protect property unlawfully acquired.

TRANSFER OF LAND

Land may be transferred through sale, gift, succession and other legally recognised transactions.

A valid transfer must comply with applicable statutory and procedural requirements.

The process may involve a sale agreement, consent where required, payment of applicable taxes and fees, execution of transfer documents and registration.

LAND DISPUTES

Land disputes may concern boundaries, ownership, occupation, compulsory acquisition, leases, fraud and competing interests.

The Environment and Land Court exercises jurisdiction over disputes falling within its constitutional and statutory mandate.

PROTECTION OF LAND RIGHTS

The Constitution protects property rights and requires responsible management of land.

Land ownership must be understood alongside environmental obligations, community interests, planning requirements and public interest considerations.
`,
            principles: [
                "Kenyan land is classified as public, community or private.",
                "Land registration promotes certainty in ownership and dealings.",
                "Property rights are protected subject to constitutional limitations.",
                "Unlawfully acquired property is not protected under Article 40.",
                "Land transactions must comply with applicable law."
            ],
            legislation: [
                "Constitution of Kenya, Articles 40, 60, 61, 62, 63 and 64.",
                "Land Registration Act, 2012.",
                "Land Act, 2012.",
                "Community Land Act, 2016.",
                "Environment and Land Court Act, 2011."
            ],
            cases: [
                "Dina Management Ltd v County Government of Mombasa & 5 Others [2023] KESC 30 (KLR) — legality of title and historical land acquisition.",
                "Wreck Motors Enterprises v Commissioner of Lands & Others [1997] eKLR — principles concerning land ownership and registration."
            ],
            examples: [
                "A person purchasing registered land should undertake an official search and investigate the seller's title.",
                "A community may seek legal recognition and protection of community land rights.",
                "A dispute over the boundary between neighbouring registered parcels may require determination by the competent land authority or court."
            ],
            questions: [
                "Explain the three constitutional categories of land in Kenya.",
                "Discuss the importance of land registration.",
                "Explain the relationship between Article 40 and unlawful acquisition.",
                "Describe the legal process involved in transferring land."
            ]
        },

        /* 7. LAW OF EVIDENCE */
        {
            unit: "Law of Evidence",
            title: "Admissibility, Relevance and Exclusion of Evidence",
            content: `
MEANING OF ADMISSIBILITY

Admissibility refers to whether evidence may legally be received and considered by a court when determining a matter.

Not every piece of information presented by a party is automatically admissible.

The court considers the applicable rules governing relevance, competence, authenticity, reliability and exclusion.

RELEVANCE

Evidence is relevant where it has a legally recognised connection to a fact in issue or another fact that the law permits the court to consider.

Relevant evidence assists the court in determining disputed facts.

However, relevance alone does not always make evidence admissible. Statutory exclusionary rules may apply.

ORAL AND DOCUMENTARY EVIDENCE

Oral evidence is evidence given by witnesses in court.

Documentary evidence includes written records and other documents tendered to prove facts.

The Evidence Act contains rules governing proof of documents, including primary and secondary evidence.

HEARSAY

Hearsay generally concerns statements made outside court that are presented to prove the truth of their contents.

The law generally restricts hearsay evidence, although recognised statutory exceptions exist.

The purpose of the rule is to protect the reliability of evidence and the opportunity to test witnesses through cross-examination.

ELECTRONIC EVIDENCE

Electronic records may be relevant in modern litigation.

The Evidence Act contains provisions governing electronic records and the conditions under which they may be admitted.

Authentication, integrity and statutory requirements are important considerations.

ILLEGALLY OBTAINED EVIDENCE

Article 50(4) of the Constitution provides that evidence obtained in a manner that violates a right or fundamental freedom shall be excluded if its admission would render the trial unfair or otherwise be detrimental to the administration of justice.

The court must apply this constitutional test to the circumstances of the case.

OBJECTIONS

An advocate may object to evidence where there is a legal basis for exclusion.

The court determines whether the objection is justified under the applicable law.
`,
            principles: [
                "Evidence must satisfy applicable admissibility requirements.",
                "Relevance is important but may not be sufficient by itself.",
                "Hearsay is generally restricted subject to exceptions.",
                "Electronic evidence must satisfy applicable statutory requirements.",
                "Article 50(4) governs exclusion of certain illegally obtained evidence."
            ],
            legislation: [
                "Evidence Act, Cap. 80.",
                "Constitution of Kenya, Articles 31 and 50.",
                "Kenya Information and Communications Act, 1998."
            ],
            cases: [
                "R v Turnbull [1977] QB 224 — caution concerning visual identification evidence.",
                "Kinyatti v Republic [1984] KLR 712 — evidential principles in criminal proceedings."
            ],
            examples: [
                "A witness who personally saw an event may give direct oral evidence about it.",
                "A digital message may require proof of authenticity before the court relies on it.",
                "A party may object where a document is irrelevant or inadmissible under the Evidence Act."
            ],
            questions: [
                "Define admissibility of evidence.",
                "Distinguish relevance from admissibility.",
                "Explain the hearsay rule and its exceptions.",
                "Discuss Article 50(4) of the Constitution.",
                "Explain the legal requirements governing electronic evidence."
            ]
        },

        /* 8. FAMILY LAW */
        {
            unit: "Family Law",
            title: "Marriage, Matrimonial Rights and Dissolution of Marriage",
            content: `
CONSTITUTIONAL FOUNDATION

Article 45 of the Constitution recognises the family as the natural and fundamental unit of society.

It recognises the right of every adult to marry a person of the opposite sex, based on the free consent of the parties.

The Constitution also provides that parties to a marriage are entitled to equal rights at the time of marriage, during marriage and at its dissolution.

TYPES OF MARRIAGE

The Marriage Act, 2014 recognises different forms of marriage, including civil, Christian, customary, Hindu and Islamic marriages.

Each form is subject to its applicable legal requirements.

FORMATION OF MARRIAGE

A valid marriage requires compliance with the applicable legal requirements.

Issues may include capacity, consent, prohibited relationships, formalities and registration.

Consent must be genuine and freely given.

MATRIMONIAL RIGHTS

Spouses have rights and responsibilities arising from marriage.

These include obligations relating to mutual respect, family responsibilities and the legal consequences of marriage.

MATRIMONIAL PROPERTY

Matrimonial property disputes are governed by constitutional principles and the Matrimonial Property Act, 2013.

The legal determination of each spouse's beneficial interest depends on the applicable law and evidence concerning contribution.

DISSOLUTION

Marriage may be dissolved through procedures recognised by the Marriage Act and other applicable law.

The grounds and procedures depend on the form of marriage.

The court must observe procedural fairness and consider relevant legal requirements.

CHILDREN AND PARENTAL RESPONSIBILITY

Article 53 of the Constitution protects the rights of children.

In disputes affecting children, the best interests of the child are of paramount importance.

The Children Act, 2022 provides an important statutory framework for children's rights and parental responsibilities.
`,
            principles: [
                "Marriage is based on free consent.",
                "Spouses have equal constitutional rights.",
                "Marriage must comply with applicable statutory requirements.",
                "Matrimonial property rights depend on the law and evidence of contribution.",
                "The best interests of the child are paramount."
            ],
            legislation: [
                "Constitution of Kenya, Articles 45 and 53.",
                "Marriage Act, 2014.",
                "Matrimonial Property Act, 2013.",
                "Children Act, 2022."
            ],
            cases: [
                "Rono v Rono & Another [2005] eKLR — equality and non-discrimination in succession.",
                "Echaria v Echaria [2007] eKLR — matrimonial property and contribution, subject to subsequent statutory developments."
            ],
            examples: [
                "A marriage entered into without free consent may raise questions of validity.",
                "A dispute concerning division of matrimonial property requires examination of the applicable law and evidence of contribution.",
                "A court deciding custody must prioritise the child's best interests."
            ],
            questions: [
                "Discuss the constitutional protection of marriage in Kenya.",
                "Identify the forms of marriage recognised by the Marriage Act.",
                "Explain the legal principles governing matrimonial property.",
                "Discuss the grounds and procedures for dissolution of marriage.",
                "Explain the best interests principle in children's matters."
            ]
        },

        /* 9. SUCCESSION LAW */
        {
            unit: "Succession Law",
            title: "Grants of Representation and Administration of Deceased Estates",
            content: `
MEANING OF REPRESENTATION

When a person dies, their estate may need to be collected, protected, administered and distributed.

The person legally authorised to administer the estate is known as a personal representative.

The Law of Succession Act provides the framework governing grants of representation.

TYPES OF GRANTS

A grant of probate is ordinarily issued where a deceased person left a valid will and appointed an executor.

Letters of administration are ordinarily issued where a person dies intestate or where another legally recognised situation requires administration.

A grant limited to particular purposes may be issued where the circumstances justify a limited grant.

DUTIES OF PERSONAL REPRESENTATIVES

Personal representatives must identify and collect estate assets, pay lawful debts and expenses, preserve property and distribute the estate in accordance with the law.

They must act honestly and in the interests of the beneficiaries.

A personal representative should not distribute estate property without complying with the applicable legal requirements.

CONFIRMATION OF GRANT

A grant of representation may require confirmation before the estate is distributed.

The court considers the proposed distribution and the interests of beneficiaries.

OBJECTIONS AND REVOCATION

Interested persons may raise objections where the grant was obtained improperly or where legal requirements were not satisfied.

The court may revoke or annul a grant on recognised statutory grounds.

PROTECTION OF BENEFICIARIES

The law protects beneficiaries against unlawful interference with estate property.

Disputes may arise concerning the validity of a will, identification of beneficiaries, debts, dependants and distribution.

The court determines such disputes under the Law of Succession Act and applicable principles.
`,
            principles: [
                "A deceased estate must be administered according to law.",
                "Executors and administrators are personal representatives.",
                "Personal representatives have duties to protect estate property.",
                "Distribution must comply with the applicable succession rules.",
                "A grant may be revoked where statutory grounds are established."
            ],
            legislation: [
                "Law of Succession Act, Cap. 160.",
                "Probate and Administration Rules.",
                "Constitution of Kenya, Articles 27 and 40."
            ],
            cases: [
                "Rono v Rono & Another [2005] eKLR — equality and non-discrimination in succession.",
                "Re Estate of M'Ngari M'Miriti (Deceased) [2017] eKLR — administration and distribution of a deceased estate."
            ],
            examples: [
                "Where a person dies leaving a valid will, the appointed executor may apply for probate.",
                "Where a person dies without a will, an eligible person may petition for letters of administration.",
                "A beneficiary may challenge a grant where there is evidence that material beneficiaries were concealed."
            ],
            questions: [
                "Distinguish probate from letters of administration.",
                "Explain the duties of a personal representative.",
                "Discuss confirmation of grants.",
                "Explain the circumstances in which a grant may be revoked."
            ]
        },

        /* 10. JURISPRUDENCE */
        {
            unit: "Jurisprudence",
            title: "Natural Law, Legal Positivism and Legal Realism",
            content: `
INTRODUCTION

Jurisprudence examines the nature, authority, purpose and meaning of law.

Different schools of legal thought offer different explanations of what law is and why legal rules should be obeyed.

NATURAL LAW THEORY

Natural law theory argues that law is connected to moral principles, reason and justice.

Classical natural law thinkers argued that human laws should reflect higher principles of justice.

Thomas Aquinas associated natural law with reason and moral order.

Natural law theory has influenced discussions about human dignity, fundamental rights and the legitimacy of government.

LEGAL POSITIVISM

Legal positivism distinguishes the existence of law from its moral value.

John Austin described law through the idea of commands issued by a sovereign and backed by sanctions.

H.L.A. Hart criticised aspects of Austin's theory and explained law through a system of primary and secondary rules.

Primary rules impose duties.
Secondary rules establish how legal rules are recognised, changed and applied.

LEGAL REALISM

Legal realism focuses on how law operates in practice.

Legal realists examine judicial behaviour, institutional conditions and the social consequences of legal decisions.

They argue that understanding law requires attention to what courts and legal institutions actually do, rather than relying only on formal legal rules.

COMPARISON

Natural law emphasises morality and justice.
Legal positivism emphasises legal sources and recognised validity.
Legal realism emphasises practical operation and institutional behaviour.

IMPORTANCE IN KENYA

These theories assist in understanding constitutional interpretation, judicial discretion, human rights and the relationship between law and society.

Article 10 of the Constitution identifies values that guide public institutions, including human dignity, equity, social justice and the rule of law.
`,
            principles: [
                "Natural law connects law with morality and justice.",
                "Legal positivism distinguishes legal validity from moral merit.",
                "Legal realism studies the practical operation of law.",
                "Jurisprudential theories influence legal interpretation and reform."
            ],
            legislation: [
                "Constitution of Kenya, Articles 10, 19, 20 and 259."
            ],
            cases: [
                "R v R (1991) 2 All ER 257 — illustrates the development of law in changing social contexts.",
                "Mumo Matemu v Trusted Society of Human Rights Alliance & 5 Others [2013] eKLR — constitutional values and interpretation."
            ],
            examples: [
                "A natural law theorist may question a statute that is deeply unjust.",
                "A legal positivist may examine whether the statute was enacted through recognised legal procedures.",
                "A legal realist may investigate how courts actually apply the statute in practice."
            ],
            questions: [
                "Explain the main arguments of natural law theory.",
                "Discuss H.L.A. Hart's contribution to legal positivism.",
                "Explain the major features of legal realism.",
                "Compare natural law and legal positivism."
            ]
        },

        /* 11. LEGAL RESEARCH AND WRITING */
        {
            unit: "Legal Research and Writing",
            title: "Finding, Analysing and Citing Kenyan Legal Authorities",
            content: `
LEGAL AUTHORITIES

Legal authorities are sources relied upon to establish legal rules and support legal arguments.

Primary legal authorities include the Constitution, Acts of Parliament, subsidiary legislation and judicial decisions.

Secondary sources include textbooks, journal articles, commentaries and legal encyclopaedias.

PRIMARY AND SECONDARY SOURCES

Primary sources contain legal rules or authoritative judicial interpretations.

Secondary sources explain, analyse or criticise the law.

A legal researcher should prioritise relevant primary authorities when answering legal questions.

RESEARCHING LEGISLATION

A researcher should identify the correct Act, relevant section and applicable version.

It is important to establish whether legislation has been amended, repealed or affected by judicial decisions.

RESEARCHING CASE LAW

Case law research involves identifying decisions relevant to the legal issue.

The researcher should examine the material facts, issues, decision, reasoning and legal principles.

A case should not be cited merely because its title appears relevant.

The actual judgment must be examined to understand the principle for which it is relied upon.

LEGAL CITATION

Legal citation enables readers to locate and verify legal authorities.

A case citation ordinarily identifies the parties, year and report or electronic reference.

Statutory citations identify the Act and relevant section.

ACCURACY AND ETHICS

Researchers must avoid fabricated authorities, inaccurate quotations and misleading descriptions of judgments.

Where a legal proposition is uncertain, it should be presented cautiously and supported by appropriate research.

A good legal answer distinguishes binding precedent from persuasive authority.
`,
            principles: [
                "Primary authorities should be prioritised.",
                "Researchers must verify the current version of legislation.",
                "Case law must be read in context.",
                "Legal arguments should be supported by accurate citations.",
                "Academic honesty requires accurate attribution."
            ],
            legislation: [
                "Constitution of Kenya, Articles 2, 94, 159 and 163.",
                "Judicature Act, Cap. 8.",
                "Kenya Law reporting and publication resources."
            ],
            cases: [
                "Jasbir Singh Rai & 3 Others v Tarlochan Singh Rai & 4 Others [2013] eKLR — illustrates the importance of judicial reasoning and precedent."
            ],
            examples: [
                "A researcher examining the right to fair administrative action should consult Article 47 and the Fair Administrative Action Act, 2015.",
                "A researcher discussing jurisdiction should identify the relevant constitutional or statutory provision and examine applicable decisions."
            ],
            questions: [
                "Distinguish primary and secondary legal sources.",
                "Explain the steps involved in researching a Kenyan statute.",
                "How should a researcher analyse a judicial decision?",
                "Explain the importance of accurate legal citation."
            ]
        },

        /* 12. CRIMINOLOGY */
        {
            unit: "Criminology",
            title: "Theories of Crime, Criminal Behaviour and Crime Prevention",
            content: `
INTRODUCTION

Criminological theories attempt to explain why crime occurs, how criminal behaviour develops and how society should respond to offending.

No single theory explains every form of crime. Different theories examine individual, social, economic and environmental influences.

STRAIN THEORY

Robert Merton's strain theory explains crime partly through the tension between socially approved goals and the legitimate means available to achieve them.

Where individuals experience pressure to achieve success but lack lawful opportunities, some may adopt alternative means.

Merton identified different modes of adaptation, including conformity, innovation, ritualism, retreatism and rebellion.

SOCIAL DISORGANISATION THEORY

Social disorganisation theory examines how weakened community institutions and unstable neighbourhood conditions may contribute to crime.

Clifford Shaw and Henry McKay associated crime patterns with community conditions such as residential instability, poverty and weakened informal social control.

The theory emphasises the importance of stable communities and effective social institutions.

LABELLING THEORY

Howard Becker's labelling theory examines how society's reaction to behaviour can influence an individual's identity and future conduct.

The theory suggests that repeatedly labelling individuals as criminals may contribute to stigma and social exclusion.

It distinguishes between initial offending and further offending associated with the consequences of social labelling.

RATIONAL CHOICE THEORY

Rational choice approaches examine how offenders may consider perceived benefits, risks and opportunities when deciding whether to engage in crime.

The theory helps explain the importance of deterrence, opportunity reduction and situational crime prevention.

CRIME PREVENTION

Crime prevention involves measures intended to reduce opportunities for crime and address factors associated with offending.

Examples include community policing, education, rehabilitation, employment opportunities, effective law enforcement and support for victims.

CRIMINAL JUSTICE RESPONSE

The criminal justice system involves institutions responsible for investigation, prosecution, adjudication, punishment and rehabilitation.

A balanced criminal justice system must protect public safety while respecting constitutional rights and human dignity.
`,
            principles: [
                "Criminological theories offer different explanations of crime.",
                "Strain theory examines pressure between goals and legitimate means.",
                "Social disorganisation theory examines community conditions.",
                "Labelling theory studies the consequences of social reactions.",
                "Crime prevention may address both opportunity and social conditions."
            ],
            legislation: [
                "Constitution of Kenya, Articles 27, 28, 29, 49 and 50.",
                "Penal Code, Cap. 63.",
                "Probation of Offenders Act, Cap. 64.",
                "Community Service Orders Act, 1998."
            ],
            cases: [
                "The theories in this chapter are criminological explanations rather than judicial holdings. Relevant case law should be selected according to the particular offence and criminal justice issue being studied."
            ],
            examples: [
                "A young person with limited legitimate economic opportunities may experience pressures described by strain theory.",
                "A neighbourhood with weak community institutions may be examined through social disorganisation theory.",
                "Repeatedly treating a rehabilitated offender as permanently criminal may illustrate concerns raised by labelling theory."
            ],
            questions: [
                "Explain Merton's strain theory.",
                "Discuss social disorganisation theory.",
                "Explain Howard Becker's labelling theory.",
                "Discuss the application of rational choice theory.",
                "Identify and explain five crime prevention strategies."
            ]
        }
    ];

    let added = 0;
    let skipped = 0;
    const missingUnits = [];

    expandedChapters.forEach((chapter, index) => {
        const unit = units.find(item =>
            String(item.name || item.title || "")
                .trim().toLowerCase() === chapter.unit.toLowerCase()
        );

        if (!unit) {
            missingUnits.push(chapter.unit);
            return;
        }

        const exists = notes.some(note =>
            String(note.unitId) === String(unit.id) &&
            String(note.title || "").trim().toLowerCase() ===
                chapter.title.toLowerCase()
        );

        if (exists) {
            skipped++;
            return;
        }

        notes.push({
            id: "expanded-batch-one-" + index + "-" + makeId(),
            unitId: unit.id,
            chapter: "Additional Chapter",
            title: chapter.title,
            content: chapter.content,
            keyPrinciples: chapter.principles,
            legislation: chapter.legislation,
            cases: chapter.cases,
            examples: chapter.examples,
            revisionQuestions: chapter.questions,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        });

        added++;
    });

    persistAll();

    const message =
        "Expanded curriculum: " + added + " new chapters added; " +
        skipped + " already existed. " +
        (missingUnits.length
            ? "Units not found: " + missingUnits.join(", ")
            : "All 12 units checked.");

    console.log(message);

    if (typeof notify === "function") {
        notify(message);
    } else {
        alert(message);
    }

})();

/* =========================================================
   LAW MADE SIMPLE
   INTRODUCTION TO LAW — 25 PRACTICAL EXAMPLES
   ADDITIVE UPGRADE — PRESERVES EXISTING NOTES
   ========================================================= */

(function addIntroductionToLawExamples() {
    "use strict";

    if (window.LMSIntroLawExamplesV1) {
        alert("These examples have already been installed.");
        return;
    }

    if (!Array.isArray(units) || !Array.isArray(notes)) {
        alert("LAW MADE SIMPLE data was not found. No changes made.");
        return;
    }

    const unit = units.find(u =>
        String(u.name || u.title || "").trim().toLowerCase() ===
        "introduction to law"
    );

    if (!unit) {
        alert("Introduction to Law unit was not found.");
        return;
    }

    const note = notes.find(n =>
        String(n.unitId) === String(unit.id) &&
        String(n.title || "").trim().toLowerCase() ===
        "meaning, nature and functions of law"
    );

    if (!note) {
        alert("The chapter 'Meaning, Nature and Functions of Law' was not found.");
        return;
    }

    const examples = [
`EXAMPLE 1: THEFT OF PROPERTY
A student takes another student's laptop from a university library without permission and intends to keep it. Criminal law may apply because the conduct involves dishonest appropriation of another person's property. The state may investigate and prosecute the alleged offence.

Legal lesson: Criminal law protects property and maintains public order.`,

`EXAMPLE 2: BREACH OF A CONTRACT
A supplier agrees to deliver 100 bags of cement to a construction company for KSh 80,000. The company pays, but the supplier refuses to deliver without a lawful excuse. The company may seek a civil remedy for breach of contract.

Legal lesson: Contract law makes legally enforceable promises meaningful.`,

`EXAMPLE 3: PROTECTION AGAINST UNLAWFUL ARREST
Police officers arrest a person without a lawful basis and keep that person in custody without following constitutional safeguards. The affected person may challenge the conduct and seek appropriate legal remedies.

Legal lesson: Law regulates the exercise of police powers and protects personal liberty.`,

`EXAMPLE 4: EQUALITY IN A PUBLIC UNIVERSITY
A public university refuses to admit an otherwise qualified applicant solely because of a protected personal characteristic. The applicant may raise a constitutional equality claim under Article 27 of the Constitution.

Legal lesson: Law protects individuals against unlawful discrimination.`,

`EXAMPLE 5: A LANDLORD AND A TENANT
A landlord changes the locks and removes a tenant's belongings without following the applicable legal process. The tenant may seek legal protection and appropriate remedies.

Legal lesson: Property rights do not give landlords unlimited power over tenants.`,

`EXAMPLE 6: CHILD PROTECTION
A parent repeatedly denies a child access to basic necessities and exposes the child to serious danger. Child-protection laws may empower the relevant authorities and courts to intervene.

Legal lesson: Law protects vulnerable members of society.`,

`EXAMPLE 7: ROAD TRAFFIC RULES
A driver ignores a traffic light and causes an accident. Traffic and criminal laws may impose consequences, while civil law may provide a route for an injured person to claim compensation.

Legal lesson: One incident can create both criminal and civil legal consequences.`,

`EXAMPLE 8: CONSUMER PROTECTION
A shop sells a customer an electrical appliance that is defective and potentially dangerous. Consumer-protection law may provide remedies depending on the circumstances and applicable statutory requirements.

Legal lesson: Law regulates commercial conduct and protects consumers.`,

`EXAMPLE 9: FREEDOM OF EXPRESSION
A student criticises a public policy peacefully. The government should respect the constitutional protection of expression, subject to lawful limitations under the Constitution.

Legal lesson: Law protects freedoms while recognising that rights may have lawful limits.`,

`EXAMPLE 10: PUBLIC PARTICIPATION
A county government proposes a major development project but makes a decision without providing the public with a meaningful opportunity to participate where the law requires it.

Legal lesson: Constitutional and statutory rules require public institutions to follow lawful decision-making procedures.`,

`EXAMPLE 11: UNLAWFUL DISMISSAL
An employer dismisses an employee without following the applicable requirements of the Employment Act, 2007. Depending on the facts, the employee may challenge the dismissal before the appropriate forum.

Legal lesson: Employment law regulates the relationship between employers and employees.`,

`EXAMPLE 12: ENVIRONMENTAL PROTECTION
A factory releases harmful waste into a river used by nearby communities. Environmental laws and Article 42 of the Constitution may become relevant.

Legal lesson: Law protects public health and the environment.`,

`EXAMPLE 13: SUCCESSION AND INHERITANCE
A person dies leaving land, money and dependants. The Law of Succession Act provides a legal framework for administering the estate and distributing property.

Legal lesson: Law provides an orderly process for dealing with property after death.`,

`EXAMPLE 14: MARRIAGE AND FAMILY RESPONSIBILITIES
Spouses disagree about their legal rights and responsibilities during separation. The Constitution and applicable family legislation provide the framework for resolving relevant disputes.

Legal lesson: Family law regulates important personal and family relationships.`,

`EXAMPLE 15: GOVERNMENT SPENDING
A public officer uses public funds for a private purpose. Public finance rules, anti-corruption legislation and criminal law may become relevant.

Legal lesson: Law promotes accountability in the use of public resources.`,

`EXAMPLE 16: FAIR ADMINISTRATIVE ACTION
A licensing authority cancels a business licence without giving the affected business an opportunity to respond where the law requires a fair hearing.

Legal lesson: Article 47 of the Constitution and the Fair Administrative Action Act, 2015 protect fair administrative decision-making.`,

`EXAMPLE 17: PEACEFUL DEMONSTRATIONS
A group of citizens organises a peaceful demonstration to protest against a government policy. Article 37 of the Constitution protects the right to assemble, demonstrate, picket and present petitions peacefully and unarmed, subject to the Constitution and applicable law.

Legal lesson: Law provides peaceful channels for expressing public grievances.`,

`EXAMPLE 18: DEFAMATION
A person publishes a false statement about a business owner that damages the owner's reputation. Depending on the facts, the affected person may consider a civil defamation claim.

Legal lesson: Law balances freedom of expression with protection of reputation.`,

`EXAMPLE 19: JUDICIAL INDEPENDENCE
A government official attempts to direct a judge to decide a case in favour of a particular party. The Constitution protects the independence of the Judiciary.

Legal lesson: Separation of powers helps prevent improper interference with judicial decision-making.`,

`EXAMPLE 20: A VALID COURT ORDER
A court issues an order requiring a party to do something. The affected party cannot simply ignore the order because they disagree with it; the proper legal procedures for review, appeal or setting aside should be considered.

Legal lesson: Law provides procedures for resolving disputes and enforcing court decisions.`,

`EXAMPLE 21: THE RULE OF LAW
A senior government official commits an offence. The official should not receive immunity merely because of their position, subject to any constitutional immunities that may lawfully apply.

Legal lesson: The rule of law requires public power to be exercised according to the Constitution and law.`,

`EXAMPLE 22: ACCESS TO JUSTICE
A person with limited financial resources has a genuine legal dispute but cannot afford representation. Article 48 of the Constitution requires the state to ensure access to justice for all persons and that fees, where required, should not impede access.

Legal lesson: Justice should not be available only to wealthy individuals.`,

`EXAMPLE 23: RIGHT TO PRIVACY
A company obtains and shares a customer's personal information without a lawful basis or proper safeguards. Article 31 of the Constitution and the Data Protection Act, 2019 may become relevant.

Legal lesson: Law protects personal information and private life.`,

`EXAMPLE 24: CHILDREN'S RIGHT TO EDUCATION
A school unlawfully excludes a child from education because the child's parents cannot immediately pay an unauthorised charge. Article 53 of the Constitution and the Basic Education Act, 2013 may be relevant, depending on the circumstances.

Legal lesson: Law protects children's fundamental rights and interests.`,

`EXAMPLE 25: A DISPUTE BETWEEN NEIGHBOURS
A neighbour repeatedly makes excessive noise late at night, interfering with another resident's peaceful enjoyment of property. Depending on the facts, nuisance principles and applicable county rules may provide a legal remedy.

Legal lesson: Law balances individual freedoms with the rights of other members of society.`
    ];

    const newExamples = examples.join("\n\n");

    const existing = String(note.examples || "").trim();

    if (existing.includes("EXAMPLE 25: A DISPUTE BETWEEN NEIGHBOURS")) {
        alert("The 25 examples are already in this chapter.");
        return;
    }

    note.examples = existing
        ? existing + "\n\n" + newExamples
        : newExamples;

    note.updatedAt = new Date().toISOString();

    try {
        persistAll();

        window.LMSIntroLawExamplesV1 = true;

        const message =
            "Success! 25 practical examples added to " +
            "Meaning, Nature and Functions of Law.";

        console.log(message);

        if (typeof notify === "function") {
            notify(message);
        } else {
            alert(message);
        }
    } catch (error) {
        console.error("Could not save examples:", error);
        alert("Saving failed. Check the browser console.");
    }
})();

/* =========================================
   LAW MADE SIMPLE - READ CASES & LEGISLATION
========================================= */

function readLegalContent(type, id) {
    const storageKey = type === "case"
        ? "lexkenyaCases"
        : "lexkenyaLegislation";

    let data = [];

    try {
        data = JSON.parse(localStorage.getItem(storageKey) || "[]");
    } catch (error) {
        console.error("Unable to load legal content:", error);
    }

    const item = data.find(entry =>
        String(entry.id) === String(id)
    );

    if (!item) {
        alert("Content not found.");
        return;
    }

    const escape = value =>
        String(value || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");

    let content = "";

    if (type === "case") {
        content = `
            <h2>${escape(item.name || item.title || "Case Law")}</h2>

            <h3>Court and Citation</h3>
            <p>${escape(item.court || "Not specified")}</p>

            <h3>Legal Issue</h3>
            <p>${escape(item.issue || "Not specified")}</p>

            <h3>Legal Principle / Holding</h3>
            <p>${escape(item.principle || item.content || "Not provided")}</p>

            <h3>Case Summary</h3>
            <p>${escape(item.summary || item.details || "No summary available")}</p>
        `;
    } else {
        content = `
            <h2>${escape(item.name || item.title || "Legislation")}</h2>

            <h3>Section / Article</h3>
            <p>${escape(item.section || "Not specified")}</p>

            <h3>Legal Provision</h3>
            <p>${escape(item.provision || "Not provided")}</p>

            <h3>Explanation</h3>
            <p>${escape(item.explanation || item.content || "Not provided")}</p>

            <h3>Additional Details</h3>
            <p>${escape(item.details || "No additional details")}</p>
        `;
    }

    let modal = document.getElementById("legalReaderModal");

    if (!modal) {
        modal = document.createElement("div");
        modal.id = "legalReaderModal";

        modal.innerHTML = `
            <div class="legal-reader-box">
                <button
                    type="button"
                    class="legal-reader-close"
                    onclick="closeLegalReader()">
                    ✖ Close
                </button>

                <div id="legalReaderContent"></div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    modal.querySelector("#legalReaderContent").innerHTML = content;
    modal.style.display = "flex";
}

function closeLegalReader() {
    const modal = document.getElementById("legalReaderModal");

    if (modal) {
        modal.style.display = "none";
    }
}
/* =========================================
   READER DESIGN
========================================= */

const legalReaderStyle = document.createElement("style");

legalReaderStyle.textContent = `
#legalReaderModal {
    display: none;
    position: fixed;
    z-index: 99999;
    inset: 0;
    background: rgba(0, 0, 0, 0.85);
    justify-content: center;
    align-items: center;
    padding: 15px;
}

.legal-reader-box {
    background: white;
    color: #222;
    width: 100%;
    max-width: 800px;
    max-height: 90vh;
    overflow-y: auto;
    padding: 30px;
    border-radius: 15px;
    box-shadow: 0 0 25px rgba(0,0,0,0.3);
    line-height: 1.8;
}

.legal-reader-box h2 {
    color: #12345a;
    border-bottom: 2px solid #c9a227;
    padding-bottom: 10px;
}

.legal-reader-box h3 {
    color: #174a75;
    margin-top: 20px;
}

.legal-reader-box p {
    font-size: 16px;
    white-space: pre-wrap;
}

.legal-reader-close {
    background: #b22222;
    color: white;
    border: none;
    padding: 10px 18px;
    border-radius: 7px;
    cursor: pointer;
    float: right;
    font-size: 15px;
    margin-bottom: 15px;
}

.legal-reader-close:hover {
    background: #7d1515;
}
`;

document.head.appendChild(legalReaderStyle);
