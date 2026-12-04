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
  aiPackHeading: string;
  aiPackIntro: string;
  aiPackMissing: string;
  aiPackDownload: string;
  aiPackProgress: string;
  aiPackCancel: string;
  aiPackInstalled: string;
  aiPackLoading: string;
  aiPackReady: string;
  aiPackFailed: string;
  aiPackRetry: string;
  aiPackRemove: string;
  aiPackUnsupported: string;
  aiPackErrorOffline: string;
  aiPackErrorStorage: string;
  aiPackErrorNetwork: string;
  aiPackErrorIntegrity: string;
  aiPackErrorAborted: string;
  neuralMatch: string;
  neuralMatchDetail: string;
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
  aiPackHeading: "Offline AI pack",
  aiPackIntro: "Optional, about {size} MB, downloaded once. It adds a small local neural model (multilingual-e5-small, a Transformer encoder) that helps Generations 3–5 find the right stored entry by meaning. It never writes the answers.",
  aiPackMissing: "Not installed. Generations 3–5 use keyword search only.",
  aiPackDownload: "Download AI pack ({size} MB)",
  aiPackProgress: "Downloading the AI pack: {percent}%",
  aiPackCancel: "Cancel download",
  aiPackInstalled: "Installed on this device. It works offline.",
  aiPackLoading: "Loading the neural model on this device…",
  aiPackReady: "Neural matching is ready.",
  aiPackFailed: "The neural model could not start on this device. Replies use keyword search.",
  aiPackRetry: "Try the neural model again",
  aiPackRemove: "Remove AI pack",
  aiPackUnsupported: "This browser cannot store the AI pack here. EVOLVE still answers with keyword search.",
  aiPackErrorOffline: "You are offline. Connect once to download the AI pack.",
  aiPackErrorStorage: "Not enough storage space for the AI pack. Nothing was saved.",
  aiPackErrorNetwork: "The download was interrupted. Nothing was saved. You can try again.",
  aiPackErrorIntegrity: "A downloaded file was incomplete or wrong, so it was discarded. You can try again.",
  aiPackErrorAborted: "Download cancelled. Nothing was saved.",
  neuralMatch: "Matched by meaning · neural embedding · similarity {score}",
  neuralMatchDetail: "The local neural model chose this stored entry. The text itself is stored knowledge, not generated.",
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
  aiPackHeading: "Pack IA hors ligne",
  aiPackIntro: "Facultatif, environ {size} Mo, téléchargé une seule fois. Il ajoute un petit modèle neuronal local (multilingual-e5-small, un encodeur Transformer) qui aide les générations 3 à 5 à trouver la bonne fiche par le sens. Il n’écrit jamais les réponses.",
  aiPackMissing: "Non installé. Les générations 3 à 5 utilisent seulement la recherche par mots-clés.",
  aiPackDownload: "Télécharger le pack IA ({size} Mo)",
  aiPackProgress: "Téléchargement du pack IA : {percent} %",
  aiPackCancel: "Annuler le téléchargement",
  aiPackInstalled: "Installé sur cet appareil. Il fonctionne hors ligne.",
  aiPackLoading: "Chargement du modèle neuronal sur cet appareil…",
  aiPackReady: "La recherche par le sens est prête.",
  aiPackFailed: "Le modèle neuronal n’a pas pu démarrer sur cet appareil. Les réponses utilisent la recherche par mots-clés.",
  aiPackRetry: "Réessayer le modèle neuronal",
  aiPackRemove: "Supprimer le pack IA",
  aiPackUnsupported: "Ce navigateur ne peut pas stocker le pack IA ici. EVOLVE répond toujours avec la recherche par mots-clés.",
  aiPackErrorOffline: "Vous êtes hors ligne. Connectez-vous une fois pour télécharger le pack IA.",
  aiPackErrorStorage: "Pas assez d’espace de stockage pour le pack IA. Rien n’a été enregistré.",
  aiPackErrorNetwork: "Le téléchargement a été interrompu. Rien n’a été enregistré. Vous pouvez réessayer.",
  aiPackErrorIntegrity: "Un fichier téléchargé était incomplet ou incorrect ; il a été supprimé. Vous pouvez réessayer.",
  aiPackErrorAborted: "Téléchargement annulé. Rien n’a été enregistré.",
  neuralMatch: "Trouvé par le sens · plongement neuronal · similarité {score}",
  neuralMatchDetail: "Le modèle neuronal local a choisi cette fiche. Le texte lui-même vient de la base de connaissances, il n’est pas généré.",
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
  aiPackHeading: "حزمة الذكاء الاصطناعي دون اتصال",
  aiPackIntro: "اختيارية، حوالي {size} ميغابايت، تُنزَّل مرة واحدة. تضيف نموذجًا عصبيًا محليًا صغيرًا (multilingual-e5-small، وهو مُرمِّز من نوع Transformer) يساعد الأجيال من 3 إلى 5 على إيجاد المدخل المخزَّن المناسب حسب المعنى. لا يكتب الإجابات أبدًا.",
  aiPackMissing: "غير مثبتة. الأجيال من 3 إلى 5 تستخدم البحث بالكلمات المفتاحية فقط.",
  aiPackDownload: "تنزيل حزمة الذكاء الاصطناعي ({size} ميغابايت)",
  aiPackProgress: "جارٍ تنزيل الحزمة: {percent}٪",
  aiPackCancel: "إلغاء التنزيل",
  aiPackInstalled: "مثبتة على هذا الجهاز. تعمل دون اتصال.",
  aiPackLoading: "جارٍ تحميل النموذج العصبي على هذا الجهاز…",
  aiPackReady: "المطابقة حسب المعنى جاهزة.",
  aiPackFailed: "تعذّر تشغيل النموذج العصبي على هذا الجهاز. الردود تستخدم البحث بالكلمات المفتاحية.",
  aiPackRetry: "إعادة محاولة النموذج العصبي",
  aiPackRemove: "حذف الحزمة",
  aiPackUnsupported: "لا يستطيع هذا المتصفح تخزين الحزمة هنا. يواصل EVOLVE الإجابة بالبحث بالكلمات المفتاحية.",
  aiPackErrorOffline: "أنت غير متصل. اتصل مرة واحدة لتنزيل الحزمة.",
  aiPackErrorStorage: "لا توجد مساحة تخزين كافية للحزمة. لم يُحفظ شيء.",
  aiPackErrorNetwork: "انقطع التنزيل. لم يُحفظ شيء. يمكنك المحاولة مرة أخرى.",
  aiPackErrorIntegrity: "وصل ملف ناقص أو غير صحيح فتم حذفه. يمكنك المحاولة مرة أخرى.",
  aiPackErrorAborted: "أُلغي التنزيل. لم يُحفظ شيء.",
  neuralMatch: "مطابقة حسب المعنى · تضمين عصبي · التشابه {score}",
  neuralMatchDetail: "اختار النموذج العصبي المحلي هذا المدخل المخزَّن. النص نفسه معرفة مخزَّنة وليس نصًا مولَّدًا.",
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
  // Added December 2026 for the offline AI pack: curated, not yet reviewed by a native speaker.
  aiPackHeading: "باكة الذكاء الاصطناعي بلا نت",
  aiPackIntro: "ماهي لازمة، قريب من {size} ميغا، تنزلها مرة وحدة. تزيد موديل عصبي صغير في الجهاز (multilingual-e5-small، مرمّز Transformer) يعاون الطبقات من 3 لـ 5 يلقاو المعلومة المخزنة بالمعنى. ما يكتبش الردود.",
  aiPackMissing: "ما هيش منزلة. الطبقات من 3 لـ 5 يقلبو بالكلمات بس.",
  aiPackDownload: "نزّل الباكة ({size} ميغا)",
  aiPackProgress: "الباكة تتنزل: {percent}٪",
  aiPackCancel: "وقّف التنزيل",
  aiPackInstalled: "منزلة في هاذ الجهاز. تخدم بلا نت.",
  aiPackLoading: "الموديل العصبي يتحمّل في هاذ الجهاز…",
  aiPackReady: "القلبة بالمعنى واجدة.",
  aiPackFailed: "الموديل العصبي ما قدرش يبدا في هاذ الجهاز. الردود بالكلمات.",
  aiPackRetry: "عاود جرّب الموديل",
  aiPackRemove: "امسح الباكة",
  aiPackUnsupported: "هاذ المتصفح ما يقدرش يخزن الباكة هنا. EVOLVE يبقى يرد بالكلمات.",
  aiPackErrorOffline: "النت مقطوع. اتصل مرة وحدة باش تنزل الباكة.",
  aiPackErrorStorage: "ما كاينش بلاصة كافية للباكة. ما تخزن شيء.",
  aiPackErrorNetwork: "التنزيل تقطع. ما تخزن شيء. تقدر تعاود.",
  aiPackErrorIntegrity: "ملف وصل ناقص ولا غالط وتمسح. تقدر تعاود.",
  aiPackErrorAborted: "التنزيل توقف. ما تخزن شيء.",
  neuralMatch: "لقيناه بالمعنى · تضمين عصبي · التشابه {score}",
  neuralMatchDetail: "الموديل العصبي اللي في الجهاز هو اللي اختار هاذ المعلومة. الكلام نفسو مخزن، ما هوش مولّد.",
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
