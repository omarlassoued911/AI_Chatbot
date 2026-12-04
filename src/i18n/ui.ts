import type { Locale } from "../engines/types.ts";
import { format } from "./line.ts";

export interface UiCopy {
  skip: string;
  tagline: string;
  devDiagnostic: string;
  generationsHeading: string;
  generationsIntro: string;
  generationName: string;
  statusActive: string;
  statusAvailable: string;
  statusLocked: string;
  method1: string;
  method2: string;
  method3: string;
  method4: string;
  method5: string;
  capability1: string;
  capability2: string;
  capability3: string;
  capability4: string;
  capability5: string;
  evolutionKicker: string;
  evolutionTitle: string;
  evolutionBody: string;
  continue: string;
  conversation: string;
  clearPrompt: string;
  clearConversation: string;
  keepMessages: string;
  revisit: string;
  newConversation: string;
  expandConversation: string;
  collapseConversation: string;
  you: string;
  reply: string;
  generationMeta: string;
  messagesLabel: string;
  emptyState: string;
  messageLabel: string;
  placeholder: string;
  sending: string;
  send: string;
  preparing: string;
  saved: string;
  memoryOnly: string;
  composerStatus: string;
  overLimit: string;
  emptyMessage: string;
  engineError: string;
  cleared: string;
  replied: string;
  coverageGrounded: string;
  coveragePartial: string;
  coverageNotFound: string;
  suggestedReplies: string;
  language: string;
  hassaniyaScope: string;
  step: string;
  speculative: string;
  uncertainLabel: string;
  established: string;
  categoryComputing: string;
  categoryAi: string;
  categoryMedicine: string;
  categoryCommunication: string;
  categoryBiology: string;
  categoryRobotics: string;
  quiz: string;
  skipQuiz: string;
  quizBack: string;
  quizLocked: string;
  quizQuestion: string;
  quizChoose: string;
  quizCorrect: string;
  quizIncorrect: string;
  quizNext: string;
  quizSeeResults: string;
  quizScore: string;
  quizCorrectAnswers: string;
  quizYourAnswer: string;
  quizRightAnswer: string;
  quizSummaryHeading: string;
  quizRetry: string;
  quizLastScore: string;
  quizSaved: string;
  quizDoesNotUnlock: string;
  connectionOnline: string;
  connectionOffline: string;
  updateReady: string;
  updateAction: string;
}

const en: UiCopy = {
  skip: "Skip to conversation",
  tagline: "One journey. Five generations. An evolving intelligence.",
  devDiagnostic:
    "Developer diagnostic: VITE_MUSEUM_ORIGIN is missing or is not an exact origin. A parent message cannot unlock a generation until it is set. This is not museum progress.",
  generationsHeading: "Generations",
  generationsIntro:
    "Generation 1 is available at the start. A validated message from the museum page unlocks the next generation. This conversation is answering with Generation {generation}.",
  generationName: "Generation {id}",
  statusActive: "Active",
  statusAvailable: "Available",
  statusLocked: "Locked",
  method1: "Rules",
  method2: "Intent + context",
  method3: "Local knowledge",
  method4: "Workflow planner",
  method5: "Fact + future scenarios",
  capability1: "It matches a small set of prepared rules and labels the match.",
  capability2: "It recognizes the intent, keeps the recent topic, and fills a template.",
  capability3: "It retrieves a reviewed local entry and cites the stored source.",
  capability4: "It builds a museum tour, connects stored related entries, and writes a learning plan.",
  capability5: "It separates reviewed facts from one speculative scenario and says what remains uncertain.",
  evolutionKicker: "New generation",
  evolutionTitle: "Generation {generation} is unlocked · {method}",
  evolutionBody:
    "{capability} Earlier messages stay labeled with the generation that wrote them. Use “Revisit your first question” to ask it again with this engine.",
  continue: "Continue",
  conversation: "Conversation",
  clearPrompt: "Clear this conversation? The saved messages will be removed from this browser.",
  clearConversation: "Clear conversation",
  keepMessages: "Keep messages",
  revisit: "Revisit your first question",
  newConversation: "New conversation",
  expandConversation: "Expand",
  collapseConversation: "Collapse",
  you: "You",
  reply: "Reply",
  generationMeta: "Generation {generation} · {method} · {era}",
  messagesLabel: "Messages",
  emptyState:
    "Generation {generation} is active. Its method is {method}. Ask about artificial intelligence, Turing, ELIZA, robots, computers, or the internet.",
  messageLabel: "Message",
  placeholder: "Ask about a topic, or say help",
  sending: "Sending…",
  send: "Send",
  preparing: "Preparing a reply.",
  saved: "The thread is saved in this browser.",
  memoryOnly: "This visit keeps the thread in memory only.",
  composerStatus: "Generation {generation} uses {method}. {storage}",
  overLimit: "Messages are limited to {max} characters.",
  emptyMessage: "Enter a message before sending.",
  engineError: "The response engine could not answer. Your message is still in the conversation.",
  cleared: "Conversation cleared.",
  replied: "Generation {generation} replied. {text}",
  coverageGrounded: "Coverage: sourced from local knowledge",
  coveragePartial: "Coverage: prepared text, not a document search",
  coverageNotFound: "Coverage: not enough verified information",
  suggestedReplies: "Suggested replies",
  language: "Language",
  hassaniyaScope:
    "Hassaniya here is a limited curated set in Arabic script. It is not Modern Standard Arabic, and it is not a complete translation.",
  step: "Step {n}. {heading}",
  speculative: "Speculative · {heading}",
  uncertainLabel: "Uncertain · {heading}",
  established: "Established · {heading}",
  categoryComputing: "computing",
  categoryAi: "ai",
  categoryMedicine: "medicine",
  categoryCommunication: "communication",
  categoryBiology: "biology",
  categoryRobotics: "robotics",
  quiz: "Quiz",
  skipQuiz: "Skip to quiz",
  quizBack: "Back to conversation",
  quizLocked: "The museum page unlocks this quiz.",
  quizQuestion: "Question {n} of 3",
  quizChoose: "Choose one answer",
  quizCorrect: "Correct",
  quizIncorrect: "Incorrect",
  quizNext: "Next question",
  quizSeeResults: "See results",
  quizScore: "Score: {score} / 3",
  quizCorrectAnswers: "Correct answers",
  quizYourAnswer: "Your answer",
  quizRightAnswer: "Correct answer",
  quizSummaryHeading: "Learning summary",
  quizRetry: "Retry quiz",
  quizLastScore: "Last score {score}/3",
  quizSaved: "This score is saved in this browser.",
  quizDoesNotUnlock: "A quiz score does not unlock a generation.",
  connectionOnline: "Online. After this visit is saved, EVOLVE works without a connection.",
  connectionOffline:
    "Offline. This is not an error. Chat, quizzes, and saved conversations on this device keep working.",
  updateReady: "An update is ready. Conversations and quiz scores stay on this device.",
  updateAction: "Load update",
};

const fr: UiCopy = {
  skip: "Aller à la conversation",
  tagline: "Un parcours. Cinq générations. Une intelligence qui évolue.",
  devDiagnostic:
    "Diagnostic de développement : VITE_MUSEUM_ORIGIN est absent ou n’est pas une origine exacte. Un message du parent ne peut pas débloquer une génération tant qu’il n’est pas défini. Ceci n’est pas une progression du musée.",
  generationsHeading: "Générations",
  generationsIntro:
    "La génération 1 est disponible au départ. Un message validé de la page du musée débloque la génération suivante. Cette conversation répond avec la génération {generation}.",
  generationName: "Génération {id}",
  statusActive: "Active",
  statusAvailable: "Disponible",
  statusLocked: "Verrouillée",
  method1: "Règles",
  method2: "Intention + contexte",
  method3: "Connaissance locale",
  method4: "Planificateur de parcours",
  method5: "Fait + scénarios futurs",
  capability1: "Elle fait correspondre un petit ensemble de règles préparées et nomme la règle.",
  capability2: "Elle reconnaît l’intention, garde le sujet récent et remplit un modèle.",
  capability3: "Elle retrouve une fiche locale relue et cite la source enregistrée.",
  capability4: "Elle construit une visite du musée, relie les fiches associées et écrit un plan d’apprentissage.",
  capability5: "Elle sépare les faits relus d’un scénario spéculatif et dit ce qui reste incertain.",
  evolutionKicker: "Nouvelle génération",
  evolutionTitle: "La génération {generation} est débloquée · {method}",
  evolutionBody:
    "{capability} Les messages précédents gardent la génération qui les a écrits. Utilisez « Reposer votre première question » pour la reposer à ce moteur.",
  continue: "Continuer",
  conversation: "Conversation",
  clearPrompt: "Effacer cette conversation ? Les messages enregistrés seront retirés de ce navigateur.",
  clearConversation: "Effacer la conversation",
  keepMessages: "Garder les messages",
  revisit: "Reposer votre première question",
  newConversation: "Nouvelle conversation",
  expandConversation: "Agrandir",
  collapseConversation: "Réduire",
  you: "Vous",
  reply: "Réponse",
  generationMeta: "Génération {generation} · {method} · {era}",
  messagesLabel: "Messages",
  emptyState:
    "La génération {generation} est active. Sa méthode est {method}. Demandez ce qu’est l’intelligence artificielle, Turing, ELIZA, les robots, les ordinateurs ou l’internet.",
  messageLabel: "Message",
  placeholder: "Posez une question, ou dites aide",
  sending: "Envoi…",
  send: "Envoyer",
  preparing: "Préparation d’une réponse.",
  saved: "Le fil est enregistré dans ce navigateur.",
  memoryOnly: "Cette visite garde le fil en mémoire seulement.",
  composerStatus: "La génération {generation} utilise {method}. {storage}",
  overLimit: "Les messages sont limités à {max} caractères.",
  emptyMessage: "Écrivez un message avant d’envoyer.",
  engineError: "Le moteur n’a pas pu répondre. Votre message reste dans la conversation.",
  cleared: "Conversation effacée.",
  replied: "La génération {generation} a répondu. {text}",
  coverageGrounded: "Couverture : tiré de la connaissance locale",
  coveragePartial: "Couverture : texte préparé, pas une recherche de documents",
  coverageNotFound: "Couverture : pas assez d’information vérifiée",
  suggestedReplies: "Réponses suggérées",
  language: "Langue",
  hassaniyaScope:
    "Le hassaniya ici est un ensemble limité, rédigé en écriture arabe. Ce n’est pas de l’arabe standard, et ce n’est pas une traduction complète.",
  step: "Étape {n}. {heading}",
  speculative: "Spéculatif · {heading}",
  uncertainLabel: "Incertain · {heading}",
  established: "Établi · {heading}",
  categoryComputing: "informatique",
  categoryAi: "ia",
  categoryMedicine: "médecine",
  categoryCommunication: "communication",
  categoryBiology: "biologie",
  categoryRobotics: "robotique",
  quiz: "Quiz",
  skipQuiz: "Aller au quiz",
  quizBack: "Retour à la conversation",
  quizLocked: "La page du musée débloque ce quiz.",
  quizQuestion: "Question {n} sur 3",
  quizChoose: "Choisissez une réponse",
  quizCorrect: "Correct",
  quizIncorrect: "Incorrect",
  quizNext: "Question suivante",
  quizSeeResults: "Voir le résultat",
  quizScore: "Score : {score} / 3",
  quizCorrectAnswers: "Bonnes réponses",
  quizYourAnswer: "Votre réponse",
  quizRightAnswer: "Bonne réponse",
  quizSummaryHeading: "À retenir",
  quizRetry: "Recommencer le quiz",
  quizLastScore: "Dernier score {score}/3",
  quizSaved: "Ce score est enregistré dans ce navigateur.",
  quizDoesNotUnlock: "Un score de quiz ne débloque pas une génération.",
  connectionOnline: "En ligne. Une fois cette visite enregistrée, EVOLVE fonctionne sans connexion.",
  connectionOffline:
    "Hors ligne. Ce n’est pas une erreur. La conversation, les quiz et les scores enregistrés sur cet appareil continuent de fonctionner.",
  updateReady: "Une mise à jour est prête. Les conversations et les scores de quiz restent sur cet appareil.",
  updateAction: "Charger la mise à jour",
};

const ar: UiCopy = {
  skip: "انتقل إلى المحادثة",
  tagline: "رحلة واحدة. خمسة أجيال. ذكاء يتطور.",
  devDiagnostic:
    "تشخيص للمطورين: VITE_MUSEUM_ORIGIN غير موجود أو ليس أصلًا مطابقًا. لا يمكن لرسالة من الصفحة الأم أن تفتح جيلًا قبل ضبطه. هذا ليس تقدم المتحف.",
  generationsHeading: "الأجيال",
  generationsIntro:
    "الجيل 1 متاح من البداية. رسالة متحقق منها من صفحة المتحف تفتح الجيل التالي. هذه المحادثة تجيب بالجيل {generation}.",
  generationName: "الجيل {id}",
  statusActive: "نشط",
  statusAvailable: "متاح",
  statusLocked: "مغلق",
  method1: "قواعد",
  method2: "القصد والسياق",
  method3: "معرفة محلية",
  method4: "مخطط مسارات",
  method5: "واقعة وسيناريوهات مستقبلية",
  capability1: "يطابق مجموعة صغيرة من القواعد المعدة ويسمّي القاعدة.",
  capability2: "يتعرّف على القصد، ويحتفظ بالموضوع الأخير، ويملأ قالبًا.",
  capability3: "يسترجع مدخلًا محليًا مراجعًا ويذكر المصدر المخزن.",
  capability4: "يبني جولة في المتحف، ويربط المدخلات المرتبطة، ويكتب خطة تعلم.",
  capability5: "يفصل الوقائع المراجعة عن سيناريو افتراضي واحد ويقول ما يبقى غير مؤكد.",
  evolutionKicker: "جيل جديد",
  evolutionTitle: "الجيل {generation} مفتوح · {method}",
  evolutionBody:
    "{capability} تبقى الرسائل السابقة موسومة بالجيل الذي كتبها. استخدم «أعد طرح سؤالك الأول» لتطرحه مرة أخرى على هذا المحرك.",
  continue: "متابعة",
  conversation: "المحادثة",
  clearPrompt: "مسح هذه المحادثة؟ ستُزال الرسائل المحفوظة من هذا المتصفح.",
  clearConversation: "مسح المحادثة",
  keepMessages: "الإبقاء على الرسائل",
  revisit: "أعد طرح سؤالك الأول",
  newConversation: "محادثة جديدة",
  expandConversation: "توسيع",
  collapseConversation: "تصغير",
  you: "أنت",
  reply: "الرد",
  generationMeta: "الجيل {generation} · {method} · {era}",
  messagesLabel: "الرسائل",
  emptyState:
    "الجيل {generation} نشط. طريقته هي {method}. اسأل عن الذكاء الاصطناعي أو Turing أو ELIZA أو الروبوتات أو الحواسيب أو الإنترنت.",
  messageLabel: "الرسالة",
  placeholder: "اسأل عن موضوع، أو قل مساعدة",
  sending: "جارٍ الإرسال…",
  send: "إرسال",
  preparing: "يجري إعداد الرد.",
  saved: "الخيط محفوظ في هذا المتصفح.",
  memoryOnly: "هذه الزيارة تبقي الخيط في الذاكرة فقط.",
  composerStatus: "الجيل {generation} يستخدم {method}. {storage}",
  overLimit: "الرسائل محدودة بـ {max} حرفًا.",
  emptyMessage: "أدخل رسالة قبل الإرسال.",
  engineError: "تعذر على محرك الرد الإجابة. رسالتك ما زالت في المحادثة.",
  cleared: "مُسحت المحادثة.",
  replied: "رد الجيل {generation}. {text}",
  coverageGrounded: "التغطية: من المعرفة المحلية",
  coveragePartial: "التغطية: نص معد، وليس بحثًا في وثائق",
  coverageNotFound: "التغطية: لا توجد معلومات موثقة كافية",
  suggestedReplies: "ردود مقترحة",
  language: "اللغة",
  hassaniyaScope:
    "الحسانية هنا مجموعة محدودة مكتوبة بالحرف العربي. ليست عربية فصحى، وليست ترجمة كاملة.",
  step: "الخطوة {n}. {heading}",
  speculative: "افتراضي · {heading}",
  uncertainLabel: "غير مؤكد · {heading}",
  established: "ثابت · {heading}",
  categoryComputing: "حوسبة",
  categoryAi: "ذكاء اصطناعي",
  categoryMedicine: "طب",
  categoryCommunication: "اتصال",
  categoryBiology: "أحياء",
  categoryRobotics: "روبوتات",
  quiz: "اختبار",
  skipQuiz: "انتقل إلى الاختبار",
  quizBack: "العودة إلى المحادثة",
  quizLocked: "صفحة المتحف تفتح هذا الاختبار.",
  quizQuestion: "السؤال {n} من 3",
  quizChoose: "اختر إجابة واحدة",
  quizCorrect: "صحيح",
  quizIncorrect: "غير صحيح",
  quizNext: "السؤال التالي",
  quizSeeResults: "عرض النتيجة",
  quizScore: "النتيجة: {score} / 3",
  quizCorrectAnswers: "الإجابات الصحيحة",
  quizYourAnswer: "إجابتك",
  quizRightAnswer: "الإجابة الصحيحة",
  quizSummaryHeading: "خلاصة التعلم",
  quizRetry: "أعد الاختبار",
  quizLastScore: "آخر نتيجة {score}/3",
  quizSaved: "هذه النتيجة محفوظة في هذا المتصفح.",
  quizDoesNotUnlock: "نتيجة الاختبار لا تفتح جيلًا.",
  connectionOnline: "متصل. بعد حفظ هذه الزيارة، يعمل EVOLVE دون اتصال.",
  connectionOffline:
    "دون اتصال. هذا ليس خطأ. تبقى المحادثة والاختبارات والنتائج المحفوظة على هذا الجهاز متاحة.",
  updateReady: "التحديث جاهز. تبقى المحادثات ونتائج الاختبار على هذا الجهاز.",
  updateAction: "تحميل التحديث",
};

const mey: UiCopy = {
  skip: "امش للهدرة",
  tagline: "طريق واحد. خمس طبقات. عقل يتبدل مع الوقت.",
  devDiagnostic:
    "تنبيه للمبرمج: VITE_MUSEUM_ORIGIN ناقص ولا ما هو أصل مطابق. رسالة الصفحة الأم ما تفتح طبقة حتى يتضبط. هذا ما هو تقدم المتحف.",
  generationsHeading: "الطبقات",
  generationsIntro:
    "الطبقة 1 كاينة من الأول. رسالة متثبتة من صفحة المتحف تفتح الطبقة اللي بعدها. هاذ الهدرة ترد بالطبقة {generation}.",
  generationName: "الطبقة {id}",
  statusActive: "خدامة",
  statusAvailable: "موجودة",
  statusLocked: "مسدودة",
  method1: "قواعد جاهزة",
  method2: "القصد والكلام اللي فات",
  method3: "معرفة في الجهاز",
  method4: "مخطط الخدمة",
  method5: "الواقع وسيناريو قدام",
  capability1: "تطابق قواعد معدودة وتسمي القاعدة اللي طاحت.",
  capability2: "تعرف اشنو تبي، وتخزن الموضوع اللي فات، وتعمر قالب.",
  capability3: "تجيب بطاقة محلية متراجعة وتذكر المصدر المخزن.",
  capability4: "تسوي جولة في المتحف، وتربط البطاقات المرتبطة، وتكتب خطة تعلم.",
  capability5: "تفرق بين الواقع المتراجع وسيناريو واحد متخيل، وتقول اشنو باقي ما نعرفوه.",
  evolutionKicker: "طبقة جديدة",
  evolutionTitle: "الطبقة {generation} انفتحت · {method}",
  evolutionBody:
    "{capability} الكلام اللي فات يبقى باسم الطبقة اللي كتبته. استعمل «عيد سؤالك الأول» باش تعاودو على هاذ المحرك.",
  continue: "زيد",
  conversation: "الهدرة",
  clearPrompt: "نمسحو هاذ الهدرة؟ الكلام المحفوظ ينحى من هاذ المتصفح.",
  clearConversation: "امسح الهدرة",
  keepMessages: "خلي الكلام",
  revisit: "عيد سؤالك الأول",
  newConversation: "هدرة جديدة",
  expandConversation: "كبّر",
  collapseConversation: "صغّر",
  you: "نت",
  reply: "الرد",
  generationMeta: "الطبقة {generation} · {method} · {era}",
  messagesLabel: "الكلام",
  emptyState:
    "الطبقة {generation} خدامة. طريقتها {method}. اسأل على الذكاء الاصطناعي ولا Turing ولا ELIZA ولا الروبو ولا الحواسيب ولا الإنترنت.",
  messageLabel: "الكلام",
  placeholder: "اسأل على موضوع، ولا قول عاونّي",
  sending: "قاعدين نصيفطو…",
  send: "صيفط",
  preparing: "قاعدين نوجدو الرد.",
  saved: "الهدرة متخزنة في هاذ المتصفح.",
  memoryOnly: "هاذ الزيارة تخلي الهدرة في الذاكرة بس.",
  composerStatus: "الطبقة {generation} تستعمل {method}. {storage}",
  overLimit: "الكلام محدود بـ {max} حرف.",
  emptyMessage: "اكتب كلام قبل ما تصيفط.",
  engineError: "المحرك ما قدرش يرد. كلامك باقي في الهدرة.",
  cleared: "الهدرة تمسحت.",
  replied: "الطبقة {generation} ردت. {text}",
  coverageGrounded: "التغطية: من المعرفة اللي في الجهاز",
  coveragePartial: "التغطية: كلام معد، ما هو بحث في وثائق",
  coverageNotFound: "التغطية: ما كاينش معلومات متثبتة كافي",
  suggestedReplies: "ردود مقترحة",
  language: "اللغة",
  hassaniyaScope:
    "الحسانية هنا مجموعة محدودة بالحرف العربي، متراجعة للعرض. ما هيش فصحى، وما نكملوش بيها كل شيء. اللي ما تراجعش يظهر مع تنبيه، بالإنجليزية.",
  step: "الخطوة {n}. {heading}",
  speculative: "متخيل · {heading}",
  uncertainLabel: "ما نعرفوهش · {heading}",
  established: "متثبت · {heading}",
  categoryComputing: "حوسبة",
  categoryAi: "ذكاء اصطناعي",
  categoryMedicine: "طب",
  categoryCommunication: "اتصال",
  categoryBiology: "أحياء",
  categoryRobotics: "روبو",
  quiz: "الأسئلة",
  skipQuiz: "امش للأسئلة",
  quizBack: "رجّع للهدرة",
  quizLocked: "صفحة المتحف هي اللي تفتح هاذ الأسئلة.",
  quizQuestion: "سؤال {n} من ثلاثة",
  quizChoose: "اختار جواب واحد",
  quizCorrect: "صح",
  quizIncorrect: "غلط",
  quizNext: "السؤال اللي بعدو",
  quizSeeResults: "ورّي النتيجة",
  quizScore: "النقاط: {score} من 3",
  quizCorrectAnswers: "الجوابات الصح",
  quizYourAnswer: "جوابك",
  quizRightAnswer: "الجواب الصح",
  quizSummaryHeading: "اشنو نتعلمو",
  quizRetry: "عاود الأسئلة",
  quizLastScore: "آخر نقاط {score}/3",
  quizSaved: "هاذ النقاط متخزنة في هاذ المتصفح.",
  quizDoesNotUnlock: "النقاط ما تفتحش طبقة.",
  connectionOnline: "النت خدام. من بعد ما تتخزن هاذ الزيارة، EVOLVE يخدم بلا نت.",
  connectionOffline:
    "النت مقطوع. هذا ما هوش عطل. الهدرة والأسئلة والنقاط اللي تخزنو يبقاو خدامين في هاذ الجهاز.",
  updateReady: "كاين تحديث. الهدرة والنقاط يبقاو في هاذ الجهاز.",
  updateAction: "جيب التحديث",
};

const catalog: Record<Locale, UiCopy> = { en, fr, ar, mey };

export function t(locale: Locale, key: keyof UiCopy): string {
  return catalog[locale][key];
}

export function tf(
  locale: Locale,
  key: keyof UiCopy,
  values: Record<string, string | number>,
): string {
  return format(t(locale, key), values);
}

export function uiEqualsArabic(key: keyof UiCopy): boolean {
  return catalog.mey[key] === catalog.ar[key];
}
