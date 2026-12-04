import type { KnowledgeEntry } from "./schema.ts";

export const knowledgeEntries: readonly KnowledgeEntry[] = [
  {
    id: "eniac",
    title: "ENIAC",
    year: 1946,
    yearLabel: "1946",
    peopleOrOrganizations: [
      "J. Presper Eckert",
      "John Mauchly",
      "University of Pennsylvania Moore School",
      "Kathleen McNulty Mauchly Antonelli",
      "Jean Jennings Bartik",
      "Frances Elizabeth Snyder Holberton",
      "Marlyn Wescoff Meltzer",
      "Frances Bilas Spence",
      "Ruth Lichterman Teitelbaum",
    ],
    category: "computing",
    summary:
      "ENIAC was a large electronic computing system built at the University of Pennsylvania’s Moore School for U.S. Army ballistics work. J. Presper Eckert and John Mauchly led the design. It was publicly unveiled in February 1946. Six women mathematicians programmed it.",
    historicalContext:
      "Work began in 1943, during the Second World War, because calculating firing tables was slower than the Army needed. ENIAC used about 18,000 vacuum tubes and was programmed with switches and plugged cables rather than a stored program.",
    whyItMatters:
      "It showed that a large electronic machine could carry out numerical work much faster than the electromechanical calculators then in use. It was a group project, not the invention of one person, and it was not the only computing machine of its time.",
    impact:
      "ENIAC became a reference point for later electronic computers. The programmers’ work was easy to leave out of early public accounts; the University of Pennsylvania now names the six women who programmed it.",
    relatedEntryIds: ["transistor"],
    aliases: ["eniac", "eckert", "mauchly", "إينياك"],
    translations: {},
    sources: [
      {
        title: "ENIAC",
        publisher: "University of Pennsylvania Engineering",
        url: "https://www.engineering.upenn.edu/about/history-heritage/eniac/",
        note: "Names Eckert, Mauchly, the February 1946 unveiling, and the six programmers.",
      },
      {
        title: "1946 timeline: public unveiling of ENIAC",
        publisher: "Computer History Museum",
        url: "https://www.computerhistory.org/timeline/1946/",
        note: "Dates the start of construction to 1943 and the public unveiling to 1946.",
      },
    ],
    contentStatus: "reviewed",
  },
  {
    id: "transistor",
    title: "Point-contact transistor",
    year: 1947,
    yearLabel: "1947",
    peopleOrOrganizations: [
      "John Bardeen",
      "Walter Brattain",
      "William Shockley",
      "Bell Telephone Laboratories",
    ],
    category: "computing",
    summary:
      "In December 1947 John Bardeen and Walter Brattain demonstrated a point-contact transistor at Bell Labs: a germanium device that could amplify an electrical signal. William Shockley led the solid-state group and soon developed the junction transistor.",
    historicalContext:
      "Bell Labs wanted a smaller, more reliable replacement for vacuum tubes in the telephone system. Shockley’s earlier field-effect attempt did not work as intended. Bardeen and Brattain’s December experiments produced amplification, and Bell Labs announced the device in June 1948.",
    whyItMatters:
      "The transistor made amplification and switching possible in a solid material. Bardeen, Brattain, and Shockley later shared the 1956 Nobel Prize in Physics. The credit is shared, and the 1947 device was not yet the robust junction transistor.",
    impact:
      "Transistors replaced many vacuum tubes and became a basic part of later computers and communication equipment. The Computer History Museum treats the 1947 point-contact device as the first successful semiconductor amplifier of this kind.",
    relatedEntryIds: ["eniac"],
    aliases: ["transistor", "point-contact transistor", "bardeen", "brattain", "shockley", "ترانزستور", "الترانزستور"],
    translations: {},
    sources: [
      {
        title: "1947: Invention of the Point-Contact Transistor",
        publisher: "Computer History Museum",
        url: "https://www.computerhistory.org/siliconengine/invention-of-the-point-contact-transistor/",
        note: "Describes the December 1947 germanium device and the June 1948 announcement.",
      },
    ],
    contentStatus: "reviewed",
  },
  {
    id: "turing-1950",
    title: "Computing Machinery and Intelligence",
    year: 1950,
    yearLabel: "1950",
    peopleOrOrganizations: ["Alan Turing"],
    category: "ai",
    summary:
      "In 1950 Alan Turing published “Computing Machinery and Intelligence” in the journal Mind. He proposed an imitation game in which a person tries to tell a machine and a human apart from written replies.",
    historicalContext:
      "The paper is an argument about how machine behavior might be judged. It is not a working chat program, and it did not by itself found the later research field called artificial intelligence.",
    whyItMatters:
      "The imitation game separates what observers can see in a reply from claims about inner understanding. That distinction is still used when people talk about the Turing test.",
    impact:
      "The paper became a standard reference in philosophy and computing. Passing a comparison of replies would not, on Turing’s own setup, show what is happening inside the machine.",
    relatedEntryIds: ["dartmouth-1956", "eliza"],
    aliases: ["turing", "alan turing", "turing test", "imitation game", "computing machinery and intelligence", "تورينغ", "تورينج"],
    translations: {},
    sources: [
      {
        title: "The Turing Test",
        publisher: "Stanford Encyclopedia of Philosophy",
        url: "https://plato.stanford.edu/entries/turing-test/",
        note: "Surveys Turing’s 1950 Mind paper and the imitation game.",
      },
    ],
    contentStatus: "reviewed",
  },
  {
    id: "dna-1953",
    title: "DNA double helix",
    year: 1953,
    yearLabel: "1953",
    peopleOrOrganizations: [
      "James Watson",
      "Francis Crick",
      "Rosalind Franklin",
      "Maurice Wilkins",
    ],
    category: "biology",
    summary:
      "On 25 April 1953 Nature published James Watson and Francis Crick’s proposed structure for DNA: two helical strands held together by specific base pairs. Rosalind Franklin and Maurice Wilkins had produced X-ray evidence that constrained the structure.",
    historicalContext:
      "Chemists already knew DNA contained paired amounts of certain bases, and several groups were trying to work out its shape. Franklin’s diffraction patterns were part of the evidence. The model was not a discovery by Watson and Crick alone.",
    whyItMatters:
      "The pairing of bases suggested a way genetic material could be copied. The National Human Genome Research Institute presents the 1953 model as a foundation for later molecular genetics, not as the work of a single laboratory.",
    impact:
      "The structure became a basis for studying how cells copy genetic information. Medical uses came later and depended on many other discoveries.",
    relatedEntryIds: [],
    aliases: ["dna", "double helix", "watson", "crick", "rosalind franklin", "franklin", "الحمض النووي", "الدنا", "adn"],
    translations: {},
    sources: [
      {
        title: "1953: DNA Double Helix",
        publisher: "National Human Genome Research Institute",
        url: "https://www.genome.gov/25520255/online-education-kit-1953-dna-double-helix",
        note: "Describes the Watson–Crick model and the X-ray evidence from Franklin and Wilkins.",
      },
    ],
    contentStatus: "reviewed",
  },
  {
    id: "dartmouth-1956",
    title: "Dartmouth Summer Research Project on Artificial Intelligence",
    year: 1956,
    yearLabel: "1956",
    peopleOrOrganizations: [
      "John McCarthy",
      "Marvin Minsky",
      "Nathaniel Rochester",
      "Claude Shannon",
      "Dartmouth College",
    ],
    category: "ai",
    summary:
      "In the summer of 1956 a small workshop at Dartmouth College met under the name Dartmouth Summer Research Project on Artificial Intelligence. John McCarthy organized it. The 1955 proposal, with Marvin Minsky, Nathaniel Rochester, and Claude Shannon, used the phrase artificial intelligence for this research aim.",
    historicalContext:
      "The proposal conjectured that learning and other features of intelligence could be described precisely enough for a machine to simulate them. The workshop did not produce one machine that carried out that conjecture, and research on logic and calculation was already underway elsewhere.",
    whyItMatters:
      "Dartmouth treats the workshop as the event that gave this research community its name. It is a milestone for the name of the field, not the invention of thinking machines by one person.",
    impact:
      "The name “artificial intelligence” stuck, and participants carried different research programs back to their own laboratories. Later methods, including rules and statistical learning, were not settled in 1956.",
    relatedEntryIds: ["turing-1950", "eliza"],
    aliases: ["dartmouth", "artificial intelligence", "machine intelligence", "ai", "john mccarthy", "دارتموث", "الذكاء الاصطناعي"],
    translations: {},
    sources: [
      {
        title: "Artificial Intelligence (AI) Coined at Dartmouth",
        publisher: "Dartmouth College",
        url: "https://home.dartmouth.edu/about/artificial-intelligence-ai-coined-dartmouth",
        note: "Describes the 1956 project and McCarthy’s proposal.",
      },
      {
        title: "The Founding and Future of AI",
        publisher: "Dartmouth College",
        url: "https://ai.dartmouth.edu/founding-and-future-ai",
        note: "Quotes the 1955 proposal’s conjecture about simulating features of intelligence.",
      },
    ],
    contentStatus: "reviewed",
  },
  {
    id: "eliza",
    title: "ELIZA",
    year: 1966,
    yearLabel: "1966",
    peopleOrOrganizations: ["Joseph Weizenbaum", "Massachusetts Institute of Technology"],
    category: "ai",
    summary:
      "ELIZA was a program Joseph Weizenbaum described in 1966. It transformed a person’s sentences with pattern-matching rules. A well-known script echoed those sentences in the style of a Rogerian therapist. The program did not understand the words.",
    historicalContext:
      "Weizenbaum built ELIZA at MIT to study conversation between a person and a machine. If a pattern matched, the program filled a prepared reply. If none matched, it could fall back to a generic prompt.",
    whyItMatters:
      "Some people read understanding into replies that only rearranged their own words. Weizenbaum treated that reaction as a warning about how easily a rule-based display could be mistaken for comprehension.",
    impact:
      "ELIZA became a standard example of a rule-based conversation program. It is not a statistical language model, and it did not search a knowledge base.",
    relatedEntryIds: ["turing-1950", "transformer-2017"],
    aliases: ["eliza", "weizenbaum", "إليزا", "اليزا", "فايتسنباوم"],
    translations: {},
    sources: [
      {
        title:
          "ELIZA—a computer program for the study of natural language communication between man and machine",
        publisher: "Communications of the ACM",
        url: "https://dl.acm.org/doi/10.1145/365153.365168",
        note: "Weizenbaum’s 1966 article, Communications of the ACM 9(1).",
      },
    ],
    contentStatus: "reviewed",
  },
  {
    id: "arpanet",
    title: "ARPANET",
    year: 1969,
    yearLabel: "1969",
    peopleOrOrganizations: [
      "Advanced Research Projects Agency",
      "UCLA",
      "Stanford Research Institute",
      "Bolt Beranek and Newman",
      "University of California, Santa Barbara",
      "University of Utah",
    ],
    category: "communication",
    summary:
      "ARPANET was an experimental computer network funded by the U.S. Advanced Research Projects Agency. On 29 October 1969 a message was sent from UCLA to the Stanford Research Institute. The first four nodes were UCLA, SRI, UC Santa Barbara, and the University of Utah.",
    historicalContext:
      "Different institutions ran different parts of the project. BBN built the interface computers that connected host machines to the network. No single person created it, and the 1969 network was not yet the later internet.",
    whyItMatters:
      "It showed that different kinds of computers could exchange data over a shared network. DARPA and the Computer History Museum describe it as a precursor of the internet, not as the whole of today’s internet.",
    impact:
      "Later protocols and many more networks extended this work. Treating 29 October 1969 as the birthday of the modern internet would skip that later work.",
    relatedEntryIds: ["world-wide-web"],
    aliases: ["arpanet", "arpa net", "أربانت"],
    translations: {},
    sources: [
      {
        title: "ARPANET",
        publisher: "DARPA",
        url: "https://www.darpa.mil/news/features/arpanet",
        note: "Dates the first UCLA–SRI signal to 29 October 1969 and lists the four early nodes.",
      },
      {
        title: "The First 50 Years of Living Online: ARPANET and Internet",
        publisher: "Computer History Museum",
        url: "https://computerhistory.org/blog/history-of-the-future-october-29-1969-fifty-years-of-a-connected-world/",
        note: "Describes the 29 October 1969 session between Charley Kline and Bill Duvall.",
      },
    ],
    contentStatus: "reviewed",
  },
  {
    id: "shakey",
    title: "Shakey",
    year: 1966,
    yearLabel: "1966–1972",
    peopleOrOrganizations: [
      "SRI Artificial Intelligence Center",
      "Charles Rosen",
      "Nils Nilsson",
    ],
    category: "robotics",
    summary:
      "Shakey was a mobile robot developed at SRI’s Artificial Intelligence Center from 1966 to 1972. It could perceive parts of a simple environment, plan a route, and move simple objects. SRI describes it as the first mobile robot with the ability to reason about its surroundings.",
    historicalContext:
      "The project combined a camera and other sensors with planning software, including the STRIPS planner, running on a separate computer. Charles Rosen and Nils Nilsson are named in SRI’s technical record of the project. It was a laboratory system, not a household machine.",
    whyItMatters:
      "Shakey joined perception, planning, and movement in one robot. That combination influenced later robotics research. It did not have a general understanding of the world outside its test rooms.",
    impact:
      "SRI credits the project with planning and navigation methods that later research reused. The robot is now in the Computer History Museum.",
    relatedEntryIds: ["dartmouth-1956"],
    aliases: ["shakey", "shakey the robot", "شاكي"],
    translations: {},
    sources: [
      {
        title: "Shakey the Robot",
        publisher: "SRI International",
        url: "https://www.sri.com/hoi/shakey-the-robot/",
        note: "Dates the project to 1966–1972 and describes planning and route-finding.",
      },
      {
        title: "Shakey the Robot, Technical Note 323",
        publisher: "SRI Artificial Intelligence Center",
        url: "https://ai.stanford.edu/~nilsson/OnlinePubs-Nils/shakey-the-robot.pdf",
        note: "Nilsson’s 1984 collection of the project record, including Rosen and Nilsson.",
      },
    ],
    contentStatus: "reviewed",
  },
  {
    id: "penicillin",
    title: "Penicillin",
    year: 1928,
    yearLabel: "1928",
    peopleOrOrganizations: [
      "Alexander Fleming",
      "Howard Florey",
      "Ernst Boris Chain",
      "University of Oxford",
    ],
    category: "medicine",
    summary:
      "In 1928 Alexander Fleming, at St Mary’s Hospital in London, noticed that a Penicillium mould had killed nearby staphylococcus bacteria. He named the active substance penicillin. He did not turn it into a medicine that could be produced for patients.",
    historicalContext:
      "Howard Florey, Ernst Boris Chain, and colleagues at Oxford took up the problem in the late 1930s. With Norman Heatley and others, they purified enough penicillin to test it and, in the early 1940s, showed that it could treat infections. The Nobel Prize in Physiology or Medicine 1945 was shared by Fleming, Chain, and Florey.",
    whyItMatters:
      "Penicillin became the first antibiotic to be widely used against bacterial infections. The discovery and the medical development were different stages, done by different teams.",
    impact:
      "Wartime production, especially with U.S. laboratories and manufacturers, made larger quantities possible. The Nobel organization credits the three laureates jointly for the discovery and its curative effect, not Fleming alone.",
    relatedEntryIds: [],
    aliases: ["penicillin", "fleming", "florey", "chain", "pénicilline", "penicilline", "البنسلين", "بنسلين"],
    translations: {},
    sources: [
      {
        title: "The Nobel Prize in Physiology or Medicine 1945",
        publisher: "Nobel Prize",
        url: "https://www.nobelprize.org/prizes/medicine/1945/summary/",
        note: "Shared award to Fleming, Chain, and Florey.",
      },
      {
        title: "How was penicillin developed?",
        publisher: "Science Museum",
        url: "https://www.sciencemuseum.org.uk/objects-and-stories/how-was-penicillin-developed",
        note: "Separates Fleming’s 1928 observation from the Oxford team’s later development.",
      },
    ],
    contentStatus: "reviewed",
  },
  {
    id: "world-wide-web",
    title: "World Wide Web",
    year: 1989,
    yearLabel: "1989",
    peopleOrOrganizations: ["Tim Berners-Lee", "Robert Cailliau", "CERN"],
    category: "communication",
    summary:
      "In March 1989 Tim Berners-Lee, working at CERN, wrote a proposal for a linked information system for scientists. With Robert Cailliau he formalized it in 1990. By the end of 1990 the first web server and browser were running at CERN. CERN released the software more widely in 1991.",
    historicalContext:
      "CERN’s scientists worked across many institutes and needed a way to share documents. The web used hypertext over existing computer networks. It was not the creation of those networks, and it was not ARPANET.",
    whyItMatters:
      "The web gave people a common way to publish and follow links between documents. On 30 April 1993 CERN put the web software in the public domain, which removed a licensing barrier to its spread.",
    impact:
      "What began as a tool for research communication became a public information system. Berners-Lee led the design; Cailliau, Nicola Pellow, and other CERN colleagues contributed to the early software.",
    relatedEntryIds: ["arpanet"],
    aliases: ["world wide web", "worldwide web", "berners-lee", "berners lee", "tim berners-lee", "الويب", "الشبكة العنكبوتية"],
    translations: {},
    sources: [
      {
        title: "A short history of the Web",
        publisher: "CERN",
        url: "https://home.cern/science/computing/the-birth-of-the-web/short-history-web/",
        note: "Dates the March 1989 proposal, the 1990 work with Cailliau, and the 1991 release.",
      },
    ],
    contentStatus: "reviewed",
  },
  {
    id: "alexnet",
    title: "AlexNet",
    year: 2012,
    yearLabel: "2012",
    peopleOrOrganizations: ["Alex Krizhevsky", "Ilya Sutskever", "Geoffrey Hinton", "University of Toronto"],
    category: "ai",
    summary:
      "In 2012 Alex Krizhevsky, Ilya Sutskever, and Geoffrey Hinton described a deep convolutional neural network for classifying ImageNet photographs. Their paper is the source usually nicknamed AlexNet. A variant won the 2012 ImageNet challenge.",
    historicalContext:
      "ImageNet was a large collection of labeled photographs used for an annual recognition contest. The 2012 paper reports that the network’s top-5 error on that contest was 15.3 percent, compared with 26.2 percent for the next best entry.",
    whyItMatters:
      "The result persuaded many researchers that deep convolutional networks could outperform earlier image-classification methods on this benchmark. It did not by itself create later text systems, and it was a group paper, not a single-inventor story.",
    impact:
      "Convolutional networks were then used much more widely for visual tasks. The numbers above are the authors’ reported contest scores, not a measure of understanding.",
    relatedEntryIds: ["transformer-2017", "dartmouth-1956"],
    aliases: ["alexnet", "imagenet classification", "krizhevsky", "أليكس نت"],
    translations: {},
    sources: [
      {
        title: "ImageNet Classification with Deep Convolutional Neural Networks",
        publisher: "NeurIPS",
        url: "https://proceedings.neurips.cc/paper_files/paper/2012/file/c399862d3b9d6b76c8436e924a68c45b-Paper.pdf",
        note: "Krizhevsky, Sutskever, and Hinton, NeurIPS 2012. The abstract states the 15.3% and 26.2% top-5 figures.",
      },
    ],
    contentStatus: "reviewed",
  },
  {
    id: "transformer-2017",
    title: "Transformer",
    year: 2017,
    yearLabel: "2017",
    peopleOrOrganizations: ["Ashish Vaswani and colleagues", "Google"],
    category: "ai",
    summary:
      "In 2017 Ashish Vaswani and colleagues at Google published “Attention Is All You Need.” The paper introduces the Transformer, a network architecture for translating text that relies on attention and does not use recurrence.",
    historicalContext:
      "The authors were working on machine translation. The paper compares the architecture with recurrent and convolutional models used for that task. It is a methods paper, not a claim that a machine understands language.",
    whyItMatters:
      "The architecture was widely reused for later text systems. Reuse of an architecture is not the same thing as one paper inventing those later products.",
    impact:
      "Attention-based models became a common building block in language technology. EVOLVE itself can use a small Transformer encoder (multilingual-e5-small, in the optional offline AI pack) to match a question to a stored entry by meaning. It does not use a generative Transformer: every answer is written from reviewed, stored text.",
    relatedEntryIds: ["alexnet", "eliza"],
    aliases: ["transformer", "attention is all you need", "vaswani", "ترانسفورمر"],
    translations: {},
    sources: [
      {
        title: "Attention Is All You Need",
        publisher: "arXiv",
        url: "https://arxiv.org/abs/1706.03762",
        note: "Vaswani et al., 2017. Eight authors are listed on the paper.",
      },
    ],
    contentStatus: "reviewed",
  },
];
