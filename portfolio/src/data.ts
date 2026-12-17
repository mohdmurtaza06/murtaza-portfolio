// ─────────────────────────────────────────────────────────────────────────────
// Single source of truth for every fact on the site.
// Research metadata verified against the publishers' pages (December 2026):
//  · IJSRT article page + Zenodo DOI 10.5281/zenodo.23339577
//  · IJERT article page, DOI 10.5281/zenodo.23260769
//  · GitHub READMEs for NIFTY Intelligence and the APT29 benchmark
// ─────────────────────────────────────────────────────────────────────────────

export const profile = {
  name: 'Mohammed Murtaza',
  fullName: 'Mohammed Murtaza Tajammul',
  heroName: ['MOHAMMED', 'MURTAZA'],
  roleLine1: 'Computer Science and Engineering Student',
  roles: ['CS Student', 'Research Enthusiast', 'Builder'],
  quote: 'Build. Analyze. Secure.',
  stats: [['3rd Year · CSE', 'cap'], ['MJCET, Hyderabad', 'pin'], ['Graduating · 2028', 'cal']] as [string, string][],
  summary: 'CS student focused on machine learning and security analytics.',
  roleLine2: 'AI/ML Researcher | Research-driven Engineer',
  headline: ['Investigating Intelligence.', 'Engineering Possibilities.', 'Building What Comes Next.'],
  email: 'murtazamohd006@gmail.com',
  location: 'Hyderabad, Telangana, India',
  // Put the CV in /public (e.g. public/Mohammed-Murtaza-CV.pdf) and set the path here.
  // While null, the Personnel File shows that the CV is pending and offers an email request instead.
  resumeUrl: null as string | null,
};

export const mailto = (subject = 'Hello Mohammed') => `mailto:${profile.email}?subject=${encodeURIComponent(subject)}`;
export const cvHref = () => profile.resumeUrl ?? mailto('CV request — Mohammed Murtaza');

export const socials = [
  { id: 'github', label: 'GitHub', handle: 'mohdmurtaza06', href: 'https://github.com/mohdmurtaza06' },
  { id: 'linkedin', label: 'LinkedIn', handle: 'mohammed-murtaza', href: 'https://www.linkedin.com/in/mohammed-murtaza-0b54aa264/' },
  { id: 'instagram', label: 'Instagram', handle: '@mohammed_murtaza06', href: 'https://www.instagram.com/mohammed_murtaza06/' },
] as const;

export const interests = [
  'Artificial Intelligence & Machine Learning', 'Deep Learning', 'Explainable & Trustworthy AI',
  'Cybersecurity & Security Analytics', 'Agentic AI & Multi-Agent Systems', 'LLMs & Generative AI',
  'Data Science & Predictive Modelling', 'Algorithm Design & Optimization', 'Financial AI', 'Software Engineering & Full-Stack',
];

export const education = {
  degree: 'B.Tech, Computer Science and Engineering',
  school: 'Muffakham Jah College of Engineering and Technology (MJCET)',
  university: 'Osmania University · Hyderabad, Telangana, India',
  stage: 'Third year · Expected graduation 2028',
};

// ── Research ───────────────────────────────────────────────────────────────
export interface Link { label: string; href: string }
export interface Paper {
  id: string;
  code: string;
  title: string;
  short: string;
  status: 'Published' | 'Accepted' | 'Ongoing Research';
  authors?: string;
  venue?: string;
  meta?: string[];
  doi?: string;
  focus: string[];
  cite?: string;
  abstract?: string;
  problem?: string;
  methodology?: string[];
  design?: string[];
  findings?: string[];
  limitations?: string[];
  future?: string[];
  note?: string;
  links: Link[];
  pending?: string;
}

export const papers: Paper[] = [
  {
    id: 'optimizer-stability',
    code: 'RD-01',
    title: 'Quantifying the Stability–Scalability Trade-off of First-Order and Quasi-Newton Optimization Methods under Controlled Conditioning',
    short: 'Optimizer stability vs. scalability',
    status: 'Published',
    authors: 'Mohammed Murtaza Tajammul (corresponding), Iyad Mohiuddin, Syed Sulayman',
    venue: 'International Journal of Scientific Research and Technology (Int. J. Sci. R. Tech.)',
    meta: ['Vol. 03, Issue 10', 'pp. 827–835', 'Published 13 Oct 2026'],
    doi: '10.5281/zenodo.23339577',
    cite: 'Tajammul, M. M., Mohiuddin, I., & Sulayman, S. (2026). Quantifying the stability–scalability trade-off of first-order and quasi-Newton optimization methods under controlled conditioning. International Journal of Scientific Research and Technology, 3(10), 827–835. https://doi.org/10.5281/zenodo.23339577',
    focus: ['SGD', 'Momentum SGD', 'Adam', 'L-BFGS', 'Controlled conditioning', 'Stability & scalability'],
    abstract:
      'A controlled comparison of SGD, Momentum SGD, Adam and L-BFGS on synthetic linear-regression problems, designed to separate the effect of problem conditioning from data scale. Across 324 runs, the study measures how often each optimizer fails to converge and what its stability costs in runtime.',
    problem:
      'Optimizer choice affects not only speed and final loss but whether training is reliable at all. The study asks how conditioning and sample size each relate to optimizer instability, and what the more stable methods cost.',
    methodology: [
      'Synthetic design matrices built from Gaussian bases with log-spaced eigenvalues (1 up to the target condition number), randomly rotated via QR.',
      'True coefficients drawn uniformly from −5 to 5, with Gaussian noise added to targets.',
      'PyTorch built-in optimizers; Momentum SGD with coefficient 0.9, Adam with default betas.',
    ],
    design: [
      'Full factorial: sample size (1,000 / 10,000 / 100,000) × dimensionality (10 / 100 / 1,000) × condition number (10 / 100 / 10,000) × 4 optimizers × learning rate (0.001 / 0.01 / 0.1) = 324 runs.',
      '50 optimization steps per run, fixed seed and identical initialization.',
      'A run counts as divergent if the loss becomes NaN/infinite or ends above 1 × 10⁶. Loss oscillation, gradient-norm dynamics and wall-clock time are also recorded.',
    ],
    findings: [
      'Conditioning showed a much stronger relationship with instability than sample size within the tested ranges.',
      'Overall divergence: SGD 50.6%, Momentum SGD 45.7%, Adam 9.9%, L-BFGS 3.7%.',
      'At κ = 10,000, SGD and Momentum SGD diverged in every run; Adam rose to 29.6%; L-BFGS reached 11.1%.',
      'L-BFGS was the most stable but averaged 8.92 s per run, versus 0.40 s for Adam and about 0.25 s for SGD and Momentum SGD.',
    ],
    limitations: [
      'Results hold only for the synthetic linear-regression problems, parameter ranges and 50-step budget studied.',
      'Behaviour may differ with longer training, other learning rates, other objectives or non-convex models.',
    ],
    future: ['Longer training budgets, a wider learning-rate range and non-convex models, to test whether the same patterns hold.'],
    links: [
      { label: 'Publication record (Zenodo)', href: 'https://zenodo.org/records/23339577' },
      { label: 'DOI', href: 'https://doi.org/10.5281/zenodo.23339577' },
    ],
  },
  {
    id: 'credit-default-xai',
    code: 'RD-02',
    title: 'An Explainable and Fair Machine Learning Approach for Credit Default Prediction',
    short: 'Explainable & fair credit default prediction',
    status: 'Published',
    authors: 'Mohammed Murtaza Tajammul',
    venue: 'International Journal of Engineering Research & Technology (IJERT)',
    meta: ['Vol. 15, Issue 10, October 2026', 'Paper ID IJERTV15IS100217', 'ISSN 2278-0181', 'CC BY 4.0'],
    doi: '10.5281/zenodo.23260769',
    cite: 'Tajammul, M. M. (2026). An explainable and fair machine learning approach for credit default prediction. International Journal of Engineering Research & Technology, 15(10). https://doi.org/10.5281/zenodo.23260769',
    focus: ['Credit default prediction', 'Explainable ML (SHAP, LIME)', 'Fairness-aware evaluation', 'Interpretability'],
    abstract:
      'A credit default prediction system built on the Home Credit Default Risk dataset, comparing Logistic Regression, a Multi-Layer Perceptron, XGBoost and a tuned XGBoost. The strongest model is explained globally with SHAP and locally with LIME, and checked for gender-group fairness with Fairlearn — arguing that accuracy, explainability and fairness checks together make a system better suited to real lending than accuracy alone.',
    problem:
      'High-accuracy credit models often behave as black boxes, which undermines trust in a regulated domain. Most prior work optimizes predictive performance; this study treats interpretability and fairness as first-class evaluation goals.',
    methodology: [
      'Home Credit Default Risk (Kaggle): 61,503 samples and 172 features after preprocessing; binary default target.',
      'High-missingness columns dropped, remaining gaps imputed, categorical variables one-hot encoded, 80:20 train-test split.',
      'Tuned XGBoost: learning rate 0.05, 300 trees, max depth 6, subsample 0.8, column sample 0.8 — selected by validation ROC-AUC.',
      'Explainability with SHAP (global) and LIME (individual prediction); fairness with Fairlearn across gender groups.',
    ],
    design: [
      'Metrics: Accuracy, Precision, Recall, F1, ROC-AUC, plus ROC and Precision–Recall curves.',
      'Because defaults are the minority class, ROC-AUC and Recall are weighted above Accuracy.',
    ],
    findings: [
      'Tuned XGBoost achieved the highest ROC-AUC (0.757) with recall of 0.654, substantially better recall than untuned XGBoost (0.019).',
      'The MLP reached 0.919 accuracy but identified no default cases — showing accuracy alone is misleading on imbalanced data.',
      'SHAP identified external credit scores (EXT_SOURCE_3, EXT_SOURCE_2), AMT_GOODS_PRICE and AMT_CREDIT as the most influential features.',
      'Fairness metrics by gender were close to zero, which the paper notes supports — rather than proves — responsible behaviour; an accuracy gap (0.930 female vs. 0.898 male) remains.',
    ],
    limitations: [
      'A single public dataset; results may not transfer to other lenders or regions.',
      'Fairness assessed for gender only, at a single decision threshold.',
      'Binary framing misses finer gradations of risk.',
    ],
    future: [
      'Additional public credit datasets; comparisons with CatBoost and LightGBM.',
      'Fairness mitigation (reweighting, threshold optimization, adversarial debiasing) and threshold-sensitivity analysis.',
      'Fairness across age, income and region; a deployment pipeline with automated bias monitoring.',
    ],
    links: [
      { label: 'IJERT publication', href: 'https://www.ijert.org/an-explainable-and-fair-machine-learning-approach-for-credit-default-prediction-ijertv15is100217' },
      { label: 'Full-text PDF', href: 'https://www.ijert.org/research/an-explainable-and-fair-machine-learning-approach-for-credit-default-prediction-IJERTV15IS100217.pdf' },
      { label: 'DOI', href: 'https://doi.org/10.5281/zenodo.23260769' },
    ],
  },
  {
    id: 'recovery-aware-containment',
    code: 'RD-03',
    title: 'Recovery-Aware Containment Policies for LLM Multi-Agent Systems under Uncertain Compromise',
    short: 'Recovery-aware containment for LLM multi-agent systems',
    status: 'Accepted',
    venue: 'DASA 2026',
    meta: ['Accepted for presentation'],
    focus: ['LLM multi-agent systems', 'Containment policies', 'Recovery under uncertainty', 'AI security'],
    abstract:
      'Studies how multi-agent systems built on large language models can contain a possibly compromised agent while preserving the system’s ability to recover — balancing isolation against continued operation when compromise is uncertain.',
    note: 'Accepted for presentation at DASA 2026. Full publication metadata will be added once the proceedings record is available.',
    pending: 'Publication link pending.',
    links: [],
  },
];

export const ongoing: Paper[] = [
  {
    id: 'apt29-next-technique',
    code: 'OR-A',
    title: 'Next-Technique Prediction in an APT29 Evaluation Sequence: A Pilot Benchmark',
    short: 'APT29 next-technique prediction',
    status: 'Ongoing Research',
    focus: ['APT29 evaluation sequence', 'Top-k technique ranking', 'Security analytics', 'Sequence models'],
    abstract:
      'An audited, clean-room pilot benchmark for forecasting the next ATT&CK technique in an adversary emulation sequence, built from public MITRE ATT&CK Evaluations APT29 material.',
    problem:
      'Can simple sequence models rank the next adversary technique from an observed prefix — and how sensitive are such comparisons to how synthetic training data is generated?',
    methodology: [
      'One 140-position sequence reconstructed from public APT29 evaluation results; 98 positions as context, 42 evaluated sequentially with teacher-forced prefixes.',
      'Candidate vocabulary: all 835 technique IDs in ATT&CK Enterprise v18.1.',
      'Models: global frequency, local co-occurrence ranking, first-order Markov, second-order Markov with backoff, and an LSTM.',
    ],
    design: [
      'Four controlled synthetic-generator conditions (primary reflecting walk, clamped, uniform-tactic, active-only) with shared seeds and settings.',
      'Three seeds; per-position predictions, manifests and reconciliation reports for each condition; 37 automated tests pass.',
    ],
    findings: [
      'Primary condition, mean Top-5 accuracy over three seeds: Markov-1 12.7%, Markov-2 with backoff 11.9%, co-occurrence 6.3%, LSTM 5.6%, frequency 1.6%.',
      'Generator policy changes some model rankings considerably.',
    ],
    limitations: [
      'Descriptive results from 42 dependent positions in a single emulation — not independent examples, and not a claim of operational APT prediction.',
      'The synthetic generator is a heuristic, not a validated attack simulator.',
    ],
    note: 'Prepared for ICRFCS 2027. As of October 2026 the repository records that it had not yet been submitted.',
    links: [{ label: 'GitHub repository', href: 'https://github.com/mohdmurtaza06/ICRFCS2027-APT29-Technique-Prediction' }],
  },
  {
    id: 'agentic-secops-taxonomy',
    code: 'OR-B',
    title: 'Toward Reliable Agentic Security Operations: A Failure Taxonomy and Research Roadmap for LLM-Based Alert Investigation',
    short: 'Failure taxonomy for agentic SecOps',
    status: 'Ongoing Research',
    focus: ['Agentic security operations', 'LLM alert investigation', 'Reliability', 'Failure taxonomy', 'Research roadmap', 'Multi-agent systems'],
    abstract:
      'A structured taxonomy of the ways LLM-based agents can fail when investigating security alerts, and a research roadmap for making agentic security operations more reliable.',
    note: 'This is a taxonomy and roadmap paper. It does not claim experimentally validated performance improvements.',
    links: [],
  },
];

// ── Operations (projects) ──────────────────────────────────────────────────
export interface Project {
  id: string;
  code: string;
  name: string;
  tagline: string;
  status: string;
  overview: string;
  problem: string;
  objectives: string[];
  architecture?: { label: string; detail: string }[];
  stack: string[];
  implementation?: string[];
  scope?: { implemented: string[]; proposed: string[] };
  challenges?: string[];
  contribution: string;
  boundaries?: string[];
  links: (Link & { kind: 'github' | 'live' })[];
  visual: 'market' | 'shield' | 'field';
}

export const projects: Project[] = [
  {
    id: 'nifty-intelligence',
    code: 'OP-01',
    name: 'Murtaza Labs — NIFTY Intelligence',
    tagline: 'Financial AI · market intelligence for the NIFTY 50',
    status: 'Active — experimental',
    overview:
      'A financial AI platform that produces a daily directional outlook for the NIFTY 50 index. A scheduled machine-learning pipeline generates probabilities for the next move, records every prediction, and later checks it against what actually happened — all surfaced through a web dashboard.',
    problem:
      'Market signals are noisy, and model outputs are only useful if their track record is visible. The platform keeps prediction, verification and presentation in one loop so the model’s behaviour can be inspected over time.',
    objectives: [
      'Generate a daily probability of an up or down move with a confidence score.',
      'Record every prediction and verify it against later outcomes.',
      'Present predictions and evaluation results in a clear dashboard.',
    ],
    architecture: [
      { label: 'Scheduler', detail: 'Triggers the pipeline on weekdays at 15:45 IST' },
      { label: 'ML pipeline', detail: 'Production predictor; writes each prediction to a history log and verifies earlier ones' },
      { label: 'FastAPI backend', detail: 'Serves predictions and evaluation results' },
      { label: 'React + Vite dashboard', detail: 'Shows probability up / down and confidence as percentages' },
    ],
    stack: ['Python', 'FastAPI', 'React', 'Vite', 'Machine Learning', 'Data Analysis'],
    implementation: [
      'Daily pipeline outputs probability_up, probability_down and a 0–1 confidence score.',
      'Prediction history is persisted, and past predictions are re-evaluated automatically as outcomes arrive.',
      'Backend and dashboard run as separate services (FastAPI + React).',
    ],
    challenges: ['Keeping the evaluation loop honest: predictions are logged before outcomes are known and verified afterwards.'],
    contribution: 'Designed and built the full system — data and prediction pipeline, API and dashboard.',
    boundaries: [
      'Does not place or execute trades.',
      'No backtesting, paper-trading or profitability results are claimed.',
      'Outputs are experimental model predictions, not financial advice, and are not production-validated.',
    ],
    links: [
      { label: 'GitHub', href: 'https://github.com/mohdmurtaza06/murtaza-labs-nifty-intelligence', kind: 'github' },
      { label: 'Live deployment', href: 'https://murtaza-labs-nifty-intelligence-xh5.vercel.app', kind: 'live' },
    ],
    visual: 'market',
  },
  {
    id: 'sentinelx',
    code: 'OP-02',
    name: 'SentinelX',
    tagline: 'AI security · multi-agent containment',
    status: 'Prototype — in development',
    overview:
      'An AI-driven security project that turns ideas from my research on recovery-aware containment into a working system for monitoring and containing compromised agents in LLM-based multi-agent setups.',
    problem:
      'When one agent in a multi-agent system may be compromised, isolating it too aggressively breaks the system, and too cautiously lets damage spread. SentinelX explores practical containment and recovery decisions.',
    objectives: [
      'Represent agents and their interactions so suspicious behaviour can be isolated.',
      'Apply containment policies that keep the rest of the system operating.',
      'Support recovery once a compromised agent is dealt with.',
    ],
    stack: ['Python', 'LLMs / Generative AI', 'Multi-agent systems', 'Security analytics'],
    contribution: 'Concept, architecture and implementation.',
    boundaries: [
      'A prototype in active development — not a finished product.',
      'An implementation project, separate from the research paper (RD-03) that inspired it.',
    ],
    links: [],
    visual: 'shield',
  },
  {
    id: 'pastureiq',
    code: 'OP-03',
    name: 'PastureIQ',
    tagline: 'Agricultural intelligence · predictive modelling',
    status: 'Concept — early stage',
    overview:
      'An agricultural intelligence project exploring how AI and data-driven analysis can support farming decisions, including environmental and climate-related challenges.',
    problem:
      'Agricultural decisions depend on environmental conditions that are increasingly variable. Data and predictive models can help turn those conditions into usable guidance.',
    objectives: [
      'Bring environmental and agricultural data together for analysis.',
      'Explore predictive models that support decisions under changing climate conditions.',
    ],
    stack: ['Python', 'Machine Learning', 'Data Analysis'],
    scope: {
      implemented: ['Problem definition and concept design.'],
      proposed: ['Data-driven decision support for agriculture.', 'Climate- and environment-aware predictive modelling.'],
    },
    contribution: 'Concept and research direction.',
    boundaries: ['Proposed features are listed as proposals — no completed functionality is claimed.'],
    links: [],
    visual: 'field',
  },
];

// ── Field experience ───────────────────────────────────────────────────────
export const experience = [
  {
    org: 'Bluestock™',
    role: 'Full Stack Engineer Intern',
    dates: 'November 2026 – Present',
    place: 'Hyderabad, Telangana, India · Remote',
    current: true,
    summary: 'Full-stack engineering exposure across frontend and backend development, with a focus on software construction.',
    tags: ['Software Construction', 'Full-stack development'],
  },
  {
    org: 'Skill Nexis',
    role: 'Intern',
    dates: 'Six-week internship',
    place: '',
    current: false,
    summary: 'Practical technical exposure, software development fundamentals and hands-on problem-solving.',
    tags: ['Software development fundamentals'],
  },
];

// ── Arsenal ────────────────────────────────────────────────────────────────
export const arsenal = [
  { code: 'A1', slug: 'programming', group: 'Programming', note: 'Languages used across research code, systems and data work.',
    items: [['Py', 'Python'], ['Jv', 'Java'], ['C', 'C'], ['JS', 'JavaScript'], ['SQL', 'SQL']] as [string, string][] },
  { code: 'A2', slug: 'ai-ml', group: 'AI & Machine Learning', note: 'Modelling, evaluation and language-model tooling.',
    items: [['ML', 'Machine Learning'], ['DL', 'Deep Learning'], ['SK', 'Scikit-learn'], ['NP', 'NumPy'], ['HF', 'Hugging Face'], ['LLM', 'LLMs & Generative AI']] as [string, string][] },
  { code: 'A3', slug: 'development', group: 'Development', note: 'Interfaces and APIs that put models in front of people.',
    items: [['Re', 'React'], ['Nd', 'Node.js'], ['API', 'FastAPI'], ['</>', 'HTML / CSS']] as [string, string][] },
  { code: 'A4', slug: 'cloud-data', group: 'Cloud & Databases', note: 'Where data lives and where systems run.',
    items: [['AWS', 'AWS'], ['GC', 'Google Cloud'], ['My', 'MySQL'], ['Mg', 'MongoDB']] as [string, string][] },
  { code: 'A5', slug: 'tools', group: 'Tools', note: 'Versioning, experimentation and deployment.',
    items: [['Git', 'Git'], ['GH', 'GitHub'], ['Jp', 'Jupyter Notebook'], ['▲', 'Vercel']] as [string, string][] },
];

// ── Navigation ─────────────────────────────────────────────────────────────
export const topNav = [
  { id: 'home', label: 'Home' },
  { id: 'identity', label: 'About' },
  { id: 'operations', label: 'Projects' },
  { id: 'research', label: 'Research' },
  { id: 'mission', label: 'Mission' },
  { id: 'transmission', label: 'Contact' },
];

export const mission = {
  title: 'My Mission',
  line: ['To push the boundaries of technology', 'in cybersecurity, AI and beyond.'],
  pillars: [
    ['Reliable intelligence', 'Systems whose decisions can be explained, audited and trusted — the thread through my explainable and fair ML work.'],
    ['Secure by design', 'Security analytics and containment for agentic AI, so intelligent systems keep working when something goes wrong.'],
    ['Research that ships', 'Controlled experiments and honest evaluation, carried through into software people can actually use.'],
  ] as [string, string][],
};

export const nav = [
  { id: 'identity', label: 'Personnel File', short: 'About', n: '01' },
  { id: 'research', label: 'Research', short: 'Research', n: '02' },
  { id: 'operations', label: 'Projects', short: 'Projects', n: '03' },
  { id: 'field', label: 'Experience', short: 'Experience', n: '04' },
  { id: 'arsenal', label: 'Arsenal', short: 'Arsenal', n: '05' },
  { id: 'achievements', label: 'Achievements', n: '06' },
  { id: 'mission', label: 'Mission', short: 'Mission', n: '07' },
  { id: 'transmission', label: 'Contact', short: 'Contact', n: '08' },
];
