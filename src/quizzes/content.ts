import type { GenerationId, Locale } from "../engines/types.ts";

interface LocalizedText {
  en: string;
  fr: string;
  ar: string;
  mey: string;
}

function text(en: string, fr: string, ar: string, mey: string): LocalizedText {
  return { en, fr, ar, mey };
}

export interface QuizOptionSpec {
  id: string;
  text: LocalizedText;
}

export interface QuizQuestionSpec {
  id: string;
  prompt: LocalizedText;
  options: readonly [QuizOptionSpec, QuizOptionSpec, QuizOptionSpec, QuizOptionSpec];
  correctId: string;
  explanation: LocalizedText;
}

export interface QuizSpec {
  generation: GenerationId;
  summary: LocalizedText;
  questions: readonly [QuizQuestionSpec, QuizQuestionSpec, QuizQuestionSpec];
}

export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: readonly [QuizOption, QuizOption, QuizOption, QuizOption];
  correctId: string;
  explanation: string;
}

export interface Quiz {
  generation: GenerationId;
  summary: string;
  questions: readonly [QuizQuestion, QuizQuestion, QuizQuestion];
}

const quizzes: readonly QuizSpec[] = [
  {
    generation: 1,
    summary: text(
      "Generation 1 matches a message to a prepared rule and labels that rule. A follow-up repeats the last topic. ELIZA, described by Joseph Weizenbaum in 1966, replied by pattern matching and did not understand the words.",
      "La génération 1 fait correspondre un message à une règle préparée et nomme cette règle. Une suite répète le dernier sujet. ELIZA, décrit par Joseph Weizenbaum en 1966, répondait par correspondance de motifs et ne comprenait pas les mots.",
      "يطابق الجيل 1 الرسالة بقاعدة معدة ويسمّي تلك القاعدة. المتابعة تكرر الموضوع الأخير. ELIZA، الذي وصفه Joseph Weizenbaum في 1966، كان يرد بمطابقة الأنماط ولم يفهم الكلمات.",
      "الطبقة 1 تطابق الكلام مع قاعدة جاهزة وتسميها. إلا قلت زيد، تعاود الموضوع اللي فات. ELIZA، وصفه Joseph Weizenbaum في 1966، كان يرد بمطابقة الأنماط وما كانش يفهم الكلمات.",
    ),
    questions: [
      {
        id: "g1q1",
        prompt: text(
          "What does generation 1 do with a message?",
          "Que fait la génération 1 avec un message ?",
          "ماذا يفعل الجيل 1 بالرسالة؟",
          "اشنو تدير الطبقة 1 بالكلام؟",
        ),
        correctId: "g1q1a",
        explanation: text(
          "Generation 1 is a fixed rule list. It labels the rule it matched. It does not search the web, train on the message, or write a future scenario.",
          "La génération 1 est une liste fixe de règles. Elle nomme la règle trouvée. Elle ne cherche pas sur le web, n’apprend pas du message et n’écrit pas de scénario futur.",
          "الجيل 1 قائمة قواعد ثابتة. يسمّي القاعدة التي طابقها. لا يبحث في الويب، ولا يتدرب على الرسالة، ولا يكتب سيناريو مستقبليًا.",
          "الطبقة 1 قائمة قواعد ثابتة. تسمي القاعدة اللي طاحت. ما تفتشش في الويب، وما تتعلمش من الكلام، وما تكتبش سيناريو قدام.",
        ),
        options: [
          {
            id: "g1q1a",
            text: text(
              "It matches the words to a prepared rule and labels the match.",
              "Elle fait correspondre les mots à une règle préparée et nomme la règle.",
              "يطابق الكلمات بقاعدة معدة ويسمّي المطابقة.",
              "تطابق الكلمات مع قاعدة جاهزة وتسمي المطابقة.",
            ),
          },
          {
            id: "g1q1b",
            text: text(
              "It searches the web and summarizes the pages it finds.",
              "Elle cherche sur le web et résume les pages trouvées.",
              "يبحث في الويب ويلخص الصفحات التي يجدها.",
              "تفتش في الويب وتلخص الصفحات اللي تلقاها.",
            ),
          },
          {
            id: "g1q1c",
            text: text(
              "It trains a new model on the visitor’s message.",
              "Elle entraîne un nouveau modèle sur le message du visiteur.",
              "يدرّب نموذجًا جديدًا على رسالة الزائر.",
              "تدرّب نموذج جديد على كلام الزائر.",
            ),
          },
          {
            id: "g1q1d",
            text: text(
              "It writes one speculative future and calls it a prediction.",
              "Elle écrit un futur spéculatif et l’appelle une prédiction.",
              "يكتب مستقبلًا افتراضيًا ويسميه تنبؤًا.",
              "تكتب مستقبل متخيل وتسميه تنبؤ.",
            ),
          },
        ],
      },
      {
        id: "g1q2",
        prompt: text(
          "Which statement matches the stored account of ELIZA?",
          "Quel énoncé correspond au récit enregistré d’ELIZA ?",
          "أي عبارة تطابق ما هو مسجل عن ELIZA؟",
          "اشنو الكلام اللي يوافق اللي متسجل على ELIZA؟",
        ),
        correctId: "g1q2b",
        explanation: text(
          "Joseph Weizenbaum described ELIZA in 1966. It transformed a person’s sentences with pattern-matching rules. A known script echoed them in a Rogerian style. The program did not understand the words.",
          "Joseph Weizenbaum a décrit ELIZA en 1966. Le programme transformait les phrases d’une personne avec des règles de correspondance. Un script connu les renvoyait dans un style rogérien. Il ne comprenait pas les mots.",
          "وصف Joseph Weizenbaum برنامج ELIZA في 1966. كان يحوّل جمل الشخص بقواعد مطابقة الأنماط. كان نص معروف يردها بأسلوب روجري. البرنامج لم يفهم الكلمات.",
          "Joseph Weizenbaum وصف ELIZA في 1966. البرنامج يبدل جمل الواحد بقواعد تطابق. النص المعروف يرد كيما المعالج الروجري. البرنامج ما يفهم الكلمات شي.",
        ),
        options: [
          {
            id: "g1q2a",
            text: text(
              "It was a statistical language model from 2012.",
              "C’était un modèle statistique de langue de 2012.",
              "كان نموذجًا إحصائيًا للغة من 2012.",
              "كان نموذج إحصائي للغة من 2012.",
            ),
          },
          {
            id: "g1q2b",
            text: text(
              "Weizenbaum described it in 1966. It matched patterns and did not understand the words.",
              "Weizenbaum l’a décrit en 1966. Il faisait correspondre des motifs et ne comprenait pas les mots.",
              "وصفه Weizenbaum في 1966. كان يطابق الأنماط ولم يفهم الكلمات.",
              "Weizenbaum وصفه في 1966. يطابق الأنماط وما يفهم الكلمات شي.",
            ),
          },
          {
            id: "g1q2c",
            text: text(
              "It shared the 1956 Nobel Prize in Physics.",
              "Il a partagé le prix Nobel de physique 1956.",
              "تقاسم جائزة نوبل في الفيزياء لعام 1956.",
              "تشارك جائزة نوبل في الفيزياء عام 1956.",
            ),
          },
          {
            id: "g1q2d",
            text: text(
              "It was the mobile robot Shakey, built at SRI from 1966 to 1972.",
              "C’était le robot mobile Shakey, construit au SRI de 1966 à 1972.",
              "كان الروبوت المتحرك Shakey، الذي بُني في SRI من 1966 إلى 1972.",
              "كان الروبو Shakey، اللي تصايب في SRI من 1966 حتى 1972.",
            ),
          },
        ],
      },
      {
        id: "g1q3",
        prompt: text(
          "What happens if you say “tell me more” after a topic this generation already matched?",
          "Que se passe-t-il si vous dites « dis-m’en plus » après un sujet déjà reconnu ?",
          "ماذا يحدث إذا قلت «أخبرني المزيد» بعد موضوع طابقه هذا الجيل؟",
          "اشنو يصير إلا قلت «زيد» من بعد موضوع الطبقة طابقته؟",
        ),
        correctId: "g1q3c",
        explanation: text(
          "Generation 1 repeats the same prepared rule for the last topic. It does not add a new explanation. If no topic remains in the recent window, it says there is no previous topic.",
          "La génération 1 répète la même règle préparée pour le dernier sujet. Elle n’ajoute pas une nouvelle explication. S’il ne reste aucun sujet dans la fenêtre récente, elle dit qu’il n’y a pas de sujet précédent.",
          "يكرر الجيل 1 القاعدة المعدة نفسها للموضوع الأخير. لا يضيف شرحًا جديدًا. إذا لم يبقَ موضوع في النافذة الأخيرة، يقول إنه لا يوجد موضوع سابق.",
          "الطبقة 1 تعاود نفس القاعدة الجاهزة للموضوع اللي فات. ما تزيدش تفسير جديد. إلا ما بقاش موضوع في الكلام القريب، تقول ما كاين موضوع فات.",
        ),
        options: [
          {
            id: "g1q3a",
            text: text(
              "It retrieves a new page from the web.",
              "Elle récupère une nouvelle page sur le web.",
              "يسترجع صفحة جديدة من الويب.",
              "تجيب صفحة جديدة من الويب.",
            ),
          },
          {
            id: "g1q3b",
            text: text(
              "It writes a speculative future for that topic.",
              "Elle écrit un futur spéculatif pour ce sujet.",
              "يكتب مستقبلًا افتراضيًا لذلك الموضوع.",
              "تكتب مستقبل متخيل لهاذ الموضوع.",
            ),
          },
          {
            id: "g1q3c",
            text: text(
              "It repeats the same prepared rule for the last topic.",
              "Elle répète la même règle préparée pour le dernier sujet.",
              "يكرر القاعدة المعدة نفسها للموضوع الأخير.",
              "تعاود نفس القاعدة الجاهزة للموضوع اللي فات.",
            ),
          },
          {
            id: "g1q3d",
            text: text(
              "It builds a museum tour from stored related links.",
              "Elle construit une visite du musée à partir des liens enregistrés.",
              "يبني جولة في المتحف من الروابط المخزنة.",
              "تسوي جولة في المتحف من الربط المتخزن.",
            ),
          },
        ],
      },
    ],
  },
  {
    generation: 2,
    summary: text(
      "Generation 2 scores prepared phrases, keeps the recent topic, and fills a template. It is not a machine-learning classifier. The 1956 Dartmouth workshop gave this research community the name artificial intelligence. It did not produce one machine that carried out the proposal.",
      "La génération 2 note des expressions préparées, garde le sujet récent et remplit un modèle. Ce n’est pas un classifieur d’apprentissage automatique. L’atelier de Dartmouth en 1956 a donné son nom à cette communauté de recherche. Il n’a pas produit une machine qui réalisait la proposition.",
      "يقيس الجيل 2 عبارات معدة، ويحتفظ بالموضوع الأخير، ويملأ قالبًا. ليس مصنف تعلم آلي. أعطت ورشة Dartmouth عام 1956 هذه الجماعة البحثية اسم الذكاء الاصطناعي. لم تنتج آلة تنفذ الاقتراح.",
      "الطبقة 2 تقيس عبارات جاهزة، وتخزن الموضوع اللي فات، وتعمر قالب. ما هيش تعلم آلي. ورشة Dartmouth في 1956 عطات هاذ الجماعة اسم الذكاء الاصطناعي. ما صايباتش آلة دارت اللي في الاقتراح.",
    ),
    questions: [
      {
        id: "g2q1",
        prompt: text(
          "How does generation 2 build a reply?",
          "Comment la génération 2 construit-elle une réponse ?",
          "كيف يبني الجيل 2 الرد؟",
          "كيفاش الطبقة 2 تسوي الرد؟",
        ),
        correctId: "g2q1b",
        explanation: text(
          "The score is a weight on prepared phrases. Generation 2 then fills a template. It is not a machine-learning classifier, and it does not retrieve a document.",
          "La note est un poids sur des expressions préparées. La génération 2 remplit ensuite un modèle. Ce n’est pas un classifieur d’apprentissage automatique, et elle ne retrouve pas de document.",
          "القياس وزن على عبارات معدة. ثم يملأ الجيل 2 قالبًا. ليس مصنف تعلم آلي، ولا يسترجع وثيقة.",
          "القياس وزن على عبارات جاهزة. ومن بعد الطبقة 2 تعمر قالب. ما هيش تعلم آلي، وما تجيبش وثيقة.",
        ),
        options: [
          {
            id: "g2q1a",
            text: text(
              "It runs a neural network on the message.",
              "Elle fait tourner un réseau de neurones sur le message.",
              "يشغّل شبكة عصبية على الرسالة.",
              "تشغل شبكة عصبية على الكلام.",
            ),
          },
          {
            id: "g2q1b",
            text: text(
              "It scores prepared phrases, keeps the recent topic, and fills a template.",
              "Elle note des expressions préparées, garde le sujet récent et remplit un modèle.",
              "يقيس عبارات معدة، ويحتفظ بالموضوع الأخير، ويملأ قالبًا.",
              "تقيس عبارات جاهزة، وتخزن الموضوع اللي فات، وتعمر قالب.",
            ),
          },
          {
            id: "g2q1c",
            text: text(
              "It cites a stored source URL for every sentence.",
              "Elle cite une URL de source enregistrée pour chaque phrase.",
              "يذكر عنوان مصدر مخزن لكل جملة.",
              "تذكر عنوان مصدر متخزن لكل جملة.",
            ),
          },
          {
            id: "g2q1d",
            text: text(
              "It separates a reviewed fact from a future scenario.",
              "Elle sépare un fait relu d’un scénario futur.",
              "يفصل واقعة مراجعة عن سيناريو مستقبلي.",
              "تفرق بين واقع متراجع وسيناريو قدام.",
            ),
          },
        ],
      },
      {
        id: "g2q2",
        prompt: text(
          "What is a fair description of the 1956 Dartmouth workshop?",
          "Quelle description est juste pour l’atelier de Dartmouth en 1956 ?",
          "ما الوصف المنصف لورشة Dartmouth عام 1956؟",
          "اشنو الوصف العدل لورشة Dartmouth في 1956؟",
        ),
        correctId: "g2q2a",
        explanation: text(
          "John McCarthy organized the Dartmouth Summer Research Project on Artificial Intelligence. The 1955 proposal, with Marvin Minsky, Nathaniel Rochester, and Claude Shannon, used the name artificial intelligence. The workshop did not produce one machine that carried out that proposal.",
          "John McCarthy a organisé le Dartmouth Summer Research Project on Artificial Intelligence. La proposition de 1955, avec Marvin Minsky, Nathaniel Rochester et Claude Shannon, employait le nom artificial intelligence. L’atelier n’a pas produit une machine qui réalisait cette proposition.",
          "نظم John McCarthy مشروع Dartmouth Summer Research Project on Artificial Intelligence. استعمل اقتراح 1955، مع Marvin Minsky وNathaniel Rochester وClaude Shannon، اسم artificial intelligence. الورشة لم تنتج آلة تنفذ ذلك الاقتراح.",
          "John McCarthy نظم Dartmouth Summer Research Project on Artificial Intelligence. اقتراح 1955، مع Marvin Minsky وNathaniel Rochester وClaude Shannon، استعمل اسم artificial intelligence. الورشة ما صايباتش آلة دارت هاذ الاقتراح.",
        ),
        options: [
          {
            id: "g2q2a",
            text: text(
              "It gave this research community its name. It did not produce one machine that carried out the proposal.",
              "Il a donné son nom à cette communauté de recherche. Il n’a pas produit une machine qui réalisait la proposition.",
              "أعطى هذه الجماعة البحثية اسمها. لم ينتج آلة تنفذ الاقتراح.",
              "عطى هاذ الجماعة اسمها. ما صايبش آلة دارت الاقتراح.",
            ),
          },
          {
            id: "g2q2b",
            text: text(
              "It publicly unveiled ENIAC.",
              "Il a présenté ENIAC au public.",
              "كشف ENIAC للجمهور.",
              "عرض ENIAC للناس.",
            ),
          },
          {
            id: "g2q2c",
            text: text(
              "It sent the first ARPANET message from UCLA to SRI.",
              "Il a envoyé le premier message ARPANET de l’UCLA au SRI.",
              "أرسل أول رسالة ARPANET من UCLA إلى SRI.",
              "صيفط أول رسالة ARPANET من UCLA لـ SRI.",
            ),
          },
          {
            id: "g2q2d",
            text: text(
              "It published “Attention Is All You Need.”",
              "Il a publié « Attention Is All You Need ».",
              "نشر «Attention Is All You Need».",
              "نشرو «Attention Is All You Need».",
            ),
          },
        ],
      },
      {
        id: "g2q3",
        prompt: text(
          "What does a short follow-up such as “tell me more” use?",
          "De quoi se sert une courte suite comme « dis-m’en plus » ?",
          "ماذا تستعمل متابعة قصيرة مثل «أخبرني المزيد»؟",
          "اشنو تستعمل تكملة قصيرة كيما «زيد»؟",
        ),
        correctId: "g2q3d",
        explanation: text(
          "Generation 2 keeps the recent topic. A short follow-up continues that topic with a template. It does not only repeat a rule label, and it does not drop the topic at once.",
          "La génération 2 garde le sujet récent. Une courte suite continue ce sujet avec un modèle. Elle ne se contente pas de répéter une étiquette de règle, et elle n’abandonne pas le sujet tout de suite.",
          "يحتفظ الجيل 2 بالموضوع الأخير. المتابعة القصيرة تكمل ذلك الموضوع بقالب. لا تكتفي بتكرار اسم قاعدة، ولا تسقط الموضوع فورًا.",
          "الطبقة 2 تخزن الموضوع اللي فات. التكملة القصيرة تكمل هاذ الموضوع بقالب. ما تعاودش غير اسم القاعدة، وما ترميش الموضوع طول.",
        ),
        options: [
          {
            id: "g2q3a",
            text: text(
              "It forgets the previous topic immediately.",
              "Elle oublie tout de suite le sujet précédent.",
              "ينسى الموضوع السابق فورًا.",
              "تنسى الموضوع اللي فات طول.",
            ),
          },
          {
            id: "g2q3b",
            text: text(
              "It always asks for two topics before it can answer.",
              "Elle demande toujours deux sujets avant de pouvoir répondre.",
              "يطلب دائمًا موضوعين قبل أن يستطيع الرد.",
              "ديمًا تطلب موضوعين قبل ما تقدر ترد.",
            ),
          },
          {
            id: "g2q3c",
            text: text(
              "It refuses because this generation has no context.",
              "Elle refuse parce que cette génération n’a pas de contexte.",
              "يرفض لأن هذا الجيل بلا سياق.",
              "ترفض لأن هاذ الطبقة ما عندهاش سياق.",
            ),
          },
          {
            id: "g2q3d",
            text: text(
              "It continues the previous topic with a prepared template.",
              "Elle continue le sujet précédent avec un modèle préparé.",
              "يكمل الموضوع السابق بقالب معد.",
              "تكمل الموضوع اللي فات بقالب جاهز.",
            ),
          },
        ],
      },
    ],
  },
  {
    generation: 3,
    summary: text(
      "Generation 3 retrieves a reviewed local entry and cites the stored source. It does not search the web. On 29 October 1969 an ARPANET message went from UCLA to the Stanford Research Institute. The 1945 Nobel Prize for penicillin was shared by Fleming, Chain, and Florey.",
      "La génération 3 retrouve une fiche locale relue et cite la source enregistrée. Elle ne cherche pas sur le web. Le 29 octobre 1969, un message ARPANET est parti de l’UCLA vers le Stanford Research Institute. Le prix Nobel 1945 pour la pénicilline a été partagé par Fleming, Chain et Florey.",
      "يسترجع الجيل 3 مدخلًا محليًا مراجعًا ويذكر المصدر المخزن. لا يبحث في الويب. في 29 أكتوبر 1969 ذهبت رسالة ARPANET من UCLA إلى Stanford Research Institute. جائزة نوبل 1945 للبنسلين تقاسمها Fleming وChain وFlorey.",
      "الطبقة 3 تجيب بطاقة محلية متراجعة وتذكر المصدر المخزن. ما تفتشش في الويب. في 29 أكتوبر 1969 رسالة ARPANET مشات من UCLA لـ Stanford Research Institute. جائزة نوبل 1945 للبنسلين تشاركوها Fleming وChain وFlorey.",
    ),
    questions: [
      {
        id: "g3q1",
        prompt: text(
          "Where does a generation 3 answer come from?",
          "D’où vient une réponse de la génération 3 ?",
          "من أين يأتي رد الجيل 3؟",
          "منين يجي رد الطبقة 3؟",
        ),
        correctId: "g3q1c",
        explanation: text(
          "Generation 3 reads the bundled knowledge base and cites the source stored with the entry. No web search is performed, and a quiz score is not a source.",
          "La génération 3 lit la base de connaissances livrée avec l’application et cite la source enregistrée avec la fiche. Aucune recherche sur le web n’est faite, et un score de quiz n’est pas une source.",
          "يقرأ الجيل 3 قاعدة المعرفة المرفقة ويذكر المصدر المخزن مع المدخل. لا يُجرى بحث على الويب، ونتيجة الاختبار ليست مصدرًا.",
          "الطبقة 3 تقرا المعرفة اللي مع التطبيق وتذكر المصدر المخزن مع البطاقة. ما كاين بحث في الويب، ونقاط الأسئلة ما هيش مصدر.",
        ),
        options: [
          {
            id: "g3q1a",
            text: text(
              "A live search of the museum website.",
              "Une recherche en direct du site du musée.",
              "بحث مباشر في موقع المتحف.",
              "بحث خدام دابا في موقع المتحف.",
            ),
          },
          {
            id: "g3q1b",
            text: text(
              "The visitor’s quiz score.",
              "Le score du quiz du visiteur.",
              "نتيجة اختبار الزائر.",
              "نقاط أسئلة الزائر.",
            ),
          },
          {
            id: "g3q1c",
            text: text(
              "A local reviewed entry, with the stored source cited. No web search.",
              "Une fiche locale relue, avec la source enregistrée citée. Pas de recherche sur le web.",
              "مدخل محلي مراجع، مع ذكر المصدر المخزن. بلا بحث في الويب.",
              "بطاقة محلية متراجعة، والمصدر المخزن مذكور. بلا بحث في الويب.",
            ),
          },
          {
            id: "g3q1d",
            text: text(
              "A language model that browses the web.",
              "Un modèle de langue qui parcourt le web.",
              "نموذج لغوي يتصفح الويب.",
              "نموذج لغوي يفتح الويب.",
            ),
          },
        ],
      },
      {
        id: "g3q2",
        prompt: text(
          "What is recorded for 29 October 1969?",
          "Qu’est-ce qui est enregistré pour le 29 octobre 1969 ?",
          "ما المسجل لتاريخ 29 أكتوبر 1969؟",
          "اشنو متسجل لتاريخ 29 أكتوبر 1969؟",
        ),
        correctId: "g3q2a",
        explanation: text(
          "On 29 October 1969 a message was sent from UCLA to the Stanford Research Institute. The first four ARPANET nodes were UCLA, SRI, UC Santa Barbara, and the University of Utah. That network was a precursor of the internet, not the whole of today’s internet.",
          "Le 29 octobre 1969, un message a été envoyé de l’UCLA au Stanford Research Institute. Les quatre premiers nœuds d’ARPANET étaient l’UCLA, SRI, UC Santa Barbara et l’Université de l’Utah. Ce réseau était un précurseur de l’internet, pas l’ensemble de l’internet d’aujourd’hui.",
          "في 29 أكتوبر 1969 أُرسلت رسالة من UCLA إلى Stanford Research Institute. العقد الأربع الأولى في ARPANET كانت UCLA وSRI وUC Santa Barbara وجامعة يوتا. تلك الشبكة سابقة للإنترنت، وليست إنترنت اليوم كله.",
          "في 29 أكتوبر 1969 تصيفطت رسالة من UCLA لـ Stanford Research Institute. الأربع نقط الأولى في ARPANET كانو UCLA وSRI وUC Santa Barbara وجامعة يوتا. هاذ الشبكة سابقة للإنترنت، ما هيش إنترنت اليوم كامل.",
        ),
        options: [
          {
            id: "g3q2a",
            text: text(
              "An ARPANET message was sent from UCLA to the Stanford Research Institute.",
              "Un message ARPANET a été envoyé de l’UCLA au Stanford Research Institute.",
              "أُرسلت رسالة ARPANET من UCLA إلى Stanford Research Institute.",
              "تصيفطت رسالة ARPANET من UCLA لـ Stanford Research Institute.",
            ),
          },
          {
            id: "g3q2b",
            text: text(
              "ENIAC was unveiled to the public.",
              "ENIAC a été présenté au public.",
              "كُشف ENIAC للجمهور.",
              "تعرض ENIAC للناس.",
            ),
          },
          {
            id: "g3q2c",
            text: text(
              "CERN placed the web software in the public domain.",
              "Le CERN a placé le logiciel du web dans le domaine public.",
              "وضع CERN برمجية الويب في الملك العام.",
              "CERN حط برنامج الويب في الملك العام.",
            ),
          },
          {
            id: "g3q2d",
            text: text(
              "AlexNet won the ImageNet challenge.",
              "AlexNet a gagné le défi ImageNet.",
              "فاز AlexNet بتحدي ImageNet.",
              "AlexNet ربح تحدي ImageNet.",
            ),
          },
        ],
      },
      {
        id: "g3q3",
        prompt: text(
          "Who shared the 1945 Nobel Prize in Physiology or Medicine for penicillin?",
          "Qui a partagé le prix Nobel de physiologie ou médecine 1945 pour la pénicilline ?",
          "من تقاسم جائزة نوبل في الفيزيولوجيا أو الطب لعام 1945 عن البنسلين؟",
          "شكون تشارك جائزة نوبل في الفيزيولوجيا أو الطب عام 1945 على البنسلين؟",
        ),
        correctId: "g3q3d",
        explanation: text(
          "Alexander Fleming noticed the Penicillium mould in 1928 and did not turn it into a medicine for patients. Howard Florey, Ernst Boris Chain, and the Oxford team developed it later. The 1945 Nobel Prize was shared by Fleming, Chain, and Florey.",
          "Alexander Fleming a remarqué la moisissure Penicillium en 1928 et n’en a pas fait un médicament pour les patients. Howard Florey, Ernst Boris Chain et l’équipe d’Oxford l’ont développée plus tard. Le prix Nobel 1945 a été partagé par Fleming, Chain et Florey.",
          "لاحظ Alexander Fleming عفن Penicillium في 1928 ولم يحوّله إلى دواء للمرضى. طوّره لاحقًا Howard Florey وErnst Boris Chain وفريق أكسفورد. تقاسم Fleming وChain وFlorey جائزة نوبل 1945.",
          "Alexander Fleming شاف عفن Penicillium في 1928 وما حولوش لدوا للمرضى. من بعد Howard Florey وErnst Boris Chain وفرقة أكسفورد كمّلوه. جائزة نوبل 1945 تشاركوها Fleming وChain وFlorey.",
        ),
        options: [
          {
            id: "g3q3a",
            text: text(
              "Alexander Fleming alone.",
              "Alexander Fleming seul.",
              "Alexander Fleming وحده.",
              "Alexander Fleming بوحدو.",
            ),
          },
          {
            id: "g3q3b",
            text: text(
              "James Watson, Francis Crick, and Rosalind Franklin.",
              "James Watson, Francis Crick et Rosalind Franklin.",
              "James Watson وFrancis Crick وRosalind Franklin.",
              "James Watson مع Francis Crick و Rosalind Franklin.",
            ),
          },
          {
            id: "g3q3c",
            text: text(
              "John Bardeen, Walter Brattain, and William Shockley.",
              "John Bardeen, Walter Brattain et William Shockley.",
              "John Bardeen وWalter Brattain وWilliam Shockley.",
              "John Bardeen مع Walter Brattain و William Shockley.",
            ),
          },
          {
            id: "g3q3d",
            text: text(
              "Alexander Fleming, Ernst Boris Chain, and Howard Florey.",
              "Alexander Fleming, Ernst Boris Chain et Howard Florey.",
              "Alexander Fleming وErnst Boris Chain وHoward Florey.",
              "Alexander Fleming مع Ernst Boris Chain و Howard Florey.",
            ),
          },
        ],
      },
    ],
  },
  {
    generation: 4,
    summary: text(
      "Generation 4 classifies a request, retrieves a reviewed entry, follows only stored related links, and composes a tour, a plan, or a connection list. It does not browse the web. ENIAC was unveiled in February 1946, and six women mathematicians programmed it. Shakey could perceive, plan, and move in a simple laboratory setting.",
      "La génération 4 classe une demande, retrouve une fiche relue, ne suit que les liens enregistrés, et compose une visite, un plan ou une liste de liaisons. Elle ne parcourt pas le web. ENIAC a été présenté en février 1946, et six mathématiciennes l’ont programmé. Shakey pouvait percevoir, planifier et se déplacer dans un laboratoire simple.",
      "يصنّف الجيل 4 الطلب، ويسترجع مدخلًا مراجعًا، ويتبع الروابط المخزنة فقط، ويصوغ جولة أو خطة أو قائمة صلات. لا يتصفح الويب. كُشف ENIAC في فبراير 1946، وبرمجته ست عالمات رياضيات. كان Shakey يستطيع الإدراك والتخطيط والحركة في مختبر بسيط.",
      "الطبقة 4 تصنّف الطلب، وتجيب بطاقة متراجعة، وتتبع غير الربط المتخزن، وتركّب جولة ولا خطة ولا قائمة ربط. ما تفتحش الويب. ENIAC تعرض في فبراير 1946، وست عالمات رياضيات برمجوه. Shakey يقدر يشوف ويخطط ويتحرك في مختبر بسيط.",
    ),
    questions: [
      {
        id: "g4q1",
        prompt: text(
          "Which sequence matches a generation 4 workflow?",
          "Quelle suite correspond à un parcours de la génération 4 ?",
          "أي تسلسل يطابق مسار الجيل 4؟",
          "اشنو الترتيب اللي يوافق خدمة الطبقة 4؟",
        ),
        correctId: "g4q1b",
        explanation: text(
          "The workflow classifies the request, retrieves a reviewed entry, reads relatedEntryIds, and composes the result from those local records. It does not browse the web, call an external tool, or run another agent.",
          "Le parcours classe la demande, retrouve une fiche relue, lit les relatedEntryIds et compose le résultat à partir de ces fiches locales. Il ne parcourt pas le web, n’appelle pas d’outil externe et ne lance pas un autre agent.",
          "يصنّف المسار الطلب، ويسترجع مدخلًا مراجعًا، ويقرأ relatedEntryIds، ويصوغ النتيجة من تلك السجلات المحلية. لا يتصفح الويب، ولا يستدعي أداة خارجية، ولا يشغّل وكيلًا آخر.",
          "الخدمة تصنّف الطلب، وتجيب بطاقة متراجعة، وتقرا relatedEntryIds، وتركّب النتيجة من هاذ البطاقات. ما تفتحش الويب، وما تعيطش لأداة برا، وما تشغلش وكيل آخر.",
        ),
        options: [
          {
            id: "g4q1a",
            text: text(
              "Search the web, call an external tool, then run another agent.",
              "Chercher sur le web, appeler un outil externe, puis lancer un autre agent.",
              "ابحث في الويب، ثم استدعِ أداة خارجية، ثم شغّل وكيلًا آخر.",
              "فتش في الويب، وعيّط لأداة برا، وشغّل وكيل آخر.",
            ),
          },
          {
            id: "g4q1b",
            text: text(
              "Classify, retrieve a reviewed entry, follow stored related links, and compose.",
              "Classer, retrouver une fiche relue, suivre les liens enregistrés, et composer.",
              "صنّف، واسترجع مدخلًا مراجعًا، واتبع الروابط المخزنة، وصُغ.",
              "صنّف، وجيب بطاقة متراجعة، واتبع الربط المتخزن، وركّب.",
            ),
          },
          {
            id: "g4q1c",
            text: text(
              "Match one greeting rule and stop.",
              "Faire correspondre une seule règle de salutation et s’arrêter.",
              "طابق قاعدة تحية واحدة وتوقف.",
              "طابق قاعدة سلام وحدة ووقف.",
            ),
          },
          {
            id: "g4q1d",
            text: text(
              "Offer a speculative scenario and add a new date.",
              "Proposer un scénario spéculatif et ajouter une nouvelle date.",
              "اعرض سيناريو افتراضيًا وأضف تاريخًا جديدًا.",
              "اعرض سيناريو متخيل وزيد عام جديد.",
            ),
          },
        ],
      },
      {
        id: "g4q2",
        prompt: text(
          "What does the local record say about ENIAC?",
          "Que dit la fiche locale sur ENIAC ?",
          "ماذا يقول السجل المحلي عن ENIAC؟",
          "اشنو تقول البطاقة المحلية على ENIAC؟",
        ),
        correctId: "g4q2c",
        explanation: text(
          "ENIAC was built at the University of Pennsylvania’s Moore School for U.S. Army ballistics. J. Presper Eckert and John Mauchly led the design. It was publicly unveiled in February 1946. Six women mathematicians programmed it. It was programmed with switches and cables, not a stored program.",
          "ENIAC a été construit à la Moore School de l’Université de Pennsylvanie pour la balistique de l’armée américaine. J. Presper Eckert et John Mauchly ont dirigé la conception. Il a été présenté au public en février 1946. Six mathématiciennes l’ont programmé. Il se programmait avec des interrupteurs et des câbles, pas avec un programme enregistré.",
          "بُني ENIAC في مدرسة Moore بجامعة بنسلفانيا لأعمال مقذوفات الجيش الأمريكي. قاد التصميم J. Presper Eckert وJohn Mauchly. كُشف للجمهور في فبراير 1946. برمجته ست عالمات رياضيات. كان يُبرمج بالمفاتيح والكابلات، لا ببرنامج مخزن.",
          "ENIAC تصايب في مدرسة Moore في جامعة بنسلفانيا لخدمة حسابات الجيش الأمريكي. J. Presper Eckert وJohn Mauchly قادو التصميم. تعرض للناس في فبراير 1946. ست عالمات رياضيات برمجوه. كانو يبرمجوه بالمفاتيح والكابلات، ما كانش فيه برنامج متخزن.",
        ),
        options: [
          {
            id: "g4q2a",
            text: text(
              "It was a stored-program machine from its first public day.",
              "C’était une machine à programme enregistré dès sa première présentation publique.",
              "كان آلة ببرنامج مخزن منذ أول يوم عُرض فيه على الجمهور.",
              "كان آلة ببرنامج متخزن من أول نهار تعرض للناس.",
            ),
          },
          {
            id: "g4q2b",
            text: text(
              "One person invented it in 1928 and programmed it alone.",
              "Une seule personne l’a inventé en 1928 et l’a programmé seule.",
              "اخترعه شخص واحد في 1928 وبرمجه وحده.",
              "واحد اخترعه في 1928 وبرمجو بوحدو.",
            ),
          },
          {
            id: "g4q2c",
            text: text(
              "It was unveiled in February 1946. Eckert and Mauchly led the design, and six women mathematicians programmed it.",
              "Il a été présenté en février 1946. Eckert et Mauchly ont dirigé la conception, et six mathématiciennes l’ont programmé.",
              "كُشف في فبراير 1946. قاد Eckert وMauchly التصميم، وبرمجته ست عالمات رياضيات.",
              "تعرض في فبراير 1946. Eckert وMauchly قادو التصميم، وست عالمات رياضيات برمجوه.",
            ),
          },
          {
            id: "g4q2d",
            text: text(
              "It was the first web server at CERN.",
              "C’était le premier serveur web au CERN.",
              "كان أول خادم ويب في CERN.",
              "كان أول خادم ويب تاع CERN.",
            ),
          },
        ],
      },
      {
        id: "g4q3",
        prompt: text(
          "What could Shakey do, according to the stored record?",
          "Que pouvait faire Shakey, d’après la fiche enregistrée ?",
          "ماذا كان Shakey يستطيع أن يفعل، حسب السجل المخزن؟",
          "اشنو يقدر يدير Shakey، على حساب البطاقة المتخزنة؟",
        ),
        correctId: "g4q3a",
        explanation: text(
          "SRI developed Shakey from 1966 to 1972. It could perceive parts of a simple environment, plan a route, and move simple objects. It was a laboratory system and did not have a general understanding of the world outside its test rooms.",
          "Le SRI a développé Shakey de 1966 à 1972. Il pouvait percevoir des parties d’un environnement simple, planifier un trajet et déplacer des objets simples. C’était un système de laboratoire, sans compréhension générale du monde hors de ses salles d’essai.",
          "طوّرت SRI الروبوت Shakey من 1966 إلى 1972. كان يستطيع إدراك أجزاء من بيئة بسيطة، وتخطيط مسار، وتحريك أشياء بسيطة. كان نظام مختبر، بلا فهم عام للعالم خارج غرف الاختبار.",
          "SRI صايبو Shakey من 1966 حتى 1972. يقدر يشوف أجزاء من مكان بسيط، ويخطط الطريق، ويحرك حاجات بسيطة. كان نظام مختبر، وما عندوش فهم عام للدنيا برا غرف التجربة.",
        ),
        options: [
          {
            id: "g4q3a",
            text: text(
              "Perceive a simple setting, plan a route, and move simple objects. It did not understand the world in general.",
              "Percevoir un cadre simple, planifier un trajet et déplacer des objets simples. Il ne comprenait pas le monde en général.",
              "يدرك مكانًا بسيطًا، ويخطط مسارًا، ويحرّك أشياء بسيطة. لم يفهم العالم عمومًا.",
              "يشوف بلاصة بسيطة، ويخطط الطريق، ويحرك حاجات بسيطة. ما يفهمش الدنيا كاملة.",
            ),
          },
          {
            id: "g4q3b",
            text: text(
              "Hold a conversation in the style of a Rogerian therapist.",
              "Tenir une conversation dans le style d’un thérapeute rogérien.",
              "يجري محادثة بأسلوب معالج روجري.",
              "يهدر كيما المعالج الروجري.",
            ),
          },
          {
            id: "g4q3c",
            text: text(
              "Translate text with attention and without recurrence.",
              "Traduire du texte avec l’attention et sans récurrence.",
              "يترجم النص بالانتباه ومن غير تكرار.",
              "يترجم الكلام بالانتباه وبلا تكرار.",
            ),
          },
          {
            id: "g4q3d",
            text: text(
              "Classify ImageNet photographs with a reported 15.3 percent top-5 error.",
              "Classer des photographies ImageNet avec une erreur top-5 rapportée de 15,3 pour cent.",
              "يصنّف صور ImageNet بخطأ top-5 مذكور قدره 15.3 بالمئة.",
              "يصنّف صور ImageNet بخطأ top-5 مذكور 15.3 بالمئة.",
            ),
          },
        ],
      },
    ],
  },
  {
    generation: 5,
    summary: text(
      "Generation 5 keeps reviewed facts separate from one speculative scenario and says what remains uncertain. The scenario is not a prediction and adds no new date or quantity. “Attention Is All You Need” (2017) introduced the Transformer. The AlexNet paper reported a 15.3 percent top-5 error against 26.2 percent for the next entry.",
      "La génération 5 sépare les faits relus d’un scénario spéculatif et dit ce qui reste incertain. Le scénario n’est pas une prédiction et n’ajoute ni date ni quantité. « Attention Is All You Need » (2017) a présenté le Transformer. L’article AlexNet rapporte une erreur top-5 de 15,3 pour cent, contre 26,2 pour cent pour l’entrée suivante.",
      "يفصل الجيل 5 الوقائع المراجعة عن سيناريو افتراضي واحد ويقول ما يبقى غير مؤكد. السيناريو ليس تنبؤًا ولا يضيف تاريخًا أو كمية. قدمت «Attention Is All You Need» (2017) بنية Transformer. ذكرت مقالة AlexNet خطأ top-5 قدره 15.3 بالمئة مقابل 26.2 بالمئة للمشاركة التالية.",
      "الطبقة 5 تفرق بين الواقع المتراجع وسيناريو واحد متخيل وتقول اشنو باقي ما نعرفوه. السيناريو ما هوش تنبؤ وما يزيد عام ولا كمية. «Attention Is All You Need» (2017) قدمت Transformer. مقالة AlexNet قالت خطأ top-5 هو 15.3 بالمئة مقابل 26.2 بالمئة للي جا من بعد.",
    ),
    questions: [
      {
        id: "g5q1",
        prompt: text(
          "How does generation 5 label the parts of a reply?",
          "Comment la génération 5 nomme-t-elle les parties d’une réponse ?",
          "كيف يسمّي الجيل 5 أجزاء الرد؟",
          "كيفاش الطبقة 5 تسمي أجزاء الرد؟",
        ),
        correctId: "g5q1a",
        explanation: text(
          "The reply has reviewed facts, one speculative scenario, and a statement of what remains uncertain. The scenario uses no new numbers and is not a prediction.",
          "La réponse contient des faits relus, un scénario spéculatif, et ce qui reste incertain. Le scénario n’ajoute aucun chiffre nouveau et n’est pas une prédiction.",
          "يحوي الرد وقائع مراجعة، وسيناريو افتراضيًا واحدًا، وما يبقى غير مؤكد. السيناريو لا يضيف أرقامًا جديدة وليس تنبؤًا.",
          "الرد فيه واقع متراجع، وسيناريو واحد متخيل، واللي باقي ما نعرفوهش. السيناريو ما يزيد حتى رقم جديد وما هوش تنبؤ.",
        ),
        options: [
          {
            id: "g5q1a",
            text: text(
              "Reviewed facts, one speculative scenario, and what remains uncertain. The scenario is not a prediction.",
              "Des faits relus, un scénario spéculatif, et ce qui reste incertain. Le scénario n’est pas une prédiction.",
              "وقائع مراجعة، وسيناريو افتراضي واحد، وما يبقى غير مؤكد. السيناريو ليس تنبؤًا.",
              "واقع متراجع، وسيناريو واحد متخيل، واللي باقي ما نعرفوهش. السيناريو ما هوش تنبؤ.",
            ),
          },
          {
            id: "g5q1b",
            text: text(
              "Three museum stops taken from relatedEntryIds.",
              "Trois arrêts de musée pris dans les relatedEntryIds.",
              "ثلاث محطات متحف مأخوذة من relatedEntryIds.",
              "ثلاث وقفات متحف من relatedEntryIds.",
            ),
          },
          {
            id: "g5q1c",
            text: text(
              "A single rule name such as GREETING.",
              "Un seul nom de règle, comme GREETING.",
              "اسم قاعدة واحد مثل GREETING.",
              "اسم قاعدة واحد كيما GREETING.",
            ),
          },
          {
            id: "g5q1d",
            text: text(
              "A list of pages found on the web.",
              "Une liste de pages trouvées sur le web.",
              "قائمة صفحات وُجدت على الويب.",
              "قائمة صفحات تلقاوها في الويب.",
            ),
          },
        ],
      },
      {
        id: "g5q2",
        prompt: text(
          "What did the 2017 paper “Attention Is All You Need” introduce?",
          "Qu’a présenté l’article de 2017 « Attention Is All You Need » ?",
          "ماذا قدمت مقالة 2017 «Attention Is All You Need»؟",
          "اشنو قدمت مقالة 2017 «Attention Is All You Need»؟",
        ),
        correctId: "g5q2c",
        explanation: text(
          "Ashish Vaswani and colleagues at Google introduced the Transformer, a text-translation architecture that uses attention and does not use recurrence. It is a methods paper, not a claim that a machine understands language. EVOLVE can use a small Transformer encoder to match questions by meaning, but it never uses one to write answers.",
          "Ashish Vaswani et ses collègues chez Google ont présenté le Transformer, une architecture de traduction qui utilise l’attention et n’utilise pas la récurrence. C’est un article de méthode, pas une affirmation qu’une machine comprend le langage. EVOLVE peut utiliser un petit encodeur Transformer pour relier les questions par le sens, mais jamais pour écrire les réponses.",
          "قدّم Ashish Vaswani وزملاؤه في Google بنية Transformer، وهي بنية لترجمة النص تعتمد على الانتباه ولا تستعمل التكرار. هي مقالة منهج، لا ادعاء بأن آلة تفهم اللغة. يمكن لـ EVOLVE استعمال مُرمِّز Transformer صغير لمطابقة الأسئلة حسب المعنى، لكنه لا يستعمله أبدًا لكتابة الإجابات.",
          "Ashish Vaswani والناس معاه في Google قدمو Transformer، بنية تترجم النص بالانتباه وما تستعملش التكرار. هاذي مقالة طريقة، ما هيش قول إن الآلة تفهم اللغة. EVOLVE يقدر يستعمل مرمّز Transformer صغير باش يربط الأسئلة بالمعنى، ولكن ما يستعملوش أبدًا باش يكتب الردود.",
        ),
        options: [
          {
            id: "g5q2a",
            text: text(
              "The point-contact transistor.",
              "Le transistor à contacts ponctuels.",
              "ترانزستور التلامس النقطي.",
              "ترانزستور النقطة.",
            ),
          },
          {
            id: "g5q2b",
            text: text(
              "ELIZA’s therapist script.",
              "Le script du thérapeute d’ELIZA.",
              "نص المعالج في ELIZA.",
              "نص المعالج تاع ELIZA.",
            ),
          },
          {
            id: "g5q2c",
            text: text(
              "The Transformer: a translation architecture that uses attention and does not use recurrence.",
              "Le Transformer : une architecture de traduction qui utilise l’attention et n’utilise pas la récurrence.",
              "Transformer: بنية ترجمة تستعمل الانتباه ولا تستعمل التكرار.",
              "Transformer: بنية ترجمة تستعمل الانتباه وما تستعملش التكرار.",
            ),
          },
          {
            id: "g5q2d",
            text: text(
              "The DNA double helix.",
              "La double hélice de l’ADN.",
              "الحلزون المزدوج للحمض النووي.",
              "حلزون الدنا.",
            ),
          },
        ],
      },
      {
        id: "g5q3",
        prompt: text(
          "Which scores did the 2012 AlexNet paper report for the ImageNet contest?",
          "Quels scores l’article AlexNet de 2012 rapporte-t-il pour le concours ImageNet ?",
          "أي درجات ذكرتها مقالة AlexNet عام 2012 لمسابقة ImageNet؟",
          "اشنو النقاط اللي قالتهم مقالة AlexNet تاع 2012 على مسابقة ImageNet؟",
        ),
        correctId: "g5q3b",
        explanation: text(
          "Alex Krizhevsky, Ilya Sutskever, and Geoffrey Hinton reported a 15.3 percent top-5 error, compared with 26.2 percent for the next best entry. Those figures are contest scores, not a measure of understanding.",
          "Alex Krizhevsky, Ilya Sutskever et Geoffrey Hinton ont rapporté une erreur top-5 de 15,3 pour cent, contre 26,2 pour cent pour la meilleure entrée suivante. Ces chiffres sont des scores de concours, pas une mesure de compréhension.",
          "ذكر Alex Krizhevsky وIlya Sutskever وGeoffrey Hinton خطأ top-5 قدره 15.3 بالمئة، مقابل 26.2 بالمئة لأفضل مشاركة تالية. هذه أرقام مسابقة، لا مقياسًا للفهم.",
          "Alex Krizhevsky وIlya Sutskever وGeoffrey Hinton قالو خطأ top-5 هو 15.3 بالمئة، مقابل 26.2 بالمئة للي جا من بعد. هاذو نقاط مسابقة، ما همش مقياس للفهم.",
        ),
        options: [
          {
            id: "g5q3a",
            text: text(
              "15.3 percent accuracy, and a Nobel Prize.",
              "15,3 pour cent d’exactitude, et un prix Nobel.",
              "دقة 15.3 بالمئة، وجائزة نوبل.",
              "15.3 بالمئة دقة، وزيد جائزة نوبل.",
            ),
          },
          {
            id: "g5q3b",
            text: text(
              "15.3 percent top-5 error, and 26.2 percent for the next best entry.",
              "15,3 pour cent d’erreur top-5, et 26,2 pour cent pour la meilleure entrée suivante.",
              "خطأ top-5 قدره 15.3 بالمئة، و26.2 بالمئة لأفضل مشاركة تالية.",
              "خطأ top-5 هو 15.3 بالمئة، و26.2 بالمئة للي جا من بعد.",
            ),
          },
          {
            id: "g5q3c",
            text: text(
              "A perfect top-5 error of 0 percent.",
              "Une erreur top-5 parfaite de 0 pour cent.",
              "خطأ top-5 كامل قدره 0 بالمئة.",
              "خطأ top-5 كامل هو 0 بالمئة.",
            ),
          },
          {
            id: "g5q3d",
            text: text(
              "26.2 percent top-5 error for AlexNet, and 15.3 percent for the next entry.",
              "26,2 pour cent d’erreur top-5 pour AlexNet, et 15,3 pour cent pour l’entrée suivante.",
              "خطأ top-5 قدره 26.2 بالمئة لـ AlexNet، و15.3 بالمئة للمشاركة التالية.",
              "خطأ top-5 هو 26.2 بالمئة لـ AlexNet، و15.3 بالمئة للي جا من بعد.",
            ),
          },
        ],
      },
    ],
  },
];

export function quizSpecs(): readonly QuizSpec[] {
  return quizzes;
}

export function quizSpec(generation: GenerationId): QuizSpec {
  const spec = quizzes.find((item) => item.generation === generation);
  if (!spec) throw new Error(`Missing quiz for generation ${generation}`);
  return spec;
}

function pick(copy: LocalizedText, locale: Locale): string {
  return copy[locale];
}

function localizeQuestion(question: QuizQuestionSpec, locale: Locale): QuizQuestion {
  const [first, second, third, fourth] = question.options;
  return {
    id: question.id,
    prompt: pick(question.prompt, locale),
    correctId: question.correctId,
    explanation: pick(question.explanation, locale),
    options: [
      { id: first.id, text: pick(first.text, locale) },
      { id: second.id, text: pick(second.text, locale) },
      { id: third.id, text: pick(third.text, locale) },
      { id: fourth.id, text: pick(fourth.text, locale) },
    ],
  };
}

export function quizFor(generation: GenerationId, locale: Locale): Quiz {
  const spec = quizSpec(generation);
  const [first, second, third] = spec.questions;
  return {
    generation,
    summary: pick(spec.summary, locale),
    questions: [
      localizeQuestion(first, locale),
      localizeQuestion(second, locale),
      localizeQuestion(third, locale),
    ],
  };
}
